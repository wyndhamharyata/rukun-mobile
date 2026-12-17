# Sprint 3 · Plan

> [!abstract] Tujuan
> Anggota yang lebih tua bisa menelepon keluarga dengan satu ketukan dan membalas dengan suara. Riset memutuskan pengenalan suara dan kanal WhatsApp atau SMS, dan uji ulang memberi daftar perbaikan.
>
> 12 SP, issues #43–#54. 21–25 Des. Sprint 3 dan 4 dikerjakan berurutan tanpa jeda, dengan dua milestone dan dua rilis: v0.3.0 dan v0.4.0.

## 1. Tempat cek layar

Emulator `Pixel_Lite_API35` (image `google_apis`, ada Google Play services untuk FCM). Versi web dari Sprint 2 tetap ada sebagai cadangan. Mikrofon, panggilan `tel:`, dan push hanya dicek di emulator.

## 2. Keputusan

| #   | Pertanyaan                    | Keputusan                                                                                                                                                                                          |
| --- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D8  | Kanal link masuk dan reminder | Kanal diputuskan di 8.1c. Link masuk tetap berupa link, juga lewat kanal itu. Pengirimnya **tiruan**: proyek ini tugas kuliah, jadi biaya API WhatsApp atau SMS tidak sepadan.                     |
| –   | Layar WhatsApp tiruan         | Halaman web berlabel **SIMULASI** yang menampilkan pesan dari pengirim tiruan per nomor, dan bisa membalas (untuk 8.3). Hanya di lokal dan stage dev. Production tetap mencetak link masuk ke log. |
| –   | 7.1b tanpa rekaman orang tua  | Bangun dulu, uji kemudian. 7.2 memakai pilihan dari riset meja (7.1a). Rekomendasi 7.1c ditandai sementara, dan 7.1b tetap terbuka sampai ada rekaman.                                             |
| –   | R01 tanpa peserta             | Sesi disimulasikan: walkthrough think-aloud di emulator dengan skrip R01a, diberi label jelas bukan peserta asli.                                                                                  |
| –   | Push sungguhan (sisa 4.3)     | EAS `projectId` dan kunci FCM V1 disiapkan pemilik akun. Push dicek di emulator.                                                                                                                   |
| L8  | Telepon tanpa desain          | Digambar dengan token hi-fi dan direview di collage PR.                                                                                                                                            |
| –   | Daftar potong                 | Tidak ada. Semua item dikerjakan.                                                                                                                                                                  |

Keputusan untuk Sprint 4 (dicatat sekarang agar 8.1c dan 10.1 searah):

| #   | Pertanyaan         | Keputusan                                                                                                                          |
| --- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Rukun Plus         | Rp 25.000 per bulan per keluarga. Plus membuka reminder ke anggota tanpa aplikasi (8.2b, 8.2c, 8.3). Link masuk bukan fitur Plus.  |
| –   | Langganan (10.1)   | Tanpa akun Google Play: keystore rilis dan `assetlinks.json` sungguhan, paywall sungguhan, pembelian dan verifikasi server tiruan. |
| –   | Layar tanpa desain | Cari, form dan kartu acara, paywall: digambar dengan token hi-fi dan direview di collage PR.                                       |
