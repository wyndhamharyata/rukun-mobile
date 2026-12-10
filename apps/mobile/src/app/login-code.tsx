import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { callAuth, authClient, loadSession } from "@/auth";
import { toLocal } from "@/phone";
import { InlineError } from "@/ui/Field";
import { FullScreenError } from "@/ui/FullScreenError";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, font, type } from "@/ui/theme";

const FAILED = "Belum tersambung. Periksa internet, lalu coba lagi.";
const TOO_MANY = { title: "Kode sudah salah 3 kali", line: "Minta kode baru, lalu coba lagi." };
const EXPIRED = { title: "Kode sudah kedaluwarsa", line: "Minta kode baru, lalu masukkan dalam 15 menit." };
const WAIT = { title: "Kode belum terkirim", line: "Tunggu satu menit, lalu coba lagi." };
const OFFLINE = { title: "Belum tersambung", line: "Periksa internet, lalu coba lagi." };

const attempts = 3;

function toBoxBorder(failed: boolean, active: boolean): { borderWidth: number; borderColor: string } {
  if (failed) return { borderWidth: 1.5, borderColor: color.red };
  if (active) return { borderWidth: 1.5, borderColor: color.acc };
  return { borderWidth: 1, borderColor: color.line };
}

/** A2b. Six boxes driven by one hidden input, so the OS shows the OTP keyboard and fills it from the SMS. */
export default function LoginCode() {
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const insets = useSafeAreaInsets();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();
  const [wrong, setWrong] = useState(0);
  const [verifying, setVerifying] = useState(false);
  const [stop, setStop] = useState<{ title: string; line: string }>();
  const back = () => router.back();

  const enter = (text: string) => {
    setCode(text.replace(/\D/g, "").slice(0, 6));
    setError(undefined);
  };

  const resend = async () => {
    const code = await callAuth(() => authClient.phoneNumber.sendOtp({ phoneNumber: phone }));

    if (code === "TOO_MANY_REQUESTS") {
      setStop(WAIT);
      return;
    }

    if (code !== undefined) {
      setStop(OFFLINE);
      return;
    }

    setCode("");
    setWrong(0);
    setError(undefined);
    setStop(undefined);
  };

  const submit = async () => {
    setVerifying(true);

    const result = await callAuth(() => authClient.phoneNumber.verify({ phoneNumber: phone, code }));

    setVerifying(false);

    if (result === undefined) {
      await loadSession();
      return;
    }

    const left = attempts - (wrong + 1);
    const isLastTry = result === "INVALID_OTP" && left <= 0;
    const isExpired = result === "OTP_EXPIRED" || result === "OTP_NOT_FOUND";

    if (isLastTry) {
      setWrong(wrong + 1);
      setStop(TOO_MANY);
      return;
    }

    if (result === "INVALID_OTP") {
      setWrong(wrong + 1);
      setError(`Kode salah. Coba lagi, sisa ${left} kali.`);
      setCode("");
      return;
    }

    if (result === "TOO_MANY_ATTEMPTS") setStop(TOO_MANY);
    else if (isExpired) setStop(EXPIRED);
    else setError(FAILED);
  };

  if (stop) {
    return (
      <FullScreenError
        header={<Header title="Masukkan kode" onBack={back} />}
        title={stop.title}
        line={stop.line}
        action="KIRIM KODE BARU"
        onAction={resend}
      />
    );
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <Header title="Masukkan kode" onBack={back} />
      <View style={styles.body}>
        <Text style={type.label}>{`Kode untuk ${toLocal(phone)}`}</Text>
        <View style={styles.row}>
          {Array.from({ length: 6 }, (_, i) => (
            <View key={i} style={[styles.box, toBoxBorder(Boolean(error), i === code.length)]}>
              <Text style={styles.digit}>{code[i] ?? ""}</Text>
            </View>
          ))}
          <TextInput
            value={code}
            onChangeText={enter}
            keyboardType="number-pad"
            maxLength={6}
            autoFocus
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
            caretHidden
            accessibilityLabel="Kode"
            style={styles.input}
          />
        </View>
        {error ? <InlineError message={error} /> : null}
      </View>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        <GlossButton label="MASUK" onPress={submit} disabled={code.length !== 6 || verifying} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  body: { flex: 1, paddingHorizontal: 20, paddingTop: 24, gap: 12 },
  row: { flexDirection: "row", gap: 10 },
  box: { flex: 1, height: 58, backgroundColor: color.white, alignItems: "center", justifyContent: "center" },
  digit: { ...type.display, fontFamily: font.monoBold },
  input: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, opacity: 0 },
  bottom: { paddingHorizontal: 16 },
});
