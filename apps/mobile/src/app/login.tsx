import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { callAuth, authClient } from "@/auth";
import { toE164 } from "@/phone";
import { Field } from "@/ui/Field";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, type } from "@/ui/theme";

const UNKNOWN = "Nomor belum dikenali. Pakai nomor HP Indonesia, misalnya 0812 3456 7890.";
const FAILED = "Link belum terkirim. Periksa internet, lalu coba lagi.";
const WAIT = "Link belum terkirim. Tunggu satu menit, lalu coba lagi.";

export default function Login() {
  const insets = useSafeAreaInsets();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);

  const typePhone = (text: string) => {
    setValue(text);
    setError(undefined);
  };

  const send = async () => {
    const phone = toE164(value);

    if (phone === undefined) {
      setError(UNKNOWN);
      return;
    }

    setSending(true);

    const code = await callAuth(() => authClient.phoneNumber.sendOtp({ phoneNumber: phone }));

    setSending(false);

    if (code === undefined) router.push({ pathname: "/check-whatsapp", params: { phone } });
    else if (code === "INVALID_PHONE_NUMBER") setError(UNKNOWN);
    else if (code === "TOO_MANY_REQUESTS") setError(WAIT);
    else setError(FAILED);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <Header title="Masuk" />
      <View style={styles.body}>
        <Text style={[type.wordmark, styles.wordmark]}>Rukun</Text>
        <Field
          label="Nomor telepon"
          keyboardType="phone-pad"
          autoFocus
          value={value}
          onChangeText={typePhone}
          error={error}
        />
      </View>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        <GlossButton label="KIRIM LINK MASUK" onPress={send} disabled={sending} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  body: { flex: 1, paddingHorizontal: 20, paddingTop: 24 },
  wordmark: { marginBottom: 40 },
  bottom: { paddingHorizontal: 16 },
});
