# 1.2 · Buat keluarga: evidence

> [!info] Run 10 Dec, 16:02, local API and the debug build on `Pixel_Lite_API35`. First round.

![Hi-fi 01 vs emulator](collage.png)

| Langkah                                                  | Diharapkan                                                                           | Terlihat                                                               |     |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- | --- |
| Laras (akun bernama, belum berkeluarga) masuk lewat link | M0 "Mulai"                                                                           | M0 dengan BUAT KELUARGA BARU dan KELUAR                                | OK  |
| BUAT KELUARGA BARU                                       | 01 sesuai hi-fi                                                                      | header, LANGKAH 1/2, tiga ruang dengan toggle menyala, kalimat catatan | OK  |
| LANJUT tanpa nama                                        | pola 1                                                                               | "Isi nama keluarga dulu."                                              | OK  |
| "Keluarga Anindita" → LANJUT                             | keluarga dibuat, penjaga pindah ke Ruang                                             | "Ruang · Keluarga Anindita" dengan tiga ruang                          | OK  |
| Tutup dan buka lagi                                      | langsung ke Ruang                                                                    | Ruang, data dari sync                                                  | OK  |
| Test API                                                 | buat keluarga, tanpa ruang, keluarga kedua 409, nama/ruang salah 400, tanpa sesi 401 | 6 test baru, total 24 lulus                                            | OK  |

> [!warning] Belum dicek
>
> - Layar Ruang masih sementara (daftar nama ruang). Layar 04 dibuat di 2.1, dan 02 Undang anggota di 1.3.
> - Perubahan live dari ponsel lain belum terlihat di emulator; itu dibuktikan di 2.2 dengan pesan.

> [!example] Tambahan, 10 Dec 18:46
> Keluarga dengan semua ruang dimatikan, dicek di emulator. Shot 11 diambil dengan kode 2.2.
>
> | Langkah                                    | Diharapkan               | Terlihat                                                |     |
> | ------------------------------------------ | ------------------------ | ------------------------------------------------------- | --- |
> | 01: tiga toggle dimatikan, "Keluarga Tono" | toggle mati, LANJUT bisa | sama (`10-all-rooms-off.png`)                           | OK  |
> | LANJUT, lalu SELESAI di 02                 | 04 kosong dengan pesan   | "Belum ada ruang." dan TAMBAH RUANG (`11-no-rooms.png`) | OK  |
