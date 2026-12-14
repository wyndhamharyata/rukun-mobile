import { StyleSheet, Text, View } from "react-native";
import { color, font } from "./theme";

/** 11 and 14: an amber deadline chip, red once the deadline is past. */
export function DueChip(props: { tag: string }) {
  const late = props.tag === "LEWAT";

  return (
    <View style={[styles.chip, late ? styles.late : styles.soon]}>
      <Text style={[styles.text, late ? styles.lateText : styles.soonText]}>
        {late ? "LEWAT DEADLINE" : `DEADLINE ${props.tag}`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { alignSelf: "flex-start", paddingHorizontal: 7, paddingVertical: 3 },
  soon: { backgroundColor: color.amber },
  late: { backgroundColor: color.redTint },
  text: { fontFamily: font.monoBold, fontSize: 11, letterSpacing: 1 },
  soonText: { color: color.amberInk },
  lateText: { color: color.redInk },
});
