import Feather from "@expo/vector-icons/Feather";
import { Pressable, StyleSheet, Text } from "react-native";
import type { IconName } from "./Gloss";
import { color, type } from "./theme";

export function LineButton(props: {
  label: string;
  onPress?: () => void;
  icon?: IconName;
  dashed?: boolean;
  disabled?: boolean;
}) {
  const tint = props.dashed ? color.mute : color.ink;

  return (
    <Pressable
      onPress={props.onPress}
      disabled={props.disabled}
      accessibilityRole="button"
      accessibilityLabel={props.label}
      style={({ pressed }) => [
        styles.button,
        props.dashed ? styles.dashed : styles.solid,
        pressed && styles.pressed,
        props.disabled && styles.disabled,
      ]}
    >
      {props.icon ? <Feather name={props.icon} size={16} color={tint} /> : null}
      <Text style={[type.button, { color: tint }]}>{props.label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { height: 50, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 0 },
  solid: { backgroundColor: color.white, borderWidth: 1.5, borderStyle: "solid", borderColor: color.ink },
  dashed: { backgroundColor: "transparent", borderWidth: 1.5, borderStyle: "dashed", borderColor: color.mute },
  pressed: { backgroundColor: color.line },
  disabled: { opacity: 0.45 },
});
