import { Pressable, StyleSheet, Text, View } from "react-native";
import { toEventMeta, toEventTile } from "@/events";
import { LONG_DAYS } from "@/time";
import type { Rows } from "@/sync/engine";
import { color, font, type } from "./theme";

/** Hi-fi 06 calendar tile: the month on red, the day large, the weekday small. */
export function CalendarTile(props: { startsOn: string; size?: number; longDay?: boolean }) {
  const size = props.size ?? 52;
  const tile = toEventTile(props.startsOn);

  return (
    <View style={[styles.tile, { width: size }]}>
      <Text style={[styles.month, { fontSize: size * 0.2 }]}>{tile.month}</Text>
      <Text style={[styles.day, { fontSize: size * 0.42, lineHeight: size * 0.5 }]}>{tile.day}</Text>
      <Text style={[styles.weekday, { fontSize: size * 0.18 }]}>
        {props.longDay ? LONG_DAYS[new Date(`${props.startsOn}T12:00:00`).getDay()].toUpperCase() : tile.weekday}
      </Text>
    </View>
  );
}

/** Hi-fi 09, 11 and 14: the tile, the title, and SAB 11.00 · RUMAH BAPAK. */
export function EventCard(props: { event: Rows["events"]; onPress?: () => void }) {
  return (
    <Pressable
      onPress={props.onPress}
      disabled={!props.onPress}
      accessibilityRole="button"
      accessibilityLabel={props.event.title}
      style={styles.card}
    >
      <CalendarTile startsOn={props.event.startsOn} />
      <View style={styles.column}>
        <Text style={[type.name, styles.title]}>{props.event.title}</Text>
        <Text style={styles.meta}>{toEventMeta(props.event)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
  },
  column: { flex: 1, gap: 2 },
  title: { fontFamily: font.textSemi, fontSize: 16 },
  meta: { fontFamily: font.mono, fontSize: 12, letterSpacing: 1, color: color.mute },
  tile: {
    alignItems: "center",
    overflow: "hidden",
    borderRadius: 4,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.white,
    paddingBottom: 3,
  },
  month: {
    alignSelf: "stretch",
    textAlign: "center",
    fontFamily: font.monoBold,
    color: color.white,
    backgroundColor: color.red,
    paddingVertical: 1,
  },
  day: { fontFamily: font.textBold, color: color.ink },
  weekday: { fontFamily: font.mono, color: color.mute, letterSpacing: 1 },
});
