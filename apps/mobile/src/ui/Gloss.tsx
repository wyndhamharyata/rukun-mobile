import Feather from "@expo/vector-icons/Feather";
import type { ComponentProps, ReactNode } from "react";
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { color, type } from "./theme";

export type Tone = "acc" | "ok" | "light" | "red";
export type IconName = ComponentProps<typeof Feather>["name"];

const tones: Record<Tone, { hi: string; lo: string; edge: string }> = {
  acc: { hi: "#FF9466", lo: "#F2561B", edge: "#C94412" },
  ok: { hi: "#7ACB86", lo: "#3FA650", edge: "#2E8A3E" },
  light: { hi: "#FFFFFF", lo: "#E9E9E6", edge: "#BDBDB8" },
  red: { hi: "#EE8A82", lo: "#D9453B", edge: "#B3352C" },
};

/** The hi-fi gloss: a lighter top half over the base colour, a darker edge, raised when idle, flat when pressed. */
export function Gloss(props: {
  tone: Tone;
  pressed?: boolean;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}) {
  const t = tones[props.tone];
  const radius = props.radius ?? 6;

  return (
    <View
      style={[
        styles.surface,
        { borderRadius: radius, borderColor: t.edge, backgroundColor: t.lo },
        props.pressed ? styles.pressed : styles.raised,
        props.style,
      ]}
    >
      <View
        style={[
          styles.top,
          {
            backgroundColor: props.pressed ? t.lo : t.hi,
            borderTopLeftRadius: radius - 1,
            borderTopRightRadius: radius - 1,
          },
        ]}
      />
      {props.children}
    </View>
  );
}

export function GlossButton(props: {
  label: string;
  onPress?: () => void;
  tone?: Tone;
  icon?: IconName;
  disabled?: boolean;
  size?: "md" | "sm";
}) {
  const sm = props.size === "sm";

  return (
    <Pressable
      onPress={props.onPress}
      disabled={props.disabled}
      accessibilityRole="button"
      accessibilityLabel={props.label}
      hitSlop={sm ? { top: 6, bottom: 6 } : undefined}
      style={sm ? styles.smWrap : undefined}
    >
      {({ pressed }) => (
        <Gloss
          tone={props.tone ?? "acc"}
          pressed={pressed}
          style={[sm ? styles.sm : styles.md, props.disabled && styles.disabled]}
        >
          {props.icon && <Feather name={props.icon} size={sm ? 14 : 18} color={color.onGloss} />}
          <Text style={[type.button, sm && styles.smText]}>{props.label}</Text>
        </Gloss>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  surface: {
    borderWidth: 1,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  top: { position: "absolute", top: 0, left: 0, right: 0, height: "50%" },
  raised: {
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
  },
  pressed: { transform: [{ translateY: 1 }] },
  md: { height: 50, paddingHorizontal: 16 },
  sm: { height: 32, paddingHorizontal: 12 },
  smWrap: { alignSelf: "flex-start" },
  smText: { fontSize: 12, letterSpacing: 1 },
  disabled: { opacity: 0.45 },
});
