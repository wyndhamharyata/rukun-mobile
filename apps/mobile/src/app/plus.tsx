import Feather from "@expo/vector-icons/Feather";
import { useLiveQuery } from "@tanstack/react-db";
import { router } from "expo-router";
import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { callApi } from "@/api";
import { useFamily } from "@/family";
import { useMember } from "@/me";
import { toLongDate } from "@/time";
import { InlineError } from "@/ui/Field";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, font, type } from "@/ui/theme";

const TITLE = "Rukun Plus";
const PRICE = "Rp 25.000";
const PER = "/ bulan";
const BENEFITS = [
  "Pengingat WhatsApp untuk anggota tanpa aplikasi",
  "Pengingat sehari sebelum deadline, pukul 18.00",
  "Balas SELESAI dari WhatsApp menandai tugas selesai",
];
const SUBSCRIBE = "LANGGANAN";
const STOP = "BERHENTI LANGGANAN";
const ACTIVE = "Aktif sejak";
const ADMIN_ONLY = "Hanya admin keluarga yang bisa berlangganan.";
const FAILED = "Langganan belum berubah. Periksa internet, lalu coba lagi.";
const SIM = "SIMULASI · bukan Google Play";
const PAY = "BAYAR";
const CANCEL = "BATAL";

/** 10.1b: the paywall. Purchase goes through a SIMULASI sheet in place of Google Play (decision 10.1). */
export default function Plus() {
  const insets = useSafeAreaInsets();
  const { collections } = useFamily();
  const member = useMember();
  const { data: families } = useLiveQuery((q) => q.from({ f: collections.families }));
  const [paying, setPaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const plusSince = families[0]?.plusSince ?? null;
  const isAdmin = member?.role === "admin";
  const base = `/api/f/${member?.familyId}/plus`;

  const run = async (work: () => Promise<boolean>) => {
    setBusy(true);
    setError(undefined);

    const ok = await work().catch(() => false);

    if (!ok) setError(FAILED);
    setBusy(false);
    setPaying(false);
  };

  const pay = () =>
    run(async () => {
      const issued = await callApi(`${base}/purchase`, { method: "POST" });

      if (!issued.ok) return false;

      const { purchaseToken } = (await issued.json()) as { purchaseToken: string };

      return (await callApi(base, { method: "POST", body: { purchaseToken } })).ok;
    });

  const stop = () => run(async () => (await callApi(base, { method: "DELETE" })).ok);

  return (
    <View style={styles.screen}>
      <Header title={TITLE} onBack={() => router.back()} />
      <View style={styles.body}>
        <View style={styles.price}>
          <Text style={type.display}>{PRICE}</Text>
          <Text style={type.lead}>{PER}</Text>
        </View>
        <View style={styles.card}>
          {BENEFITS.map((benefit) => (
            <View key={benefit} style={styles.benefit}>
              <Feather name="check" size={22} color={color.ok} />
              <Text style={[type.lead, styles.grow]}>{benefit}</Text>
            </View>
          ))}
        </View>
        {plusSince ? <Text style={type.title}>{`${ACTIVE} ${toLongDate(plusSince)}`}</Text> : null}
        {error ? <InlineError message={error} /> : null}
        {isAdmin ? null : <InlineError message={ADMIN_ONLY} />}
      </View>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        {plusSince ? (
          <GlossButton label={STOP} tone="light" onPress={() => void stop()} disabled={!isAdmin || busy} />
        ) : (
          <GlossButton label={SUBSCRIBE} onPress={() => setPaying(true)} disabled={!isAdmin || busy} />
        )}
      </View>
      <Modal visible={paying} transparent animationType="fade" onRequestClose={() => setPaying(false)}>
        <View style={styles.root}>
          <Pressable
            style={styles.backdrop}
            onPress={() => setPaying(false)}
            accessibilityRole="button"
            accessibilityLabel={CANCEL}
          />
          <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
            <Text style={styles.sim}>{SIM}</Text>
            <View style={styles.sheetBody}>
              <Text style={type.title}>{TITLE}</Text>
              <Text style={type.lead}>{`${PRICE} ${PER}`}</Text>
              <View style={styles.actions}>
                <View style={styles.grow}>
                  <GlossButton label={CANCEL} tone="light" onPress={() => setPaying(false)} disabled={busy} />
                </View>
                <View style={styles.grow}>
                  <GlossButton label={PAY} tone="ok" onPress={() => void pay()} disabled={busy} />
                </View>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  body: { flex: 1, padding: 16, gap: 16 },
  price: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  card: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line, padding: 16, gap: 14 },
  benefit: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  grow: { flex: 1 },
  bottom: { paddingHorizontal: 16 },
  root: { flex: 1, justifyContent: "flex-end" },
  backdrop: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: color.scrim },
  sheet: { backgroundColor: color.card },
  sim: {
    backgroundColor: color.red,
    color: color.white,
    textAlign: "center",
    fontFamily: font.monoBold,
    fontSize: 12,
    letterSpacing: 1.5,
    paddingVertical: 6,
  },
  sheetBody: { padding: 16, gap: 8 },
  actions: { flexDirection: "row", gap: 12, marginTop: 12 },
});
