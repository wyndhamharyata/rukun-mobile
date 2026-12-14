import Feather from "@expo/vector-icons/Feather";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { color, font } from "./theme";
import type { IconName } from "./Gloss";

export type Tab = "today" | "rooms" | "me" | "news" | "phone";

type Item = { tab: Tab; label: string; icon: IconName; tint: string; disabled?: boolean };

const items: Item[] = [
  { tab: "today", label: "HARI INI", icon: "sun", tint: color.acc },
  { tab: "rooms", label: "RUANG", icon: "hash", tint: color.blue },
  { tab: "me", label: "SAYA", icon: "user", tint: color.purple },
];

const simpleItems: Item[] = [
  { tab: "today", label: "HARI INI", icon: "sun", tint: color.acc },
  { tab: "news", label: "KABAR", icon: "file-text", tint: color.red },
  { tab: "phone", label: "TELEPON", icon: "phone", tint: color.ok, disabled: true },
];

export function NavBar(props: { active: Tab; onChange: (tab: Tab) => void; simple?: boolean }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.outer, { paddingBottom: insets.bottom + 6 }]}>
      {(props.simple ? simpleItems : items).map(({ tab, label, icon, tint, disabled }) => {
        const selected = props.active === tab;

        return (
          <Pressable
            key={tab}
            onPress={() => props.onChange(tab)}
            disabled={disabled}
            accessibilityRole="tab"
            accessibilityState={{ selected, disabled }}
            accessibilityLabel={label}
            style={[styles.item, selected && styles.itemActive, disabled && styles.off]}
          >
            <Feather name={icon} size={20} color={tint} style={selected ? undefined : styles.iconIdle} />
            <Text style={[styles.label, selected ? styles.labelActive : styles.labelIdle]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { flexDirection: "row", gap: 6, paddingTop: 6, paddingHorizontal: 8, backgroundColor: color.nav },
  item: { flex: 1, height: 52, borderRadius: 6, alignItems: "center", justifyContent: "center", gap: 3 },
  itemActive: { backgroundColor: color.navActive },
  iconIdle: { opacity: 0.8 },
  off: { opacity: 0.45 },
  label: { fontFamily: font.monoBold, fontSize: 10, letterSpacing: 1 },
  labelActive: { color: color.white },
  labelIdle: { color: color.line },
});
