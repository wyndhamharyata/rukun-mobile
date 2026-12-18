# 8.2a · Pengirim WhatsApp dan link masuk: evidence

> [!info] Run 18 Des, 16:57–16:59, API lokal dengan Queue `rukun-wa`, halaman `/sim/wa` di browser, dan dev client di emulator `Pixel_Lite_API35`. Nomor baru +6281713000084 dan +6281713000085, dan Budi tanpa aplikasi dari keluarga uji base 80 (+6281713000083).

![A2 Cek WhatsApp, link masuk di WhatsApp tiruan, masuk dengan kode, pesan gagal, setelah KIRIM ULANG, opt-in](collage.png)

| Langkah                                  | Diharapkan                                                                                         | Terlihat                                  | Hasil |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------- | ----- |
| KIRIM LINK MASUK untuk 0817 1300 0084    | A2 "Cek WhatsApp"; link dan kode tiba di halaman tiruan                                            | sama, "terkirim"                          | OK    |
| MASUKKAN KODE dengan kode dari halaman   | masuk, layar Nama                                                                                  | sama                                      | OK    |
| Nomor tidak aktif, lalu minta link masuk | Queue mencoba ulang 3 kali, lalu "gagal" dengan KIRIM ULANG                                        | `QUEUE rukun-wa 0/1` dua kali, lalu gagal | OK    |
| Nomor aktif lagi, KIRIM ULANG            | "terkirim"                                                                                         | sama                                      | OK    |
| Kirim opt-in dari nomor Budi             | pesan masuk "Halo Rukun…", tombol opt-in hilang                                                    | sama                                      | OK    |
| Stage dev: minta link masuk              | pesan lewat Cloudflare Queue sungguhan                                                             | "terkirim" di `/sim/wa` dev               | OK    |
| Test API                                 | link tanpa opt-in, pesan bisnis tanpa opt-in tidak dikirim, gagal lalu kirim ulang, label SIMULASI | lulus                                     | OK    |

> [!warning] Belum dicek
>
> - Production: halaman tiruan mati (tanpa `WA_SIM`), link masuk tetap di log Worker. Dicek setelah rilis.
> - Stage dev bersifat publik, jadi siapa pun yang tahu alamatnya bisa membaca link masuk di `/sim/wa` dev. Hanya berisi data uji.
