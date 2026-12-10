import Feather from "@expo/vector-icons/Feather";
import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { callApi } from "@/api";
import { useMe } from "@/me";
import { toE164 } from "@/phone";
import { Field } from "@/ui/Field";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, type } from "@/ui/theme";
import { Toggle } from "@/ui/Toggle";

const DISPLAYS = [
  { value: "standar", label: "Standar" },
  { value: "sederhana", label: "Sederhana" },
] as const;
const NAME_EMPTY = "Isi nama dulu.";
const PHONE_BAD = "Nomor WhatsApp belum benar.";
const FAILED = "Anggota belum disimpan. Periksa internet, lalu coba lagi.";

export default function TambahAnggota() {
  const insets = useSafeAreaInsets();
  const me = useMe();
  const [name, setName] = useState("");
  const [display, setDisplay] = useState<"standar" | "sederhana">("standar");
  const [noApp, setNoApp] = useState(false);
  const [phone, setPhone] = useState("");
  const [nameError, setNameError] = useState<string>();
  const [phoneError, setPhoneError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const member = typeof me === "object" && me !== null ? me : undefined;

  const typeName = (text: string) => {
    setName(text);
    setNameError(undefined);
  };

  const typePhone = (text: string) => {
    setPhone(text);
    setPhoneError(undefined);
  };

  const save = async () => {
    const trimmed = name.trim();

    if (!trimmed) {
      setNameError(NAME_EMPTY);
      return;
    }

    const whatsapp = noApp ? toE164(phone) : undefined;
    const isWhatsappMissing = noApp && !whatsapp;

    if (isWhatsappMissing) {
      setPhoneError(PHONE_BAD);
      return;
    }

    if (!member) return;

    setSaving(true);

    try {
      const res = await callApi(`/api/f/${member.familyId}/members`, {
        method: "POST",
        body: noApp ? { name: trimmed, display, noApp: true, whatsapp } : { name: trimmed, display, noApp: false },
      });

      if (res.status === 201) {
        router.back();
        return;
      }

      setNameError(FAILED);
    } catch {
      setNameError(FAILED);
    }

    setSaving(false);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <Header
        title="Tambah anggota"
        leading={
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Tutup" hitSlop={12}>
            <Feather name="x" size={24} color={color.ink} />
          </Pressable>
        }
      />
      <ScrollView style={styles.grow} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Field label="Nama" value={name} onChangeText={typeName} maxLength={40} error={nameError} />
        <View style={styles.group}>
          <Text style={type.label}>Tampilan</Text>
          <View style={styles.card}>
            {DISPLAYS.map((option, index) => {
              const checked = display === option.value;

              return (
                <Pressable
                  key={option.value}
                  onPress={() => setDisplay(option.value)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked }}
                  accessibilityLabel={option.label}
                  style={[styles.row, index > 0 && styles.rowLine]}
                >
                  <View style={styles.radio}>{checked ? <View style={styles.dot} /> : null}</View>
                  <Text style={type.title}>{option.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={[type.title, styles.growText]}>Tanpa aplikasi</Text>
            <Toggle label="Tanpa aplikasi" value={noApp} onChange={setNoApp} />
          </View>
        </View>
        {noApp ? (
          <Field
            label="Nomor WhatsApp"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={typePhone}
            error={phoneError}
          />
        ) : null}
      </ScrollView>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        <GlossButton label="SIMPAN" onPress={save} disabled={saving} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  grow: { flex: 1 },
  body: { paddingHorizontal: 16, paddingTop: 20, gap: 16 },
  group: { gap: 8 },
  card: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  rowLine: { borderTopWidth: 1, borderTopColor: color.line },
  growText: { flex: 1 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: color.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: color.acc },
  bottom: { paddingHorizontal: 16 },
});
