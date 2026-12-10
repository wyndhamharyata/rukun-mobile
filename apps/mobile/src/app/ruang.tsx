import { useLiveQuery } from "@tanstack/react-db";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useFamily } from "@/family";
import { RoomTag } from "@/ui/Avatar";
import { Header } from "@/ui/Header";
import { color, type } from "@/ui/theme";

/** Placeholder for 04 that shows the synced family and rooms. Story 2.1 builds the real room list. */
export default function Ruang() {
  const { collections } = useFamily();
  const { data: families } = useLiveQuery((q) => q.from({ f: collections.families }));
  const { data: rooms } = useLiveQuery((q) => q.from({ r: collections.rooms }).orderBy(({ r }) => r.color));

  return (
    <View style={styles.screen}>
      <Header title="Ruang" sub={families[0]?.name} />
      <ScrollView contentContainerStyle={styles.body}>
        {rooms.map((room) => (
          <View key={room.id} style={styles.row}>
            <RoomTag color={room.color} />
            <Text style={type.title}>{room.name}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  body: { padding: 16, gap: 12 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
});
