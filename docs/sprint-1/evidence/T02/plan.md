# T02 · UI kit: evidence

> [!info] Run 10 Dec, 16:30, debug build on `Pixel_Lite_API35`, gallery at `rukun://kit`.

![Hi-fi vs kit](collage.png)

| Langkah            | Diharapkan                                                    | Terlihat                                               |     |
| ------------------ | ------------------------------------------------------------- | ------------------------------------------------------ | --- |
| Buka `rukun://kit` | header, field, ruang + toggle, anggota + status, tombol garis | sama dengan hi-fi 01 dan 02                            | OK  |
| Toggle `kucing`    | mati: abu-abu, kenop di kiri                                  | abu-abu, "O", kenop kiri                               | OK  |
| Gulir ke bawah     | pola error 1 (inline) dan 3 (gagal terkirim)                  | kotak merah muda dengan "!", "Gagal terkirim" + ULANGI | OK  |
| Tombol gloss       | oranye, hijau, terang, dengan ikon                            | LANJUT, BAGIKAN LINK, SELESAI, KEMBALI                 | OK  |
| Header terputus    | pola 4: titik amber + "Menghubungkan…"                        | terlihat di bawah                                      | OK  |
| Ketuk LANJUT       | pola 2: layar penuh, ubin merah, satu tombol                  | "Link masuk sudah kedaluwarsa" + KIRIM LINK BARU       | OK  |
| NavBar             | HARI INI, RUANG (aktif), SAYA                                 | sama dengan hi-fi 04                                   | OK  |

> [!warning] Belum dicek
>
> - Emulator ini 411 dp lebar, hi-fi 360 dp, jadi semua terlihat sedikit lebih kecil di kolase.
> - Ikon roda gigi di kanan atas adalah tombol dev Expo, tidak ada di build rilis.
> - Ukuran Sederhana (teks 20–30 px, tombol 72 px) masuk Sprint 2 bersama layar 03.
