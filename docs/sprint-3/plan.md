# Sprint 3 · Plan

> [!abstract] Tujuan
> Anggota yang lebih tua bisa menelepon keluarga dengan satu ketukan dan membalas dengan suara. Riset memutuskan pengenalan suara dan kanal WhatsApp atau SMS, dan uji ulang memberi daftar perbaikan.
>
> 12 SP, issues #43–#54. 21–25 Des. Sprint 3 dan 4 dikerjakan berurutan tanpa jeda, dengan dua milestone dan dua rilis: v0.3.0 dan v0.4.0.

## 1. Tempat cek layar

Emulator `Pixel_Lite_API35` (image `google_apis`, ada Google Play services untuk FCM). Versi web dari Sprint 2 tetap ada sebagai cadangan. Mikrofon, panggilan `tel:`, dan push hanya dicek di emulator.

## 2. Keputusan

| #    | Pertanyaan                    | Keputusan                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ---- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D8   | Kanal link masuk dan reminder | Kanal diputuskan di 8.1c. Link masuk tetap berupa link, juga lewat kanal itu. Pengirimnya **tiruan**: proyek ini tugas kuliah, jadi biaya API WhatsApp atau SMS tidak sepadan.                                                                                                                                                                                                                                                                                                                           |
| –    | Layar WhatsApp tiruan         | Halaman web berlabel **SIMULASI** yang menampilkan pesan dari pengirim tiruan per nomor, dan bisa membalas (untuk 8.3). Hanya di lokal dan stage dev. Production tetap mencetak link masuk ke log.                                                                                                                                                                                                                                                                                                       |
| 7.1b | Uji dengan suara orang tua    | Diuji product owner di ponsel asli (itel P661N) dengan pipeline 7.2 dan dinyatakan berhasil, 18 Des. Tingkat kesalahan kata per penutur tidak diukur.                                                                                                                                                                                                                                                                                                                                                    |
| –    | R01 tanpa peserta             | Sesi disimulasikan: walkthrough think-aloud di emulator dengan skrip R01a, diberi label jelas bukan peserta asli.                                                                                                                                                                                                                                                                                                                                                                                        |
| –    | Push sungguhan (sisa 4.3)     | EAS `projectId` dan kunci FCM V1 disiapkan pemilik akun. Push dicek di emulator.                                                                                                                                                                                                                                                                                                                                                                                                                         |
| L8   | Telepon tanpa desain          | Digambar dengan token hi-fi dan direview di collage PR.                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 7.1c | Pengenalan suara untuk 7.2    | Dipilih product owner: **Whisper large-v3-turbo di laptop sendiri** (whisper.cpp, model GGUF Q8), dijangkau lewat tunnel Cloudflare, dengan antrean bila laptop mati. Bahasa `id`. Alasan: model terbuka dengan angka WER bahasa Indonesia terbaik yang terbit (±7,1 % di FLEURS), tanpa biaya per menit, audio tidak dikirim ke layanan pihak ketiga, dan laptop boleh mati selama demo tetap jalan. Pilihan lain dari riset ada di `docs/sprint-3/riset/speech-to-text.md`. Dikunci: 7.1b sudah diuji. |
| 8.1c | Kanal link masuk dan reminder | **WhatsApp** untuk keduanya. Link masuk tetap berupa link. Reminder memakai template utility dengan tombol "SELESAI". Penyedia bila sungguhan: Meta Cloud API langsung. Perkiraan untuk 100 keluarga Plus: reminder Rp1.426.600 dan link masuk Rp213.990, total **±Rp1.640.590/bulan**, di bawah pendapatan Plus Rp2.500.000, jadi layak. Di proyek ini pengirimnya tiruan (D8), jadi biayanya Rp0. Rincian di `docs/sprint-3/riset/whatsapp-sms.md`.                                                    |
| –    | Daftar potong                 | Tidak ada. Semua item dikerjakan.                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

Keputusan untuk Sprint 4 (dicatat sekarang agar 8.1c dan 10.1 searah):

| #   | Pertanyaan         | Keputusan                                                                                                                          |
| --- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Rukun Plus         | Rp 25.000 per bulan per keluarga. Plus membuka reminder ke anggota tanpa aplikasi (8.2b, 8.2c, 8.3). Link masuk bukan fitur Plus.  |
| –   | Langganan (10.1)   | Tanpa akun Google Play: keystore rilis dan `assetlinks.json` sungguhan, paywall sungguhan, pembelian dan verifikasi server tiruan. |
| –   | Layar tanpa desain | Cari, form dan kartu acara, paywall: digambar dengan token hi-fi dan direview di collage PR.                                       |

### Perilaku yang belum ditulis di spesifikasi (#87)

| #   | Perilaku                                                                               | Keputusan                                                       |
| --- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| H1  | Membuka satu Kabar menandai ruangnya terbaca sampai pesan itu                          | Pertahankan                                                     |
| H2  | SELESAI di Kabar tanpa BATALKAN                                                        | Diperbaiki: BATALKAN 5 detik seperti 11S                        |
| H3  | Balasan gagal tidak terlihat oleh pengguna Sederhana                                   | Diperbaiki: Balas tetap terbuka sampai terkirim, gagal = ULANGI |
| H4  | Pesan gagal atau menunggu hilang saat aplikasi ditutup                                 | Diperbaiki: disimpan di perangkat, tampil gagal dengan ULANGI   |
| H5  | Layar kosong bila pesan atau ruang belum tersinkron                                    | Diperbaiki: header dengan "Menghubungkan…"                      |
| H6  | Pesan dari anggota yang tidak dikenal tampil dengan nama saya                          | Diperbaiki: tanpa nama sampai data anggota tiba                 |
| H7  | Izin notifikasi diminta tepat setelah buat atau gabung; ditolak = tidak diminta lagi   | Pertahankan                                                     |
| H8  | Hari ini Standar memuat semua tugas terbuka                                            | Diperbaiki: lewat dan hari ini di atas, sisanya di AKAN DATANG  |
| H9  | Centang di Hari ini Standar tanpa batal                                                | Diperbaiki: BATALKAN 5 detik                                    |
| H10 | Tugas selesai bisa dibuka lagi oleh PIC atau pembuat                                   | Pertahankan                                                     |
| H11 | Di 14, tugas selesai hilang setelah tanggal deadline lewat                             | Pertahankan                                                     |
| H12 | Nomor WhatsApp dihapus saat anggota tanpa aplikasi bergabung                           | Diperbaiki: nomor tetap disimpan                                |
| H13 | Semua anggota boleh membuat tugas dan menambah anggota; ADMIN hanya label              | Pertahankan                                                     |
| H14 | Nomor harus +628 dan 8–11 digit, juga untuk WhatsApp                                   | Pertahankan                                                     |
| H15 | Telepon: nomor akun dulu, lalu WhatsApp; nomor terlihat seluruh keluarga               | Pertahankan                                                     |
| H16 | Batas undangan 60 per menit per IP                                                     | Pertahankan                                                     |
| H17 | Membuat keluarga saat sudah punya keluarga (409) dianggap berhasil                     | Pertahankan                                                     |
| H18 | Undangan yang ditahan hilang bila aplikasi ditutup sebelum masuk                       | Diperbaiki: disimpan di perangkat                               |
| H19 | J1/J2: nama sudah dipilih dan 429 tampil sebagai "Belum tersambung"                    | Diperbaiki: teks sesuai sebab                                   |
| H20 | Push yang terakhir diketuk dibaca ulang setiap keluarga dimuat                         | Diperbaiki: dibaca sekali                                       |
| H21 | Ruang baru bisa mendapat warna yang sama dengan ruang lain                             | Diperbaiki: warna yang belum dipakai                            |
| H22 | Inisial bisa kembar                                                                    | Pertahankan                                                     |
| H23 | Batas 2000 karakter pesan, 40 nama, 120 judul                                          | Pertahankan                                                     |
| H24 | Keluar dari layar saat BATALKAN berjalan langsung mengirim selesai                     | Pertahankan                                                     |
| P1  | D4: Kabar hanya pesan admin                                                            | Diubah: Kabar memuat pesan dari semua anggota, menggantikan D4. |
| P2  | D5: Sederhana tidak bisa keluar; KELUAR tanpa konfirmasi                               | Pertahankan                                                     |
| P3  | L9: deadline hanya 14 hari ke depan                                                    | Pertahankan                                                     |
| P4  | Rencana Sprint 1–2 lain (font, tampilan, Ruang Standar, jumlah anggota, W1, pratinjau) | Pertahankan                                                     |

## 3. Kontrak 7.2 · Balas dengan suara

Rekaman diubah menjadi teks oleh Whisper large-v3-turbo di laptop pemilik (whisper.cpp), lewat tunnel Cloudflare `stt.mwyndham.dev`. Bila laptop mati, rekaman menunggu di server dan laptop mengambilnya saat hidup lagi. Laptop dijalankan dengan `npm run stt` (tiga pane Rex: whisper-server, bridge, tunnel).

| Route                            | Dipanggil oleh | Isi                    | Jawaban                                                              |
| -------------------------------- | -------------- | ---------------------- | -------------------------------------------------------------------- |
| `POST /api/f/:familyId/voice`    | ponsel         | `{ id, audio }` base64 | 200 `{ text }` dari laptop · 202 menunggu · 400 · 401                |
| `GET /api/f/:familyId/voice/:id` | ponsel, 5 dtk  | –                      | 200 `{ text }` · 202 menunggu · 404 bila tidak ada atau lewat 7 hari |
| `GET /api/stt/jobs`              | laptop, 15 dtk | `Bearer STT_SECRET`    | 5 rekaman tertua yang menunggu; yang lewat 7 hari dihapus            |
| `POST /api/stt/jobs/:id`         | laptop         | `{ text }`             | 204; audio dihapus                                                   |
| `POST /transcribe` (laptop)      | API            | audio, `Bearer`        | `{ text }`; batas waktu 20 detik, lalu rekaman menunggu              |

`voice_jobs`: `id` (dari ponsel), `family_id`, `member_id`, `audio`, `text`, `created_at`. `messages.voice` menandai pesan dari rekaman (tag SUARA, hi-fi 13).

Rekaman AAC mono 16 kHz 32 kbps, ±240 KB per menit. Satu baris D1 maksimal 2 MB, jadi audio base64 dibatasi 1,9 juta karakter (±6 menit).
