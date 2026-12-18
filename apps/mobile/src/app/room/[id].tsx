import Feather from "@expo/vector-icons/Feather";
import { and, eq, useLiveQuery } from "@tanstack/react-db";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { FlatList, KeyboardAvoidingView, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { callApi, setTaskDone } from "@/api";
import { toTaskMeta } from "@/due";
import { useConnected, useFamily } from "@/family";
import { useMember } from "@/me";
import type { Rows } from "@/sync/engine";
import { toClock, toDayLabel } from "@/time";
import { Avatar, RoomTag } from "@/ui/Avatar";
import { InlineError } from "@/ui/Field";
import { FailedNote } from "@/ui/FailedNote";
import { Gloss, GlossButton } from "@/ui/Gloss";
import { Header, SearchButton } from "@/ui/Header";
import { EventCard } from "@/ui/EventCard";
import { MessageSheet } from "@/ui/MessageSheet";
import { TaskCard } from "@/ui/TaskCard";
import { color, font, type } from "@/ui/theme";
import { useVoice } from "@/voice";

const PLACEHOLDER = "Tulis pesan";
const ACTION = "Aksi pesan";
const SEND = "Kirim";
const MEMBERS = "anggota";
const RECORD = "Rekam suara";
const STOP = "Berhenti merekam";
const RETRY = "COBA LAGI";
const SPOKEN = "SUARA";
const voicePlaceholder = {
  idle: PLACEHOLDER,
  recording: "Merekam…",
  sending: "Memproses suara…",
  waiting: "Suara sedang diproses…",
};
const FAILED = "Tugas belum ditandai selesai. Periksa internet, lalu coba lagi.";
// A member row not synced yet: show no name rather than someone else's.
const unknownAuthor = { name: "", initials: "", color: 0 };

type Line = {
  id: string;
  memberId: string;
  body: string;
  voice: boolean;
  createdAt: number;
  failed: boolean;
  delivered: boolean;
};
type Row = { kind: "day"; key: string; at: number } | ({ kind: "line"; key: string } & Line);

function DayLine(props: { at: number }) {
  return (
    <View style={styles.day}>
      <View style={styles.rule} />
      <Text style={[type.sender, styles.dayText]}>{toDayLabel(props.at)}</Text>
      <View style={styles.rule} />
    </View>
  );
}

function MessageRow(props: {
  line: Line;
  author: { name: string; initials: string; color: number };
  onRetry: () => void;
  onMore?: () => void;
  focused?: boolean;
  children?: ReactNode;
}) {
  return (
    <View style={[styles.message, props.focused && styles.focused]}>
      <Avatar initials={props.author.initials} color={props.author.color} size={34} />
      <View style={styles.column}>
        <View style={styles.head}>
          <Text style={[type.sender, styles.sender, props.line.failed && styles.dim]}>{props.author.name}</Text>
          <Text style={styles.clock}>{toClock(props.line.createdAt)}</Text>
          {props.line.voice ? (
            <View style={styles.spoken}>
              <Feather name="mic" size={11} color={color.purple} />
              <Text style={styles.spokenText}>{SPOKEN}</Text>
            </View>
          ) : null}
          {props.onMore ? (
            <Pressable
              onPress={props.onMore}
              accessibilityRole="button"
              accessibilityLabel={ACTION}
              hitSlop={14}
              style={styles.more}
            >
              <Feather name="more-horizontal" size={16} color={color.mute} />
            </Pressable>
          ) : (
            <Feather name="more-horizontal" size={16} color={color.mute} style={[styles.more, styles.moreOff]} />
          )}
        </View>
        <Text style={[type.body, styles.body, props.line.failed && styles.dim]}>{props.line.body}</Text>
        {props.line.failed ? <FailedNote onRetry={props.onRetry} /> : null}
        {props.children ? <View style={styles.tasks}>{props.children}</View> : null}
      </View>
    </View>
  );
}

export default function Room() {
  // `message` comes from Cari (9.1): scroll to it and light it up briefly.
  const { id, message: focusParam } = useLocalSearchParams<{ id: string; message?: string }>();
  const listRef = useRef<FlatList<Row>>(null);
  const [focusId, setFocusId] = useState(focusParam);
  const scrolled = useRef(false);
  const insets = useSafeAreaInsets();
  const sync = useFamily();
  const connected = useConnected();
  const member = useMember();
  const myId = member?.id ?? "";
  const [draft, setDraft] = useState("");
  const [draftFromVoice, setDraftFromVoice] = useState(false);
  const voice = useVoice(`room_${id}`, (heard) => {
    setDraft(heard);
    setDraftFromVoice(heard.length > 0);
  });
  const [sheetId, setSheetId] = useState<string>();
  const [error, setError] = useState<string>();
  const sentRead = useRef(0);
  const { collections, outbox } = sync;

  const { data: rooms } = useLiveQuery((q) => q.from({ r: collections.rooms }).where(({ r }) => eq(r.id, id)));
  const { data: members } = useLiveQuery((q) => q.from({ m: collections.members }));
  const { data: messages } = useLiveQuery((q) =>
    q
      .from({ m: collections.messages })
      .where(({ m }) => eq(m.roomId, id))
      .orderBy(({ m }) => m.createdAt),
  );
  const { data: waiting } = useLiveQuery((q) =>
    q
      .from({ o: outbox })
      .where(({ o }) => eq(o.roomId, id))
      .orderBy(({ o }) => o.createdAt),
  );
  const { data: events } = useLiveQuery((q) =>
    q
      .from({ e: collections.events })
      .where(({ e }) => eq(e.roomId, id))
      .orderBy(({ e }) => e.createdAt),
  );
  const { data: tasks } = useLiveQuery((q) =>
    q
      .from({ t: collections.tasks })
      .where(({ t }) => eq(t.roomId, id))
      .orderBy(({ t }) => t.createdAt),
  );
  const { data: reads } = useLiveQuery((q) =>
    q.from({ r: collections.reads }).where(({ r }) => and(eq(r.roomId, id), eq(r.memberId, myId))),
  );

  const newest = messages.length > 0 ? messages[messages.length - 1].createdAt : 0;
  const myReadAt = reads.length > 0 ? reads[0].readAt : 0;

  useEffect(() => {
    const isUnread = newest > myReadAt && newest > sentRead.current;

    if (!member || !isUnread) return;

    sentRead.current = newest;
    // Opening the room again sends the marker again, so a failed write needs no retry.
    void callApi(`/api/f/${member.familyId}/rooms/${id}/read`, { method: "POST", body: { readAt: newest } }).catch(
      () => {},
    );
  }, [member, id, newest, myReadAt]);

  const room = rooms[0];

  if (!room || !member) {
    return (
      <View style={styles.screen}>
        <Header title="" connecting onBack={() => router.back()} />
      </View>
    );
  }

  const lines: Line[] = [
    ...messages.map((message) => ({
      id: message.id,
      memberId: message.memberId,
      body: message.body,
      voice: message.voice,
      createdAt: message.createdAt,
      failed: false,
      delivered: true,
    })),
    ...waiting
      .filter((row) => !messages.some((message) => message.id === row.id))
      .map((row) => ({
        id: row.id,
        memberId: row.memberId,
        body: row.body,
        voice: row.voice ?? false,
        createdAt: row.createdAt,
        failed: row.failed,
        delivered: false,
      })),
  ];

  lines.sort((a, b) => a.createdAt - b.createdAt);

  const rows: Row[] = [];
  let day = "";

  for (const line of lines) {
    const label = toDayLabel(line.createdAt);

    if (label !== day) {
      rows.push({ kind: "day", key: `day:${label}`, at: line.createdAt });
      day = label;
    }

    rows.push({ kind: "line", key: `line:${line.id}`, ...line });
  }

  rows.reverse();

  const sendMessage = () => {
    const text = draft.trim();

    if (!text) return;

    void sync.send(id, member.id, text, draftFromVoice);
    setDraft("");
    setDraftFromVoice(false);
  };

  const authorOf = (memberId: string) =>
    memberId === member.id ? member : (members.find((m) => m.id === memberId) ?? unknownAuthor);

  const setDone = async (task: Rows["tasks"], done: boolean) => {
    setError(undefined);

    try {
      const res = await setTaskDone(task.familyId, task.id, done);

      if (!res.ok) setError(FAILED);
    } catch {
      setError(FAILED);
    }
  };

  const scrollToFocus = () => {
    const index = rows.findIndex((row) => row.kind === "line" && row.id === focusId);

    if (scrolled.current || index < 0) return;

    scrolled.current = true;
    listRef.current?.scrollToIndex({ index, viewPosition: 0.5 });
    setTimeout(() => setFocusId(undefined), 2500);
  };

  const renderRow = ({ item }: { item: Row }) => {
    if (item.kind === "day") return <DayLine at={item.at} />;

    const author = authorOf(item.memberId);
    const attached = [
      ...events
        .filter((event) => event.messageId === item.id)
        .map((event) => (
          <EventCard
            key={event.id}
            event={event}
            onPress={() => router.push({ pathname: "/event/[id]", params: { id: event.id } })}
          />
        )),
      ...tasks
        .filter((task) => task.messageId === item.id)
        .map((task) => {
          const assignee = members.find((m) => m.id === task.assigneeId);
          const canToggle = task.assigneeId === member.id || task.createdBy === member.id;

          return (
            <TaskCard
              key={task.id}
              title={task.title}
              meta={toTaskMeta(task, assignee, Date.now())}
              done={task.doneAt !== null}
              assignee={assignee}
              onToggle={canToggle ? () => void setDone(task, task.doneAt === null) : undefined}
            />
          );
        }),
    ];

    return (
      <MessageRow
        line={item}
        author={author}
        onRetry={() => void sync.retry(item.id)}
        onMore={item.delivered ? () => setSheetId(item.id) : undefined}
        focused={item.id === focusId}
      >
        {attached.length > 0 ? attached : null}
      </MessageRow>
    );
  };

  const canSend = draft.trim().length > 0;
  const chosen = lines.find((line) => line.id === sheetId);
  const chosenAuthor = chosen ? authorOf(chosen.memberId) : undefined;

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <Header
        title={room.name}
        sub={`${members.length} ${MEMBERS}`}
        connecting={!connected}
        onBack={() => router.back()}
        leading={<RoomTag color={room.color} />}
        right={<SearchButton />}
      />
      {error ? <InlineError message={error} /> : null}
      {voice.error ? (
        <View style={styles.voiceError}>
          <View style={styles.list}>
            <InlineError message={voice.error} />
          </View>
          {voice.retry ? <GlossButton label={RETRY} tone="light" size="sm" onPress={voice.retry} /> : null}
        </View>
      ) : null}
      <FlatList
        ref={listRef}
        data={rows}
        onContentSizeChange={scrollToFocus}
        onScrollToIndexFailed={(info) => {
          listRef.current?.scrollToOffset({ offset: info.averageItemLength * info.index, animated: false });
          setTimeout(() => listRef.current?.scrollToIndex({ index: info.index, viewPosition: 0.5 }), 100);
        }}
        keyExtractor={(item) => item.key}
        renderItem={renderRow}
        inverted
        style={styles.list}
        keyboardShouldPersistTaps="handled"
      />
      <View style={[styles.composer, { paddingBottom: insets.bottom + 12 }]}>
        <TextInput
          value={draft}
          onChangeText={(value) => {
            setDraft(value);
            if (!value.trim()) setDraftFromVoice(false);
          }}
          placeholder={voicePlaceholder[voice.status]}
          placeholderTextColor={color.mute}
          style={[type.body, styles.input]}
          multiline={false}
          accessibilityLabel={PLACEHOLDER}
        />
        <Pressable
          onPress={voice.toggle}
          disabled={voice.status === "sending"}
          accessibilityRole="button"
          accessibilityLabel={voice.status === "recording" ? STOP : RECORD}
          hitSlop={10}
          style={styles.mic}
        >
          <Feather name="mic" size={20} color={voice.status === "recording" ? color.red : color.mute} />
        </Pressable>
        <Pressable onPress={sendMessage} disabled={!canSend} accessibilityRole="button" accessibilityLabel={SEND}>
          <Gloss tone="acc" style={[styles.send, !canSend && styles.dim]}>
            <Feather name="send" size={20} color={color.onGloss} />
          </Gloss>
        </Pressable>
      </View>
      <MessageSheet
        message={chosen}
        author={chosenAuthor}
        onClose={() => setSheetId(undefined)}
        onTask={() => {
          if (!chosen) return;

          setSheetId(undefined);
          router.push({ pathname: "/new-task", params: { messageId: chosen.id } });
        }}
        onEvent={() => {
          if (!chosen) return;

          setSheetId(undefined);
          router.push({ pathname: "/new-event", params: { messageId: chosen.id } });
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  list: { flex: 1 },
  day: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 16, paddingVertical: 12 },
  rule: { flex: 1, height: 1, backgroundColor: color.line },
  dayText: { color: color.mute, letterSpacing: 1.5 },
  message: { flexDirection: "row", gap: 12, paddingHorizontal: 16, paddingVertical: 10 },
  focused: { backgroundColor: color.amber },
  column: { flex: 1, gap: 2 },
  tasks: { gap: 8, marginTop: 8 },
  head: { flexDirection: "row", alignItems: "center", gap: 8 },
  sender: type.senderLarge,
  clock: type.clock,
  more: { marginLeft: "auto" },
  moreOff: { opacity: 0.35 },
  body: type.message,
  dim: { opacity: 0.5 },
  composer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: color.line,
  },
  input: {
    flex: 1,
    height: 50,
    padding: 12,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
  },
  mic: { padding: 4 },
  spoken: { flexDirection: "row", alignItems: "center", gap: 3 },
  spokenText: { fontFamily: font.monoBold, fontSize: 11, letterSpacing: 1, color: color.purple },
  voiceError: { flexDirection: "row", alignItems: "center", gap: 12, paddingRight: 16 },
  send: { width: 50, height: 50 },
});
