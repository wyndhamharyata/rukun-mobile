import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { Rows } from "@/sync/engine";
import { GlossButton } from "./Gloss";
import { color, toScaled, type } from "./theme";

const SENT = "Ditandai selesai.";
const UNDO = "BATALKAN";
const waitMs = 5000;

/** SELESAI waits 5 s for BATALKAN. A new tap or leaving the screen sends the waiting one at once. */
export function useUndoDone(send: (task: Rows["tasks"]) => Promise<boolean>) {
  const [pendingId, setPendingId] = useState<string>();
  const [sentIds, setSentIds] = useState<string[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const queued = useRef<Rows["tasks"] | undefined>(undefined);
  const sendRef = useRef(send);

  sendRef.current = send;

  const undo = () => {
    clearTimeout(timer.current);
    queued.current = undefined;
    setPendingId(undefined);
  };

  const flush = () => {
    const task = queued.current;

    undo();
    if (!task) return;

    setSentIds((ids) => [...ids, task.id]);
    void sendRef.current(task).then((ok) => {
      if (!ok) setSentIds((ids) => ids.filter((id) => id !== task.id));
    });
  };

  const markDone = (task: Rows["tasks"]) => {
    flush();
    queued.current = task;
    setPendingId(task.id);
    timer.current = setTimeout(flush, waitMs);
  };

  useEffect(
    () => () => {
      const task = queued.current;

      clearTimeout(timer.current);
      queued.current = undefined;
      if (task) void sendRef.current(task);
    },
    [],
  );

  return { pendingId, sentIds, markDone, undo };
}

export function UndoBar(props: { scale: number; onUndo: () => void; bottom?: number }) {
  return (
    <View style={[styles.bar, { paddingBottom: 16 + (props.bottom ?? 0) }]}>
      <Text style={[toScaled(type.notice, props.scale), styles.notice]}>{SENT}</Text>
      <GlossButton label={UNDO} tone="light" size="sm" icon="rotate-ccw" onPress={props.onUndo} />
    </View>
  );
}

const styles = StyleSheet.create({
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
