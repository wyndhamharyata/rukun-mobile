# 5.2 · Usulan tanggal, jam, dan tempat, dan 15S: evidence

> [!info] Run 18 Des, 16:41–16:47, API lokal, dev client di emulator `Pixel_Lite_API35`, dan Gemma 3 4B Q4 lewat llama-server di laptop (bridge `stt-bridge`). Keluarga uji baru (base 80): Laras (+6281713000080, Standar) dan Mama (+6281713000081, Sederhana).

![Usulan dari aturan, revisi Gemma, × menghapus jam, dua kartu acara di ruang, 11S, 15S tanpa jam, 15S dengan TUGAS ANDA dicentang](collage.png)

| Langkah                                                    | Diharapkan                                                            | Terlihat                                          | Hasil |
| ---------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------- | ----- |
| ACARA pada "Arisan Minggu jam 4 sore di rumah Tante Rina…" | form terisi: Min 20 Des, 16.00, rumah Tante Rina                      | sama; Gemma setuju dalam 3,6 detik                | OK    |
| ACARA pada "Habis maghrib Sabtu kumpul di tempat Bude ya"  | aturan: Sab 19 Des dan tempat Bude, tanpa jam; Gemma menambah jam     | aturan tanpa jam; Gemma `17:00`, kolom jam terisi | OK    |
| × pada jam                                                 | jam kosong, "Tanpa jam"                                               | sama; disimpan tanpa jam                          | OK    |
| Kartu acara di 11S (Mama)                                  | 15S "Acara berikutnya", "Besok", tile, tempat                         | sama                                              | OK    |
| 15S acara arisan                                           | "2 hari lagi", 20 MINGGU, 16.00, rumah Tante Rina, TUGAS ANDA         | sama                                              | OK    |
| Centang TUGAS ANDA                                         | tugas selesai                                                         | `POST …/done` 204, dicentang                      | OK    |
| Test ponsel                                                | 22 kalimat bahasa Indonesia                                           | lulus                                             | OK    |
| Test API                                                   | revisi laptop, 503 bila laptop mati, 502 jawaban salah, 400, 401, 404 | lulus                                             | OK    |

> [!note] Cara kerja
> Aturan di ponsel langsung mengisi form. Gemma hanya menyalin kata yang menyebut hari (`dateWords`), jam, dan tempat; ponsel yang mengubah kata hari menjadi tanggal, karena model kecil sering salah menghitung tanggal. Kolom yang sudah disentuh tidak diganti.

> [!warning] Belum dicek
>
> - Gemma membaca "habis maghrib" sebagai 17.00; maghrib di Jakarta sekitar 18.00. Kolom tetap bisa diubah.
> - Judul acara tetap seluruh isi pesan (5.1), jadi baris "Untuk …" di 11S bisa panjang.
