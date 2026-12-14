import { eq, useLiveQuery } from "@tanstack/react-db";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFamily } from "@/family";
import { useMember } from "@/me";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, toFontScale, toScaled, type } from "@/ui/theme";

const TITLE = "Balas";
const TO = "Untuk";
const REPLY = "Balasan";
const SEND = "KIRIM";

export default function Reply() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { collections, send } = useFamily();
  const member = useMember();
  const scale = toFontScale(member?.fontSize);
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);

  const { data: messages } = useLiveQuery((q) => q.from({ m: collections.messages }).where(({ m }) => eq(m.id, id)));
  const { data: members } = useLiveQuery((q) => q.from({ m: collections.members }));

  const message = messages[0];

  if (!message || !member) return <View style={styles.screen} />;

  const author = members.find((m) => m.id === message.memberId);
  const canSend = text.trim().length > 0;
  const startDisabled = !canSend || sent;
  const quoteText = toScaled(type.body, scale);
  const inputText = toScaled(type.replyInput, scale);

  const sendReply = () => {
    if (startDisabled) return;

    setSent(true);
    void send(message.roomId, member.id, text.trim());
    router.back();
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <Header title={TITLE} sub={`${TO} ${author?.name ?? ""}`} onBack={() => router.back()} />
      <View style={styles.body}>
        <View style={styles.quote}>
          <Text style={[quoteText, styles.quoteText]}>{message.body}</Text>
        </View>
        <TextInput
          value={text}
          onChangeText={setText}
          autoFocus
          multiline
          accessibilityLabel={REPLY}
          style={[inputText, styles.input]}
        />
      </View>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        <GlossButton label={SEND} onPress={sendReply} disabled={startDisabled} />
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
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    textAlignVertical: "top",
  },
  bottom: { paddingHorizontal: 16 },
});
