import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { authClient, isNamed } from "@/auth";
import { holdInvite, fetchInvite, forgetInvite, retryCopy, type Preview, type Refusal } from "@/invite";
import { useMember } from "@/me";
import { Avatar } from "@/ui/Avatar";
import { FullScreenError } from "@/ui/FullScreenError";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, type } from "@/ui/theme";

type Screen = { kind: "loading" } | { kind: "ready"; preview: Preview } | Refusal;

export default function Join() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const { data } = authClient.useSession();
  const member = useMember();
  const insets = useSafeAreaInsets();
  const [screen, setScreen] = useState<Screen>({ kind: "loading" });
  const named = !!data && isNamed(data.user);

  const back = () => (router.canGoBack() ? router.back() : router.replace("/"));

  const load = async () => {
    setScreen({ kind: "loading" });
    setScreen(await fetchInvite(code.toUpperCase()));
  };

  useEffect(() => {
    if (!named) return;

    forgetInvite();
    void load();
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

  const { preview } = screen;
  const isInThisFamily = member?.familyId === preview.family.id;

  if (isInThisFamily) return <Redirect href="/rooms" />;

  return (
    <View style={styles.screen}>
      {header}
      <View style={styles.body}>
        <Text style={type.display}>{preview.family.name}</Text>
        <View style={styles.avatars}>
          {preview.members.map((member) => (
            <Avatar key={member.id} initials={member.initials} color={member.color} size={40} />
          ))}
        </View>
        <Text style={type.caption}>{preview.members.length} ANGGOTA</Text>
      </View>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        <GlossButton
          label="GABUNG"
          onPress={() => router.push({ pathname: "/j/[code]/pick-member", params: { code } })}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  middle: { flex: 1, alignItems: "center", justifyContent: "center" },
  body: { flex: 1, padding: 16, gap: 14 },
  avatars: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  bottom: { paddingHorizontal: 16 },
});
