import { useState } from "react";
import { KeyboardAvoidingView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { callAuth, authClient, loadSession } from "@/auth";
import { Avatar } from "@/ui/Avatar";
import { Field } from "@/ui/Field";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color } from "@/ui/theme";

const FAILED = "Nama belum tersimpan. Periksa internet, lalu coba lagi.";

export default function Name() {
  const insets = useSafeAreaInsets();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const name = value.trim();

  const typeName = (text: string) => {
    setValue(text);
    setError(undefined);
  };

  const save = async () => {
    setSaving(true);

    const code = await callAuth(() => authClient.updateUser({ name: name }));

    setSaving(false);

    if (code === undefined) await loadSession();
    else setError(FAILED);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <Header title="Nama Anda" />
      <View style={styles.body}>
        <View style={styles.avatar}>
          <Avatar initials={name ? name[0].toUpperCase() : "?"} color={0} size={80} />
        </View>
        <Field label="Nama" autoFocus maxLength={40} value={value} onChangeText={typeName} error={error} />
      </View>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        <GlossButton label="LANJUT" onPress={save} disabled={!name || saving} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  body: { flex: 1, alignItems: "stretch", paddingHorizontal: 20, paddingTop: 24 },
  avatar: { alignItems: "center", marginBottom: 32 },
  bottom: { paddingHorizontal: 16 },
});
