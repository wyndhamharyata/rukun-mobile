import { safeRandomUUID } from "@tanstack/db";
import Feather from "@expo/vector-icons/Feather";
import { eq, useLiveQuery } from "@tanstack/react-db";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { callApi } from "@/api";
import { toDueChoices, toDueField, toDueOn } from "@/due";
import { useFamily } from "@/family";
import { useMember } from "@/me";
import { toClock } from "@/time";
import { Avatar, RoomTag } from "@/ui/Avatar";
import { Field, InlineError } from "@/ui/Field";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { PickSheet } from "@/ui/PickSheet";
import { color, type } from "@/ui/theme";
import { Toggle } from "@/ui/Toggle";

const TITLE = "Tugas baru";
const CLOSE = "Tutup";
const TITLE_FIELD = "Judul tugas";
const PIC = "PIC";
const PICK_MEMBER = "Pilih anggota";
const DEADLINE = "DEADLINE";
const REMINDER = "REMINDER LEWAT";
const APP_NOTIFY = "Notifikasi aplikasi";
const WHATSAPP = "WhatsApp atau SMS";
const PLUS = "PLUS";
const SAVE = "SIMPAN TUGAS";
const FROM = "Dari";
const TITLE_EMPTY = "Isi judul tugas dulu.";
const PIC_EMPTY = "Pilih PIC dulu.";
const FAILED = "Tugas belum disimpan. Periksa internet, lalu coba lagi.";

// _layout installs Web Crypto on the global before any screen loads.

export default function NewTask() {
  const { messageId } = useLocalSearchParams<{ messageId: string }>();
  const insets = useSafeAreaInsets();
  const { collections } = useFamily();
  const member = useMember();
  const [taskId] = useState(safeRandomUUID);
  const [draft, setDraft] = useState<string>();
  const [assigneeId, setAssigneeId] = useState<string>();
  const [dueOn, setDueOn] = useState(() => toDueOn(Date.now()));
  const [notify, setNotify] = useState(true);
  const [whatsapp, setWhatsapp] = useState(false);
  const [picking, setPicking] = useState<"pic" | "due">();
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const { data: messages } = useLiveQuery((q) =>
    q.from({ m: collections.messages }).where(({ m }) => eq(m.id, messageId)),
  );
  const { data: members } = useLiveQuery((q) => q.from({ m: collections.members }));
  const { data: families } = useLiveQuery((q) => q.from({ f: collections.families }));
  const { data: rooms } = useLiveQuery((q) =>
    q.from({ r: collections.rooms }).where(({ r }) => eq(r.id, messages[0]?.roomId ?? "")),
  );

  const message = messages[0];
  const room = rooms[0];
  const author = message ? members.find((m) => m.id === message.memberId) : undefined;
  const assignee = members.find((m) => m.id === assigneeId);
  const hasPlus = families[0]?.plusSince != null;
  const title = draft ?? message?.body.slice(0, 120) ?? "";

  const typeTitle = (text: string) => {
    setDraft(text);
    setError(undefined);
  };

  const save = async () => {
    const trimmed = title.trim();

    if (!trimmed) {
      setError(TITLE_EMPTY);
      return;
    }

    if (!assigneeId) {
      setError(PIC_EMPTY);
      return;
    }

    if (!member) return;

    setSaving(true);
    setError(undefined);

    try {
      const res = await callApi(`/api/f/${member.familyId}/tasks`, {
        method: "POST",
        body: {
          id: taskId,
          messageId,
          title: trimmed.slice(0, 120),
          assigneeId,
          dueOn,
          notify,
          whatsapp: whatsapp && assignee?.noApp === true,
        },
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
          onChangeText={typeTitle}
          maxLength={120}
          error={error === TITLE_EMPTY ? TITLE_EMPTY : undefined}
        />
        {message && author ? (
          <View style={styles.quote}>
            <Text style={type.small}>{`${FROM} ${author.name}, ${toClock(message.createdAt)}: "${message.body}"`}</Text>
          </View>
        ) : null}
        <View style={styles.group}>
          <Text style={type.label}>{PIC}</Text>
          <Pressable
            onPress={() => setPicking("pic")}
            accessibilityRole="button"
            accessibilityLabel={PIC}
            style={styles.select}
          >
            {assignee ? <Avatar initials={assignee.initials} color={assignee.color} size={28} /> : null}
            <Text style={[type.lead, styles.growText, !assignee && styles.placeholder]}>
              {assignee ? assignee.name : PICK_MEMBER}
            </Text>
            <Feather name="chevron-down" size={20} color={color.ink} />
          </Pressable>
          {error === PIC_EMPTY ? <InlineError message={PIC_EMPTY} /> : null}
        </View>
        <View style={styles.group}>
          <Text style={type.label}>{DEADLINE}</Text>
          <Pressable
            onPress={() => setPicking("due")}
            accessibilityRole="button"
            accessibilityLabel={DEADLINE}
            style={styles.select}
          >
            <Text style={[type.lead, styles.growText]}>{toDueField(dueOn)}</Text>
            <Feather name="calendar" size={20} color={color.red} />
          </Pressable>
        </View>
        <View style={styles.group}>
          <Text style={type.label}>{REMINDER}</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={[type.lead, styles.growText]}>{APP_NOTIFY}</Text>
              <Toggle label={APP_NOTIFY} value={notify} onChange={setNotify} />
            </View>
            <View style={[styles.row, styles.rowLine]}>
              <Text style={type.lead}>{WHATSAPP}</Text>
              <Text style={[type.plus, styles.badge]}>{PLUS}</Text>
              <View style={styles.spacer} />
              <Toggle
                label={WHATSAPP}
                value={whatsapp && assignee?.noApp === true}
                onChange={(value) => (hasPlus ? setWhatsapp(value) : router.push("/plus"))}
                disabled={hasPlus && !assignee?.noApp}
              />
            </View>
          </View>
        </View>
      </ScrollView>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        {error === FAILED ? <InlineError message={FAILED} /> : null}
        <GlossButton label={SAVE} onPress={save} disabled={saving} />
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
          // A member without the app hears about the task only on WhatsApp, so Plus turns it on for them.
          setWhatsapp(hasPlus && members.find((m) => m.id === key)?.noApp === true);
          setError(undefined);
          setPicking(undefined);
        }}
        onClose={() => setPicking(undefined)}
      />
      <PickSheet
        visible={picking === "due"}
        items={toDueChoices(Date.now()).map((choice) => ({ key: choice.dueOn, label: choice.label }))}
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
  badge: { backgroundColor: color.purpleSoft, paddingHorizontal: 6, paddingVertical: 2 },
  spacer: { flex: 1 },
  bottom: { paddingHorizontal: 16, gap: 8 },
});
