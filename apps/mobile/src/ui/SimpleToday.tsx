import Feather from "@expo/vector-icons/Feather";
import { useLiveQuery } from "@tanstack/react-db";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { setTaskDone } from "@/api";
import { useFamily } from "@/family";
import { useMember } from "@/me";
import type { Rows } from "@/sync/engine";
import { toLongDate } from "@/time";
import { toMyTasks } from "@/today";
import { Avatar } from "@/ui/Avatar";
import { InlineError } from "@/ui/Field";
import { Gloss, GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, toFontScale, toScaled, type } from "@/ui/theme";

const TITLE = "Hari ini";
const DISPLAY = "TAMPILAN";
const FROM = "TUGAS ANDA · DARI";
const EMPTY = "Belum ada urusan untuk Anda hari ini.";
const SENT = "Ditandai selesai.";
const DONE = "SELESAI";
const UNDO = "BATALKAN";
const FAILED = "Tugas belum ditandai selesai. Periksa internet, lalu coba lagi.";
const waitMs = 5000;

export function SimpleToday() {
  const member = useMember();
  const { collections } = useFamily();
  const { data: tasks } = useLiveQuery((q) => q.from({ t: collections.tasks }));
  const { data: members } = useLiveQuery((q) => q.from({ m: collections.members }));
  const { data: messages } = useLiveQuery((q) => q.from({ m: collections.messages }));
  const myId = member?.id ?? "";
  const scale = toFontScale(member?.fontSize);
  const [pendingId, setPendingId] = useState<string>();
  const [sentIds, setSentIds] = useState<string[]>([]);
  const [error, setError] = useState<string>();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const queued = useRef<Rows["tasks"] | undefined>(undefined);

  const send = async (task: Rows["tasks"]) => {
    const fail = () => {
      setError(FAILED);
      setSentIds((ids) => ids.filter((id) => id !== task.id));
    };

    try {
      const res = await setTaskDone(task.familyId, task.id, true);

      if (!res.ok) fail();
    } catch {
      fail();
    }
  };

  const clear = () => {
    clearTimeout(timer.current);
    timer.current = undefined;
    queued.current = undefined;
    setPendingId(undefined);
  };

  const finish = () => {
    const task = queued.current;

    clear();
    if (!task) return;

    setSentIds((ids) => [...ids, task.id]);
    void send(task);
  };

  const markDone = (task: Rows["tasks"]) => {
    setError(undefined);
    clearTimeout(timer.current);
    queued.current = task;
    setPendingId(task.id);
    timer.current = setTimeout(finish, waitMs);
  };

  // A tap on SELESAI is never lost. Leaving the screen sends it at once.
  useEffect(
    () => () => {
      const task = queued.current;

      clearTimeout(timer.current);
      queued.current = undefined;
      if (task) void send(task);
    },
    [],
  );

  const task = toMyTasks(tasks, myId).find((row) => !sentIds.includes(row.id));
  const creator = task ? members.find((row) => row.id === task.createdBy) : undefined;
  const message = task ? messages.find((row) => row.id === task.messageId) : undefined;
  const labelText = toScaled(type.label, scale);
  const titleText = toScaled(type.taskTitle, scale);
  const messageText = toScaled(type.taskMessage, scale);
  const buttonText = toScaled(type.taskButton, scale);
  const emptyLine = toScaled(type.emptyLine, scale);
  const noticeText = toScaled(type.notice, scale);

  return (
    <View style={styles.screen}>
      <Header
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
            {message ? <Text style={messageText}>{message.body}</Text> : null}
            <Pressable
              onPress={() => markDone(task)}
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
        ) : (
          <View style={styles.middle}>
            <Text style={[emptyLine, styles.emptyText]}>{EMPTY}</Text>
          </View>
        )}
      </ScrollView>
      {pendingId ? (
        <View style={styles.bar}>
          <Text style={[noticeText, styles.notice]}>{SENT}</Text>
          <GlossButton label={UNDO} tone="light" size="sm" icon="rotate-ccw" onPress={clear} />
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
  emptyText: { textAlign: "center" },
  notice: { flex: 1 },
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
