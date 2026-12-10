# 2.1 · Daftar ruang: evidence

> [!info] Run 10 Dec, 18:02, local API and the debug build on `Pixel_Lite_API35`. First round. Tiga pesan dimasukkan lewat SQL ke D1 lokal, karena API pesan baru ada di 2.2.

![Hi-fi 04 vs emulator](collage.png)

| Langkah                              | Diharapkan                                          | Terlihat                                                      |     |
| ------------------------------------ | --------------------------------------------------- | ------------------------------------------------------------- | --- |
| Rina masuk                           | 04 dengan pratinjau, waktu dan unread               | `17.41` dan badge 1 untuk pesan Mama, `SEL` dan `SEN` "Anda:" | OK  |
| TAMBAH RUANG, ketik "Arisan Bulanan" | R1 mengubahnya jadi `arisan-bulanan`, tag ungu      | sama                                                          | OK  |
| SIMPAN RUANG                         | kembali ke 04 dengan ruang baru                     | sama, tanpa pratinjau                                         | OK  |
| R1 dengan "kucing"                   | pola 1: "Nama ruang itu sudah ada."                 | sama                                                          | OK  |
| HARI INI                             | H0: "KAM 10 DES", teks kosong                       | sama                                                          | OK  |
| SAYA                                 | P1: nama, `+62 817 1300 0010`, Anggota 2, KELUAR    | sama                                                          | OK  |
| Anggota                              | 02 dengan tombol kembali, tanpa LANGKAH dan SELESAI | sama                                                          | OK  |
| KELUAR                               | layar Masuk                                         | sama                                                          | OK  |
| `npm run check`                      | lulus                                               | 49 test API dan 10 test ponsel lulus                          | OK  |

> [!note] Diperbaiki saat run
>
> - Ikon NavBar kini berwarna per tab (oranye, biru, ungu) seperti hi-fi. Shot 05 sampai 08 diambil sebelum perbaikan ini.
> - Waktu dan badge di 04 kini satu kolom di kanan, jadi pratinjau tidak turun saat ada badge.

> [!warning] Belum dicek
>
> - Kartu ruang belum membuka 05. Itu bagian 2.2.
> - Unread dari pesan yang datang live. Pesan di run ini ada sebelum masuk.
