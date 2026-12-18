import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { claimInvite, fetchInvite, retryCopy, type Preview, type Refusal } from "@/invite";
import { loadMe, setJoined } from "@/me";
import { Avatar } from "@/ui/Avatar";
import { Chip } from "@/ui/Chip";
import { InlineError } from "@/ui/Field";
import { FullScreenError } from "@/ui/FullScreenError";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, type } from "@/ui/theme";

const TAKEN = "Nama itu baru saja dipilih orang lain. Pilih nama lain.";
const FAILED = "Belum bergabung. Periksa internet, lalu coba lagi.";

type Screen = { kind: "loading" } | { kind: "ready"; preview: Preview } | Refusal;

export default function PickMember() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const insets = useSafeAreaInsets();
  const [screen, setScreen] = useState<Screen>({ kind: "loading" });
  const [picked, setPicked] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setScreen({ kind: "loading" });
    setScreen(await fetchInvite(code.toUpperCase()));
  };

  useEffect(() => {
    void load();
  }, [code]);

  const pick = (value: string) => {
    setPicked(value);
    setError(undefined);
  };

  const claim = async () => {
    setSaving(true);

    const result = await claimInvite(code.toUpperCase(), picked === "new" ? undefined : picked);

    if (result.kind === "joined") {
      await loadMe();
      setJoined(true);
      router.replace("/");
      return;
    }

    if (result.kind === "taken") {
      setError(TAKEN);
      setPicked(undefined);
      const again = await fetchInvite(code.toUpperCase());

      if (again.kind === "ready") setScreen(again);
    } else if (result.kind === "offline") {
      setError(FAILED);
    } else {
      setScreen(result);
    }

    setSaving(false);
  };

  const header = <Header title="Siapa Anda?" onBack={() => router.back()} />;

  if (screen.kind === "loading") {
    return (
      <View style={styles.screen}>
        {header}
        <View style={styles.middle}>
          <ActivityIndicator size="large" color={color.acc} />
        </View>
      </View>
    );
  }

  if (screen.kind === "not_found") {
    return (
      <FullScreenError
        header={header}
        title="Undangan tidak ditemukan"
        line="Minta link baru dari keluarga Anda."
        action="KEMBALI"
        tone="light"
        onAction={() => router.back()}
      />
    );
  }

  if (screen.kind === "other_family") {
    return (
      <FullScreenError
        header={header}
        title={`Anda sudah di ${screen.familyName}`}
        line="Satu akun hanya untuk satu keluarga."
        action="KEMBALI"
        tone="light"
        onAction={() => router.back()}
      />
    );
  }

  if (screen.kind === "offline" || screen.kind === "taken" || screen.kind === "busy") {
    return (
      <FullScreenError
        header={header}
        title={retryCopy[screen.kind].title}
        line={retryCopy[screen.kind].line}
        action="COBA LAGI"
        onAction={load}
      />
    );
  }

  const open = screen.preview.members.filter((member) => member.joined === false);

  return (
    <View style={styles.screen}>
      {header}
      <ScrollView style={styles.grow} contentContainerStyle={styles.body}>
        <View style={[styles.card, open.length === 0 && styles.hidden]}>
          {open.map((member, index) => (
            <Pressable
              key={member.id}
              onPress={() => pick(member.id)}
              accessibilityRole="radio"
              accessibilityState={{ selected: picked === member.id }}
              style={[styles.row, index > 0 && styles.rowLine, picked === member.id && styles.picked]}
            >
              <Avatar initials={member.initials} color={member.color} size={40} />
              <Text style={[type.name, styles.name]}>{member.name}</Text>
              <Chip status={member.noApp ? "noApp" : "invited"} />
            </Pressable>
          ))}
        </View>
        <Pressable
          onPress={() => pick("new")}
          accessibilityRole="radio"
          accessibilityState={{ selected: picked === "new" }}
          style={[styles.dashed, picked === "new" && styles.picked]}
        >
          <Text style={[type.caption, styles.dashedText]}>+ NAMA SAYA BELUM ADA</Text>
        </Pressable>
        {error ? <InlineError message={error} /> : null}
      </ScrollView>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        <GlossButton label="INI SAYA" onPress={claim} disabled={picked === undefined || saving} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  middle: { flex: 1, alignItems: "center", justifyContent: "center" },
  grow: { flex: 1 },
  body: { paddingHorizontal: 16, paddingTop: 16, gap: 12 },
  card: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line },
  hidden: { display: "none" },
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 56, paddingHorizontal: 14 },
  rowLine: { borderTopWidth: 1, borderTopColor: color.line },
  picked: { borderWidth: 2, borderColor: color.acc, borderStyle: "solid", backgroundColor: color.white },
  name: { flex: 1 },
  dashed: {
    height: 50,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: color.mute,
    alignItems: "center",
    justifyContent: "center",
  },
  dashedText: { textAlign: "center" },
  bottom: { paddingHorizontal: 16 },
});
