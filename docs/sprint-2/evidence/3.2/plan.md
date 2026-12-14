# 3.2 · Form tugas: evidence

> [!info] Run 14 Dec, 14:12, local API and the web build in Helium through Playwright. Laras (+6281713000001) and Sari (+6281713000002), Keluarga Anindita. Second round: the first showed row text in the mono font, which was changed to the text font of the hi-fi.

![Hi-fi 07, web 07 filled, PIC error, PIC sheet, deadline sheet](collage.png)

| Langkah                            | Diharapkan                                                                                                | Terlihat                 |     |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------ | --- |
| 06 → TUGAS                         | 07: judul terisi dari pesan, kutipan "Dari …", PIC kosong, deadline hari ini, Notifikasi aplikasi menyala | sama                     | OK  |
| Ubah judul, SIMPAN TUGAS tanpa PIC | error inline "Pilih PIC dulu."                                                                            | sama                     | OK  |
| Ketuk PIC                          | sheet daftar anggota                                                                                      | 5 anggota                | OK  |
| Pilih Sari, ketuk deadline         | sheet 14 hari: Hari ini, Besok, Rab, 16 Des…                                                              | sama                     | OK  |
| Pilih Besok, SIMPAN TUGAS          | kembali ke 05, tugas tersimpan                                                                            | sama, `POST …/tasks 201` | OK  |
| Test API                           | valid, id ganda, judul kosong, tanggal salah, PIC dan pesan dari keluarga lain, 404, 401                  | 63 lulus                 | OK  |
| Test ponsel                        | daftar deadline dan labelnya                                                                              | lulus                    | OK  |
