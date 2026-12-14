import Feather from "@expo/vector-icons/Feather";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { callApi } from "@/api";
import { loadMe, useMe } from "@/me";
import { InlineError } from "@/ui/Field";
import { Gloss, GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { StepSlider } from "@/ui/StepSlider";
import { color, font, fontScales, type } from "@/ui/theme";

const OPTIONS = [
  {
    value: "simple",
    title: "Sederhana",
    body: "Font besar. Hanya tugas Anda, kabar keluarga, dan tombol telepon.",
  },
  { value: "standard", title: "Standar", body: "Ruang, tugas, acara, cari." },
] as const;

const FAILED = "Tampilan belum disimpan. Periksa internet, lalu coba lagi.";
const PREVIEW = "Ulang tahun Ibu, Sabtu jam 11.";

export default function Display() {
  const { first } = useLocalSearchParams<{ first?: string }>();
  const insets = useSafeAreaInsets();
  const me = useMe();
  const member = typeof me === "object" && me !== null ? me : undefined;
  const [display, setDisplay] = useState<"standard" | "simple">(member?.display ?? "standard");
  const [fontSize, setFontSize] = useState(member?.fontSize ?? 1);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const isFirst = first === "1";
  const previewSize = 22 * fontScales[fontSize];

  const save = async () => {
    if (!member) return;

    setSaving(true);
    setError(undefined);

    try {
      const res = await callApi(`/api/f/${member.familyId}/members/me`, {
        method: "PATCH",
        body: { display, fontSize },
      });

      if (!res.ok) throw new Error(`display ${res.status}`);

      await loadMe();

      // A new display means a new tab set, so start again from its home tab.
      if (isFirst || display !== member.display) router.replace("/");
      else router.back();
    } catch {
      setError(FAILED);
      setSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      <Header title="Pilih tampilan" onBack={isFirst ? undefined : () => router.back()} />
      <ScrollView style={styles.grow} contentContainerStyle={styles.body}>
        {OPTIONS.map((option) => {
          const checked = display === option.value;

          return (
            <Pressable
              key={option.value}
              onPress={() => setDisplay(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked }}
              accessibilityLabel={option.title}
              style={[styles.card, checked ? styles.chosen : styles.plain]}
            >
              <View style={styles.head}>
                {checked ? (
                  <Gloss tone="acc" radius={5} style={styles.box}>
                    <Feather name="check" size={17} color={color.white} />
                  </Gloss>
                ) : (
                  <View style={styles.emptyBox} />
                )}
                <Text style={styles.title}>{option.title}</Text>
              </View>
              <Text style={[type.body, styles.copy, option.value === "standard" && styles.muted]}>{option.body}</Text>
            </Pressable>
          );
        })}
        <StepSlider label="Ukuran font" value={fontSize} steps={fontScales.length} onChange={setFontSize} />
        <View style={styles.preview}>
          <Text style={[styles.previewText, { fontSize: previewSize, lineHeight: previewSize * 1.4 }]}>{PREVIEW}</Text>
        </View>
        {error ? <InlineError message={error} /> : null}
      </ScrollView>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        <GlossButton label="SIMPAN TAMPILAN" onPress={save} disabled={saving} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  grow: { flex: 1 },
  body: { paddingHorizontal: 16, paddingTop: 20, gap: 12 },
  card: { backgroundColor: color.card, padding: 14, gap: 8 },
  chosen: { borderWidth: 2, borderColor: color.acc },
  plain: { borderWidth: 1, borderColor: color.line },
  head: { flexDirection: "row", alignItems: "center", gap: 12 },
  box: { width: 26, height: 26 },
  emptyBox: {
    width: 26,
    height: 26,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: color.line,
    backgroundColor: color.bg,
  },
  title: { fontFamily: font.textBold, fontSize: 20, color: color.ink },
  copy: { marginLeft: 38 },
  muted: { color: color.mute },
  preview: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line, padding: 16 },
  previewText: { fontFamily: font.text, color: color.ink },
  bottom: { paddingHorizontal: 16 },
});
