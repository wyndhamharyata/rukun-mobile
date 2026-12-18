import { safeRandomUUID } from "@tanstack/db";
import {
  AudioQuality,
  IOSOutputFormat,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  type RecordingOptions,
} from "expo-audio";
import { File } from "expo-file-system";
import { useEffect, useRef, useState } from "react";
import { callApi } from "./api";
import { useMember } from "./me";
import { deleteItemAsync, getItem, setItem } from "./storage";

export const DENIED = "Izin mikrofon ditolak. Izinkan di Pengaturan, lalu coba lagi.";
export const NOT_SENT = "Suara belum terkirim. Periksa internet, lalu coba lagi.";
export const LOST = "Suara tidak bisa diubah menjadi teks. Rekam lagi.";

const pollMs = 5_000;

// Mono 16 kHz AAC: about 240 KB a minute, small enough for one D1 row, and what Whisper hears anyway.
const options: RecordingOptions = {
  extension: ".m4a",
  sampleRate: 16_000,
  numberOfChannels: 1,
  bitRate: 32_000,
  android: { outputFormat: "mpeg4", audioEncoder: "aac" },
  ios: { audioQuality: AudioQuality.MEDIUM, outputFormat: IOSOutputFormat.MPEG4AAC },
  web: { mimeType: "audio/webm", bitsPerSecond: 32_000 },
};

export type VoiceStatus = "idle" | "recording" | "sending" | "waiting";

/**
 * Record, then turn the recording into text on the laptop transcriber.
 * When the laptop is offline the recording waits on the server; the job id is kept per target,
 * so the text still arrives after the screen is closed and opened again.
 */
export function useVoice(target: string, onText: (text: string) => void) {
  const member = useMember();
  const recorder = useAudioRecorder(options);
  const [status, setStatus] = useState<VoiceStatus>(() => (getItem(storeKey(target)) ? "waiting" : "idle"));
  const [error, setError] = useState<string>();
  const unsent = useRef<{ id: string; uri: string } | undefined>(undefined);
  const textRef = useRef(onText);
  const key = storeKey(target);

  textRef.current = onText;

  const settle = async (id: string, res: Response) => {
    if (res.status === 202) {
      setItem(key, id);
      setStatus("waiting");
      return;
    }

    void deleteItemAsync(key);
    setStatus("idle");

    if (res.ok) textRef.current(((await res.json()) as { text: string }).text);
    else setError(LOST);
  };

  const upload = async (id: string, uri: string) => {
    setStatus("sending");
    setError(undefined);

    try {
      const audio = await new File(uri).base64();
      const res = await callApi(`/api/f/${member?.familyId}/voice`, { method: "POST", body: { id, audio } });

      if (!res.ok) throw new Error(`voice ${res.status}`);

      unsent.current = undefined;
      await settle(id, res);
    } catch {
      unsent.current = { id, uri };
      setStatus("idle");
      setError(NOT_SENT);
    }
  };

  const start = async () => {
    setError(undefined);

    const { granted } = await requestRecordingPermissionsAsync();

    if (!granted) {
      setError(DENIED);
      return;
    }

    unsent.current = undefined;
    void deleteItemAsync(key);
    await setAudioModeAsync({ allowsRecording: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
    setStatus("recording");
  };

  const stop = async () => {
    await recorder.stop();
    await setAudioModeAsync({ allowsRecording: false });

    if (recorder.uri) await upload(safeRandomUUID(), recorder.uri);
    else setStatus("idle");
  };

  const retry = unsent.current ? () => void upload(unsent.current!.id, unsent.current!.uri) : undefined;

  useEffect(() => {
    if (status !== "waiting" || !member) return;

    const check = async () => {
      const id = getItem(key);

      if (!id) return;

      try {
        await settle(id, await callApi(`/api/f/${member.familyId}/voice/${id}`));
      } catch {
        // Offline phone: ask again on the next tick.
      }
    };
    const timer = setInterval(() => void check(), pollMs);

    void check();

    return () => clearInterval(timer);
  }, [status, member, key]);

  return {
    status,
    error,
    retry,
    toggle: () => void (status === "recording" ? stop() : start()),
  };
}

const storeKey = (target: string) => `rukun_voice_${target}`;
