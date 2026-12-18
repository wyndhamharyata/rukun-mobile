# Sprint 4 · Plan

> [!abstract] Tujuan
> Koordinator bisa membuat acara dari pesan, anggota tanpa aplikasi menerima reminder di WhatsApp (tiruan) dan bisa membalas SELESAI, semua anggota bisa mencari pesan, tugas, dan acara, dan keluarga bisa berlangganan Rukun Plus (tiruan).
>
> Issues #55–#67, tanpa #65. 28 Des – 1 Jan, dikerjakan lebih awal. Rilis v0.4.0.

## 1. Tempat cek layar

Emulator `Pixel_Lite_API35` dengan mikrofon host (`hw.audioInput=yes`, `-allow-host-audio`), dan ponsel asli bila perlu.

## 2. Keputusan

Keputusan dari Sprint 3 yang tetap berlaku: D1 (Rukun Plus Rp 25.000 per bulan per keluarga, membuka reminder ke anggota tanpa aplikasi), D8 (WhatsApp untuk link masuk dan reminder, pengirim tiruan), halaman WhatsApp tiruan berlabel SIMULASI hanya di lokal dan stage dev, dan layar tanpa hi-fi direview di collage PR.

| #     | Pertanyaan                            | Keputusan                                                                                                                                                                             |
| ----- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5.1   | Tanggal acara                         | Sheet kalender bulanan, mulai hari ini, dengan panah ke bulan berikutnya.                                                                                                             |
| 5.1   | Jam acara                             | Boleh kosong. Sheet berisi jam 06.00–22.00 tiap 30 menit, ditambah "Tanpa jam".                                                                                                       |
| 5.1   | Tempat acara                          | Boleh kosong, teks bebas.                                                                                                                                                             |
| 5.1b  | Acara di Hari ini                     | Acara 7 hari ke depan. Standar: di AKAN DATANG (hi-fi 11). Sederhana: satu acara terdekat dalam 7 hari (hi-fi 11S).                                                                   |
| 8.2c  | Kapan reminder deadline dikirim       | Sehari sebelum deadline, pukul 18.00 WIB.                                                                                                                                             |
| 8.2c  | Siapa yang menerima                   | Semua PIC tugas yang belum selesai. Anggota tanpa aplikasi lewat WhatsApp (keluarga Plus); anggota dengan aplikasi lewat push.                                                        |
| 8.3   | Balasan SELESAI untuk tugas yang mana | Tiap reminder punya tombol SELESAI untuk tugasnya. Teks "SELESAI" yang diketik menandai tugas dari reminder terakhir.                                                                 |
| D1    | Toggle WhatsApp di 07 tanpa Plus      | Toggle mati dengan tag PLUS. Mengetuknya membuka paywall Rukun Plus.                                                                                                                  |
| 10.1  | Pembelian                             | Tanpa akun Google Play. Tombol langganan membuka sheet berlabel SIMULASI pengganti Google Play, dengan Bayar dan Batal. Server memverifikasi struk tiruan dan menandai keluarga Plus. |
| 10.1a | Keystore rilis dan listing Play       | Dilewati. APK tetap memakai debug keystore.                                                                                                                                           |
| 9.1   | Filter pencarian                      | SEMUA, ACARA, TUGAS seperti hi-fi 15. Pesan tampil di SEMUA. Tanpa filter ruang.                                                                                                      |

## 3. Kontrak

### 5.1 · Acara

`events`: `id` (dari ponsel), `family_id`, `message_id`, `room_id`, `title` (1–120), `starts_on` (`YYYY-MM-DD`), `starts_at` (`HH:MM` atau kosong), `place` (≤120 atau kosong), `created_by`, `version`, `created_at`. `/sync` mengembalikan `events`.

| Route                    | Isi                                                   | Jawaban                                                   |
| ------------------------ | ----------------------------------------------------- | --------------------------------------------------------- |
| `POST /api/f/:id/events` | `{ id, messageId, title, startsOn, startsAt, place }` | 201 · 200 untuk id yang sama · 400 · 401 · 404 pesan lain |

| Layar                           | Route                                 |
| ------------------------------- | ------------------------------------- |
| Acara baru, kalender, jam       | `new-event.tsx`                       |
| Kartu acara di bawah pesan (09) | `room/[id].tsx`                       |
| AKAN DATANG (11), kartu 11S     | `(tabs)/today.tsx`, `SimpleToday.tsx` |
