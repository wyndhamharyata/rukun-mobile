import Feather from "@expo/vector-icons/Feather";
import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { toDueOn } from "@/due";
import { toMonthGrid } from "@/events";
import { days, pad } from "@/time";
import { color, font, type } from "./theme";

const CLOSE = "Tutup";
const PREVIOUS = "Bulan sebelumnya";
const NEXT = "Bulan berikutnya";
const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

/** 5.1: a month grid from today onward. Past days cannot be picked. */
export function CalendarSheet(props: {
  visible: boolean;
  selected?: string;
  onPick: (startsOn: string) => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const today = toDueOn(Date.now());
  const now = new Date();
  const [shown, setShown] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const isThisMonth = shown.year === now.getFullYear() && shown.month === now.getMonth();
  const step = (by: number) =>
    setShown(({ year, month }) => ({ year: year + Math.floor((month + by) / 12), month: (month + by + 12) % 12 }));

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
          <View style={styles.head}>
            <Pressable
              onPress={() => step(-1)}
              disabled={isThisMonth}
              accessibilityRole="button"
              accessibilityLabel={PREVIOUS}
              hitSlop={12}
              style={isThisMonth && styles.off}
            >
              <Feather name="chevron-left" size={24} color={color.ink} />
            </Pressable>
            <Text style={[type.title, styles.monthName]}>{`${MONTH_NAMES[shown.month]} ${shown.year}`}</Text>
            <Pressable onPress={() => step(1)} accessibilityRole="button" accessibilityLabel={NEXT} hitSlop={12}>
              <Feather name="chevron-right" size={24} color={color.ink} />
            </Pressable>
          </View>
          <View style={styles.week}>
            {days.map((day) => (
              <Text key={day} style={[type.label, styles.cellText]}>
                {day}
              </Text>
            ))}
          </View>
          {toMonthGrid(shown.year, shown.month).map((week, i) => (
            <View key={i} style={styles.week}>
              {week.map((day, j) => {
                if (day === null) return <View key={j} style={styles.cell} />;

                const startsOn = `${shown.year}-${pad(shown.month + 1)}-${pad(day)}`;
                const isPast = startsOn < today;
                const isSelected = startsOn === props.selected;

                return (
                  <Pressable
                    key={j}
                    onPress={() => props.onPick(startsOn)}
                    disabled={isPast}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: isSelected, disabled: isPast }}
                    accessibilityLabel={`${day} ${MONTH_NAMES[shown.month]}`}
                    style={[styles.cell, isSelected && styles.selected]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        startsOn === today && styles.today,
                        isPast && styles.past,
                        isSelected && styles.selectedText,
                      ]}
                    >
                      {day}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "flex-end" },
  backdrop: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: color.scrim },
  panel: { backgroundColor: color.card, paddingHorizontal: 16, paddingTop: 16, gap: 6 },
  head: { flexDirection: "row", alignItems: "center", gap: 12, paddingBottom: 8 },
  monthName: { flex: 1, textAlign: "center" },
  off: { opacity: 0.3 },
  week: { flexDirection: "row" },
  cell: { flex: 1, height: 46, alignItems: "center", justifyContent: "center", borderRadius: 6 },
  cellText: { flex: 1, textAlign: "center" },
  dayText: { fontFamily: font.text, fontSize: 18, color: color.ink },
  today: { fontFamily: font.textBold, color: color.acc },
  past: { color: color.line },
  selected: { backgroundColor: color.acc },
  selectedText: { color: color.white, fontFamily: font.textBold },
});
