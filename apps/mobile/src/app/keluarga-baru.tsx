import { useState } from "react";
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "@/api";
import { loadMe, setCreated } from "@/me";
import { RoomTag } from "@/ui/Avatar";
import { Field } from "@/ui/Field";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, type } from "@/ui/theme";
import { Toggle } from "@/ui/Toggle";

const ROOMS = [
  { name: "acara-keluarga", line: "Ulang tahun, Lebaran, kumpul" },
  { name: "orang-tua", line: "Kontrol dokter, tagihan" },
  { name: "kucing", line: "Dokter hewan, vaksin, penitipan" },
];

const EMPTY = "Isi nama keluarga dulu.";
const FAILED = "Keluarga belum dibuat. Periksa internet, lalu coba lagi.";

export default function KeluargaBaru() {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [on, setOn] = useState([true, true, true]);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const typeName = (text: string) => {
    setName(text);
    setError(undefined);
  };

  const create = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError(EMPTY);
      return;
    }
    setSaving(true);
    try {
      const res = await api("/api/families", {
        method: "POST",
        body: { name: trimmed, rooms: ROOMS.filter((_, index) => on[index]).map((room) => room.name) },
      });
      if (res.status === 201 || res.status === 409) {
        setCreated(true);
        await loadMe();
        return;
      }
      setError(FAILED);
    } catch {
      setError(FAILED);
    }
    setSaving(false);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <Header title="Keluarga baru" step="LANGKAH 1/2" />
      <ScrollView style={styles.grow} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Field label="Nama keluarga" value={name} onChangeText={typeName} error={error} maxLength={40} />
        <View style={styles.card}>
          {ROOMS.map((room, index) => (
            <View key={room.name} style={[styles.row, index > 0 && styles.rowLine]}>
              <RoomTag color={index} />
              <View style={styles.column}>
                <Text style={[type.title, styles.roomName]}>{room.name}</Text>
                <Text style={styles.roomLine}>{room.line}</Text>
              </View>
              <Toggle
                label={room.name}
                value={on[index]}
                onChange={() => setOn(on.map((value, i) => (i === index ? !value : value)))}
              />
            </View>
          ))}
        </View>
        <Text style={styles.hint}>Ruang bisa ditambah atau diganti namanya nanti.</Text>
      </ScrollView>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        <GlossButton label="LANJUT" onPress={create} disabled={saving} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  grow: { flex: 1 },
  body: { paddingHorizontal: 16, paddingTop: 20, gap: 16 },
  card: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  rowLine: { borderTopWidth: 1, borderTopColor: color.line },
  column: { flex: 1 },
  roomName: { fontSize: 15 },
  roomLine: { ...type.body, fontSize: 13, lineHeight: 18, color: color.mute },
  hint: { ...type.body, fontSize: 13, lineHeight: 18, color: color.mute },
  bottom: { paddingHorizontal: 16 },
});
