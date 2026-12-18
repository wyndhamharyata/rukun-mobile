import Feather from "@expo/vector-icons/Feather";
import { useLiveQuery } from "@tanstack/react-db";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { setTaskDone } from "@/api";
import { useConnected, useFamily } from "@/family";
import { useMember } from "@/me";
import { toLongDate } from "@/time";
import { toDueOn } from "@/due";
import { toEventDay, toEventReason, toUpcomingEvents } from "@/events";
import { toMyTasks } from "@/today";
import { Avatar } from "@/ui/Avatar";
import { CalendarTile } from "@/ui/EventCard";
import { InlineError } from "@/ui/Field";
import { Gloss, GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, toFontScale, toScaled, type } from "@/ui/theme";
import { UndoBar, useUndoDone } from "@/ui/UndoBar";

const TITLE = "Hari ini";
const DISPLAY = "TAMPILAN";
const FROM = "TUGAS ANDA · DARI";
const EMPTY = "Belum ada urusan untuk Anda hari ini.";
const DONE = "SELESAI";
const FAILED = "Tugas belum ditandai selesai. Periksa internet, lalu coba lagi.";

export function SimpleToday() {
  const member = useMember();
  const { collections } = useFamily();
  const connected = useConnected();
  const { data: tasks } = useLiveQuery((q) => q.from({ t: collections.tasks }));
  const { data: members } = useLiveQuery((q) => q.from({ m: collections.members }));
  const { data: events } = useLiveQuery((q) => q.from({ e: collections.events }));
  const myId = member?.id ?? "";
  const scale = toFontScale(member?.fontSize);
  const [error, setError] = useState<string>();
  const { pendingId, sentIds, markDone, undo } = useUndoDone(async (task) => {
    const ok = await setTaskDone(task.familyId, task.id, true).then(
      (res) => res.ok,
      () => false,
    );

    if (!ok) setError(FAILED);

    return ok;
  });

  const task = toMyTasks(tasks, myId).find((row) => !sentIds.includes(row.id));
  const creator = task ? members.find((row) => row.id === task.createdBy) : undefined;
  const reason = events
    .filter((event) => event.messageId === task?.messageId)
    .sort((a, b) => a.startsOn.localeCompare(b.startsOn))[0];
  const next = toUpcomingEvents(events, toDueOn(Date.now()))[0];
  const labelText = toScaled(type.label, scale);
  const titleText = toScaled(type.taskTitle, scale);
  const buttonText = toScaled(type.taskButton, scale);
  const emptyLine = toScaled(type.emptyLine, scale);
  const reasonText = toScaled(type.taskMessage, scale);
  const eventTitle = toScaled(type.heading, scale);
  const eventDay = toScaled(type.lead, scale);

  return (
    <View style={styles.screen}>
      <Header
        connecting={!connected}
        title={TITLE}
        sub={toLongDate(Date.now())}
        right={<GlossButton label={DISPLAY} tone="light" size="sm" onPress={() => router.push("/display")} />}
      />
      <ScrollView contentContainerStyle={styles.body}>
        {error ? <InlineError message={error} /> : null}
        {task ? (
          <View style={styles.card}>
            <View style={styles.line}>
              {creator ? <Avatar initials={creator.initials} color={creator.color} size={18} /> : null}
              <Text style={labelText}>{`${FROM} ${creator?.name}`}</Text>
            </View>
            <Text style={titleText}>{task.title}</Text>
            {reason ? <Text style={reasonText}>{toEventReason(reason)}</Text> : null}
            <Pressable
              onPress={() => {
                setError(undefined);
                markDone(task);
              }}
              disabled={pendingId !== undefined}
              accessibilityRole="button"
              accessibilityLabel={DONE}
              accessibilityState={{ disabled: pendingId !== undefined }}
            >
              <Gloss tone="ok" radius={6} style={styles.done}>
                <Feather name="check" size={26} color={color.onGloss} />
                <Text style={buttonText}>{DONE}</Text>
              </Gloss>
            </Pressable>
          </View>
        ) : null}
        {next ? (
          <Pressable
            onPress={() => router.push({ pathname: "/event/[id]", params: { id: next.id } })}
            accessibilityRole="button"
            accessibilityLabel={next.title}
            style={styles.event}
          >
            <CalendarTile startsOn={next.startsOn} size={76} />
            <View style={styles.eventColumn}>
              <Text style={eventTitle}>{next.title}</Text>
              <Text style={eventDay}>{toEventDay(next)}</Text>
            </View>
          </Pressable>
        ) : null}
        {!task && !next ? (
          <View style={styles.middle}>
            {connected ? <Text style={[emptyLine, styles.emptyText]}>{EMPTY}</Text> : null}
          </View>
        ) : null}
      </ScrollView>
      {pendingId ? <UndoBar scale={scale} onUndo={undo} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  body: { flexGrow: 1, padding: 16, gap: 16 },
  card: {
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    padding: 20,
    gap: 12,
  },
  line: { flexDirection: "row", alignItems: "center", gap: 8 },
  done: { height: 72 },
  middle: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 32 },
  emptyText: { textAlign: "center" },
  event: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    padding: 16,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
  },
  eventColumn: { flex: 1, gap: 4 },
});
