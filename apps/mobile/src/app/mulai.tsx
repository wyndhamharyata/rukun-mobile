import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { authClient } from "@/auth";
import { Field } from "@/ui/Field";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, font, type } from "@/ui/theme";

export default function Mulai() {
  const insets = useSafeAreaInsets();
  const [code, setCode] = useState("");
  const signOut = () => void authClient.signOut();

  return (
    <View style={styles.screen}>
      <Header title="Mulai" />
      <View style={styles.body}>
        <GlossButton label="BUAT KELUARGA BARU" onPress={() => router.push("/keluarga-baru")} />
        <Text style={styles.or}>atau</Text>
        <Field
          label="Kode undangan"
          value={code}
          onChangeText={(text) => setCode(text.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
          maxLength={6}
        />
        <GlossButton
          label="GABUNG"
          tone="light"
          disabled={code.length !== 6}
          onPress={() => router.push({ pathname: "/j/[code]", params: { code } })}
        />
      </View>
      <View style={styles.grow} />
      <Pressable
        onPress={signOut}
        accessibilityRole="button"
        style={[styles.out, { marginBottom: insets.bottom + 16 }]}
      >
        <Text style={type.button}>KELUAR</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  body: { paddingHorizontal: 16, paddingTop: 24, gap: 12 },
  or: { ...type.caption, fontFamily: font.mono, color: color.mute, textAlign: "center", marginTop: 6 },
  grow: { flex: 1 },
  out: { height: 50, alignItems: "center", justifyContent: "center" },
});
