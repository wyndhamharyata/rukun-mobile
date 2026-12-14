import { useLiveQuery } from "@tanstack/react-db";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { toDueOn, toDueTag, toTaskMeta } from "@/due";
import { useFamily } from "@/family";
import { setTaskDone } from "@/api";
import { useMe } from "@/me";
import { toDayLabel } from "@/time";
import { myTasks, tasksFromMe } from "@/today";
import { Avatar, RoomTag } from "@/ui/Avatar";
import { DueChip } from "@/ui/DueChip";
import { Header, LaterSearch } from "@/ui/Header";
import { CheckBox, TaskCard } from "@/ui/TaskCard";
import { SimpleToday } from "@/ui/SimpleToday";
import { color, font, type } from "@/ui/theme";

const TITLE = "Hari ini";
const EMPTY = "Belum ada urusan untuk Anda hari ini.";
const QUIET = "Tidak ada urusan lain untuk Anda hari ini.";

export default function Today() {
  const me = useMe();
  const member = typeof me === "object" && me !== null ? me : undefined;

  if (member?.display === "simple") return <SimpleToday />;

  return <Standar />;
}

function Standar() {
  const me = useMe();
  const { collections } = useFamily();
  const { data: tasks } = useLiveQuery((q) => q.from({ t: collections.tasks }));
  const { data: members } = useLiveQuery((q) => q.from({ m: collections.members }));
  const { data: rooms } = useLiveQuery((q) => q.from({ r: collections.rooms }));
  const member = typeof me === "object" && me !== null ? me : undefined;
  const myId = member?.id ?? "";
  const now = Date.now();
  const mine = myTasks(tasks, myId);
  const fromMe = tasksFromMe(tasks, myId, toDueOn(now));

  if (mine.length === 0 && fromMe.total === 0) {
    return (
      <View style={styles.screen}>
        <Header title={TITLE} sub={toDayLabel(now)} right={<LaterSearch />} />
        <View style={styles.body}>
          <Text style={styles.empty}>{EMPTY}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Header title={TITLE} sub={toDayLabel(now)} right={<LaterSearch />} />
      <ScrollView contentContainerStyle={styles.list}>
        {mine.map((task) => {
          const creator = members.find((m) => m.id === task.createdBy);
          const room = rooms.find((r) => r.id === task.roomId);

          return (
            <View key={task.id} style={styles.card}>
              <CheckBox
                done={false}
                label={task.title}
                size={30}
                onToggle={() => void setTaskDone(task.familyId, task.id, true).catch(() => {})}
              />
              <View style={styles.column}>
                <Text style={styles.title}>{task.title}</Text>
                {creator && room ? (
                  <View style={styles.line}>
                    <Avatar initials={creator.initials} color={creator.color} size={16} />
                    <Text style={type.small}>Dari {creator.name} di</Text>
                    <RoomTag color={room.color} size={16} />
                    <Text style={type.small}>{room.name}</Text>
                  </View>
                ) : null}
                <DueChip tag={toDueTag(task.dueOn, now)} />
              </View>
            </View>
          );
        })}
        {mine.length > 0 ? <Text style={styles.quiet}>{QUIET}</Text> : null}
        {fromMe.total > 0 ? (
          <View style={styles.summary}>
            <Text style={[type.label, styles.summaryLabel]}>TUGAS DARI SAYA</Text>
            <View style={styles.score}>
              <Text style={styles.scoreText}>
                {fromMe.done}/{fromMe.total}
              </Text>
              <Text style={styles.done}>SELESAI</Text>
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
              onToggle={() => void setTaskDone(task.familyId, task.id, task.doneAt === null).catch(() => {})}
            />
          );
        })}
      </ScrollView>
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
  title: { fontFamily: font.textSemi, fontSize: 18, color: color.ink },
  line: { flexDirection: "row", alignItems: "center", gap: 6 },
  quiet: { ...type.body, color: color.mute, textAlign: "center", marginTop: 24 },
  summary: { backgroundColor: color.nav, padding: 16, gap: 10 },
  summaryLabel: { color: color.line },
  score: { flexDirection: "row", alignItems: "baseline", gap: 10 },
  scoreText: { fontFamily: font.monoBold, fontSize: 34, color: color.ok },
  done: { fontFamily: font.monoBold, fontSize: 14, letterSpacing: 1.5, color: color.white },
  bars: { flexDirection: "row", gap: 4 },
  bar: { flex: 1, height: 6 },
  barDone: { backgroundColor: color.ok },
  barRest: { backgroundColor: color.navActive },
});
