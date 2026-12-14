import Feather from "@expo/vector-icons/Feather";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Avatar } from "./Avatar";
import { Gloss } from "./Gloss";
import { color, font, type } from "./theme";

/** 09 and 14: a check box, the title, one meta line and the assignee's tile. */
export function TaskCard(props: {
  title: string;
  meta: string;
  done: boolean;
  assignee?: { initials: string; color: number };
  onToggle?: () => void;
}) {
  return (
    <View style={styles.card}>
      <CheckBox done={props.done} label={props.title} onToggle={props.onToggle} />
      <View style={styles.column}>
        <Text style={[type.name, styles.title, props.done && styles.doneTitle]}>{props.title}</Text>
        <Text style={styles.meta}>{props.meta}</Text>
      </View>
      {props.assignee ? <Avatar initials={props.assignee.initials} color={props.assignee.color} size={28} /> : null}
    </View>
  );
}

export function CheckBox(props: { done: boolean; label: string; onToggle?: () => void; size?: number }) {
  const size = props.size ?? 26;
  const box = props.done ? (
    <Gloss tone="ok" radius={5} style={{ width: size, height: size }}>
      <Feather name="check" size={size * 0.65} color={color.white} />
    </Gloss>
  ) : (
    <View style={[styles.empty, { width: size, height: size }]} />
  );

  return (
    <Pressable
      onPress={props.onToggle}
      disabled={!props.onToggle}
      hitSlop={10}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: props.done, disabled: !props.onToggle }}
      accessibilityLabel={props.label}
    >
      {box}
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
  doneTitle: { color: color.mute, textDecorationLine: "line-through" },
  meta: { fontFamily: font.mono, fontSize: 12, letterSpacing: 1, color: color.mute },
  empty: { borderRadius: 5, borderWidth: 1.5, borderColor: color.line, backgroundColor: color.bg },
});
