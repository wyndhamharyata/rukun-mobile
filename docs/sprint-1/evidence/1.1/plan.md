# 1.1 · Login: evidence

> [!info] Run 10 Dec, 15:56, local API (`npm run dev:api`) and the debug build on `Pixel_Lite_API35`. Third and final round of the emulator check.

![Design vs emulator](collage.png)

| Langkah                                        | Diharapkan                                    | Terlihat                                                                           |     |
| ---------------------------------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------- | --- |
| Buka Rukun tanpa sesi                          | A1 Masuk                                      | A1, field nomor                                                                    | OK  |
| 0815 5555 0003 → KIRIM LINK MASUK              | A2, link tercetak di pane **api**             | A2 "Cek WhatsApp", `login link: https://rukun.mwyndham.dev/m#6281555550003-861139` | OK  |
| Buka link (`npm run link`)                     | aplikasi terbuka, akun baru → A3              | A3 "Nama Anda"                                                                     | OK  |
| "Dimas" → LANJUT                               | M0                                            | M0 "Mulai"                                                                         | OK  |
| KELUAR → masuk lagi → MASUKKAN KODE → `000000` | pola 1: "Kode salah. Coba lagi, sisa 2 kali." | kotak merah, teks sama                                                             | OK  |
| Kode yang benar → MASUK                        | akun sudah bernama → M0                       | M0                                                                                 | OK  |
| KELUAR → buka link pertama lagi                | pola 2: link sudah dipakai                    | "Link masuk sudah dipakai" + KIRIM LINK BARU                                       | OK  |
| `npm run check`                                | lulus                                         | tsc 0 error · vitest 18 lulus · node test 4 lulus                                  | OK  |

> [!warning] Belum dicek
>
> - App Links memakai `pm set-app-links` di build debug. Itu membuktikan aplikasi menangani link, bukan pemeriksaan kunci rilis.
> - Messages di image emulator ini hanya stub, jadi link dibuka dengan intent BROWSABLE tanpa nama paket (`npm run link`), jalur yang sama dengan ketukan, bukan ketukan di SMS.
> - Link kedaluwarsa (15 menit) hanya diuji di test API (`auth.test.ts`), tidak di emulator.
