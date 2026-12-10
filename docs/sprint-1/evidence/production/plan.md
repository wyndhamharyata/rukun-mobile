# Production · alur lengkap: evidence

> [!info] Run 10 Dec, 19:09–19:37, production `rukun.mwyndham.dev` (D1 di `apac`). Build debug di `Pixel_Lite_API35` dengan `EXPO_PUBLIC_API_URL=https://rukun.mwyndham.dev`. Laras di emulator. Sari lewat `npm run post-as` dengan `API_URL` production. Video direkam di 19:34–19:37 dengan nomor baru.

![Alur lengkap di production](collage.png)

| Langkah                                                                       | Diharapkan                                    | Terlihat                                              |     |
| ----------------------------------------------------------------------------- | --------------------------------------------- | ----------------------------------------------------- | --- |
| `npm run deploy:prod`                                                         | Worker, D1, Durable Object, domain; migrasi   | sama, `0000_init.sql` ✅                              | OK  |
| Smoke: `assetlinks.json`, `/api/me` tanpa sesi, `/j/NOPE`                     | 200, 401, W1 404                              | sama                                                  | OK  |
| A1, ketik `0812 9999 0001`, KIRIM LINK MASUK                                  | A2, link masuk di log Worker                  | sama, dibaca dengan `wrangler tail`                   | OK  |
| Link dibuka                                                                   | A3 Nama Anda                                  | sama                                                  | OK  |
| A3 "Laras", M0, 01 "Keluarga Anindita" dengan tiga ruang                      | 02, Laras ADMIN                               | sama                                                  | OK  |
| B1 "Sari"                                                                     | Sari DIUNDANG                                 | sama                                                  | OK  |
| `post-as -- +6281299990002 --join <kode> Sari`                                | 02 Laras: BERGABUNG tanpa reload              | sama                                                  | OK  |
| SELESAI, `acara-keluarga`, kirim pesan                                        | pesan langsung tampil, "2 anggota"            | sama                                                  | OK  |
| Sari kirim lewat `post-as`                                                    | pesan tampil tanpa reload                     | sama                                                  | OK  |
| KELUAR, masuk lagi; link dikirim ke emulator sebagai SMS, diketuk di Messages | Rukun terbuka lewat App Links, langsung ke 04 | sama, 04 dengan "Sari: Siap, saya bawa kue"           | OK  |
| Run yang sama direkam dengan nomor baru, lembar bagikan dibuka                | video demo                                    | 55 detik, link undangan `/j/BT374U` di lembar bagikan | OK  |

| APK rilis universal (`assembleRelease`, URL production) dipasang di atas dev client | 4 ABI; 04 dengan data production, tanpa tombol dev; pesan Sari tiba live | sama, 96 MB, sertifikat `FA:C6:17…` seperti `assetlinks.json` | OK |

> [!note] Catatan
>
> - Google Messages mati di AVD ini. Saya menyalakannya dengan `pm enable` dan menjadikannya aplikasi SMS. `pm disable-user com.google.android.apps.messaging` mengembalikannya.
> - Kode pertama kedaluwarsa (15 menit) saat Messages disiapkan. KIRIM ULANG memberi kode baru, sesuai aturan 1.1.
> - Emulator memakai keyboard fisik, jadi Gboard hanya menampilkan toolbar kecil, dan teks diketik lewat `adb`.

> [!warning] Belum dicek
>
> - Link masuk belum dikirim lewat WhatsApp atau SMS sungguhan (D8). Di video, saya mengirim link dari log Worker ke emulator sebagai SMS.
> - Build rilis di ponsel asli.
> - Dua ponsel yang chat bersamaan. Pengirim kedua adalah skrip `post-as`.
