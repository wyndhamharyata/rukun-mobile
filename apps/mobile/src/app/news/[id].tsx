import Feather from "@expo/vector-icons/Feather";
import { eq, useLiveQuery } from "@tanstack/react-db";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { callApi, setTaskDone } from "@/api";
import { useFamily } from "@/family";
import { useMember } from "@/me";
import { toClock, toNewsDay } from "@/time";
import { Avatar } from "@/ui/Avatar";
import { InlineError } from "@/ui/Field";
import { Gloss, GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, toFontScale, toScaled, type } from "@/ui/theme";
import { UndoBar, useUndoDone } from "@/ui/UndoBar";

const TASK = "TUGAS ANDA";
const DONE = "SELESAI";
const REPLY = "BALAS";
const FROM = "Dari";
const FAILED = "Tugas belum ditandai selesai. Periksa internet, lalu coba lagi.";

export default function NewsMessage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { collections } = useFamily();
  const member = useMember();
  const myId = member?.id ?? "";
  const scale = toFontScale(member?.fontSize);
  const sentRead = useRef(0);
  const [error, setError] = useState<string>();

  const { data: messages } = useLiveQuery((q) => q.from({ m: collections.messages }).where(({ m }) => eq(m.id, id)));
  const { data: members } = useLiveQuery((q) => q.from({ m: collections.members }));
  const { data: tasks } = useLiveQuery((q) => q.from({ t: collections.tasks }));
  const { data: reads } = useLiveQuery((q) => q.from({ r: collections.reads }).where(({ r }) => eq(r.memberId, myId)));

  const message = messages[0];
  const readAt = message ? (reads.find((read) => read.roomId === message.roomId)?.readAt ?? 0) : 0;

  useEffect(() => {
    if (!message || !member) return;

    const isUnread = message.createdAt > readAt && message.createdAt > sentRead.current;

    if (!isUnread) return;

    sentRead.current = message.createdAt;
    void callApi(`/api/f/${member.familyId}/rooms/${message.roomId}/read`, {
      method: "POST",
      body: { readAt: message.createdAt },
    }).catch(() => {});
  }, [message, member, readAt]);

  const { pendingId, sentIds, markDone, undo } = useUndoDone(async (task) => {
    const ok = await setTaskDone(task.familyId, task.id, true).then(
      (res) => res.ok,
      () => false,
    );

    if (!ok) setError(FAILED);

    return ok;
  });

  if (!message || !member) {
    return (
      <View style={styles.screen}>
        <Header title="" connecting onBack={() => router.back()} />
      </View>
    );
  }

  const author = members.find((m) => m.id === message.memberId);
  const mine = tasks.filter((task) => task.messageId === message.id && task.assigneeId === myId);
  const labelText = toScaled(type.label, scale);
  const messageText = toScaled(type.messageBig, scale);
  const taskText = toScaled(type.heading, scale);
  const buttonText = toScaled(type.replyButton, scale);

  return (
    <View style={styles.screen}>
      <Header
        title={`${FROM} ${author?.name ?? ""}`}
        sub={`${toNewsDay(message.createdAt)}, ${toClock(message.createdAt)}`}
        onBack={() => router.back()}
      />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.message}>
          <Avatar initials={author?.initials ?? ""} color={author?.color ?? 0} size={34} />
          <Text style={[messageText, styles.messageText]}>{message.body}</Text>
        </View>
        {error ? <InlineError message={error} /> : null}
        {mine.map((task) => {
          const done = task.doneAt !== null || pendingId === task.id || sentIds.includes(task.id);

          return (
            <View key={task.id} style={styles.task}>
              <View style={styles.taskColumn}>
                <Text style={labelText}>{TASK}</Text>
                <Text style={[taskText, done && styles.taskDone]}>{task.title}</Text>
              </View>
              {done ? null : (
                <GlossButton
                  label={DONE}
                  tone="ok"
                  icon="check"
                  onPress={() => {
                    setError(undefined);
                    markDone(task);
                  }}
                />
              )}
            </View>
          );
        })}
      </ScrollView>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        <Pressable
          onPress={() => router.push({ pathname: "/reply/[id]", params: { id } })}
          accessibilityRole="button"
          accessibilityLabel={REPLY}
        >
          <Gloss tone="acc" style={styles.reply}>
            <Feather name="mic" size={22} color={color.onGloss} />
            <Text style={buttonText}>{REPLY}</Text>
          </Gloss>
        </Pressable>
      </View>
      {pendingId ? <UndoBar scale={scale} onUndo={undo} bottom={insets.bottom} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  body: { padding: 16, gap: 12 },
  message: { flexDirection: "row", gap: 12, padding: 16 },
  messageText: { flex: 1 },
  task: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
  },
  taskColumn: { flex: 1, gap: 4 },
  taskDone: { color: color.mute, textDecorationLine: "line-through" },
  bottom: { paddingHorizontal: 16 },
  reply: { height: 72 },
});
