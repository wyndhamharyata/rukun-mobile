import { safeRandomUUID } from "@tanstack/db";
import Feather from "@expo/vector-icons/Feather";
import { eq, useLiveQuery } from "@tanstack/react-db";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { callApi } from "@/api";
import { toDueField } from "@/due";
import { useFamily } from "@/family";
import { useMember } from "@/me";
import { pad, toClock } from "@/time";
import { RoomTag } from "@/ui/Avatar";
import { CalendarSheet } from "@/ui/CalendarSheet";
import { Field, InlineError } from "@/ui/Field";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { PickSheet } from "@/ui/PickSheet";
import { color, type } from "@/ui/theme";

const TITLE = "Acara baru";
const CLOSE = "Tutup";
const TITLE_FIELD = "Judul acara";
const DATE = "TANGGAL";
const PICK_DATE = "Pilih tanggal";
const TIME = "JAM";
const NO_TIME = "Tanpa jam";
const PLACE = "TEMPAT";
const SAVE = "SIMPAN ACARA";
const FROM = "Dari";
const TITLE_EMPTY = "Isi judul acara dulu.";
const DATE_EMPTY = "Pilih tanggal dulu.";
const FAILED = "Acara belum disimpan. Periksa internet, lalu coba lagi.";

// 5.1: 06.00 to 22.00 every half hour.
const times = Array.from({ length: 33 }, (_, i) => `${pad(6 + Math.floor(i / 2))}:${i % 2 ? "30" : "00"}`);

export default function NewEvent() {
  const { messageId } = useLocalSearchParams<{ messageId: string }>();
  const insets = useSafeAreaInsets();
  const { collections } = useFamily();
  const member = useMember();
  const [eventId] = useState(safeRandomUUID);
  const [draft, setDraft] = useState<string>();
  const [startsOn, setStartsOn] = useState<string>();
  const [startsAt, setStartsAt] = useState<string | null>(null);
  const [place, setPlace] = useState("");
  const [picking, setPicking] = useState<"date" | "time">();
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const { data: messages } = useLiveQuery((q) =>
    q.from({ m: collections.messages }).where(({ m }) => eq(m.id, messageId)),
  );
  const { data: members } = useLiveQuery((q) => q.from({ m: collections.members }));
  const { data: rooms } = useLiveQuery((q) =>
    q.from({ r: collections.rooms }).where(({ r }) => eq(r.id, messages[0]?.roomId ?? "")),
  );

  const message = messages[0];
  const room = rooms[0];
  const author = message ? members.find((m) => m.id === message.memberId) : undefined;
  const title = draft ?? message?.body.slice(0, 120) ?? "";

  const save = async () => {
    const trimmed = title.trim();

    if (!trimmed) {
      setError(TITLE_EMPTY);
      return;
    }

    if (!startsOn) {
      setError(DATE_EMPTY);
      return;
    }

    if (!member) return;

    setSaving(true);
    setError(undefined);

    try {
      const res = await callApi(`/api/f/${member.familyId}/events`, {
        method: "POST",
        body: { id: eventId, messageId, title: trimmed.slice(0, 120), startsOn, startsAt, place: place.trim() || null },
      });

      if (res.ok) {
        router.back();
        return;
      }

      setError(FAILED);
    } catch {
      setError(FAILED);
    }

    setSaving(false);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <Header
        title={TITLE}
        leading={
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={CLOSE} hitSlop={12}>
            <Feather name="x" size={24} color={color.ink} />
          </Pressable>
        }
        right={room ? <RoomTag color={room.color} /> : undefined}
      />
      <ScrollView style={styles.grow} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Field
          label={TITLE_FIELD}
          hideLabel
          value={title}
          onChangeText={(text) => {
            setDraft(text);
            setError(undefined);
          }}
          maxLength={120}
          error={error === TITLE_EMPTY ? TITLE_EMPTY : undefined}
        />
        {message && author ? (
          <View style={styles.quote}>
            <Text style={type.small}>{`${FROM} ${author.name}, ${toClock(message.createdAt)}: "${message.body}"`}</Text>
          </View>
        ) : null}
        <View style={styles.group}>
          <Text style={type.label}>{DATE}</Text>
          <Pressable
            onPress={() => setPicking("date")}
            accessibilityRole="button"
            accessibilityLabel={DATE}
            style={styles.select}
          >
            <Text style={[type.lead, styles.growText, !startsOn && styles.placeholder]}>
              {startsOn ? toDueField(startsOn) : PICK_DATE}
            </Text>
            <Feather name="calendar" size={20} color={color.red} />
          </Pressable>
          {error === DATE_EMPTY ? <InlineError message={DATE_EMPTY} /> : null}
        </View>
        <View style={styles.group}>
          <Text style={type.label}>{TIME}</Text>
          <Pressable
            onPress={() => setPicking("time")}
            accessibilityRole="button"
            accessibilityLabel={TIME}
            style={styles.select}
          >
            <Text style={[type.lead, styles.growText, !startsAt && styles.placeholder]}>
              {startsAt ? startsAt.replace(":", ".") : NO_TIME}
            </Text>
            <Feather name="clock" size={20} color={color.ink} />
          </Pressable>
        </View>
        <Field label={PLACE} value={place} onChangeText={setPlace} maxLength={120} />
      </ScrollView>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        {error === FAILED ? <InlineError message={FAILED} /> : null}
        <GlossButton label={SAVE} onPress={save} disabled={saving} />
      </View>
      <CalendarSheet
        visible={picking === "date"}
        selected={startsOn}
        onPick={(day) => {
          setStartsOn(day);
          setError(undefined);
          setPicking(undefined);
        }}
        onClose={() => setPicking(undefined)}
      />
      <PickSheet
        visible={picking === "time"}
        items={[{ key: "", label: NO_TIME }, ...times.map((time) => ({ key: time, label: time.replace(":", ".") }))]}
        selected={startsAt ?? ""}
        onPick={(key) => {
          setStartsAt(key || null);
          setPicking(undefined);
        }}
        onClose={() => setPicking(undefined)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  grow: { flex: 1 },
  body: { paddingHorizontal: 16, paddingTop: 20, gap: 16 },
  quote: { borderLeftWidth: 3, borderLeftColor: color.line, paddingLeft: 12 },
  group: { gap: 8 },
  select: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    height: 56,
    paddingHorizontal: 14,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
  },
  growText: { flex: 1 },
  placeholder: { color: color.mute },
  bottom: { paddingHorizontal: 16, gap: 8 },
});
