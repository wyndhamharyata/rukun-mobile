import { safeRandomUUID } from "@tanstack/db";
import Feather from "@expo/vector-icons/Feather";
import { eq, useLiveQuery } from "@tanstack/react-db";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { callApi } from "@/api";
import { dueChoices, toDueField, toDueOn } from "@/due";
import { useFamily } from "@/family";
import { useMe } from "@/me";
import { toClock } from "@/time";
import { Avatar, RoomTag } from "@/ui/Avatar";
import { Field, InlineError } from "@/ui/Field";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { PickSheet } from "@/ui/PickSheet";
import { color, font, type } from "@/ui/theme";
import { Toggle } from "@/ui/Toggle";

const TITLE_EMPTY = "Isi judul tugas dulu.";
const PIC_EMPTY = "Pilih PIC dulu.";
const FAILED = "Tugas belum disimpan. Periksa internet, lalu coba lagi.";

// _layout installs Web Crypto on the global before any screen loads.

export default function NewTask() {
  const { messageId } = useLocalSearchParams<{ messageId: string }>();
  const insets = useSafeAreaInsets();
  const me = useMe();
  const { collections } = useFamily();
  const member = typeof me === "object" && me !== null ? me : undefined;
  const [draft, setDraft] = useState<string>();
  const [assigneeId, setAssigneeId] = useState<string>();
  const [dueOn, setDueOn] = useState(() => toDueOn(Date.now()));
  const [notify, setNotify] = useState(true);
  const [picking, setPicking] = useState<"pic" | "due">();
  const [titleError, setTitleError] = useState<string>();
  const [picError, setPicError] = useState<string>();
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
  const assignee = members.find((m) => m.id === assigneeId);
  const title = draft ?? message?.body.slice(0, 120) ?? "";

  const typeTitle = (text: string) => {
    setDraft(text);
    setTitleError(undefined);
  };

  const save = async () => {
    const trimmed = title.trim();

    if (!trimmed) {
      setTitleError(TITLE_EMPTY);
      return;
    }

    if (!assigneeId) {
      setPicError(PIC_EMPTY);
      return;
    }

    if (!member) return;

    setSaving(true);

    try {
      const res = await callApi(`/api/f/${member.familyId}/tasks`, {
        method: "POST",
        body: { id: safeRandomUUID(), messageId, title: trimmed.slice(0, 120), assigneeId, dueOn, notify },
      });

      if (res.ok) {
        router.back();
        return;
      }

      setTitleError(FAILED);
    } catch {
      setTitleError(FAILED);
    }

    setSaving(false);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <Header
        title="Tugas baru"
        leading={
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Tutup" hitSlop={12}>
            <Feather name="x" size={24} color={color.ink} />
          </Pressable>
        }
        right={room ? <RoomTag color={room.color} /> : undefined}
      />
      <ScrollView style={styles.grow} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Field
          label="Judul tugas"
          hideLabel
          value={title}
          onChangeText={typeTitle}
          maxLength={120}
          error={titleError}
        />
        {message && author ? (
          <View style={styles.quote}>
            <Text style={type.small}>
              Dari {author.name}, {toClock(message.createdAt)}: "{message.body}"
            </Text>
          </View>
        ) : null}
        <View style={styles.group}>
          <Text style={type.label}>PIC</Text>
          <Pressable
            onPress={() => setPicking("pic")}
            accessibilityRole="button"
            accessibilityLabel="PIC"
            style={styles.select}
          >
            {assignee ? <Avatar initials={assignee.initials} color={assignee.color} size={28} /> : null}
            <Text style={[type.lead, styles.growText, !assignee && styles.placeholder]}>
              {assignee ? assignee.name : "Pilih anggota"}
            </Text>
            <Feather name="chevron-down" size={20} color={color.ink} />
          </Pressable>
          {picError ? <InlineError message={picError} /> : null}
        </View>
        <View style={styles.group}>
          <Text style={type.label}>DEADLINE</Text>
          <Pressable
            onPress={() => setPicking("due")}
            accessibilityRole="button"
            accessibilityLabel="DEADLINE"
            style={styles.select}
          >
            <Text style={[type.lead, styles.growText]}>{toDueField(dueOn)}</Text>
            <Feather name="calendar" size={20} color={color.red} />
          </Pressable>
        </View>
        <View style={styles.group}>
          <Text style={type.label}>REMINDER LEWAT</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={[type.lead, styles.growText]}>Notifikasi aplikasi</Text>
              <Toggle label="Notifikasi aplikasi" value={notify} onChange={setNotify} />
            </View>
            <View style={[styles.row, styles.rowLine]}>
              <Text style={type.lead}>WhatsApp atau SMS</Text>
              <Text style={styles.badge}>PLUS</Text>
              <View style={styles.spacer} />
              <Toggle label="WhatsApp atau SMS" value={false} onChange={() => {}} disabled />
            </View>
          </View>
        </View>
      </ScrollView>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        <GlossButton label="SIMPAN TUGAS" onPress={save} disabled={saving} />
      </View>
      <PickSheet
        visible={picking === "pic"}
        items={members.map((m) => ({
          key: m.id,
          label: m.name,
          leading: <Avatar initials={m.initials} color={m.color} size={32} />,
        }))}
        selected={assigneeId}
        onPick={(key) => {
          setAssigneeId(key);
          setPicError(undefined);
          setPicking(undefined);
        }}
        onClose={() => setPicking(undefined)}
      />
      <PickSheet
        visible={picking === "due"}
        items={dueChoices(Date.now()).map((choice) => ({ key: choice.dueOn, label: choice.label }))}
        selected={dueOn}
        onPick={(key) => {
          setDueOn(key);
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
  card: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  rowLine: { borderTopWidth: 1, borderTopColor: color.line },
  badge: {
    fontFamily: font.monoBold,
    fontSize: 11,
    color: color.purple,
    backgroundColor: "#EFE6F8",
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  spacer: { flex: 1 },
  bottom: { paddingHorizontal: 16 },
});
