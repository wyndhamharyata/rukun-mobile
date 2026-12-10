import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { callAuth, authClient } from "@/auth";
import { toLocal } from "@/phone";
import { InlineError } from "@/ui/Field";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, font, type } from "@/ui/theme";

const FAILED = "Link belum terkirim. Periksa internet, lalu coba lagi.";
const WAIT = "Link belum terkirim. Tunggu satu menit, lalu coba lagi.";

export default function CheckWhatsapp() {
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const insets = useSafeAreaInsets();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState<string>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const resend = async () => {
    setSending(true);
    setFailed(undefined);

    const code = await callAuth(() => authClient.phoneNumber.sendOtp({ phoneNumber: phone }));

    setSending(false);

    if (code !== undefined) {
      setFailed(code === "TOO_MANY_REQUESTS" ? WAIT : FAILED);
      return;
    }

    setSent(true);
    timer.current = setTimeout(() => setSent(false), 4000);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <Header title="Masuk" onBack={() => router.back()} />
      <View style={styles.body}>
        <Text style={styles.heading}>Cek WhatsApp</Text>
        <Text style={styles.copy}>
          Ketuk link yang kami kirim ke <Text style={styles.phone}>{toLocal(phone)}</Text>.
        </Text>
      </View>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        {failed ? <InlineError message={failed} /> : null}
        <GlossButton
          tone="light"
          label="MASUKKAN KODE"
          onPress={() => router.push({ pathname: "/login-code", params: { phone } })}
        />
        <Pressable onPress={resend} disabled={sending || sent} accessibilityRole="button" style={styles.resend}>
          <Text style={type.button}>{sent ? "TERKIRIM" : "KIRIM ULANG"}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  body: { flex: 1, paddingHorizontal: 20, paddingTop: 24 },
  heading: { ...type.display, marginBottom: 16 },
  copy: type.lead,
  phone: { fontFamily: font.monoBold },
  bottom: { paddingHorizontal: 16, gap: 8 },
  resend: { height: 50, alignItems: "center", justifyContent: "center" },
});
