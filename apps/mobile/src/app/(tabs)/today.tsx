import { StyleSheet, Text, View } from "react-native";
import { toDayLabel } from "@/time";
import { Header, LaterSearch } from "@/ui/Header";
import { color, type } from "@/ui/theme";

const TITLE = "Hari ini";
const EMPTY = "Belum ada urusan untuk Anda hari ini.";

export default function Today() {
  return (
    <View style={styles.screen}>
      <Header title={TITLE} sub={toDayLabel(Date.now())} right={<LaterSearch />} />
      <View style={styles.body}>
        <Text style={styles.empty}>{EMPTY}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  body: { flex: 1, justifyContent: "center", paddingHorizontal: 32 },
  empty: { ...type.body, color: color.mute, textAlign: "center" },
});
