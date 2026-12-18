# T09 · Push sungguhan lewat EAS dan FCM: evidence

> [!info] Run 18 Des, 06:42–06:47, API lokal dan dev client baru di emulator `Pixel_Lite_API35` (image `google_apis`). Keluarga uji Anindita: Laras (+6281713000060) dan Mama (+6281713000061, Sederhana).

![Izin notifikasi, push tugas baru, Hari ini setelah push diketuk](collage.png)

| Langkah                                | Diharapkan                                         | Terlihat                             | Hasil |
| -------------------------------------- | -------------------------------------------------- | ------------------------------------ | ----- |
| Mama masuk lewat link                  | izin notifikasi diminta sekali                     | sama                                 | OK    |
| Izinkan                                | token Expo tersimpan di `push_tokens`              | `ExponentPushToken[…]` untuk Mama    | OK    |
| Laras membuat tugas untuk Mama         | push "Laras memberi Anda tugas" dengan judul tugas | sama                                 | OK    |
| Ketuk push                             | Hari ini (D6)                                      | 11S dengan tugas Mama                | OK    |
| Laras membuat tugas saat Rukun terbuka | push tetap tampil                                  | "Bayar listrik" di daftar notifikasi | OK    |
| Receipt Expo untuk push uji            | `ok`                                               | `ok`                                 | OK    |

> [!bug] Ditemukan
>
> - Spesifikasi 4.3 meminta push setiap kali tugas dibuat untuk seorang anggota. Kode Sprint 2 tidak mengirim push bila pembuat menugaskan dirinya sendiri, dan push tidak tampil saat aplikasi terbuka. Keduanya tidak pernah diminta, jadi keduanya dihapus.
> - Push tugas pertama tidak tiba. Koneksi FCM emulator terlihat tersambung, tetapi tidak menerima apa pun sampai jaringan emulator dimatikan dan dinyalakan lagi. Setelah itu push berikutnya tiba dalam beberapa detik. Setelah tersambung lagi, emulator hanya menerima push terakhir, jadi push sebelumnya hilang.

> [!warning] Belum dicek
>
> - Ikon kecil notifikasi masih lingkaran polos. Ikon monokrom sudah diatur di `app.json` dan terlihat setelah build native berikutnya.
> - Push di ponsel asli dan di APK rilis.
