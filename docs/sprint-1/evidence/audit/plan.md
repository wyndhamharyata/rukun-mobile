# Audit: evidence

> [!info] Run 10 Dec, 17:25, local API and the debug build on `Pixel_Lite_API35`. First round.

![Batas login dan undangan di emulator](collage.png)

| Langkah                                  | Diharapkan                                                | Terlihat                                 |     |
| ---------------------------------------- | --------------------------------------------------------- | ---------------------------------------- | --- |
| A1 setelah sesi dihapus                  | layar Masuk                                               | sama                                     | OK  |
| Lima kirim lewat curl, lalu satu di A1   | "Link belum terkirim. Tunggu satu menit, lalu coba lagi." | sama, kotak merah di bawah nomor         | OK  |
| Nomor lain, 0817 1300 0004               | A2, lalu link masuk membuka Ruang                         | Ruang · Keluarga Wulan, tiga ruang       | OK  |
| Link undangan keluarga lain              | "Anda sudah di Keluarga Wulan", lalu KEMBALI ke Ruang     | sama                                     | OK  |
| Enam kirim kode, 61 buka undangan (test) | yang terakhir 429                                         | test lulus                               | OK  |
| Poke saat pull berjalan (test)           | satu pull tambahan                                        | lulus; gagal saat cabang `again` dirusak | OK  |
| `npm run check`                          | lulus                                                     | 43 test API dan 5 test ponsel lulus      | OK  |

> [!warning] Belum dicek
>
> - Batas di Cloudflare yang sudah di-deploy.
> - Dev client belum dibangun ulang tanpa `expo-clipboard` dan `expo-crypto`.
