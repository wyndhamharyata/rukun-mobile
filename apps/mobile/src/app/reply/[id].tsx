import { eq, useLiveQuery } from "@tanstack/react-db";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFamily } from "@/family";
import { useMe } from "@/me";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, font, fontScales, type } from "@/ui/theme";

export default function Reply() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const me = useMe();
  const { collections, send } = useFamily();
  const member = typeof me === "object" && me !== null ? me : undefined;
  const s = fontScales[member?.fontSize ?? 1] ?? 1;
  const [text, setText] = useState("");

  const { data: messages } = useLiveQuery((q) => q.from({ m: collections.messages }).where(({ m }) => eq(m.id, id)));
  const { data: members } = useLiveQuery((q) => q.from({ m: collections.members }));

  const message = messages[0];

  if (!message || !member) return <View style={styles.screen} />;

  const author = members.find((m) => m.id === message.memberId);
  const canSend = text.trim().length > 0;

  const sendReply = () => {
    if (!canSend) return;

    void send(message.roomId, member.id, text.trim());
    router.back();
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <Header title="Balas" sub={`Untuk ${author?.name ?? ""}`} onBack={() => router.back()} />
      <View style={styles.body}>
        <View style={styles.quote}>
          <Text style={[type.body, { fontSize: 15 * s, lineHeight: 22 * s }, styles.quoteText]}>{message.body}</Text>
        </View>
        <TextInput
          value={text}
          onChangeText={setText}
          autoFocus
          multiline
          accessibilityLabel="Balasan"
          style={[styles.input, { fontSize: 24 * s }]}
        />
      </View>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        <GlossButton label="KIRIM" onPress={sendReply} disabled={!canSend} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  body: { padding: 16, gap: 16 },
  quote: { borderLeftWidth: 3, borderLeftColor: color.line, paddingLeft: 12 },
  quoteText: { color: color.mute },
  input: {
    minHeight: 140,
    padding: 16,
    fontFamily: font.text,
    color: color.ink,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    textAlignVertical: "top",
  },
  bottom: { paddingHorizontal: 16 },
});
