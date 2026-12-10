import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { authClient } from "@/auth";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, type } from "@/ui/theme";

/** M0. 1.2b adds BUAT KELUARGA BARU and the invite code; 1.1 needs only the way out. */
export default function Mulai() {
  const insets = useSafeAreaInsets();
  const signOut = () => void authClient.signOut();
  return (
    <View style={styles.screen}>
      <Header title="Mulai" />
      <View style={styles.body}>
        <GlossButton label="BUAT KELUARGA BARU" onPress={() => router.push("/keluarga-baru")} />
      </View>
      <View style={styles.grow} />
      <Pressable onPress={signOut} accessibilityRole="button" style={[styles.out, { marginBottom: insets.bottom + 16 }]}>
        <Text style={type.button}>KELUAR</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  body: { paddingHorizontal: 16, paddingTop: 24 },
  grow: { flex: 1 },
  out: { height: 50, alignItems: "center", justifyContent: "center" },
});
