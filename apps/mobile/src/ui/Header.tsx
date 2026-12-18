import Feather from "@expo/vector-icons/Feather";
import type { ReactNode } from "react";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { color, type } from "./theme";

export function Header(props: {
  title: string;
  sub?: string;
  connecting?: boolean;
  onBack?: () => void;
  step?: string;
  right?: ReactNode;
  leading?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  let sub: ReactNode = null;

  if (props.connecting) {
    sub = (
      <View style={styles.connecting}>
        <View style={styles.dot} />
        <Text style={[type.sub, styles.connectingText]}>Menghubungkan…</Text>
      </View>
    );
  } else if (props.sub) {
    sub = <Text style={type.sub}>{props.sub}</Text>;
  }

  return (
    <View style={[styles.outer, { paddingTop: insets.top + 10, minHeight: insets.top + 64 }]}>
      {props.onBack && (
        <Pressable onPress={props.onBack} accessibilityRole="button" accessibilityLabel="Kembali" hitSlop={12}>
          <Feather name="chevron-left" size={24} color={color.ink} />
        </Pressable>
      )}
      {props.leading}
      <View style={styles.titleColumn}>
        <Text style={type.title} numberOfLines={1}>
          {props.title}
        </Text>
        {sub}
      </View>
      {props.step ? <Text style={type.label}>{props.step}</Text> : null}
      {props.right}
    </View>
  );
}

/** 9.1b: the header search icon opens Cari. */
export function SearchButton() {
  return (
    <Pressable onPress={() => router.push("/search")} accessibilityRole="button" accessibilityLabel="Cari" hitSlop={12}>
      <Feather name="search" size={22} color={color.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingBottom: 12,
    paddingHorizontal: 16,
    backgroundColor: color.bg,
    borderBottomWidth: 1,
    borderBottomColor: color.line,
  },
  titleColumn: { flex: 1 },
  connecting: { flexDirection: "row", alignItems: "center", gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: color.amberDot },
  connectingText: { color: color.amberInk },
});
