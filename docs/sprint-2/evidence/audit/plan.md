# Audit: evidence

> [!info] Run 14 Dec, local API and the web build on Metro 8090. Three rounds. Round 1 found a hook after an early return in `_layout.tsx`. Round 2 failed on a wrong role in the script.

![Sederhana, Kabar dan Balas di web](collage.png)

| Langkah                                  | Diharapkan                                     | Terlihat                                                   |     |
| ---------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------- | --- |
| Mama ketuk SELESAI dua kali              | kartu yang sama, bar "Ditandai selesai."       | "Bawa nasi kuning" tetap, bar tampil                       | OK  |
| BATALKAN                                 | bar hilang, tugas tetap terbuka                | sama                                                       | OK  |
| SELESAI, lalu tunggu 5 detik             | satu tugas selesai di D1, tugas berikut muncul | `done_at` hanya di "Bawa nasi kuning", "Beli lilin" tampil | OK  |
| Kabar, lalu buka pesan                   | rute `/news/<id>`                              | sama                                                       | OK  |
| Balas, ketuk KIRIM dua kali              | satu balasan                                   | satu baris "Siap" di D1                                    | OK  |
| Token push untuk diri sendiri (test)     | tidak ada push                                 | lulus; merah saat syarat dihapus                           | OK  |
| Expo menjawab DeviceNotRegistered (test) | token dihapus                                  | lulus; merah saat baris hapus dihapus                      | OK  |
| `npm run check`                          | lulus                                          | 89 test API dan 25 test ponsel lulus                       | OK  |

> [!warning] Belum dicek
>
> - Layar Laras (ruang, 07, Hari ini Standar), 03 dan galeri kit. Membuka URL langsung di web kembali ke tab awal, jadi tangkapan 5 sampai 9 menampilkan Hari ini dan Ruang.
> - Android, push sungguhan, dan keluar akun yang menghapus token.
