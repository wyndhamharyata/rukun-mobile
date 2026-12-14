import Feather from "@expo/vector-icons/Feather";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { Header } from "@/ui/Header";
import { color } from "@/ui/theme";

export default function NewTask() {
  const { messageId } = useLocalSearchParams<{ messageId: string }>();

  return (
    <View style={styles.screen}>
      <Header
        title="Tugas baru"
        leading={
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Tutup" hitSlop={12}>
            <Feather name="x" size={24} color={color.ink} />
          </Pressable>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
});
