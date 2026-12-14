import Feather from "@expo/vector-icons/Feather";
import type { ReactNode } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { color, type } from "./theme";

const CLOSE = "Tutup";

export function PickSheet(props: {
  visible: boolean;
  items: { key: string; label: string; leading?: ReactNode }[];
  selected?: string;
  onPick: (key: string) => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={props.visible} transparent animationType="fade" onRequestClose={props.onClose}>
      <View style={styles.root}>
        <Pressable
          style={styles.backdrop}
          onPress={props.onClose}
          accessibilityRole="button"
          accessibilityLabel={CLOSE}
        />
        <View style={[styles.panel, { paddingBottom: insets.bottom + 16 }]}>
          <ScrollView style={styles.list}>
            {props.items.map((item) => {
              const checked = item.key === props.selected;

              return (
                <Pressable
                  key={item.key}
                  onPress={() => props.onPick(item.key)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked }}
                  accessibilityLabel={item.label}
                  style={styles.row}
                >
                  {item.leading}
                  <Text style={[type.lead, styles.label]}>{item.label}</Text>
                  {checked ? <Feather name="check" size={20} color={color.acc} /> : null}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "flex-end" },
  backdrop: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: color.scrim },
  panel: { maxHeight: "80%", backgroundColor: color.card, paddingHorizontal: 16, paddingTop: 8 },
  list: { flexGrow: 0 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, height: 56 },
  label: { flex: 1 },
});
