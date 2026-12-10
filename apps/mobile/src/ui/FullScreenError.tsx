import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Gloss, GlossButton } from "./Gloss";
import { color, font, type } from "./theme";

export function FullScreenError(props: {
  title: string;
  line: string;
  action: string;
  onAction: () => void;
  tone?: "acc" | "light";
  header?: ReactNode;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.outer}>
      {props.header}
      <View style={styles.middle} accessibilityRole="alert">
        <Gloss tone="red" radius={6} style={styles.mark}>
          <Text style={styles.markText}>!</Text>
        </Gloss>
        <Text style={[type.heading, styles.center]}>{props.title}</Text>
        <Text style={[type.body, styles.line, styles.center]}>{props.line}</Text>
      </View>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <GlossButton label={props.action} onPress={props.onAction} tone={props.tone ?? "acc"} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { flex: 1, backgroundColor: color.bg },
  middle: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 32, gap: 16 },
  mark: { width: 76, height: 76 },
  markText: { fontFamily: font.textBold, fontSize: 40, color: color.white },
  line: { fontSize: 16, lineHeight: 24 },
  center: { textAlign: "center" },
  footer: { paddingHorizontal: 16 },
});
