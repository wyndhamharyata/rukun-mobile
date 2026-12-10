import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { authClient, isNamed } from "@/auth";
import { holdInvite, loadInvite, releaseInvite, type Preview, type Refusal } from "@/invite";
import { useMe } from "@/me";
import { Avatar } from "@/ui/Avatar";
import { FullScreenError } from "@/ui/FullScreenError";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, font, type } from "@/ui/theme";

type Screen = { kind: "loading" } | { kind: "ready"; preview: Preview } | Refusal;

export default function Gabung() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const { data } = authClient.useSession();
  const me = useMe();
  const insets = useSafeAreaInsets();
  const [screen, setScreen] = useState<Screen>({ kind: "loading" });

  const named = !!data && isNamed(data.user);
  const back = () => (router.canGoBack() ? router.back() : router.replace("/"));

  const load = async () => {
    setScreen({ kind: "loading" });
    setScreen(await loadInvite(code.toUpperCase()));
  };

  useEffect(() => {
    if (!named) return;
    releaseInvite();
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [named, code]);

  if (!named) {
    holdInvite(code);
    return <Redirect href="/" />;
  }

  const header = <Header title="Gabung keluarga" onBack={back} />;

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
        onAction={back}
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
        onAction={back}
      />
    );
  }
  if (screen.kind === "offline" || screen.kind === "taken") {
    return (
      <FullScreenError
        header={header}
        title="Belum tersambung"
        line="Periksa internet, lalu coba lagi."
        action="COBA LAGI"
        onAction={load}
      />
    );
  }

  const { preview } = screen;
  if (typeof me === "object" && me !== null && me.familyId === preview.family.id) return <Redirect href="/ruang" />;

  return (
    <View style={styles.screen}>
      {header}
      <View style={styles.body}>
        <Text style={styles.family}>{preview.family.name}</Text>
        <View style={styles.avatars}>
          {preview.members.map((member) => (
            <Avatar key={member.id} initials={member.initials} color={member.color} size={40} />
          ))}
        </View>
        <Text style={[type.title, styles.count]}>{preview.members.length} ANGGOTA</Text>
      </View>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        <GlossButton label="GABUNG" onPress={() => router.push({ pathname: "/j/[code]/siapa", params: { code } })} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  middle: { flex: 1, alignItems: "center", justifyContent: "center" },
  body: { flex: 1, padding: 16, gap: 14 },
  family: { fontFamily: font.textBold, fontSize: 26, lineHeight: 32, color: color.ink },
  avatars: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  count: { fontSize: 13 },
  bottom: { paddingHorizontal: 16 },
});
