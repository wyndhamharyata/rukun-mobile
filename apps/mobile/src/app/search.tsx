import Feather from "@expo/vector-icons/Feather";
import { useLiveQuery } from "@tanstack/react-db";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { callApi } from "@/api";
import { useFamily } from "@/family";
import { useMember } from "@/me";
import { toDayLabel, toClock } from "@/time";
import { Avatar } from "@/ui/Avatar";
import { EventCard } from "@/ui/EventCard";
import { InlineError } from "@/ui/Field";
import { Header } from "@/ui/Header";
import { CheckBox } from "@/ui/TaskCard";
import { color, font, type } from "@/ui/theme";

const TITLE = "Cari";
const FIELD = "Kata kunci";
const CLEAR = "Hapus kata kunci";
const EMPTY = "Tidak ada hasil.";
const FAILED = "Pencarian gagal. Periksa internet, lalu coba lagi.";
const DONE = "SELESAI";
const filters = [
  { key: "all", label: "SEMUA" },
  { key: "event", label: "ACARA" },
  { key: "task", label: "TUGAS" },
] as const;
const waitMs = 300;

type Hit = { kind: "event" | "message" | "task"; id: string; messageId: string; roomId: string };

/** Hi-fi 15: the keyword in yellow. */
function Marked(props: { text: string; query: string; style: object }) {
  const at = props.text.toLowerCase().indexOf(props.query.toLowerCase());

  if (!props.query || at < 0) return <Text style={props.style}>{props.text}</Text>;

  const end = at + props.query.length;

  return (
    <Text style={props.style}>
      {props.text.slice(0, at)}
      <Text style={styles.mark}>{props.text.slice(at, end)}</Text>
      {props.text.slice(end)}
    </Text>
  );
}

/** 9.1b: keyword, SEMUA / ACARA / TUGAS, and results that open their message in its room. */
export default function Search() {
  const { collections } = useFamily();
  const member = useMember();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all");
  const [hits, setHits] = useState<Hit[]>();
  const [error, setError] = useState<string>();
  const { data: messages } = useLiveQuery((q) => q.from({ m: collections.messages }));
  const { data: tasks } = useLiveQuery((q) => q.from({ t: collections.tasks }));
  const { data: events } = useLiveQuery((q) => q.from({ e: collections.events }));
  const { data: members } = useLiveQuery((q) => q.from({ m: collections.members }));
  const trimmed = query.trim();

  useEffect(() => {
    if (trimmed.length < 2 || !member) {
      setHits(undefined);
      return;
    }

    let live = true;
    const timer = setTimeout(() => {
      const params = new URLSearchParams({ q: trimmed, type: filter });

      callApi(`/api/f/${member.familyId}/search?${params}`)
        .then(async (res) => {
          if (!res.ok) throw new Error(`search ${res.status}`);

          const body = (await res.json()) as { hits: Hit[] };

          if (live) {
            setHits(body.hits);
            setError(undefined);
          }
        })
        .catch(() => live && setError(FAILED));
    }, waitMs);

    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [trimmed, filter, member]);

  const open = (hit: Hit) =>
    router.push({ pathname: "/room/[id]", params: { id: hit.roomId, message: hit.messageId } });

  const renderHit = (hit: Hit) => {
    if (hit.kind === "event") {
      const event = events.find((row) => row.id === hit.id);

      return event ? <EventCard key={hit.id} event={event} onPress={() => open(hit)} /> : null;
    }

    if (hit.kind === "message") {
      const message = messages.find((row) => row.id === hit.id);
      const author = members.find((row) => row.id === message?.memberId);

      if (!message) return null;

      return (
        <Pressable
          key={hit.id}
          onPress={() => open(hit)}
          accessibilityRole="button"
          accessibilityLabel={message.body}
          style={styles.card}
        >
          <View style={styles.line}>
            {author ? <Avatar initials={author.initials} color={author.color} size={16} /> : null}
            <Text style={styles.meta}>
              {`${author?.name ?? ""} · ${toDayLabel(message.createdAt)} ${toClock(message.createdAt)}`.toUpperCase()}
            </Text>
          </View>
          <Marked text={message.body} query={trimmed} style={type.body} />
        </Pressable>
      );
    }

    const task = tasks.find((row) => row.id === hit.id);
    const assignee = members.find((row) => row.id === task?.assigneeId);

    if (!task) return null;

    return (
      <Pressable
        key={hit.id}
        onPress={() => open(hit)}
        accessibilityRole="button"
        accessibilityLabel={task.title}
        style={[styles.card, styles.task]}
      >
        <CheckBox done={task.doneAt !== null} label={task.title} />
        <View style={styles.grow}>
          <Text style={styles.meta}>
            {[assignee?.name.toUpperCase(), task.doneAt !== null ? DONE : undefined].filter(Boolean).join(" · ")}
          </Text>
          <Marked text={task.title} query={trimmed} style={type.body} />
        </View>
      </Pressable>
    );
  };

  return (
    <View style={styles.screen}>
      <Header title={TITLE} onBack={() => router.back()} />
      <View style={styles.top}>
        <View style={styles.field}>
          <Feather name="search" size={20} color={color.ink} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            autoFocus
            returnKeyType="search"
            accessibilityLabel={FIELD}
            style={[type.body, styles.input]}
          />
          {query ? (
            <Pressable onPress={() => setQuery("")} accessibilityRole="button" accessibilityLabel={CLEAR} hitSlop={10}>
              <Feather name="x" size={20} color={color.mute} />
            </Pressable>
          ) : null}
        </View>
        <View style={styles.filters}>
          {filters.map((item) => {
            const selected = item.key === filter;

            return (
              <Pressable
                key={item.key}
                onPress={() => setFilter(item.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                accessibilityLabel={item.label}
                style={[styles.chip, selected && styles.chipOn]}
              >
                <Text style={[styles.chipText, selected && styles.chipTextOn]}>
                  {selected && hits ? `${item.label} · ${hits.length}` : item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <ScrollView contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled">
        {error ? <InlineError message={error} /> : null}
        {hits?.length === 0 ? <Text style={styles.empty}>{EMPTY}</Text> : null}
        {hits?.map(renderHit)}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  top: { padding: 16, gap: 12 },
  field: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    height: 52,
    paddingHorizontal: 14,
    backgroundColor: color.card,
    borderWidth: 1.5,
    borderColor: color.acc,
  },
  input: { flex: 1, paddingVertical: 0 },
  filters: { flexDirection: "row", gap: 8 },
  chip: {
    flex: 1,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: color.ink,
    backgroundColor: color.card,
  },
  chipOn: { backgroundColor: color.nav, borderColor: color.nav },
  chipText: { fontFamily: font.monoBold, fontSize: 12, letterSpacing: 1, color: color.ink },
  chipTextOn: { color: color.white },
  list: { paddingHorizontal: 16, paddingBottom: 24, gap: 12 },
  card: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line, padding: 14, gap: 6 },
  task: { flexDirection: "row", alignItems: "center", gap: 12 },
  line: { flexDirection: "row", alignItems: "center", gap: 8 },
  meta: { fontFamily: font.mono, fontSize: 12, letterSpacing: 1, color: color.mute },
  mark: { backgroundColor: color.amber },
  grow: { flex: 1, gap: 2 },
  empty: { ...type.body, color: color.mute, textAlign: "center", marginTop: 32 },
});
