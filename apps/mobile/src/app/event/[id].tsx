import Feather from "@expo/vector-icons/Feather";
import { eq, useLiveQuery } from "@tanstack/react-db";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { setTaskDone } from "@/api";
import { toDueOn } from "@/due";
import { toDaysAway } from "@/events";
import { useFamily } from "@/family";
import { useMember } from "@/me";
import type { Rows } from "@/sync/engine";
import { CalendarTile } from "@/ui/EventCard";
import { InlineError } from "@/ui/Field";
import { Header } from "@/ui/Header";
import { CheckBox } from "@/ui/TaskCard";
import { color, font, toFontScale, toScaled, type } from "@/ui/theme";

const TITLE = "Acara berikutnya";
const TASK = "TUGAS ANDA";
const FAILED = "Tugas belum ditandai selesai. Periksa internet, lalu coba lagi.";

/** 15S: one event large, its time, its place, and my tasks from the same message. */
export default function EventDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { collections } = useFamily();
  const member = useMember();
  const scale = toFontScale(member?.fontSize);
  const [error, setError] = useState<string>();

  const { data: events } = useLiveQuery((q) => q.from({ e: collections.events }).where(({ e }) => eq(e.id, id)));
  const { data: tasks } = useLiveQuery((q) => q.from({ t: collections.tasks }));

  const event = events[0];

  if (!event || !member) {
    return (
      <View style={styles.screen}>
        <Header title={TITLE} connecting onBack={() => router.back()} />
      </View>
    );
  }

  const mine = tasks.filter((task) => task.messageId === event.messageId && task.assigneeId === member.id);
  const titleText = toScaled(type.display, scale);
  const placeText = toScaled(type.heading, scale);
  const taskText = toScaled(type.lead, scale);

  const toggle = async (task: Rows["tasks"]) => {
    setError(undefined);

    const ok = await setTaskDone(task.familyId, task.id, task.doneAt === null).then(
      (res) => res.ok,
      () => false,
    );

    if (!ok) setError(FAILED);
  };

  return (
    <View style={styles.screen}>
      <Header title={TITLE} sub={toDaysAway(event.startsOn, toDueOn(Date.now()))} onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={titleText}>{event.title}</Text>
        <View style={styles.when}>
          <CalendarTile startsOn={event.startsOn} size={110} longDay />
          {event.startsAt ? (
            <View style={styles.clock}>
              <Text style={styles.clockText} adjustsFontSizeToFit numberOfLines={1}>
                {event.startsAt.replace(":", ".")}
              </Text>
            </View>
          ) : null}
        </View>
        {event.place ? (
          <View style={styles.card}>
            <Feather name="map-pin" size={26} color={color.red} />
            <Text style={[placeText, styles.grow]}>{event.place}</Text>
          </View>
        ) : null}
        {error ? <InlineError message={error} /> : null}
        {mine.map((task) => (
          <View key={task.id} style={styles.card}>
            <CheckBox done={task.doneAt !== null} label={task.title} size={34} onToggle={() => void toggle(task)} />
            <View style={styles.grow}>
              <Text style={type.label}>{TASK}</Text>
              <Text style={[taskText, task.doneAt !== null && styles.done]}>{task.title}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  body: { padding: 16, gap: 16 },
  when: { flexDirection: "row", gap: 12 },
  clock: { flex: 1, backgroundColor: color.nav, alignItems: "center", justifyContent: "center", paddingHorizontal: 12 },
  clockText: { fontFamily: font.monoBold, fontSize: 56, color: color.acc },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
  },
  grow: { flex: 1 },
  done: { color: color.mute, textDecorationLine: "line-through" },
});
