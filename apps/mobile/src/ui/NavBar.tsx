import Feather from "@expo/vector-icons/Feather";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { color, font } from "./theme";
import type { IconName } from "./Gloss";

export type Tab = "today" | "rooms" | "me";

const items: { tab: Tab; label: string; icon: IconName; tint: string }[] = [
  { tab: "today", label: "HARI INI", icon: "sun", tint: color.acc },
  { tab: "rooms", label: "RUANG", icon: "hash", tint: color.blue },
  { tab: "me", label: "SAYA", icon: "user", tint: color.purple },
];

export function NavBar(props: { active: Tab; onChange: (tab: Tab) => void }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.outer, { paddingBottom: insets.bottom + 6 }]}>
      {items.map(({ tab, label, icon, tint }) => {
        const selected = props.active === tab;

        return (
          <Pressable
            key={tab}
            onPress={() => props.onChange(tab)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={label}
            style={[styles.item, selected && styles.itemActive]}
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
  label: { fontFamily: font.monoBold, fontSize: 10, letterSpacing: 1 },
  labelActive: { color: color.white },
  labelIdle: { color: color.line },
});
