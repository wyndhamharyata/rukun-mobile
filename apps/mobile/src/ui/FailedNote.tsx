import { StyleSheet, Text, View } from "react-native";
import { GlossButton } from "./Gloss";
import { color, font } from "./theme";

export function FailedNote(props: { onRetry: () => void }) {
  return (
    <View style={styles.row}>
      <View style={styles.mark}>
        <Text style={styles.markText}>!</Text>
      </View>
      <Text style={styles.text} accessibilityLiveRegion="polite">
        Gagal terkirim
      </Text>
      <GlossButton label="ULANGI" tone="light" size="sm" onPress={props.onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 6 },
  mark: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: color.red,
    alignItems: "center",
    justifyContent: "center",
  },
  markText: { fontFamily: font.textBold, fontSize: 12, color: color.white },
  text: { fontFamily: font.monoBold, fontSize: 13, color: color.redInk },
});
