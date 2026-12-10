import { StyleSheet, Text, View } from "react-native";
import { color as c, font, palette, roomPalette } from "./theme";

export function Avatar(props: { initials: string; color: number; size?: number }) {
  const size = props.size ?? 34;

  return (
    <View style={[styles.tile, { width: size, height: size, backgroundColor: palette[props.color % palette.length] }]}>
      <Text style={{ fontFamily: font.monoBold, fontSize: size * 0.4, color: c.white }}>{props.initials}</Text>
    </View>
  );
}

export function RoomTag(props: { color: number; size?: number }) {
  const size = props.size ?? 26;

  return (
    <View
      style={[
        styles.tile,
        { width: size, height: size, backgroundColor: roomPalette[props.color % roomPalette.length] },
      ]}
    >
      <Text style={{ fontFamily: font.monoBold, fontSize: size * 0.55, color: c.white }}>#</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { borderRadius: 3, alignItems: "center", justifyContent: "center" },
});
