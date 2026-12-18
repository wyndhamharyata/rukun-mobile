import Feather from "@expo/vector-icons/Feather";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { toClock } from "@/time";
import { Avatar } from "./Avatar";
import { Gloss, type IconName, type Tone } from "./Gloss";
import { color, font, type } from "./theme";

const LABEL = "JADIKAN PESAN INI";
const CLOSE = "Tutup";

function Tile(props: { label: string; icon: IconName; tone: Tone; onPress?: () => void }) {
  const disabled = !props.onPress;

  return (
    <Pressable
      onPress={props.onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={props.label}
      accessibilityState={{ disabled }}
      style={styles.tile}
    >
      {({ pressed }) => (
        <Gloss tone={props.tone} pressed={pressed} style={[styles.gloss, disabled && styles.off]}>
          <View style={styles.tileBody}>
            <Feather name={props.icon} size={22} color={color.onGloss} />
            <Text style={[type.button, styles.tileLabel]}>{props.label}</Text>
          </View>
        </Gloss>
      )}
    </Pressable>
  );
}

export function MessageSheet(props: {
  message: { body: string; createdAt: number } | undefined;
  author: { name: string; initials: string; color: number } | undefined;
  onClose: () => void;
  onTask: () => void;
  onEvent: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { message, author } = props;

  return (
    <Modal visible={!!message} transparent animationType="fade" onRequestClose={props.onClose}>
      <View style={styles.root}>
        <Pressable
          style={styles.backdrop}
          onPress={props.onClose}
          accessibilityRole="button"
          accessibilityLabel={CLOSE}
        />
        {message && author ? (
          <View style={styles.card}>
            <Avatar initials={author.initials} color={author.color} size={34} />
            <View style={styles.column}>
              <View style={styles.head}>
                <Text style={[type.sender, styles.sender]}>{author.name}</Text>
                <Text style={styles.clock}>{toClock(message.createdAt)}</Text>
                <Feather name="more-horizontal" size={16} color={color.mute} style={styles.more} />
              </View>
              <Text style={[type.body, styles.body]}>{message.body}</Text>
            </View>
          </View>
        ) : null}
        <View style={[styles.panel, { paddingBottom: insets.bottom + 16 }]}>
          <Text style={[type.label, styles.panelLabel]}>{LABEL}</Text>
          <View style={styles.row}>
            <Tile label="TUGAS" icon="check-square" tone="acc" onPress={props.onTask} />
            <Tile label="ACARA" icon="calendar" tone="light" onPress={props.onEvent} />
            <Tile label="CATATAN" icon="file-text" tone="light" />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "flex-end" },
  backdrop: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: color.scrim },
  card: {
    flexDirection: "row",
    gap: 12,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 14,
    backgroundColor: color.card,
    borderWidth: 2,
    borderColor: color.acc,
  },
  column: { flex: 1, gap: 2 },
  head: { flexDirection: "row", alignItems: "center", gap: 8 },
  sender: { fontSize: 14 },
  clock: { fontFamily: font.mono, fontSize: 13, color: color.mute },
  more: { marginLeft: "auto" },
  body: { fontSize: 16, lineHeight: 24 },
  panel: { backgroundColor: color.nav, padding: 16, gap: 14 },
  panelLabel: { color: color.line, textAlign: "center" },
  row: { flexDirection: "row", gap: 10 },
  tile: { flex: 1 },
  gloss: { height: 84 },
  off: { opacity: 0.45 },
  tileBody: { flex: 1, width: "100%", height: "100%", alignItems: "center", justifyContent: "space-evenly" },
  tileLabel: { fontSize: 12, lineHeight: 16 },
});
