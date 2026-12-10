# 2.2 · Pesan: evidence

> [!info] Run 10 Dec, 18:09, local API and the debug build on `Pixel_Lite_API35`. Second round: the first send failed (see below). Rina is on the emulator. Sari posts with `npm run post-as`.

![Hi-fi 05 vs emulator](collage.png)

| Langkah                                                          | Diharapkan                                              | Terlihat                                     |     |
| ---------------------------------------------------------------- | ------------------------------------------------------- | -------------------------------------------- | --- |
| 04, lalu ketuk `acara-keluarga`                                  | 05 dengan garis hari, pesan Mama, "3 anggota"           | "KAM 10 DES", pesan Mama `17.41`             | OK  |
| Rina kirim pesan                                                 | pesan langsung tampil                                   | sama                                         | OK  |
| Sari kirim lewat `post-as` saat 05 terbuka                       | pesan tampil tanpa reload, penanda baca ikut maju       | sama; `read_at` Rina = pesan Sari            | OK  |
| Kembali ke 04, Sari kirim ke `orang-tua`                         | pratinjau dan badge 1 tampil live                       | "Sari: Bapak minta dijemput jam 8.", badge 1 | OK  |
| API dihentikan saat 05 terbuka                                   | "Menghubungkan…", kirim gagal dengan ULANGI (pola 3, 4) | sama, pesan redup dengan "Gagal terkirim"    | OK  |
| API jalan lagi, ULANGI                                           | pesan terkirim dengan id yang sama                      | sama, "3 anggota" kembali                    | OK  |
| Dev client dibangun ulang (`npm run android`), kirim ke `kucing` | APK baru jalan, pesan terkirim                          | sama                                         | OK  |
| `npm run check`                                                  | lulus                                                   | 57 test API dan 12 test ponsel lulus         | OK  |

> [!bug] Ditemukan di round pertama
> Kirim gagal dengan "No secure random number generator available". Hermes tidak punya Web Crypto, dan TanStack DB membutuhkannya untuk id transaksi. `expo-crypto` dipasang lagi dan `src/crypto.ts` mengisi `crypto` di ponsel.

> [!warning] Belum dicek
>
> - Dua emulator yang chat bersamaan. Pengirim kedua di run ini adalah skrip `post-as`.
