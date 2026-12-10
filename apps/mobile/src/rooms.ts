import { starterRooms } from "api/src/starter-rooms";

const ROOM_LINES: Record<(typeof starterRooms)[number], string> = {
  "acara-keluarga": "Ulang tahun, Lebaran, kumpul",
  "orang-tua": "Kontrol dokter, tagihan",
  kucing: "Dokter hewan, vaksin, penitipan",
};

export const STARTER_ROOMS = starterRooms.map((name) => ({ name, line: ROOM_LINES[name] }));
