# 5.1 · Form acara, kartu di bawah pesan dan di Hari ini: evidence

> [!info] Run 18 Des, 10:10–10:16, API lokal dan dev client di emulator `Pixel_Lite_API35`. Keluarga uji Anindita: Laras (+6281713000060, Standar) dan Mama (+6281713000061, Sederhana). Acara "Ulang tahun Ibu" (Min 20 Des, 11.00, Rumah Bapak) dibuat lewat skrip bersama tugas untuk Mama dari pesan yang sama.

![Form acara, kalender, form terisi, kartu acara di bawah pesan, AKAN DATANG di Hari ini, 11S dengan baris acara dan kartu acara](collage.png)

| Langkah                     | Diharapkan                                                             | Terlihat                                                | Hasil |
| --------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------- | ----- |
| Laras: … pada pesan, ACARA  | form Acara baru, judul dari pesan, kutipan pesan                       | sama                                                    | OK    |
| SIMPAN ACARA tanpa tanggal  | pola 1: "Pilih tanggal dulu."                                          | sama                                                    | OK    |
| Ketuk tanggal               | kalender bulan ini, hari lalu redup, hari ini oranye                   | sama                                                    | OK    |
| Pilih 27, jam 19.00, tempat | "Min, 27 Des", "19.00", "Rumah Makan Sederhana"                        | sama                                                    | OK    |
| SIMPAN ACARA                | kartu acara di bawah pesan, sebelum kartu tugas (hi-fi 09)             | "MIN 19.00 · RUMAH MAKAN SEDERHANA"                     | OK    |
| Laras: Hari ini             | acara 7 hari ke depan di AKAN DATANG (hi-fi 11)                        | "Ulang tahun Ibu" 20 Des; acara 27 Des tidak tampil     | OK    |
| Mama (Sederhana): Hari ini  | tugas dengan baris "Untuk …" dan kartu acara terdekat (hi-fi 11S)      | "Untuk ulang tahun Ibu, Minggu jam 11.00." dan kartu 20 | OK    |
| Test API                    | valid, id sama 200, tanpa jam dan tempat, tanggal kosong 400, 401, 404 | lulus                                                   | OK    |
| Test ponsel                 | 7 hari ke depan, tile, baris meta, kalender, baris "Untuk …"           | lulus                                                   | OK    |

> [!bug] Ditemukan saat cek
>
> Satu pesan bisa punya dua acara. Baris "Untuk …" di 11S mengambil acara sembarang. Kini mengambil acara paling awal.

> [!warning] Belum dicek
>
> - Layar 15S "Acara berikutnya" (saat kartu acara diketuk) belum dibuat. Kartu acara belum bisa diketuk.
> - Ukuran font terbesar di 11S dengan kartu acara.
