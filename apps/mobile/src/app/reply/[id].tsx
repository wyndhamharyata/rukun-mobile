import { eq, useLiveQuery } from "@tanstack/react-db";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import Feather from "@expo/vector-icons/Feather";
import { KeyboardAvoidingView, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFamily } from "@/family";
import { useMember } from "@/me";
import { FailedNote } from "@/ui/FailedNote";
import { InlineError } from "@/ui/Field";
import { Gloss, GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, toFontScale, toScaled, type } from "@/ui/theme";
import { useVoice } from "@/voice";

const TITLE = "Balas";
const TO = "Untuk";
const REPLY = "Balasan";
const SEND = "KIRIM";
const AGAIN = "ULANGI";
const RETRY = "COBA LAGI";
const RECORD = "Rekam suara";
const STOP = "Berhenti merekam";
const RECORDING = "MEREKAM";
const PROCESSING = "MEMPROSES";
const WAITING = "Suara sedang diproses. Teksnya muncul di sini setelah siap.";

export default function Reply() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { collections, outbox, send, retry } = useFamily();
  const member = useMember();
  const scale = toFontScale(member?.fontSize);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [failedId, setFailedId] = useState<string>();
  const [fromVoice, setFromVoice] = useState(false);
  const voice = useVoice(`reply_${id}`, (heard) => {
    setText(heard);
    setFromVoice(heard.length > 0);
  });

  const { data: messages } = useLiveQuery((q) => q.from({ m: collections.messages }).where(({ m }) => eq(m.id, id)));
  const { data: members } = useLiveQuery((q) => q.from({ m: collections.members }));

  const message = messages[0];

  if (!message || !member) {
    return (
      <View style={styles.screen}>
        <Header title={TITLE} connecting onBack={() => router.back()} />
      </View>
    );
  }

  const author = members.find((m) => m.id === message.memberId);
  const canSend = text.trim().length > 0;
  const startDisabled = !canSend || sending;
  const quoteText = toScaled(type.body, scale);
  const inputText = toScaled(type.replyInput, scale);

  // Balas stays open until the reply is sent, so a failure is seen here.
  const settle = (rowId: string) => {
    setSending(false);

    if (outbox.get(rowId)?.failed) setFailedId(rowId);
    else router.back();
  };

  const sendReply = async () => {
    if (startDisabled) return;

    setSending(true);
    settle(await send(message.roomId, member.id, text.trim(), fromVoice));
  };

  const retryReply = async () => {
    if (!failedId || sending) return;

    setSending(true);
    setFailedId(undefined);
    await retry(failedId);
    settle(failedId);
  };

  const recording = voice.status === "recording";
  const micLabel = { idle: "", recording: RECORDING, sending: PROCESSING, waiting: "" }[voice.status];
  const editText = (value: string) => {
    setText(value);
    if (!value.trim()) setFromVoice(false);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <Header title={TITLE} sub={`${TO} ${author?.name ?? ""}`} onBack={() => router.back()} />
      <View style={styles.body}>
        <View style={styles.quote}>
          <Text style={[quoteText, styles.quoteText]}>{message.body}</Text>
        </View>
        <TextInput
          value={text}
          onChangeText={editText}
          multiline
          editable={!sending && !failedId}
          accessibilityLabel={REPLY}
          style={[inputText, styles.input]}
        />
        {voice.error ? (
          <View style={styles.errorRow}>
            <View style={styles.grow}>
              <InlineError message={voice.error} />
            </View>
            {voice.retry ? <GlossButton label={RETRY} tone="light" size="sm" onPress={voice.retry} /> : null}
          </View>
        ) : null}
        {voice.status === "waiting" ? <Text style={[quoteText, styles.waiting]}>{WAITING}</Text> : null}
        <View style={styles.micColumn}>
          <View style={[styles.halo, recording && styles.haloOn]}>
            <Pressable
              onPress={voice.toggle}
              disabled={voice.status === "sending" || sending || !!failedId}
              accessibilityRole="button"
              accessibilityLabel={recording ? STOP : RECORD}
              accessibilityState={{ disabled: voice.status === "sending" }}
            >
              {({ pressed }) => (
                <Gloss tone="acc" pressed={pressed || recording} radius={8} style={styles.mic}>
                  <Feather name="mic" size={44} color={color.onGloss} />
                </Gloss>
              )}
            </Pressable>
          </View>
          <Text style={styles.micLabel}>{micLabel}</Text>
        </View>
      </View>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        {failedId ? (
          <FailedNote onRetry={() => void retryReply()} />
        ) : (
          <View style={styles.actions}>
            {fromVoice ? (
              <View style={styles.grow}>
                <GlossButton label={AGAIN} tone="light" onPress={voice.toggle} disabled={sending || recording} />
              </View>
            ) : null}
            <View style={styles.grow}>
              <GlossButton label={SEND} onPress={() => void sendReply()} disabled={startDisabled || recording} />
            </View>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  body: { padding: 16, gap: 16 },
  quote: { borderLeftWidth: 3, borderLeftColor: color.line, paddingLeft: 12 },
  quoteText: { color: color.mute },
  input: {
    minHeight: 140,
    padding: 16,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    textAlignVertical: "top",
  },
  bottom: { paddingHorizontal: 16 },
  actions: { flexDirection: "row", gap: 12 },
  grow: { flex: 1 },
  errorRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  waiting: { textAlign: "center" },
  micColumn: { alignItems: "center", gap: 10, paddingTop: 8 },
  halo: { padding: 10, borderRadius: 16 },
  haloOn: { backgroundColor: color.amber },
  mic: { width: 120, height: 120 },
  micLabel: { ...type.caption, letterSpacing: 1.5, minHeight: 18 },
});
