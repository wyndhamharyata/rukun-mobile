# T10 · Perilaku yang melanggar spesifikasi: evidence

> [!info] Run 18 Des, 07:35–07:49, API lokal dengan Queue lokal dan dev client di emulator `Pixel_Lite_API35`. Keluarga uji Anindita (Laras +6281713000060, Mama +6281713000061), lalu akun baru Dewi (+6281713000064) dan Rina (+6281713000065) untuk 02.

![Push dengan deadline dan ruang, kartu 09 dicentang, 14 dengan tugas untuk diri sendiri, buka tanpa API, 11S, Kabar dengan tag ruang, 02 dengan panah kembali, Ruang setelah tersambung lagi](collage.png)

| #   | Langkah                                       | Diharapkan                                         | Terlihat                                      | Hasil |
| --- | --------------------------------------------- | -------------------------------------------------- | --------------------------------------------- | ----- |
| S1  | Mama mencentang kartu tugas di bawah pesan    | tugas selesai, kartu dicoret                       | `POST …/done` 204, kartu dicoret dengan 07.36 | OK    |
| S2  | Mama membuka 14                               | tugas untuk diri sendiri ikut dihitung             | 0/1 SELESAI dengan "Makani Sugar Glider"      | OK    |
| S3  | Laras membuat tugas untuk Mama                | push dengan judul, deadline, dan ruang             | "Deadline Min, 20 Des · #acara-keluarga"      | OK    |
| S4  | Push lewat Queue                              | Queue memproses dan mengirim ke Expo               | `QUEUE rukun-push 1/1`; push tiba             | OK    |
| S4  | Test: Expo gagal sekali                       | Queue mengirim ulang                               | dua panggilan ke Expo                         | OK    |
| S5  | Buka aplikasi saat API tidak terjangkau       | aplikasi terbuka, header "Menghubungkan…"          | sama, tanpa teks kosong yang keliru           | OK    |
| S5  | API terjangkau lagi                           | data tampil                                        | Ruang terisi dalam ±5 detik                   | OK    |
| S6  | Akun baru membuat keluarga                    | 02 dengan panah kembali dan LANGKAH 2/2            | sama                                          | OK    |
| S6  | Ketuk panah kembali di 02                     | keluar dari setup seperti SELESAI                  | Ruang                                         | OK    |
| S7  | Mama di 11S                                   | tanpa baris pesan chat mentah                      | sama                                          | OK    |
| S8  | Mama di Kabar                                 | tag warna ruang                                    | sama                                          | OK    |
| S9  | Test: banyak permintaan link dari satu alamat | 429 untuk alamat itu, alamat lain tetap dapat link | lulus                                         | OK    |

> [!bug] Ditemukan saat cek
>
> - Panah kembali di 02 memanggil `router.back()`, padahal 01 sudah diganti, jadi muncul error `GO_BACK`. Keluarga sudah dibuat di langkah 2, jadi panah kini keluar dari setup seperti SELESAI.
> - Saat buka tanpa API, Ruang menulis "Belum ada ruang." karena data sync hanya ada di memori. Teks kosong kini ditunda sampai sync tersambung.
> - Saat aplikasi dibuka, layout memanggil `forgetMe` sebelum sesi terbaca, sehingga data anggota yang disimpan terhapus. `forgetMe` kini menunggu sesi.

> [!warning] Belum dicek
>
> - Queue di Cloudflare sungguhan: dicek setelah deploy stage dev.
> - Isi daftar tetap kosong saat buka tanpa API, karena data sync tidak disimpan di perangkat (H4 untuk pesan gagal).
> - Test batas link memakai jendela satu menit Cloudflare; 11 permintaan pasti melewati batas 5 di salah satu jendela.
