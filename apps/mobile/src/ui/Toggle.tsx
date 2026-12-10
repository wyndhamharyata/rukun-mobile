import { Pressable, StyleSheet, Text, View } from "react-native";
import { Gloss } from "./Gloss";
import { color, font } from "./theme";

export function Toggle(props: {
  value: boolean;
  onChange: (value: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={() => props.onChange(!props.value)}
      disabled={props.disabled}
      hitSlop={8}
      accessibilityRole="switch"
      accessibilityState={{ checked: props.value, disabled: props.disabled }}
      accessibilityLabel={props.label}
      style={styles.wrap}
    >
      {props.value ? (
        <Gloss tone="acc" radius={6} style={styles.track}>
          <Text style={styles.glyphOn}>I</Text>
          <View style={[styles.knob, styles.knobRight]} />
        </Gloss>
      ) : (
        <View style={styles.trackOff}>
          <Text style={styles.glyphOff}>O</Text>
          <View style={[styles.knob, styles.knobLeft]} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { width: 62, height: 34 },
  track: { width: 62, height: 34, paddingHorizontal: 0 },
  trackOff: {
    width: 62,
    height: 34,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: color.mute,
    backgroundColor: color.line,
  },
  glyphOn: {
    position: "absolute",
    left: 0,
    top: 0,
    width: 31,
    height: 34,
    lineHeight: 34,
    textAlign: "center",
    fontFamily: font.monoBold,
    fontSize: 12,
    color: color.white,
  },
  glyphOff: {
    position: "absolute",
    right: 0,
    top: 0,
    width: 31,
    height: 34,
    lineHeight: 34,
    textAlign: "center",
    fontFamily: font.monoBold,
    fontSize: 12,
    color: color.mute,
  },
  knob: {
    position: "absolute",
    top: 2,
    width: 28,
    height: 28,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.white,
    elevation: 2,
  },
  knobRight: { right: 2 },
  knobLeft: { left: 2 },
});
