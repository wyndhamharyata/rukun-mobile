# 6.1 · Pilih tampilan: evidence

> [!info] Run 14 Dec, 15:05, local API and the web build in Helium through Playwright. Laras (+6281713000001), and a new account (+6281713000021) joining Keluarga Anindita as Mama. Third round: in the first two, a tap on the slider did nothing on web (see below).

![Hi-fi 03, Saya, 03 from Saya, J1, first-run 03 for Mama, 04](collage.png)

| Langkah                                                          | Diharapkan                                                      | Terlihat                         |     |
| ---------------------------------------------------------------- | --------------------------------------------------------------- | -------------------------------- | --- |
| Laras buka SAYA                                                  | baris Tampilan di atas Anggota                                  | sama                             | OK  |
| Ketuk Tampilan                                                   | 03 dengan panah kembali, Standar terpilih                       | sama                             | OK  |
| Ketuk slider di langkah keempat                                  | thumb pindah, pratinjau membesar                                | sama                             | OK  |
| SIMPAN TAMPILAN                                                  | kembali ke Saya, tersimpan                                      | `font_size` 3 di D1              | OK  |
| Akun baru masuk, isi kode `LF4JYJ`, GABUNG, pilih Mama, INI SAYA | 03 tanpa panah kembali, Sederhana terpilih (preset dari B1, D2) | sama                             | OK  |
| SIMPAN TAMPILAN                                                  | masuk aplikasi                                                  | 04 (tab Sederhana dibuat di 6.2) | OK  |
| Test API                                                         | simpan tampilan dan ukuran, nilai salah 400, 401                | lulus                            | OK  |

> [!bug] Ditemukan di round pertama dan kedua
>
> - Area ketuk slider hanya setinggi 6 px. Diperbesar menjadi 28 px, setinggi thumb.
> - Di web, event ketuk adalah klik DOM yang memakai `offsetX`, bukan `locationX`. Slider kini membaca keduanya.

> [!warning] Belum dicek
>
> - Tombol back Android di 03 pertama: panahnya tidak ada, tetapi back perangkat tetap bisa keluar dari layar.
> - Link masuk di web memuat ulang halaman, jadi undangan yang ditahan hilang. Di ponsel aplikasi tidak dimuat ulang. Karena itu Mama bergabung lewat kode di M0.
> - Ukuran font dipakai di layar Sederhana (6.2, 6.3); Standar tetap memakai ukuran hi-fi.
> - Link masuk pribadi untuk Mama dari 02 (L13) belum dibuat.
