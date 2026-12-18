import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { STARTER_ROOMS } from "@/rooms";
import { Avatar, RoomTag } from "@/ui/Avatar";
import { Chip } from "@/ui/Chip";
import { DueChip } from "@/ui/DueChip";
import { FailedNote } from "@/ui/FailedNote";
import { Field } from "@/ui/Field";
import { FullScreenError } from "@/ui/FullScreenError";
import { GlossButton } from "@/ui/Gloss";
import { Header } from "@/ui/Header";
import { LineButton } from "@/ui/LineButton";
import { MessageSheet } from "@/ui/MessageSheet";
import { NavBar, type Tab } from "@/ui/NavBar";
import { PickSheet } from "@/ui/PickSheet";
import { StepSlider } from "@/ui/StepSlider";
import { CheckBox, TaskCard } from "@/ui/TaskCard";
import { color, type } from "@/ui/theme";
import { Toggle } from "@/ui/Toggle";

/** Dev gallery of the UI kit, compared against the hi-fi in T02's evidence. Open with rukun://kit. */
export default function Kit() {
  const [name, setName] = useState("Keluarga Anindita");
  const [on, setOn] = useState([true, true, false]);
  const [tab, setTab] = useState<Tab>("rooms");
  const [full, setFull] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [scale, setScale] = useState(1);

  if (full) {
    return (
      <FullScreenError
        header={<Header title="Masuk" onBack={() => setFull(false)} />}
        title="Link masuk sudah kedaluwarsa"
        line="Minta link baru, lalu ketuk dalam 15 menit."
        action="KIRIM LINK BARU"
        onAction={() => setFull(false)}
      />
    );
  }

  return (
    <View style={styles.screen}>
      <Header title="Keluarga baru" step="LANGKAH 1/2" />
      <ScrollView contentContainerStyle={styles.body}>
        <Field label="Nama keluarga" value={name} onChangeText={setName} />
        <Field label="Nama ruang" value="arisan" onChangeText={() => {}} leading={<RoomTag color={3} />} />
        <View style={styles.card}>
          {STARTER_ROOMS.map((room, i) => (
            <View key={room.name} style={[styles.row, i > 0 && styles.divider]}>
              <RoomTag color={i} />
              <View style={styles.grow}>
                <Text style={type.title}>{room.name}</Text>
                <Text style={type.small}>{room.line}</Text>
              </View>
              <Toggle label={room.name} value={on[i]} onChange={(v) => setOn(on.map((x, j) => (j === i ? v : x)))} />
            </View>
          ))}
        </View>
        <View style={styles.card}>
          <View style={styles.row}>
            <Avatar initials="L" color={0} />
            <Text style={[type.name, styles.grow]}>Laras (Anda)</Text>
            <Chip status="admin" />
          </View>
          <View style={[styles.row, styles.divider]}>
            <Avatar initials="S" color={2} />
            <Text style={[type.name, styles.grow]}>Sari</Text>
            <Chip status="joined" />
          </View>
          <View style={[styles.row, styles.divider]}>
            <Avatar initials="M" color={3} />
            <Text style={[type.name, styles.grow]}>Mama</Text>
            <Chip status="invited" />
          </View>
          <View style={[styles.row, styles.divider]}>
            <Avatar initials="B" color={4} />
            <Text style={[type.name, styles.grow]}>Bapak</Text>
            <Chip status="noApp" />
          </View>
        </View>
        <LineButton label="TAMBAH ANGGOTA" icon="plus" />
        <LineButton label="TAMBAH RUANG" icon="plus" dashed />
        <Field
          label="Kode untuk 0812 3456 7890"
          value="481903"
          onChangeText={() => {}}
          error="Kode salah. Coba lagi, sisa 2 kali."
        />
        <FailedNote onRetry={() => {}} />
        <GlossButton label="LANJUT" onPress={() => setFull(true)} />
        <GlossButton label="BAGIKAN LINK" icon="share-2" />
        <GlossButton label="SELESAI" tone="ok" />
        <GlossButton label="KEMBALI" tone="light" />
        <Header title="acara-keluarga" leading={<RoomTag color={0} />} connecting onBack={() => {}} />
        <Field label="Cari" value="" onChangeText={() => {}} hideLabel />
        <StepSlider label="Ukuran font" value={scale} steps={5} onChange={setScale} />
        <DueChip tag="HARI INI" />
        <DueChip tag="LEWAT" />
        <TaskCard title="Beli gas" meta="SARI · HARI INI" done={false} assignee={{ initials: "S", color: 2 }} />
        <CheckBox done label="Beli gas" />
        <GlossButton label="PILIH ANGGOTA" onPress={() => setPickerOpen(true)} />
        <GlossButton label="BUKA PESAN" onPress={() => setSheetOpen(true)} />
        <Header title="Hari ini" onBack={() => {}} />
        <NavBar active={tab} onChange={setTab} simple />
      </ScrollView>
      <NavBar active={tab} onChange={setTab} />
      <PickSheet
        visible={pickerOpen}
        items={[
          { key: "sari", label: "Sari" },
          { key: "bapak", label: "Bapak" },
        ]}
        selected="sari"
        onPick={() => setPickerOpen(false)}
        onClose={() => setPickerOpen(false)}
      />
      <MessageSheet
        message={sheetOpen ? { body: "Beli gas habis.", createdAt: Date.now() } : undefined}
        author={sheetOpen ? { name: "Sari", initials: "S", color: 2 } : undefined}
        onClose={() => setSheetOpen(false)}
        onTask={() => setSheetOpen(false)}
        onEvent={() => setSheetOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  body: { padding: 16, gap: 16 },
  card: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  divider: { borderTopWidth: 1, borderTopColor: color.line },
  grow: { flex: 1 },
});
