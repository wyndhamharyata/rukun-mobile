import { useLiveQuery } from "@tanstack/react-db";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFamily } from "@/family";
import { setCreated, useMe, wasCreated } from "@/me";
import { Avatar } from "@/ui/Avatar";
import { Chip } from "@/ui/Chip";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { LineButton } from "@/ui/LineButton";
import { color, type } from "@/ui/theme";

const NO_APP_NOTE = "Anggota tanpa aplikasi tetap menerima reminder lewat WhatsApp atau SMS.";
const LINK = "https://rukun.mwyndham.dev/j/";

function toMemberLine(noApp: boolean, display: "standard" | "simple"): string | undefined {
  if (noApp) return "Reminder lewat WhatsApp";
  if (display === "simple") return "Tampilan Sederhana";
  return undefined;
}

function toChipStatus(
  role: "admin" | "member",
  noApp: boolean,
  joined: boolean,
): "admin" | "noApp" | "joined" | "invited" {
  if (role === "admin") return "admin";
  if (noApp) return "noApp";
  if (joined) return "joined";
  return "invited";
}

export default function InviteMembers() {
  const insets = useSafeAreaInsets();
  const { collections } = useFamily();
  const me = useMe();
  const [creating] = useState(wasCreated);
  const { data: members } = useLiveQuery((q) => q.from({ m: collections.members }).orderBy(({ m }) => m.createdAt));
  const { data: families } = useLiveQuery((q) => q.from({ f: collections.families }));
  const family = families[0];

  const share = () => {
    if (!family) return;

    void Share.share({ message: `${family.name} di Rukun: ${LINK}${family.inviteCode}` });
  };

  const finish = () => {
    setCreated(false);
    router.replace("/rooms");
  };

  return (
    <View style={styles.screen}>
      {creating ? (
        <Header title="Undang anggota" step="LANGKAH 2/2" />
      ) : (
        <Header title="Undang anggota" onBack={() => router.back()} />
      )}
      <ScrollView style={styles.grow} contentContainerStyle={styles.body}>
        <View style={styles.card}>
          {members.map((member, index) => {
            const line = toMemberLine(member.noApp, member.display);

            return (
              <View key={member.id} style={[styles.row, index > 0 && styles.rowLine]}>
                <Avatar initials={member.initials} color={member.color} size={40} />
                <View style={styles.column}>
                  <Text style={type.title}>
                    {member.name}
                    {member.id === (typeof me === "object" && me !== null ? me.id : undefined) ? " (Anda)" : ""}
                  </Text>
                  {line ? <Text style={styles.line}>{line}</Text> : null}
                </View>
                <Chip status={toChipStatus(member.role, member.noApp, member.userId !== null)} />
              </View>
            );
          })}
        </View>
        <LineButton label="TAMBAH ANGGOTA" icon="plus" onPress={() => router.push("/add-member")} />
        <Text style={styles.note}>{NO_APP_NOTE}</Text>
      </ScrollView>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        <GlossButton label="BAGIKAN LINK" icon="share-2" onPress={share} disabled={!family} />
        {creating ? <GlossButton label="SELESAI" tone="light" onPress={finish} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  grow: { flex: 1 },
  body: { padding: 16, gap: 16 },
  card: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  rowLine: { borderTopWidth: 1, borderTopColor: color.line },
  column: { flex: 1 },
  line: type.small,
  note: type.small,
  bottom: { paddingHorizontal: 16, gap: 10 },
});
