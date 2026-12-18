import Feather from "@expo/vector-icons/Feather";
import { useLiveQuery } from "@tanstack/react-db";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { authClient } from "@/auth";
import { useFamily } from "@/family";
import { useMember } from "@/me";
import { toInternational } from "@/phone";
import { forgetPushToken } from "@/push";
import { Avatar } from "@/ui/Avatar";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { color, type } from "@/ui/theme";

const TITLE = "Saya";
const DISPLAY = "Tampilan";
const MEMBERS = "Anggota";
const PLUS = "Rukun Plus";
const ACTIVE = "AKTIF";
const OUT = "KELUAR";

export default function Me() {
  const { collections } = useFamily();
  const { data } = authClient.useSession();
  const { data: members } = useLiveQuery((q) => q.from({ m: collections.members }));
  const { data: families } = useLiveQuery((q) => q.from({ f: collections.families }));
  const member = useMember();
  const phone = data?.user.phoneNumber;
  const signOut = async () => {
    if (member) await forgetPushToken(member.familyId);

    await authClient.signOut();
  };

  return (
    <View style={styles.screen}>
      <Header title={TITLE} />
      <View style={styles.body}>
        <View style={styles.card}>
          <View style={styles.row}>
            {member ? <Avatar initials={member.initials} color={member.color} size={50} /> : null}
            <View style={styles.column}>
              <Text style={type.name}>{member?.name}</Text>
              {phone ? <Text style={type.small}>{toInternational(phone)}</Text> : null}
            </View>
          </View>
          <Pressable
            onPress={() => router.push("/display")}
            accessibilityRole="button"
            accessibilityLabel={DISPLAY}
            style={[styles.row, styles.rowLine]}
          >
            <Text style={[type.body, styles.grow]}>{DISPLAY}</Text>
            <Feather name="chevron-right" size={20} color={color.ink} />
          </Pressable>
          <Pressable
            onPress={() => router.push("/invite-members")}
            accessibilityRole="button"
            accessibilityLabel={MEMBERS}
            style={[styles.row, styles.rowLine]}
          >
            <Text style={[type.body, styles.grow]}>{MEMBERS}</Text>
            <Text style={type.title}>{members.length}</Text>
            <Feather name="chevron-right" size={20} color={color.ink} />
          </Pressable>
          <Pressable
            onPress={() => router.push("/plus")}
            accessibilityRole="button"
            accessibilityLabel={PLUS}
            style={[styles.row, styles.rowLine]}
          >
            <Text style={[type.body, styles.grow]}>{PLUS}</Text>
            {families[0]?.plusSince ? <Text style={[type.plus, styles.badge]}>{ACTIVE}</Text> : null}
            <Feather name="chevron-right" size={20} color={color.ink} />
          </Pressable>
        </View>
        <GlossButton label={OUT} tone="light" onPress={() => void signOut()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  body: { padding: 16, gap: 16 },
  card: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  rowLine: { borderTopWidth: 1, borderTopColor: color.line },
  column: { flex: 1 },
  grow: { flex: 1 },
  badge: { backgroundColor: color.purpleSoft, paddingHorizontal: 6, paddingVertical: 2 },
});
