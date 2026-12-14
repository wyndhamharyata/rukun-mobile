import { useLiveQuery } from "@tanstack/react-db";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFamily } from "@/family";
import { kabarItems } from "@/kabar";
import { useMe } from "@/me";
import { toNewsDay } from "@/time";
import { Avatar } from "@/ui/Avatar";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, font, fontScales, type } from "@/ui/theme";

const TITLE = "Kabar";
const DISPLAY = "TAMPILAN";
const EMPTY = "Belum ada kabar.";

export default function News() {
  const me = useMe();
  const { collections } = useFamily();
  const { data: messages } = useLiveQuery((q) => q.from({ m: collections.messages }));
  const { data: members } = useLiveQuery((q) => q.from({ m: collections.members }));
  const { data: reads } = useLiveQuery((q) => q.from({ r: collections.reads }));
  const { data: families } = useLiveQuery((q) => q.from({ f: collections.families }));
  const member = typeof me === "object" && me !== null ? me : undefined;
  const s = fontScales[member?.fontSize ?? 1] ?? 1;
  const items = kabarItems(messages, members, reads, member?.id ?? "");

  return (
    <View style={styles.screen}>
      <Header
        title={TITLE}
        sub={families[0]?.name}
        right={<GlossButton label={DISPLAY} tone="light" size="sm" onPress={() => router.push("/display")} />}
      />
      {items.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={[type.body, { fontSize: 15 * s, lineHeight: 22 * s }, styles.empty]}>{EMPTY}</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {items.map(({ message, isNew }) => {
            const author = members.find((m) => m.id === message.memberId);

            return (
              <Pressable
                key={message.id}
                onPress={() => router.push({ pathname: "/kabar/[id]", params: { id: message.id } })}
                accessibilityRole="button"
                accessibilityLabel={message.body}
                style={styles.card}
              >
                <View style={styles.head}>
                  <Avatar initials={author?.initials ?? ""} color={author?.color ?? 0} size={14} />
                  <Text style={[styles.byline, { fontSize: 12 * s }]}>
                    {`${author?.name ?? ""} · ${toNewsDay(message.createdAt)}`.toUpperCase()}
                  </Text>
                  {isNew ? <Text style={[styles.new, { fontSize: 10 * s }]}>BARU</Text> : null}
                </View>
                <Text style={[styles.body, { fontSize: 20 * s, lineHeight: 27 * s }]}>{message.body}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  list: { padding: 16, gap: 12 },
  card: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line, padding: 16, gap: 10 },
  head: { flexDirection: "row", alignItems: "center", gap: 8 },
  byline: { fontFamily: font.mono, letterSpacing: 1.5, color: color.mute },
  new: {
    fontFamily: font.monoBold,
    color: color.white,
    backgroundColor: color.acc,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  body: { fontFamily: font.textBold, color: color.ink },
  emptyWrap: { flex: 1, justifyContent: "center", paddingHorizontal: 32 },
  empty: { textAlign: "center", color: color.mute },
});
