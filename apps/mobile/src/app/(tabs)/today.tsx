import { useLiveQuery } from "@tanstack/react-db";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { setTaskDone } from "@/api";
import { toDueOn, toDueTag, toTaskMeta } from "@/due";
import { toUpcomingEvents } from "@/events";
import { useConnected, useFamily } from "@/family";
import { useMember } from "@/me";
import type { Rows } from "@/sync/engine";
import { toDayLabel } from "@/time";
import { toMyTasks, toTasksFromMe } from "@/today";
import { Avatar, RoomTag } from "@/ui/Avatar";
import { DueChip } from "@/ui/DueChip";
import { EventCard } from "@/ui/EventCard";
import { InlineError } from "@/ui/Field";
import { Header, SearchButton } from "@/ui/Header";
import { CheckBox, TaskCard } from "@/ui/TaskCard";
import { SimpleToday } from "@/ui/SimpleToday";
import { color, toFontScale, type } from "@/ui/theme";
import { UndoBar, useUndoDone } from "@/ui/UndoBar";

const TITLE = "Hari ini";
const EMPTY = "Belum ada urusan untuk Anda hari ini.";
const QUIET = "Tidak ada urusan lain untuk Anda hari ini.";
const FROM = "Dari";
const IN = "di";
const MINE = "TUGAS DARI SAYA";
const UPCOMING = "AKAN DATANG";
const DONE = "SELESAI";
const FAILED = "Tugas belum ditandai selesai. Periksa internet, lalu coba lagi.";

export default function Today() {
  const member = useMember();

  if (member?.display === "simple") return <SimpleToday />;

  return <Standard />;
}

function Standard() {
  const { collections } = useFamily();
  const connected = useConnected();
  const { data: tasks } = useLiveQuery((q) => q.from({ t: collections.tasks }));
  const { data: members } = useLiveQuery((q) => q.from({ m: collections.members }));
  const { data: rooms } = useLiveQuery((q) => q.from({ r: collections.rooms }));
  const { data: events } = useLiveQuery((q) => q.from({ e: collections.events }));
  const member = useMember();
  const myId = member?.id ?? "";
  const now = Date.now();
  const today = toDueOn(now);
  const mine = toMyTasks(tasks, myId);
  const fromMe = toTasksFromMe(tasks, myId, today);
  const [error, setError] = useState<string>();

  const setDone = async (task: Rows["tasks"], done: boolean) => {
    setError(undefined);

    const ok = await setTaskDone(task.familyId, task.id, done).then(
      (res) => res.ok,
      () => false,
    );

    if (!ok) setError(FAILED);

    return ok;
  };
  const { pendingId, sentIds, markDone, undo } = useUndoDone((task) => setDone(task, true));

  const renderMine = (task: Rows["tasks"]) => {
    const creator = members.find((m) => m.id === task.createdBy);
    const room = rooms.find((r) => r.id === task.roomId);
    const isPending = pendingId === task.id;

    return (
      <View key={task.id} style={styles.card}>
        <CheckBox
          done={isPending || sentIds.includes(task.id)}
          label={task.title}
          size={30}
          onToggle={() => (isPending ? undo() : markDone(task))}
        />
        <View style={styles.column}>
          <Text style={styles.title}>{task.title}</Text>
          {creator && room ? (
            <View style={styles.line}>
              <Avatar initials={creator.initials} color={creator.color} size={16} />
              <Text style={type.small}>{`${FROM} ${creator.name} ${IN}`}</Text>
              <RoomTag color={room.color} size={16} />
              <Text style={type.small}>{room.name}</Text>
            </View>
          ) : null}
          <DueChip tag={toDueTag(task.dueOn, now)} />
        </View>
      </View>
    );
  };
  const upcoming = mine.filter((task) => task.dueOn > today);
  const soon = toUpcomingEvents(events, today);

  if (mine.length === 0 && fromMe.total === 0 && soon.length === 0) {
    return (
      <View style={styles.screen}>
        <Header title={TITLE} sub={toDayLabel(now)} connecting={!connected} right={<SearchButton />} />
        <View style={styles.body}>{connected ? <Text style={styles.empty}>{EMPTY}</Text> : null}</View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Header title={TITLE} sub={toDayLabel(now)} connecting={!connected} right={<SearchButton />} />
      <ScrollView contentContainerStyle={styles.list}>
        {error ? <InlineError message={error} /> : null}
        {mine.filter((task) => task.dueOn <= today).map(renderMine)}
        {upcoming.length + soon.length > 0 ? <Text style={[type.label, styles.upcoming]}>{UPCOMING}</Text> : null}
        {soon.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            onPress={() => router.push({ pathname: "/event/[id]", params: { id: event.id } })}
          />
        ))}
        {upcoming.map(renderMine)}
        {mine.length > 0 ? <Text style={styles.quiet}>{QUIET}</Text> : null}
        {fromMe.total > 0 ? (
          <View style={styles.summary}>
            <Text style={[type.label, styles.summaryLabel]}>{MINE}</Text>
            <View style={styles.score}>
              <Text style={styles.scoreText}>
                {fromMe.done}/{fromMe.total}
              </Text>
              <Text style={styles.done}>{DONE}</Text>
            </View>
            <View style={styles.bars}>
              {Array.from({ length: fromMe.total }, (_, index) => (
                <View key={index} style={[styles.bar, index < fromMe.done ? styles.barDone : styles.barRest]} />
              ))}
            </View>
          </View>
        ) : null}
        {fromMe.list.map((task) => {
          const assignee = members.find((m) => m.id === task.assigneeId);

          return (
            <TaskCard
              key={task.id}
              title={task.title}
              meta={toTaskMeta(task, assignee, now)}
              done={task.doneAt !== null}
              assignee={assignee}
              onToggle={() => void setDone(task, task.doneAt === null)}
            />
          );
        })}
      </ScrollView>
      {pendingId ? <UndoBar scale={toFontScale(member?.fontSize)} onUndo={undo} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  body: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 32 },
  list: { padding: 16, gap: 12 },
  empty: { ...type.body, color: color.mute, textAlign: "center" },
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 16,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
  },
  column: { flex: 1, gap: 6 },
  title: type.rowTitle,
  line: { flexDirection: "row", alignItems: "center", gap: 6 },
  quiet: { ...type.body, color: color.mute, textAlign: "center", marginTop: 24 },
  upcoming: { marginTop: 12 },
  summary: { backgroundColor: color.nav, padding: 16, gap: 10 },
  summaryLabel: { color: color.line },
  score: { flexDirection: "row", alignItems: "baseline", gap: 10 },
  scoreText: type.score,
  done: type.scoreLabel,
  bars: { flexDirection: "row", gap: 4 },
  bar: { flex: 1, height: 6 },
  barDone: { backgroundColor: color.ok },
  barRest: { backgroundColor: color.navActive },
});
