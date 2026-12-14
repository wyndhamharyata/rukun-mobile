import Feather from "@expo/vector-icons/Feather";
import { useLiveQuery } from "@tanstack/react-db";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { setTaskDone } from "@/api";
import { useFamily } from "@/family";
import { useMe } from "@/me";
import type { Rows } from "@/sync/engine";
import { toLongDate } from "@/time";
import { myTasks } from "@/today";
import { Avatar } from "@/ui/Avatar";
import { Gloss, GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, font, fontScales, type } from "@/ui/theme";

const TITLE = "Hari ini";
const EMPTY = "Belum ada urusan untuk Anda hari ini.";
const SENT = "Ditandai selesai.";
const WAIT_MS = 5000;

/** 11S: one task at a time, with a five second undo before it is sent. */
export function SimpleToday() {
  const me = useMe();
  const { collections } = useFamily();
  const { data: tasks } = useLiveQuery((q) => q.from({ t: collections.tasks }));
  const { data: members } = useLiveQuery((q) => q.from({ m: collections.members }));
  const { data: messages } = useLiveQuery((q) => q.from({ m: collections.messages }));
  const member = typeof me === "object" && me !== null ? me : undefined;
  const myId = member?.id ?? "";
  const s = fontScales[member?.fontSize ?? 1];
  const [pendingId, setPendingId] = useState<string>();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const queued = useRef<Rows["tasks"] | undefined>(undefined);

  const send = (task: Rows["tasks"]) => void setTaskDone(task.familyId, task.id, true).catch(() => {});

  const clear = () => {
    clearTimeout(timer.current);
    timer.current = undefined;
    queued.current = undefined;
    setPendingId(undefined);
  };

  const finish = () => {
    const task = queued.current;

    clear();
    if (task) send(task);
  };

  const markDone = (task: Rows["tasks"]) => {
    const previous = queued.current;

    clearTimeout(timer.current);
    if (previous) send(previous);
    queued.current = task;
    setPendingId(task.id);
    timer.current = setTimeout(finish, WAIT_MS);
  };

  // A tap on SELESAI is never lost: leaving the screen sends it at once.
  useEffect(
    () => () => {
      const task = queued.current;

      clearTimeout(timer.current);
      queued.current = undefined;
      if (task) send(task);
    },
    [],
  );

  const task = myTasks(tasks, myId).find((row) => row.id !== pendingId);
  const creator = task ? members.find((row) => row.id === task.createdBy) : undefined;
  const message = task ? messages.find((row) => row.id === task.messageId) : undefined;

  return (
    <View style={styles.screen}>
      <Header
        title={TITLE}
        sub={toLongDate(Date.now())}
        right={<GlossButton label="TAMPILAN" tone="light" size="sm" onPress={() => router.push("/display")} />}
      />
      <ScrollView contentContainerStyle={styles.body}>
        {task ? (
          <View style={styles.card}>
            <View style={styles.line}>
              {creator ? <Avatar initials={creator.initials} color={creator.color} size={18} /> : null}
              <Text style={[type.label, { fontSize: 11 * s }]}>TUGAS ANDA · DARI {creator?.name}</Text>
            </View>
            <Text style={{ fontFamily: font.textBold, fontSize: 30 * s, lineHeight: 30 * 1.25 * s, color: color.ink }}>
              {task.title}
            </Text>
            {message ? (
              <Text style={{ fontFamily: font.text, fontSize: 20 * s, lineHeight: 20 * 1.4 * s, color: color.ink }}>
                {message.body}
              </Text>
            ) : null}
            <Pressable onPress={() => markDone(task)} accessibilityRole="button" accessibilityLabel="SELESAI">
              <Gloss tone="ok" radius={6} style={styles.done}>
                <Feather name="check" size={26} color={color.onGloss} />
                <Text style={[type.button, { fontSize: 22 * s, lineHeight: 26 * s, letterSpacing: 3 }]}>SELESAI</Text>
              </Gloss>
            </Pressable>
          </View>
        ) : (
          <View style={styles.middle}>
            <Text style={[type.body, { fontSize: 18 * s, color: color.mute, textAlign: "center" }]}>{EMPTY}</Text>
          </View>
        )}
      </ScrollView>
      {pendingId ? (
        <View style={styles.bar}>
          <Text style={{ flex: 1, fontFamily: font.text, fontSize: 18 * s, color: color.white }}>{SENT}</Text>
          <GlossButton label="BATALKAN" tone="light" size="sm" icon="rotate-ccw" onPress={clear} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  body: { flexGrow: 1, padding: 16 },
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
  bar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: color.nav,
    padding: 16,
  },
});
