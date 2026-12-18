# T10 · Keputusan perilaku: evidence

> [!info] Run 18 Des, 08:08–08:11, API lokal dan dev client di emulator `Pixel_Lite_API35`. Akun Rina (+6281713000065, Standar) dengan dua tugas untuk dirinya: "Beli kue ulang tahun" (deadline hari ini) dan "Pesan tempat makan" (deadline Rabu).

![Hari ini dengan AKAN DATANG, centang dengan BATALKAN, setelah 5 detik, SELESAI di Kabar dengan BATALKAN, ruang yang belum tersinkron, Balas gagal, pesan gagal setelah aplikasi ditutup, setelah ULANGI, kembali ke Kabar setelah balasan terkirim](collage.png)

| #   | Langkah                                           | Diharapkan                                           | Terlihat                          | Hasil |
| --- | ------------------------------------------------- | ---------------------------------------------------- | --------------------------------- | ----- |
| H8  | Rina membuka Hari ini                             | tugas hari ini di atas, tugas Rabu di AKAN DATANG    | sama                              | OK    |
| H9  | Centang "Beli kue ulang tahun", lalu BATALKAN     | tercentang dengan bar BATALKAN, lalu kembali terbuka | sama, tanpa `POST …/done`         | OK    |
| H9  | Centang "Pesan tempat makan", tunggu 5 detik      | tugas terkirim selesai dan hilang dari daftar        | `POST …/done` 204, 14 menjadi 1/2 | OK    |
| H2  | SELESAI di Kabar, lalu BATALKAN                   | judul dicoret dengan bar BATALKAN, lalu SELESAI lagi | sama                              | OK    |
| H5  | Buka ruang yang belum tersinkron                  | header dengan "Menghubungkan…"                       | sama                              | OK    |
| H3  | KIRIM di Balas saat API tidak terjangkau          | Balas tetap terbuka dengan "Gagal terkirim" ULANGI   | sama                              | OK    |
| H4  | Tutup paksa aplikasi, buka lagi, buka ruang       | balasan gagal masih ada dengan ULANGI                | sama                              | OK    |
| H4  | ULANGI                                            | balasan terkirim                                     | sama                              | OK    |
| H3  | KIRIM di Balas saat API terjangkau                | kembali ke Kabar                                     | sama                              | OK    |
| H12 | Test: anggota tanpa aplikasi bergabung            | nomor WhatsApp tetap ada                             | lulus                             | OK    |
| H21 | Test: ruang baru di keluarga dengan warna 0 dan 2 | warna 1                                              | lulus                             | OK    |
| –   | Test: outbox yang disimpan                        | pesan lama tampil gagal, pesan baru ikut disimpan    | lulus                             | OK    |

> [!warning] Belum dicek
>
> - H6 (penulis yang belum tersinkron), H18 (undangan setelah aplikasi ditutup), H19 (teks nama sudah dipilih dan 429), H20 (push diketuk dibaca sekali): hanya lewat typecheck, tanpa cek di emulator.
> - Pertama kali API diputus, balasan tetap terkirim karena koneksi lama masih terbuka. Percobaan kedua gagal seperti yang diharapkan.
