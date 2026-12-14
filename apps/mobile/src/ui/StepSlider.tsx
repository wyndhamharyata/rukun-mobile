import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Gloss } from "./Gloss";
import { color, font } from "./theme";

const THUMB = 28;

/** 03: a five-step font size row. A tap picks the nearest step; screen readers step by one. */
export function StepSlider(props: { value: number; steps: number; onChange: (value: number) => void; label: string }) {
  const [width, setWidth] = useState(0);
  const last = props.steps - 1;
  const center = (index: number) => (last === 0 ? width / 2 : ((width - THUMB) * index) / last + THUMB / 2);
  const step = (index: number) => props.onChange(Math.max(0, Math.min(last, index)));

  return (
    <View style={styles.row}>
      <Text style={styles.small}>A</Text>
      <Pressable
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        onPress={(event) => {
          // On web the press event is the DOM click, which has offsetX instead of locationX.
          const x = event.nativeEvent.locationX ?? (event.nativeEvent as unknown as { offsetX: number }).offsetX;

          if (width > 0) step(Math.round((x / width) * last));
        }}
        accessibilityRole="adjustable"
        accessibilityLabel={props.label}
        accessibilityValue={{ min: 0, max: last, now: props.value }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          step(event.nativeEvent.actionName === "increment" ? props.value + 1 : props.value - 1)
        }
        style={styles.track}
      >
        <View pointerEvents="none" style={styles.bar} />
        <View pointerEvents="none" style={[styles.fill, { width: width > 0 ? center(props.value) : 0 }]} />
        <View pointerEvents="none" style={[styles.thumb, { left: Math.max(0, center(props.value) - THUMB / 2) }]}>
          <Gloss tone="light" radius={THUMB / 2} style={{ width: THUMB, height: THUMB }} />
        </View>
      </Pressable>
      <Text style={styles.big}>A</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10, height: THUMB },
  small: { fontFamily: font.textBold, fontSize: 14, color: color.ink },
  big: { fontFamily: font.textBold, fontSize: 24, color: color.ink },
  track: { flex: 1, height: THUMB, justifyContent: "center" },
  bar: { position: "absolute", left: 0, right: 0, height: 6, backgroundColor: color.line },
  fill: { position: "absolute", left: 0, height: 6, backgroundColor: color.acc },
  thumb: { position: "absolute", top: 0 },
});
