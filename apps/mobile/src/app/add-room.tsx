import Feather from "@expo/vector-icons/Feather";
import { useLiveQuery } from "@tanstack/react-db";
import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { callApi } from "@/api";
import { useFamily } from "@/family";
import { useMe } from "@/me";
import { RoomTag } from "@/ui/Avatar";
import { Field } from "@/ui/Field";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, roomPalette } from "@/ui/theme";

const TITLE = "Tambah ruang";
const LABEL = "Nama ruang";
const SAVE = "SIMPAN RUANG";
const EMPTY = "Isi nama ruang dulu.";
const TAKEN = "Nama ruang itu sudah ada.";
const FAILED = "Ruang belum disimpan. Periksa internet, lalu coba lagi.";

export default function AddRoom() {
  const insets = useSafeAreaInsets();
  const { collections } = useFamily();
  const me = useMe();
  const { data: rooms } = useLiveQuery((q) => q.from({ r: collections.rooms }));
  const [name, setName] = useState("");
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const member = typeof me === "object" && me !== null ? me : undefined;

  const typeName = (text: string) => {
    setName(
      text
        .toLowerCase()
        .replace(/\s/g, "-")
        .replace(/[^a-z0-9-]/g, ""),
    );
    setError(undefined);
  };

  const save = async () => {
    if (!name) {
      setError(EMPTY);
      return;
    }

    if (!member) return;

    setSaving(true);

    try {
      const res = await callApi(`/api/f/${member.familyId}/rooms`, { method: "POST", body: { name } });

      if (res.status === 201) {
        router.back();
        return;
      }

      setError(res.status === 409 ? TAKEN : FAILED);
    } catch {
      setError(FAILED);
    }

    setSaving(false);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <Header
        title={TITLE}
        leading={
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Tutup" hitSlop={12}>
            <Feather name="x" size={24} color={color.ink} />
          </Pressable>
        }
      />
      <View style={styles.body}>
        <Field
          label={LABEL}
          value={name}
          onChangeText={typeName}
          autoFocus
          maxLength={24}
          error={error}
          leading={<RoomTag color={rooms.length % roomPalette.length} />}
        />
      </View>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        <GlossButton label={SAVE} onPress={save} disabled={saving} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  body: { flex: 1, paddingHorizontal: 16, paddingTop: 20 },
  bottom: { paddingHorizontal: 16 },
});
