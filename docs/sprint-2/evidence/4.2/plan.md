# 4.2 · Tandai selesai: evidence

> [!info] Run 14 Dec, 14:17, local API and the web build in Helium through Playwright. Sari (+6281713000002) and Laras (+6281713000001) side by side.

![Sari before, Sari after, Laras Hari ini live, Laras 05](collage.png)

| Langkah                                              | Diharapkan                                                                 | Terlihat       |     |
| ---------------------------------------------------- | -------------------------------------------------------------------------- | -------------- | --- |
| Sari centang "Pesan kue ulang tahun Ibu" di Hari ini | tugas hilang dari daftar Sari                                              | sama           | OK  |
| Jendela Laras di Hari ini                            | `1/2 SELESAI`, kartu dicoret dengan jam selesai, tanpa reload              | `SARI · 14.17` | OK  |
| Laras buka `acara-keluarga`                          | kartu 09 tercentang dan dicoret                                            | sama           | OK  |
| Test API                                             | PIC dan pembuat boleh, anggota lain 403, keluarga lain 404, body salah 400 | lulus          | OK  |

> [!warning] Belum dicek
> Gagal kirim status (offline): kotak tidak berubah dan tidak ada pesan error. Pola 3 untuk tugas belum dibuat.
