# Sprint 4 · Plan

> [!abstract] Tujuan
> Koordinator bisa membuat acara dari pesan, anggota tanpa aplikasi menerima reminder di WhatsApp (tiruan) dan bisa membalas SELESAI, semua anggota bisa mencari pesan, tugas, dan acara, dan keluarga bisa berlangganan Rukun Plus (tiruan).
>
> Issues #55–#67, tanpa #65. 28 Des – 1 Jan, dikerjakan lebih awal. Rilis v0.4.0.

## 1. Tempat cek layar

Emulator `Pixel_Lite_API35` dengan mikrofon host (`hw.audioInput=yes`, `-allow-host-audio`), dan ponsel asli bila perlu.

## 2. Keputusan

Keputusan dari Sprint 3 yang tetap berlaku: D1 (Rukun Plus Rp 25.000 per bulan per keluarga, membuka reminder ke anggota tanpa aplikasi), D8 (WhatsApp untuk link masuk dan reminder, pengirim tiruan), halaman WhatsApp tiruan berlabel SIMULASI hanya di lokal dan stage dev, dan layar tanpa hi-fi direview di collage PR.

| #     | Pertanyaan                            | Keputusan                                                                                                                                                                                                          |
| ----- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 5.1   | Tanggal acara                         | Sheet kalender bulanan, mulai hari ini, dengan panah ke bulan berikutnya.                                                                                                                                          |
| 5.1   | Jam acara                             | Boleh kosong. Sheet berisi jam 06.00–22.00 tiap 30 menit, ditambah "Tanpa jam".                                                                                                                                    |
| 5.1   | Tempat acara                          | Boleh kosong, teks bebas.                                                                                                                                                                                          |
| 5.1b  | Acara di Hari ini                     | Acara 7 hari ke depan. Standar: di AKAN DATANG (hi-fi 11). Sederhana: satu acara terdekat dalam 7 hari (hi-fi 11S).                                                                                                |
| 8.2c  | Kapan reminder deadline dikirim       | Sehari sebelum deadline, pukul 18.00 WIB.                                                                                                                                                                          |
| 8.2c  | Siapa yang menerima                   | Semua PIC tugas yang belum selesai. Anggota tanpa aplikasi lewat WhatsApp (keluarga Plus); anggota dengan aplikasi lewat push.                                                                                     |
| 8.3   | Balasan SELESAI untuk tugas yang mana | Tiap reminder punya tombol SELESAI untuk tugasnya. Teks "SELESAI" yang diketik menandai tugas dari reminder terakhir.                                                                                              |
| D1    | Toggle WhatsApp di 07 tanpa Plus      | Toggle mati dengan tag PLUS. Mengetuknya membuka paywall Rukun Plus.                                                                                                                                               |
| 10.1  | Pembelian                             | Tanpa akun Google Play. Tombol langganan membuka sheet berlabel SIMULASI pengganti Google Play, dengan Bayar dan Batal. Server memverifikasi struk tiruan dan menandai keluarga Plus.                              |
| 10.1a | Keystore rilis dan listing Play       | Dilewati. APK tetap memakai debug keystore.                                                                                                                                                                        |
| 9.1   | Filter pencarian                      | SEMUA, ACARA, TUGAS seperti hi-fi 15. Pesan tampil di SEMUA. Tanpa filter ruang.                                                                                                                                   |
| 5.2   | Cara mengenali tanggal, jam, tempat   | Dua tahap: aturan di ponsel langsung mengisi form, lalu Gemma 3 4B (Q4, llama.cpp) di laptop merevisinya lewat API dan tunnel yang sama dengan suara. Tanpa antrean: bila laptop mati, hasil aturan tetap dipakai. |
| 5.2   | Usulan di form                        | Terisi langsung, tiap kolom punya × untuk menghapus. Jawaban laptop mengganti kolom yang belum disentuh.                                                                                                           |
| 5.x   | 15S Acara berikutnya                  | Dibuat. Kartu acara di Standar dan Sederhana membuka 15S. Daftar "TUGAS ANDA": tugas saya dari pesan yang sama, selesai atau belum.                                                                                |
| 8.2   | Opt-in WhatsApp                       | Disimulasikan: anggota tanpa aplikasi "mengirim" opt-in dari halaman WhatsApp tiruan sebelum reminder tiba.                                                                                                        |
| 10.1  | Siapa yang bisa berlangganan          | Hanya admin. Anggota lain melihat paywall, dengan tombol yang menyebut hanya admin yang bisa berlangganan.                                                                                                         |
| 10.1  | Pintu ke paywall                      | Toggle WhatsApp di 07 dan baris Rukun Plus di Saya (Standar), yang menampilkan status bila sudah berlangganan.                                                                                                     |
| 10.1  | Berhenti berlangganan                 | BERHENTI LANGGANAN di layar Plus; dalam simulasi Plus langsung berakhir.                                                                                                                                           |
| 9.1   | Mengetuk hasil pencarian              | Membuka ruangnya dan menggulir ke pesan asal, yang disorot sebentar.                                                                                                                                               |
| –     | Akhir sprint                          | Rilis penuh v0.4.0 seperti v0.3.0.                                                                                                                                                                                 |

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

### 5.2 · Usulan dari pesan

| Route                         | Isi                       | Jawaban                                                                    |
| ----------------------------- | ------------------------- | -------------------------------------------------------------------------- |
| `POST /api/f/:id/parse-event` | `{ text, sentOn, guess }` | 200 `{ dateWords, startsAt, place }` · 503 laptop mati · 502 jawaban salah |
| `POST /parse-event` (laptop)  | sama, `Bearer STT_SECRET` | Gemma 3 4B lewat llama-server (port 8180), JSON schema                     |

Layar 15S: `event/[id].tsx`, dibuka dari kartu acara di ruang, AKAN DATANG, dan 11S.

### 8.2a · Pengirim WhatsApp

`wa_numbers`: `phone`, `opted_in_at`, `unreachable` (simulasi). `wa_messages`: `id`, `phone`, `direction` (out, in), `kind` (login, task, reminder, reply, optin), `body`, `task_id`, `status` (queued, sent, failed, no_optin, received), `created_at`.

`sendWhatsApp()` mencatat pesan lalu mengirimnya lewat Queue `WaQueue` (3 kali coba ulang, lalu `failed`). Pesan bisnis ke nomor tanpa opt-in dicatat `no_optin` dan tidak dikirim; link masuk tidak butuh opt-in. Dengan `WA_SIM` (lokal dan dev) pesan tampil di `/sim/wa`; production hanya menulisnya ke log.

### 10.1 · Rukun Plus

`families.plus_since` (null tanpa Plus), `tasks.whatsapp`. Migrasi 0008.

| Route                              | Siapa | Isi                 | Jawaban                                     |
| ---------------------------------- | ----- | ------------------- | ------------------------------------------- |
| `POST /api/f/:id/plus/purchase`    | admin | –                   | `{ purchaseToken }` (pengganti Google Play) |
| `POST /api/f/:id/plus`             | admin | `{ purchaseToken }` | 204 · 400 struk tidak sah · 403 bukan admin |
| `DELETE /api/f/:id/plus`           | admin | –                   | 204                                         |
| `POST /api/f/:id/tasks` `whatsapp` | semua | `whatsapp: true`    | 403 `plus_required` tanpa Plus              |

Layar: `plus.tsx` (paywall, sheet SIMULASI), baris Rukun Plus di Saya, toggle WhatsApp di 07.

### 8.2b, 8.2c · Tugas dan pengingat

- 8.2b: `POST /tasks` dengan `whatsapp: true` untuk anggota tanpa aplikasi mengirim WhatsApp "<pembuat> memberi Anda tugas: …" lewat `sendWhatsApp`.
- 8.2c: cron `0 11 * * *` (18.00 WIB) mengingatkan tugas yang belum selesai dengan deadline besok, sekali (`tasks.reminded_at`, migrasi 0009): WhatsApp untuk anggota tanpa aplikasi bila keluarga Plus dan toggle WhatsApp menyala; push "Pengingat tugas" untuk anggota dengan aplikasi bila notifikasi aplikasi menyala.

### 8.3 · SELESAI dari WhatsApp

Balasan masuk (`receiveWhatsApp`, dipanggil halaman tiruan sebagai webhook kanal) yang diawali "SELESAI" menandai tugas selesai seperti 4.2: tombol SELESAI membawa id tugasnya; teks yang diketik berarti tugas dari pesan terakhir yang membawa tugas. Hanya PIC tugas itu (nomor WhatsApp anggota) yang bisa; lainnya diabaikan. Rukun membalas "Terima kasih. … ditandai selesai."

### 9.1 · Cari

| Route                            | Isi                                | Jawaban                                                            |
| -------------------------------- | ---------------------------------- | ------------------------------------------------------------------ |
| `GET /api/f/:id/search?q=&type=` | `q` 2–100, `type` all, event, task | `{ hits: [{ kind, id, messageId, roomId }] }`; acara, pesan, tugas |

Ponsel menampilkan hasil dari data yang sudah tersinkron. Layar `search.tsx`; ruang menerima `message` untuk menggulir dan menyorot.
