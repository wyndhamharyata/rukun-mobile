# Standar kode: evidence

> [!info] Run 10 Dec, 16:48, local API and the debug build on `Pixel_Lite_API35`. First round.

![Hi-fi 01 dan 02 vs emulator](collage.png)

| Langkah                  | Diharapkan                                        | Terlihat                                 |     |
| ------------------------ | ------------------------------------------------- | ---------------------------------------- | --- |
| A1 Masuk                 | wordmark "Rukun" dari `type`                      | sama seperti sebelumnya                  | OK  |
| A2 Cek WhatsApp          | judul dan teks dari `type`                        | sama                                     | OK  |
| A2b, kode salah          | "Kode salah. Coba lagi, sisa 2 kali."             | sama, kotak merah                        | OK  |
| M0, ketik kode           | "atau", kode, GABUNG                              | sama                                     | OK  |
| J1 dan J2                | judul keluarga dan tombol putus-putus dari `type` | sama                                     | OK  |
| 01                       | nama ruang seperti hi-fi                          | nama ruang kini 16 px seperti judul lain | OK  |
| 02 lalu SELESAI          | Ruang tersinkron                                  | Ruang · Keluarga Wulan, tiga ruang       | OK  |
| `npm run check`          | lulus                                             | 40 test API dan 4 test ponsel lulus      | OK  |
| `npx prettier --check .` | bersih                                            | semua file sesuai                        | OK  |

> [!warning] Belum dicek
>
> - Keluar dari dalam keluarga (P1, story 2.1) belum ada di ponsel.
