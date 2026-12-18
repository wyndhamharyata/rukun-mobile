import { useLiveQuery } from "@tanstack/react-db";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useConnected, useFamily } from "@/family";
import { useMember } from "@/me";
import { Avatar } from "@/ui/Avatar";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, toFontScale, toScaled, type } from "@/ui/theme";

const TITLE = "Telepon";
const DISPLAY = "TAMPILAN";
const EMPTY = "Belum ada nomor anggota.";
const CALL = "TELEPON";

export default function Phone() {
  const { collections } = useFamily();
  const connected = useConnected();
  const { data: members } = useLiveQuery((q) => q.from({ m: collections.members }));
  const { data: families } = useLiveQuery((q) => q.from({ f: collections.families }));
  const member = useMember();
  const scale = toFontScale(member?.fontSize);
  const callable = members.filter((m) => m.id !== member?.id && m.phone);
  const nameText = toScaled(type.newsBody, scale);
  const emptyText = toScaled(type.body, scale);

  return (
    <View style={styles.screen}>
      <Header
        connecting={!connected}
        title={TITLE}
        sub={families[0]?.name}
        right={<GlossButton label={DISPLAY} tone="light" size="sm" onPress={() => router.push("/display")} />}
      />
      {callable.length === 0 ? (
        <View style={styles.emptyWrap}>
          {connected ? <Text style={[emptyText, styles.empty]}>{EMPTY}</Text> : null}
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {callable.map((m) => (
            <View key={m.id} style={styles.card}>
              <View style={styles.head}>
                <Avatar initials={m.initials} color={m.color} size={44} />
                <Text style={[nameText, styles.name]} numberOfLines={2}>
                  {m.name}
                </Text>
              </View>
              <GlossButton
                label={`${CALL} ${m.name}`}
                tone="ok"
                icon="phone"
                onPress={() => void Linking.openURL(`tel:${m.phone}`)}
              />
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  list: { padding: 16, gap: 12 },
  card: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line, padding: 16, gap: 14 },
  head: { flexDirection: "row", alignItems: "center", gap: 12 },
  name: { flex: 1 },
  emptyWrap: { flex: 1, justifyContent: "center", paddingHorizontal: 32 },
  empty: { textAlign: "center", color: color.mute },
});
