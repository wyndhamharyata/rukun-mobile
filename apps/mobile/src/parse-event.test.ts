import assert from "node:assert/strict";
import { test } from "node:test";
import { guessEvent } from "./parse-event.ts";

// Friday 18 December 2026, 09.00 in the phone's time zone.
const sent = new Date(2026, 11, 18, 9, 0).getTime();

const cases: [string, { startsOn?: string; startsAt?: string; place?: string }][] = [
  ["Minggu jam 10 di rumah Ibu", { startsOn: "2026-12-20", startsAt: "10:00", place: "rumah Ibu" }],
  [
    "Ulang tahun Ibu Sabtu jam 11 di rumah Bapak. Tolong pesan kue ya.",
    { startsOn: "2026-12-19", startsAt: "11:00", place: "rumah Bapak" },
  ],
  [
    "Besok jam 7 malam makan di Rumah Makan Sederhana",
    { startsOn: "2026-12-19", startsAt: "19:00", place: "Rumah Makan Sederhana" },
  ],
  ["Lusa jam 9.30 kontrol ke RS Harapan Kita", { startsOn: "2026-12-20", startsAt: "09:30", place: "RS Harapan Kita" }],
  [
    "Arisan tanggal 27 Desember jam 4 sore di rumah Tante Rina",
    { startsOn: "2026-12-27", startsAt: "16:00", place: "rumah Tante Rina" },
  ],
  ["Kontrol dokter Bapak hari Selasa jam 9", { startsOn: "2026-12-22", startsAt: "09:00" }],
  ["Vaksin Miko tgl 5 jam 10:00 di klinik hewan", { startsOn: "2027-01-05", startsAt: "10:00", place: "klinik hewan" }],
  ["Kumpul 31/12 jam 20.00 di rumah Mama", { startsOn: "2026-12-31", startsAt: "20:00", place: "rumah Mama" }],
  ["Lebaran 20 Maret 2027 di Bandung", { startsOn: "2027-03-20", place: "Bandung" }],
  ["Rapat keluarga hari ini jam setengah 8 malam", { startsOn: "2026-12-18", startsAt: "19:30" }],
  ["Jemput Om Hadi di stasiun Gambir pukul 06.15", { startsAt: "06:15", place: "stasiun Gambir" }],
  ["Nanti sore jam 5 ke pasar", { startsOn: "2026-12-18", startsAt: "17:00", place: "pasar" }],
  ["Jumat jam 1 siang di masjid", { startsOn: "2026-12-25", startsAt: "13:00", place: "masjid" }],
  ["Pengajian Kamis malam jam 8 di rumah Pak RT", { startsOn: "2026-12-24", startsAt: "20:00", place: "rumah Pak RT" }],
  ["Tolong beli gas ya", {}],
  ["Makan malam 2 Jan jam 18.30 di Sate Senayan", { startsOn: "2027-01-02", startsAt: "18:30", place: "Sate Senayan" }],
  ["Sabtu depan di villa Puncak", { startsOn: "2026-12-19", place: "villa Puncak" }],
  ["Senin pagi jam 6 berangkat dari rumah", { startsOn: "2026-12-21", startsAt: "06:00", place: "rumah" }],
  ["Tanggal 10 Januari kita ke Yogyakarta", { startsOn: "2027-01-10", place: "Yogyakarta" }],
  [
    "Rabu jam 10.00 pagi di kantor kelurahan, bawa KTP",
    { startsOn: "2026-12-23", startsAt: "10:00", place: "kantor kelurahan" },
  ],
  ["Ulang tahun Kakek 17 Desember di rumah Kakek", { startsOn: "2027-12-17", place: "rumah Kakek" }],
  ["Arisan bulan depan tgl 20, jam 4 sore", { startsOn: "2027-01-20", startsAt: "16:00" }],
];

for (const [text, expected] of cases) {
  test(`given "${text}", the rules guess ${JSON.stringify(expected)}`, () => {
    const guess = guessEvent(text, sent);

    assert.deepEqual(Object.fromEntries(Object.entries(guess).filter(([, value]) => value !== undefined)), expected);
  });
}
