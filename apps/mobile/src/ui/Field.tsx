import { useState, type ReactNode } from "react";
import { StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { color, font, type } from "./theme";

export function Field(props: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string;
  keyboardType?: TextInputProps["keyboardType"];
  autoFocus?: boolean;
  maxLength?: number;
  leading?: ReactNode;
  hideLabel?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  let borderColor: string = color.line;

  if (props.error) borderColor = color.red;
  else if (focused) borderColor = color.acc;

  const frame = { borderWidth: props.error || focused ? 1.5 : 1, borderColor };
  const inputStyle = props.leading ? styles.groupInput : [styles.input, frame];
  const input = (
    <TextInput
      value={props.value}
      onChangeText={props.onChangeText}
      placeholder={props.placeholder}
      placeholderTextColor={color.mute}
      keyboardType={props.keyboardType}
      autoFocus={props.autoFocus}
      maxLength={props.maxLength}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      accessibilityLabel={props.label}
      style={[type.body, inputStyle]}
    />
  );

  return (
    <View style={styles.field}>
      {props.hideLabel ? null : <Text style={type.label}>{props.label}</Text>}
      {props.leading ? (
        <View style={[styles.group, frame]}>
          {props.leading}
          {input}
        </View>
      ) : (
        input
      )}
      {props.error ? <InlineError message={props.error} /> : null}
    </View>
  );
}

export function InlineError(props: { message: string }) {
  return (
    <View style={styles.error} accessibilityRole="alert">
      <View style={styles.badge}>
        <Text style={styles.badgeText}>!</Text>
      </View>
      <Text style={styles.errorText}>{props.message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: "column", gap: 8 },
  group: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: color.white, paddingLeft: 14 },
  groupInput: { flex: 1, height: 50, fontSize: 16, paddingHorizontal: 0 },
  input: { backgroundColor: color.white, borderRadius: 0, paddingHorizontal: 14, height: 50, fontSize: 16 },
  error: {
    flexDirection: "row",
    backgroundColor: color.redTint,
    borderLeftWidth: 3,
    borderLeftColor: color.red,
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 10,
    alignItems: "center",
  },
  badge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: color.red,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { fontFamily: font.textBold, fontSize: 13, color: color.white },
  errorText: { fontFamily: font.textSemi, fontSize: 15, lineHeight: 20, color: color.redInk, flexShrink: 1 },
});
