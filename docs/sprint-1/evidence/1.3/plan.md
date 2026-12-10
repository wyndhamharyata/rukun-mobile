# 1.3 · Undangan: evidence

> [!info] Run 10 Dec, 16:27, local API and the debug build on `Pixel_Lite_API35`. First round.

![Hi-fi 02, mock J1 J2 vs emulator](collage.png)

| Langkah                                        | Diharapkan                              | Terlihat                                                                   |     |
| ---------------------------------------------- | --------------------------------------- | -------------------------------------------------------------------------- | --- |
| Laras (akun baru) masuk, isi nama              | M0 dengan "atau", kode undangan, GABUNG | sama, GABUNG mati sampai 6 karakter                                        | OK  |
| Buat "Keluarga Anindita"                       | 02 Undang anggota, LANGKAH 2/2          | 02, Laras (Anda) ADMIN                                                     | OK  |
| TAMBAH ANGGOTA → SIMPAN tanpa nama             | pola 1                                  | "Isi nama dulu."                                                           | OK  |
| Mama, Sederhana                                | baris Mama DIUNDANG                     | "Tampilan Sederhana", DIUNDANG                                             | OK  |
| Bapak, Tanpa aplikasi, 0813 2222 1111          | baris Bapak TANPA APLIKASI              | "Reminder lewat WhatsApp", TANPA APLIKASI                                  | OK  |
| Sari                                           | baris Sari DIUNDANG                     | sama                                                                       | OK  |
| BAGIKAN LINK                                   | lembar bagikan dengan link              | "Keluarga Anindita di Rukun: https://rukun.mwyndham.dev/j/LF4JYJ"          | OK  |
| SELESAI                                        | Ruang                                   | Ruang · Keluarga Anindita                                                  | OK  |
| Sari (akun baru) ketik `lf4jyj` di M0 → GABUNG | J1                                      | kode jadi LF4JYJ, J1 Keluarga Anindita, 4 ANGGOTA                          | OK  |
| GABUNG → pilih Sari → INI SAYA                 | Ruang, baris Sari milik akun Sari       | Ruang; di D1 Sari bergabung                                                | OK  |
| Keluar, buka link undangan                     | A1, kode disimpan                       | A1                                                                         | OK  |
| Dimas (akun baru) masuk, isi nama              | kembali ke J1                           | J1 Keluarga Anindita                                                       | OK  |
| GABUNG → NAMA SAYA BELUM ADA → INI SAYA        | baris baru Dimas, Ruang                 | J2 tanpa Sari; Ruang; di D1 Dimas bergabung                                | OK  |
| Dimas buka link keluarga lain (`JY54M8`)       | pola 2                                  | "Anda sudah di Keluarga Anindita" / "Satu akun hanya untuk satu keluarga." | OK  |
| Buka `/j/NOPE99`                               | pola 2                                  | "Undangan tidak ditemukan"                                                 | OK  |
| Test API                                       | GET juga menolak keluarga lain          | 40 lulus                                                                   | OK  |

> [!note] Catatan jalannya
>
> - Keluar dilakukan dengan menghapus sesi di D1 lokal lalu membuka ulang aplikasi. Data aplikasi tidak dihapus.
> - Satu ketukan tidak sengaja menekan SELESAI setelah Bapak disimpan. 02 dibuka lagi lewat `rukun://undang`, lalu Sari ditambahkan. Ada mark di `actions.jsonl`.
> - Link https saat aplikasi tertutup membuka peluncur dev client. Itu batas debug build. Link undangan dikirim saat aplikasi terbuka.

> [!warning] Belum dicek
>
> - W1 dan `assetlinks.json` di domain asli. Belum deploy.
> - "Nama itu baru saja dipilih orang lain" dan "Belum bergabung" di ponsel. Rebutan baris hanya dibuktikan test API.
> - Keluar dari dalam keluarga (P1 KELUAR) baru ada di 2.1.
