import { StyleSheet, Text, View } from "react-native";
import { color, font } from "./theme";

type Status = "admin" | "joined" | "invited" | "noApp";

const looks: Record<Status, { text: string; label: string; background: string; border?: string }> = {
  admin: { text: "ADMIN", label: color.onGloss, background: color.acc },
  joined: { text: "BERGABUNG", label: color.okInk, background: color.okTint },
  invited: { text: "DIUNDANG", label: color.blue, background: color.blueTint },
  noApp: { text: "TANPA APLIKASI", label: color.ink, background: "transparent", border: color.ink },
};

export function Chip(props: { status: Status }) {
  const look = looks[props.status];

  return (
    <View
      style={[
        styles.chip,
        { backgroundColor: look.background },
        look.border ? { borderWidth: 1, borderStyle: "dashed", borderColor: look.border } : null,
      ]}
    >
      <Text style={[styles.text, { color: look.label }]}>{look.text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 2, alignSelf: "flex-start" },
  text: { fontFamily: font.monoBold, fontSize: 11, letterSpacing: 1 },
});
