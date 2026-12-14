import Feather from "@expo/vector-icons/Feather";
import { eq, useLiveQuery } from "@tanstack/react-db";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { callApi } from "@/api";
import { useFamily } from "@/family";
import { useMe } from "@/me";
import { toClock, toNewsDay } from "@/time";
import { Avatar } from "@/ui/Avatar";
import { Gloss } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, font, fontScales, type } from "@/ui/theme";

export default function Kabar() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const me = useMe();
  const { collections } = useFamily();
  const member = typeof me === "object" && me !== null ? me : undefined;
  const myId = member?.id ?? "";
  const s = fontScales[member?.fontSize ?? 1] ?? 1;
  const sentRead = useRef(0);

  const { data: messages } = useLiveQuery((q) => q.from({ m: collections.messages }).where(({ m }) => eq(m.id, id)));
  const { data: members } = useLiveQuery((q) => q.from({ m: collections.members }));
  const { data: reads } = useLiveQuery((q) => q.from({ r: collections.reads }).where(({ r }) => eq(r.memberId, myId)));

  const message = messages[0];
  const readAt = message ? (reads.find((read) => read.roomId === message.roomId)?.readAt ?? 0) : 0;

  useEffect(() => {
    if (!message || !member || message.createdAt <= readAt || message.createdAt <= sentRead.current) return;

    sentRead.current = message.createdAt;
    void callApi(`/api/f/${member.familyId}/rooms/${message.roomId}/read`, {
      method: "POST",
      body: { readAt: message.createdAt },
    }).catch(() => {});
  }, [message, member, readAt]);

  if (!message || !member) return <View style={styles.screen} />;

  const author = members.find((m) => m.id === message.memberId);

  return (
    <View style={styles.screen}>
      <Header
        title={`Dari ${author?.name ?? ""}`}
        sub={`${toNewsDay(message.createdAt)}, ${toClock(message.createdAt)}`}
        onBack={() => router.back()}
      />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.message}>
          <Avatar initials={author?.initials ?? ""} color={author?.color ?? 0} size={34} />
          <Text style={[styles.messageBody, { fontSize: 26 * s, lineHeight: 35 * s }]}>{message.body}</Text>
        </View>
      </ScrollView>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        <Pressable
          onPress={() => router.push({ pathname: "/reply/[id]", params: { id } })}
          accessibilityRole="button"
          accessibilityLabel="BALAS"
        >
          <Gloss tone="acc" style={styles.reply}>
            <Feather name="mic" size={22} color={color.onGloss} />
            <Text style={[type.button, { fontSize: 18 * s }]}>BALAS</Text>
          </Gloss>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  body: { padding: 16, gap: 12 },
  message: { flexDirection: "row", gap: 12, padding: 16 },
  messageBody: { flex: 1, fontFamily: font.text, color: color.ink },
  bottom: { paddingHorizontal: 16 },
  reply: { height: 72 },
});
