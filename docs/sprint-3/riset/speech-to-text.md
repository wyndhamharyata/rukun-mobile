# Riset 7.1a · Pengenalan suara bahasa Indonesia

Anggota keluarga yang lebih tua (50–75 tahun) akan membalas pesan dengan suara. Alurnya: tekan mikrofon, suara jadi teks, teks tampil untuk dicek, lalu kirim. Kami membandingkan empat cara mengubah suara bahasa Indonesia (id-ID) menjadi teks. Tujuannya memilih satu cara untuk 7.2. Semua angka di bawah dibaca dari halaman resmi pada 18 Desember 2026, kecuali bila disebut lain.

| Opsi                                                                             | Akurasi bahasa Indonesia (WER)                                                                                                            | Latensi                                                                                | Biaya per menit               | Offline                                                                                                                                                                    | Privasi                                                                           | Usaha integrasi                                                                                                                                                                           | Bisa dites di emulator                                                                                                                                                                                                                                                                                               |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Android SpeechRecognizer** lewat `expo-speech-recognition`                     | Tidak ada angka WER resmi untuk id-ID.                                                                                                    | Streaming. Teks sementara muncul saat bicara.                                          | Gratis.                       | Bisa, di Android 13+ dengan `requiresOnDeviceRecognition`. Paket bahasa harus diunduh dulu (`androidTriggerOfflineModelDownload()`). Ketersediaan paket id-ID belum dicek. | Mode bawaan mengirim audio ke Google. Mode on-device menyimpan audio di HP.       | Rendah. Versi terbaru v58.2.0 dipasang tanpa tag khusus untuk Expo SDK 58. Ini modul Expo, jadi jalan di arsitektur baru. Perlu config plugin dan rebuild. Tidak ada perubahan di server. | Belum pasti. Mikrofon host bisa dinyalakan di emulator. Tapi layanan pengenal butuh aplikasi Google (`com.google.android.googlequicksearchbox`) atau Android System Intelligence. Keduanya mungkin tidak ada di image `google_apis`. README paket menyebut on-device tidak bisa diverifikasi di emulator Android 12. |
| **Cloudflare Workers AI** `@cf/openai/whisper-large-v3-turbo`                    | Turbo setara large-v2 di kebanyakan bahasa (pengumuman OpenAI). Whisper large-v2: **7,1 %** di FLEURS id, **8,5 %** di Common Voice 9 id. | Unggah setelah selesai bicara. Tidak ada teks sementara. Waktu proses belum diukur.    | $0,000513                     | Tidak.                                                                                                                                                                     | Audio lewat Worker kita ke Cloudflare. Halaman model: "Zero data retention: Yes". | Rendah–sedang. Binding `AI` di Worker yang sudah ada. App merekam audio (mis. `expo-audio`), lalu mengunggah ke API kita. Format audio yang diterima perlu dicek di 7.2.                  | Ya. Hanya butuh mikrofon host dan jaringan.                                                                                                                                                                                                                                                                          |
| **Cloudflare Workers AI** `@cf/openai/whisper`                                   | Ukuran model tidak disebut di halaman Cloudflare. Sebagai patokan: Whisper small 16,3 % FLEURS id, 18,4 % CV9 id.                         | Unggah.                                                                                | $0,000453                     | Tidak.                                                                                                                                                                     | Sama dengan turbo. Zero data retention.                                           | Sama dengan turbo.                                                                                                                                                                        | Ya.                                                                                                                                                                                                                                                                                                                  |
| **Google Cloud Speech-to-Text V2** (Chirp 3)                                     | id-ID didukung di `chirp_3` (region `eu`) dan `chirp`/`chirp_2` (mis. `asia-southeast1`). Tidak ditemukan angka WER resmi per bahasa.     | Streaming (`StreamingRecognize`) atau unggah (`Recognize`, audio < 1 menit).           | $0,016 (0–500 rb menit/bulan) | Tidak.                                                                                                                                                                     | Audio dikirim ke Google Cloud.                                                    | Tinggi. Akun GCP baru, service account, gRPC/REST dari Worker. Streaming dari Worker lebih rumit.                                                                                         | Ya.                                                                                                                                                                                                                                                                                                                  |
| **OpenAI** `gpt-transcribe` (pengganti `gpt-4o-mini-transcribe` dan `whisper-1`) | Tidak ditemukan angka resmi per bahasa Indonesia.                                                                                         | Unggah, hasil bisa di-stream. Streaming langsung lewat `gpt-live-transcribe` ($0,017). | $0,0045                       | Tidak.                                                                                                                                                                     | Audio dikirim ke OpenAI.                                                          | Sedang. Vendor dan kunci API baru, panggilan HTTP dari Worker. File maks. 25 MB.                                                                                                          | Ya.                                                                                                                                                                                                                                                                                                                  |

Catatan untuk OpenAI: `whisper-1`, `gpt-4o-transcribe` dan `gpt-4o-mini-transcribe` sudah berstatus deprecated. Ketiganya mati pada 26 Februari 2027. Jangan dipakai untuk build baru.

## Biaya per menit

Kurs: **1 USD = Rp18.433** (x-rates, 17 Des 2026 23:26 UTC).

| Layanan                                 | USD per menit           | Rp per menit | Gratis                                                                  |
| --------------------------------------- | ----------------------- | ------------ | ----------------------------------------------------------------------- |
| Cloudflare `whisper-large-v3-turbo`     | 0,000513 (46,63 neuron) | ≈ Rp9,5      | 10.000 neuron/hari ≈ 214 menit/hari                                     |
| Cloudflare `whisper`                    | 0,000453 (41,14 neuron) | ≈ Rp8,4      | 10.000 neuron/hari ≈ 243 menit/hari                                     |
| Google STT V2 Standard (termasuk Chirp) | 0,016                   | ≈ Rp295      | Halaman harga V2 tidak menyebut kuota gratis. V1 gratis 60 menit/bulan. |
| Google STT V2 Dynamic Batch             | 0,003                   | ≈ Rp55       | Tidak ada. Mode batch, tidak cocok untuk balasan langsung.              |
| OpenAI `gpt-transcribe`                 | 0,0045                  | ≈ Rp83       | Tidak ada.                                                              |
| OpenAI `gpt-live-transcribe`            | 0,017                   | ≈ Rp313      | Tidak ada.                                                              |
| OpenAI `whisper-1` (deprecated)         | 0,006                   | ≈ Rp111      | Tidak ada.                                                              |

Harga neuron Cloudflare: $0,011 per 1.000 neuron. Pemakaian di atas 10.000 neuron/hari butuh paket Workers Paid. Kuota direset setiap 00:00 UTC. Batas laju: 720 permintaan/menit untuk tugas pengenalan suara. Google membulatkan setiap permintaan ke atas per 1 detik.

Contoh hitung: 100 pengguna × 10 balasan suara/hari × 15 detik = 250 menit/hari ≈ 7.500 menit/bulan.

- Cloudflare turbo: 11.658 neuron/hari, 1.658 di atas kuota gratis ≈ $0,018/hari ≈ $0,55/bulan.
- OpenAI `gpt-transcribe`: ≈ $34/bulan.
- Google V2 Standard: ≈ $120/bulan.

## Rekomendasi sementara untuk 7.2

**Pilihan: Cloudflare Workers AI `@cf/openai/whisper-large-v3-turbo`.**

- Masuk ke stack yang sudah ada. Cukup binding `AI` di Worker Hono. Tidak ada vendor, akun atau kunci baru.
- Angka akurasi bahasa Indonesia yang terbit paling baik di antara yang kami temukan: setara Whisper large-v2, yaitu 7,1 % WER di FLEURS.
- Paling murah. Kuota gratis ≈ 214 menit/hari kemungkinan cukup untuk tahap awal.
- Cloudflare tidak menyimpan data (zero data retention).
- Bisa dites di emulator. Hanya butuh mikrofon host.
- Parameter yang membantu: `language: "id"`, `vad_filter: true` untuk rumah yang bising, dan `initial_prompt` berisi nama anggota keluarga.
- Kekurangan: teks baru muncul setelah selesai bicara. Untuk balasan pendek ini masih wajar, karena pengguna memang melihat pratinjau sebelum kirim.

**Cadangan: Android SpeechRecognizer lewat `expo-speech-recognition`.**

- Gratis dan menampilkan teks saat bicara.
- Bisa offline bila paket id-ID terpasang di HP.
- Dipakai bila Whisper terlalu lambat atau gagal di jaringan yang buruk.
- Bila keduanya kurang akurat untuk suara orang tua, coba Google Chirp 3. Biayanya ±30× lebih mahal.

Status rekomendasi ini **sementara**. Tes dengan rekaman suara anggota keluarga yang lebih tua (7.1b) belum dilakukan. Angka WER di atas berasal dari FLEURS dan Common Voice, yaitu rekaman bacaan yang bersih. Suara pelan, logat daerah dan rumah yang bising bisa jauh lebih buruk. Keputusan akhir menunggu hasil 7.1b.

Yang belum dicek:

- Apakah paket offline id-ID tersedia untuk SpeechRecognizer.
- Apakah image emulator `google_apis` punya layanan pengenal suara. Cek dengan `getSpeechRecognitionServices()`.
- Waktu proses Whisper di Cloudflare untuk klip 5–30 detik.
- Format audio (m4a/AAC) yang diterima model turbo.

## Sumber

1. Cloudflare Workers AI, harga (neuron, kuota gratis, harga model audio) — https://developers.cloudflare.com/workers-ai/platform/pricing/ (dibaca 18-12-2026)
2. Cloudflare, model `whisper-large-v3-turbo` — https://developers.cloudflare.com/workers-ai/models/whisper-large-v3-turbo/ (dibaca 18-12-2026)
3. Cloudflare, model `whisper` — https://developers.cloudflare.com/workers-ai/models/whisper/ (dibaca 18-12-2026)
4. Cloudflare Workers AI, batas laju — https://developers.cloudflare.com/workers-ai/platform/limits/ (dibaca 18-12-2026)
5. Google Cloud Speech-to-Text, harga — https://cloud.google.com/speech-to-text/pricing (dibaca 18-12-2026)
6. Google Cloud Speech-to-Text V2, bahasa yang didukung — https://cloud.google.com/speech-to-text/v2/docs/speech-to-text-supported-languages (dibaca 18-12-2026)
7. Google Cloud, model Chirp 3 — https://cloud.google.com/speech-to-text/v2/docs/chirp_3-model (dibaca 18-12-2026)
8. OpenAI, harga API — https://platform.openai.com/docs/pricing (dibaca 18-12-2026)
9. OpenAI, model `gpt-transcribe` — https://platform.openai.com/docs/models/gpt-transcribe (dibaca 18-12-2026)
10. OpenAI, model `gpt-4o-mini-transcribe` — https://platform.openai.com/docs/models/gpt-4o-mini-transcribe (dibaca 18-12-2026)
11. OpenAI, model `whisper-1` — https://platform.openai.com/docs/models/whisper-1 (dibaca 18-12-2026)
12. OpenAI, panduan transkripsi (status deprecated, batas 25 MB) — https://platform.openai.com/docs/guides/speech-to-text (dibaca 18-12-2026)
13. Radford dkk., "Robust Speech Recognition via Large-Scale Weak Supervision", Tabel 11 (Common Voice 9) dan Tabel 13 (FLEURS) — https://arxiv.org/abs/2212.04356 (versi HTML: https://ar5iv.labs.arxiv.org/html/2212.04356) (dibaca 18-12-2026)
14. OpenAI, pengumuman Whisper turbo — https://github.com/openai/whisper/discussions/2363 (dibaca 18-12-2026)
15. `expo-speech-recognition`, README (versi, tabel kompatibilitas, on-device, emulator) — https://github.com/jamsch/expo-speech-recognition (dibaca 18-12-2026)
16. Android Emulator, kontrol tambahan (mikrofon host) — https://developer.android.com/studio/run/emulator-extended-controls (dibaca 18-12-2026)
17. Kurs USD/IDR — https://www.x-rates.com/calculator/?from=USD&to=IDR&amount=1 (dibaca 18-12-2026)
