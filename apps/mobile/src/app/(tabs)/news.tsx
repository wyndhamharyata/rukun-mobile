import { useLiveQuery } from "@tanstack/react-db";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useConnected, useFamily } from "@/family";
import { useMember } from "@/me";
import { toNewsItems } from "@/news";
import { toNewsDay } from "@/time";
import { RoomTag } from "@/ui/Avatar";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, toFontScale, toScaled, type } from "@/ui/theme";

const TITLE = "Kabar";
const DISPLAY = "TAMPILAN";
const EMPTY = "Belum ada kabar.";
const NEW = "BARU";

export default function News() {
  const { collections } = useFamily();
  const connected = useConnected();
  const { data: messages } = useLiveQuery((q) => q.from({ m: collections.messages }));
  const { data: members } = useLiveQuery((q) => q.from({ m: collections.members }));
  const { data: reads } = useLiveQuery((q) => q.from({ r: collections.reads }));
  const { data: families } = useLiveQuery((q) => q.from({ f: collections.families }));
  const { data: rooms } = useLiveQuery((q) => q.from({ r: collections.rooms }));
  const member = useMember();
  const scale = toFontScale(member?.fontSize);
  const items = toNewsItems(messages, members, reads, member?.id ?? "");
  const emptyText = toScaled(type.body, scale);
  const bylineText = toScaled(type.byline, scale);
  const newText = toScaled(type.newTag, scale);
  const bodyText = toScaled(type.newsBody, scale);

  return (
    <View style={styles.screen}>
      <Header
        connecting={!connected}
        title={TITLE}
        sub={families[0]?.name}
        right={<GlossButton label={DISPLAY} tone="light" size="sm" onPress={() => router.push("/display")} />}
      />
      {items.length === 0 ? (
        <View style={styles.emptyWrap}>
          {connected ? <Text style={[emptyText, styles.empty]}>{EMPTY}</Text> : null}
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {items.map(({ message, isNew }) => {
            const author = members.find((m) => m.id === message.memberId);
            const room = rooms.find((r) => r.id === message.roomId);

            return (
              <Pressable
                key={message.id}
                onPress={() => router.push({ pathname: "/news/[id]", params: { id: message.id } })}
                accessibilityRole="button"
                accessibilityLabel={message.body}
                style={styles.card}
              >
                <View style={styles.head}>
                  <RoomTag color={room?.color ?? 0} size={14} />
                  <Text style={bylineText}>
                    {`${author?.name ?? ""} · ${toNewsDay(message.createdAt)}`.toUpperCase()}
                  </Text>
                  {isNew ? <Text style={[newText, styles.new]}>{NEW}</Text> : null}
                </View>
                <Text style={bodyText}>{message.body}</Text>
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
  new: { backgroundColor: color.acc, paddingHorizontal: 5, paddingVertical: 2 },
  emptyWrap: { flex: 1, justifyContent: "center", paddingHorizontal: 32 },
  empty: { textAlign: "center", color: color.mute },
});
