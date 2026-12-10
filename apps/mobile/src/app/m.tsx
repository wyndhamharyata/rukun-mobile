import * as Linking from "expo-linking";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { callAuth, authClient, loadSession } from "@/auth";
import { parseLoginLink } from "@/phone";
import { FullScreenError } from "@/ui/FullScreenError";
import { Header } from "@/ui/Header";
import { color, type } from "@/ui/theme";

type Link = { phoneNumber: string; code: string };
type Screen =
  { kind: "verifying" } | { kind: "error"; title: string; line: string; action: string; onAction: () => void };

const WAIT = { title: "Link belum terkirim", line: "Tunggu satu menit, lalu coba lagi." };

/** The App Link https://rukun.mwyndham.dev/m#6281234567890-481902 verifies the code without typing. */
export default function LoginLink() {
  const url = Linking.useLinkingURL();
  const [screen, setScreen] = useState<Screen>({ kind: "verifying" });
  const seen = useRef<string | undefined>(undefined);

  const showError = (title: string, line: string, action: string, onAction: () => void) =>
    setScreen({ kind: "error", title, line, action, onAction });
  const showOffline = (onAction: () => void) =>
    showError("Belum tersambung", "Periksa internet, lalu coba lagi.", "COBA LAGI", onAction);

  const verify = async (link: Link) => {
    setScreen({ kind: "verifying" });

    const result = await callAuth(() =>
      authClient.phoneNumber.verify({ phoneNumber: link.phoneNumber, code: link.code }),
    );

    if (result === undefined) {
      await loadSession();
      return;
    }

    const isSpent = result === "INVALID_OTP" || result === "OTP_NOT_FOUND" || result === "TOO_MANY_ATTEMPTS";

    if (result === "OTP_EXPIRED") {
      showError("Link masuk sudah kedaluwarsa", "Minta link baru, lalu ketuk dalam 15 menit.", "KIRIM LINK BARU", () =>
        resend(link),
      );
      return;
    }

    if (isSpent) {
      showError("Link masuk sudah dipakai", "Minta link baru, lalu ketuk sekali saja.", "KIRIM LINK BARU", () =>
        resend(link),
      );
      return;
    }

    showOffline(() => verify(link));
  };

  const resend = async (link: Link) => {
    setScreen({ kind: "verifying" });

    const result = await callAuth(() => authClient.phoneNumber.sendOtp({ phoneNumber: link.phoneNumber }));

    if (result === undefined) {
      router.replace({ pathname: "/check-whatsapp", params: { phone: link.phoneNumber } });
      return;
    }

    if (result === "TOO_MANY_REQUESTS") {
      showError(WAIT.title, WAIT.line, "KIRIM LINK BARU", () => resend(link));
      return;
    }

    showOffline(() => resend(link));
  };

  useEffect(() => {
    if (url === null) return;
    if (seen.current === url) return;

    seen.current = url;

    const link = parseLoginLink(url);

    if (link === undefined) {
      showError("Link masuk tidak lengkap", "Minta link baru dari layar Masuk.", "KE LAYAR MASUK", () =>
        router.replace("/login"),
      );
      return;
    }

    verify(link);
  }, [url]);

  if (screen.kind === "error") {
    return (
      <FullScreenError
        header={<Header title="Masuk" />}
        title={screen.title}
        line={screen.line}
        action={screen.action}
        onAction={screen.onAction}
      />
    );
  }

  return (
    <View style={styles.verifying}>
      <ActivityIndicator size="large" color={color.acc} />
      <Text style={type.title}>Masuk…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  verifying: { flex: 1, backgroundColor: color.bg, alignItems: "center", justifyContent: "center", gap: 16 },
});
