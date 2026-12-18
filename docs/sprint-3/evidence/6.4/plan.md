# 6.4 · Tab Telepon: evidence

> [!info] Run 18 Des, 06:43, API lokal dan dev client di emulator `Pixel_Lite_API35`. Keluarga uji Anindita: Laras (+6281713000060), Mama (+6281713000061, Sederhana), Sari (+6281713000062), Budi tanpa aplikasi (WhatsApp +6281713000063), dan Om Hadi yang belum bergabung.

![Hari ini Sederhana dengan tab Telepon aktif, Telepon, dialer dengan nomor Sari](collage.png)

| Langkah                | Diharapkan                                                          | Terlihat | Hasil |
| ---------------------- | ------------------------------------------------------------------- | -------- | ----- |
| Mama masuk, buka 04S   | tab TELEPON tidak lagi redup                                        | sama     | OK    |
| Ketuk TELEPON          | daftar anggota dengan tombol besar, tanpa Mama sendiri              | sama     | OK    |
| Lihat Budi dan Om Hadi | Budi tampil dengan nomor WhatsApp; Om Hadi tanpa nomor tidak tampil | sama     | OK    |
| Ketuk TELEPON SARI     | dialer terbuka dengan +62 817-1300-0062                             | sama     | OK    |
| Test API               | sync memberi nomor akun, nomor WhatsApp, atau kosong                | lulus    | OK    |

> [!note] Desain L8
> Belum ada hi-fi. Layar memakai token yang sama dengan Kabar: header dengan TAMPILAN, kartu per anggota, tombol gloss hijau. Direview di PR ini.

> [!warning] Belum dicek
>
> - Mengetuk membuka dialer dengan nomor terisi, lalu satu ketukan lagi untuk memanggil. Panggilan langsung butuh izin `CALL_PHONE`, dan salah ketuk langsung menelepon.
> - Ukuran font terbesar dengan nama panjang.
