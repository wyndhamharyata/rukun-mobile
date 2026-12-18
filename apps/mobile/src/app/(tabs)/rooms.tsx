import { useLiveQuery } from "@tanstack/react-db";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useConnected, useFamily } from "@/family";
import { useMember } from "@/me";
import { toRoomCards } from "@/room-cards";
import { toListTime } from "@/time";
import { RoomTag } from "@/ui/Avatar";
import { Gloss } from "@/ui/Gloss";
import { Header, SearchButton } from "@/ui/Header";
import { LineButton } from "@/ui/LineButton";
import { color, font, type } from "@/ui/theme";

const TITLE = "Ruang";
const ADD = "TAMBAH RUANG";
const EMPTY = "Belum ada ruang.";

export default function Rooms() {
  const { collections } = useFamily();
  const connected = useConnected();
  const { data: families } = useLiveQuery((q) => q.from({ f: collections.families }));
  const { data: rooms } = useLiveQuery((q) => q.from({ r: collections.rooms }));
  const { data: messages } = useLiveQuery((q) => q.from({ m: collections.messages }));
  const { data: reads } = useLiveQuery((q) => q.from({ r: collections.reads }));
  const { data: members } = useLiveQuery((q) => q.from({ m: collections.members }));
  const member = useMember();
  const cards = member ? toRoomCards(rooms, messages, reads, members, member.id) : [];

  return (
    <View style={styles.screen}>
      <Header title={TITLE} sub={families[0]?.name} connecting={!connected} right={<SearchButton />} />
      <ScrollView style={styles.grow} contentContainerStyle={styles.body}>
        {cards.length === 0 ? (
          <View style={styles.emptyWrap}>{connected ? <Text style={styles.empty}>{EMPTY}</Text> : null}</View>
        ) : (
          cards.map(({ room, newest, unread }) => (
            <Pressable
              key={room.id}
              onPress={() => router.push({ pathname: "/room/[id]", params: { id: room.id } })}
              accessibilityRole="button"
              accessibilityLabel={room.name}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            >
              <RoomTag color={room.color} size={30} />
              <View style={styles.column}>
                <Text style={[type.title, styles.name]}>{room.name}</Text>
                {newest ? (
                  <Text style={styles.preview} numberOfLines={2}>
                    <Text style={styles.sender}>{newest.sender}: </Text>
                    <Text style={styles.bodyText}>{newest.body}</Text>
                  </Text>
                ) : null}
              </View>
              <View style={styles.meta}>
                {newest ? <Text style={[type.sub, styles.time]}>{toListTime(newest.createdAt)}</Text> : null}
                {unread > 0 ? (
                  <Gloss tone="red" radius={6} style={styles.badge}>
                    <Text style={styles.count}>{unread}</Text>
                  </Gloss>
                ) : null}
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>
      <View style={styles.bottom}>
        <LineButton label={ADD} icon="plus" dashed onPress={() => router.push("/add-room")} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  grow: { flex: 1 },
  body: { flexGrow: 1, padding: 16, gap: 12 },
  emptyWrap: { flex: 1, justifyContent: "center" },
  empty: { ...type.body, color: color.mute, textAlign: "center" },
  card: {
    flexDirection: "row",
    gap: 12,
    padding: 14,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
  },
  pressed: { backgroundColor: color.line },
  column: { flex: 1, gap: 4 },
  name: type.roomName,
  meta: { alignItems: "flex-end", gap: 6 },
  time: type.timeLarge,
  badge: { minWidth: 24, height: 24, paddingHorizontal: 6 },
  count: type.count,
  bottom: { padding: 16 },
  preview: { ...type.body, lineHeight: 20 },
  sender: { fontFamily: font.textBold, color: color.ink },
  bodyText: { ...type.body, color: color.mute, lineHeight: 20 },
});
