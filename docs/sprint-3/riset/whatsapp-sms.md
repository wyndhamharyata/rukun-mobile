# Riset 8.1 · WhatsApp Business API dan SMS

Kami butuh dua jenis pesan ke nomor HP di Indonesia. Pertama, kode masuk untuk pengguna app. Kedua, pengingat tugas untuk anggota keluarga yang tidak punya app. Anggota bisa membalas "SELESAI" untuk menandai tugas selesai. Backend jalan di Cloudflare Workers. Semua angka dibaca dari halaman resmi pada 18 Desember 2026, kecuali bila disebut lain.

Kurs: **1 USD = Rp18.435** (Google Finance, 17 Des 2026 23:29 UTC) [26].

## Biaya per pesan

Sejak 1 Juli 2025 Meta menagih per pesan, bukan per percakapan. Tarif tergantung kategori dan kode negara penerima (+62 = Indonesia). Meta hanya menagih pesan yang **terkirim** (delivered). Pesan dari pengguna ke bisnis gratis [1].

Tarif Meta untuk penerima +62, berlaku sejak 1 Oktober 2026 [1][2]:

| Kategori                                       | Kartu tarif USD | ≈ Rp (kurs di atas) | Kartu tarif IDR | Kapan dipakai                                                                                         |
| ---------------------------------------------- | --------------- | ------------------- | --------------- | ----------------------------------------------------------------------------------------------------- |
| Marketing (template)                           | $0,0411         | ≈ Rp758             | **Rp586,33**    | Promosi, ajakan, apa pun yang bukan utility/authentication.                                           |
| Utility (template)                             | $0,0250         | ≈ Rp461             | **Rp356,65**    | Info yang terkait akun atau permintaan pengguna. Pengingat tugas masuk sini.                          |
| Authentication (template)                      | $0,0250         | ≈ Rp461             | **Rp356,65**    | Kode sekali pakai (OTP).                                                                              |
| Service (bukan template, dalam jendela 24 jam) | $0,0250         | ≈ Rp461             | **Rp356,65**    | Balasan bebas setelah pengguna mengirim pesan. 1.000 pesan pertama per nomor bisnis per bulan gratis. |

Catatan penting:

- **Pilih mata uang IDR saat membuat akun.** Kartu IDR untuk +62 lebih murah ±23 % dari kartu USD pada kurs sekarang. Mata uang tidak bisa diganti setelah dipilih (ada Currency Migration API, tapi itu langkah tambahan) [1].
- Mulai 1 Januari 2027 tarif USD untuk Indonesia turun. Tarif IDR untuk Indonesia tidak berubah. Angka baru USD belum kami baca, karena ada di file .xlsx [1].
- Sejak 1 Oktober 2026 Meta kembali menagih dua hal yang dulu gratis: pesan service (di atas 1.000/bulan) dan template utility yang dikirim saat jendela 24 jam terbuka [1]. Halaman pemasaran WhatsApp dan kalkulator Twilio masih menulis "gratis". Itu sudah usang. Kami pakai dokumen developer Meta (diperbarui 15 Des 2026).
- Diskon volume hanya untuk utility dan authentication. Volume kita terlalu kecil untuk tier diskon [1].
- Tarif "authentication-international" (lebih mahal) **tidak berlaku** untuk kita. Tarif itu hanya untuk bisnis yang berbasis di luar Indonesia dan mengirim > 750 rb pesan authentication per 30 hari [3].

Pesan gratis dari Meta [1]:

- **Free entry point (FEP):** bila pengguna mengirim pesan lewat iklan Click-to-WhatsApp atau tombol CTA halaman Facebook, balasan kita membuka jendela gratis hingga 7 hari. Semua kategori gratis di jendela ini. Tidak relevan untuk kita, karena kita tidak beriklan.
- **1.000 pesan service gratis per nomor bisnis per bulan.** Tidak bisa dibawa ke bulan berikutnya.
- Tanpa metode bayar, Meta berhenti mengirim pesan service setelah kuota gratis habis.

## Syarat verifikasi

**Akun.** Butuh business portfolio Meta, WhatsApp account (satu nomor bisnis) dan Messaging account (template dan tagihan) [13].

**Nomor telepon** [15]:

- Milik kita, dengan kode negara (bukan short code), bisa menerima SMS atau telepon.
- Nomor yang sedang dipakai di WhatsApp biasa harus dihapus dulu dari WhatsApp.
- Setelah terdaftar, nomor itu tidak bisa dipakai di app WhatsApp biasa. Tetap bisa untuk telepon dan SMS.
- Disarankan nomor seluler. Jangan VoIP.
- Satu portfolio awalnya maks. 2 nomor.

**Nama tampilan (display name)** [14]:

- Wajib diisi saat mendaftarkan nomor. Harus mengikuti pedoman nama Meta (biasanya harus cocok dengan merek atau nama usaha).
- Nama diperiksa otomatis saat batas pesan naik. Hasilnya lewat webhook `phone_number_name_update`.
- Bisa diubah 10 kali per 30 hari. Setelah disetujui, nomor harus didaftarkan ulang dalam 14 hari.

**Verifikasi bisnis (Meta Business Verification)** [18]:

- Isi nama badan usaha resmi, alamat, nomor telepon dan situs web. Situs harus bisa dibuka dan memakai HTTPS.
- Bila data tidak ditemukan, unggah dokumen resmi (mis. izin usaha atau akta pendirian).
- Konfirmasi lewat email, telepon, SMS, WhatsApp atau verifikasi domain (meta tag atau DNS).
- **Waktu proses: hingga 14 hari kerja.**
- Verifikasi bisnis ≠ centang biru (Meta Verified).

**Kenapa verifikasi perlu untuk kita** [12][13]:

- Portfolio baru hanya boleh mengirim ke **250 nomor unik per 24 jam** di luar jendela 24 jam. Kita punya ±500 penerima pengingat plus pengguna app yang minta kode.
- Batas naik ke 2.000 bila bisnis diverifikasi, atau setelah 2.000 pesan template berkualitas tinggi dalam 30 hari. Setelah itu naik otomatis.
- Portfolio tanpa verifikasi maks. 250 template per Messaging account. Cukup untuk kita.

Belum pasti: apakah NIB (OSS) atas nama perorangan cukup sebagai dokumen. Halaman Meta tidak menyebut daftar dokumen per negara.

## Perbandingan penyedia

|                                           | Meta Cloud API langsung                                                                                                        | Twilio                                                        | Zenziva (BSP lokal)                      | Wati                                                                  | Mekari Qontak                     |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------------- | --------------------------------- |
| Biaya bulanan                             | Rp0                                                                                                                            | $0                                                            | Rp500.000 + PPN 11 %                     | mulai Rp837.000 (paket Growth, tagih per 3 bulan)                     | mulai Rp750.000 (paket Broadcast) |
| Biaya per pesan keluar (utility/auth +62) | Rp356,65 (kartu IDR)                                                                                                           | $0,025 Meta + $0,005 Twilio = **$0,030** ≈ Rp553              | **Rp367** + PPN                          | Tarif Meta "dikenakan terpisah". Angka tidak ditampilkan.             | Tidak ditampilkan publik.         |
| Biaya pesan masuk (balasan "SELESAI")     | Gratis                                                                                                                         | $0,005 per pesan                                              | Belum dicek                              | Belum dicek                                                           | Belum dicek                       |
| Mata uang tagihan                         | IDR atau USD (pilih sekali)                                                                                                    | USD                                                           | IDR                                      | IDR                                                                   | IDR                               |
| Usaha setup                               | Sedang. Buat app Meta, system user token, daftar nomor, buat template sendiri.                                                 | Rendah–sedang. Onboarding lewat konsol Twilio.                | Rendah. Top-up awal min. Rp700.000.      | Rendah, tapi berupa dasbor CRM.                                       | Rendah, lewat sales.              |
| Webhook balasan masuk                     | Ya. GET verifikasi `hub.challenge`, POST JSON dengan `X-Hub-Signature-256` (HMAC-SHA256 app secret). TLS valid wajib [16][17]. | Ya. POST form ke URL kita, tanda tangan `X-Twilio-Signature`. | Belum dicek.                             | Paket Growth: **tanpa webhook**. Pro (Rp1.687.500): webhook terbatas. | Belum dicek.                      |
| Cocok di Workers                          | Ya. Hanya `fetch` HTTPS ke `graph.facebook.com` dan Web Crypto untuk HMAC. Tanpa SDK.                                          | Ya. REST + Basic auth lewat `fetch`. SDK Node tidak perlu.    | Kemungkinan ya (API HTTPS). Belum dicek. | Tidak cocok di paket murah.                                           | Tidak jelas.                      |
| Biaya 4.600 pesan keluar/bulan            | ≈ Rp1.640.590                                                                                                                  | $138 ≈ Rp2.544.030                                            | Rp2.188.200 + PPN ≈ Rp2.428.902          | ≥ Rp837.000 + pesan                                                   | ≥ Rp750.000 + pesan               |

Catatan:

- Twilio menulis tarif Meta $0,025 untuk utility Indonesia, sama dengan kartu USD Meta. Kalkulatornya masih menulis "gratis di jendela 24 jam". Itu usang sejak 1 Okt 2026 [1][19].
- Wati dan Qontak adalah CRM untuk tim CS. Kita hanya butuh API. Biaya bulanannya tidak sebanding.
- Webhook Meta kadang **tidak menyertakan nomor HP** bila pengguna memakai username WhatsApp. Kenali pengguna lewat BSUID (`user_id`, `from_user_id`) [16].

**Gateway tidak resmi (tipe Fonnte, lewat WhatsApp Web).** Jangan dipakai. Menghubungkan akun WhatsApp ke aplikasi pihak ketiga yang tidak resmi melanggar Ketentuan Layanan WhatsApp [25]. Risikonya: nomor diblokir tanpa peringatan, semua pengingat berhenti, dan data anggota keluarga lewat server pihak ketiga. Tidak ada template, tidak ada opt-in resmi, tidak ada jaminan kirim.

## Template, jendela 24 jam, dan opt-in

**Template wajib disetujui dulu** [6][7]:

- Hanya template yang boleh dikirim di luar jendela 24 jam.
- Template ditinjau otomatis (mesin + manusia). Keputusan **hingga 24 jam**. Status harus `APPROVED` sebelum dipakai.
- Ditolak? Edit dan ajukan ulang, atau banding.
- Alasan tolak umum: variabel salah format (`{{1}}` harus berurutan), variabel di awal atau akhir teks, terlalu banyak variabel untuk teks pendek, isi duplikat template lain.

**Kategori** [8]:

- **Utility:** tidak promosi sama sekali, dan terkait akun/layanan pengguna atau diminta pengguna. Contoh resmi Meta untuk "Account Alerts or Updates" termasuk pengingat. Pengingat tugas keluarga cocok di sini.
- **Authentication:** khusus OTP.
- **Marketing:** sisanya, termasuk template campuran atau yang isinya kabur ("{{1}}").
- Meta memeriksa ulang template secara berkala. Utility yang ternyata promosi dipindah ke marketing (Rp586,33) dengan pemberitahuan 1 hari. Bagi yang dianggap menyalahgunakan, tanpa pemberitahuan.

**Isi dan variabel** [9][10]:

- Komponen: header (opsional, teks maks. 60 karakter, 1 variabel), body (wajib, maks. 1.024 karakter, banyak variabel), footer (opsional, maks. 60 karakter, tanpa variabel), tombol.
- Variabel bisa bernama (`{{nama_tugas}}`) atau berurutan (`{{1}}`). Setiap variabel wajib punya contoh saat diajukan.
- Utility boleh punya hingga 10 tombol: copy code, telepon, **quick reply**, URL. Label tombol maks. 40 karakter.
- Quick reply langsung mengirim teks tombol ke kita saat diketuk. Ini cara paling rapi untuk "SELESAI". Teks bebas "SELESAI" tetap perlu ditangani.

**Template authentication** [11]:

- Teks tetap dan tidak bisa diubah: "_{{1}}_ adalah kode verifikasi Anda", plus peringatan keamanan dan masa berlaku (opsional, 1–90 menit).
- Tombol: copy code, one-tap autofill (Android), atau zero-tap (Android). **Tidak boleh berisi tautan.** Jadi "login link" lewat WhatsApp tidak bisa. Pakai kode.
- Meta mewajibkan template authentication untuk OTP/kode verifikasi.
- Pesan authentication hanya tampil di HP utama, tidak di perangkat tertaut.

**Jendela layanan pelanggan 24 jam** [1][4]:

- Terbuka saat pengguna mengirim pesan atau menelepon kita. Reset ke 24 jam di setiap pesan baru dari pengguna.
- Saat terbuka: boleh kirim pesan bebas (service). Saat tertutup: hanya template.
- Mengetuk tombol quick reply = pesan dari pengguna, jadi membuka jendela.
- Sejak 1 Okt 2026 jendela terbuka tidak lagi membuat utility gratis.

**Opt-in** [5]:

- Wajib sebelum mengirim pesan apa pun. Opt-in boleh lewat kanal lain (web, SMS, telepon, kertas), asal sesuai hukum.
- Harus jelas bahwa orang itu setuju menerima pesan, dan **dari bisnis mana** (nama bisnis disebut).
- Masalah untuk kita: nomor anggota dimasukkan oleh admin keluarga, bukan oleh anggota sendiri. Itu belum opt-in dari anggota.
- Usulan: admin mengirim tautan `wa.me/<nomor kita>?text=GABUNG <kode>` ke anggota. Anggota mengetuk dan mengirim. Itu opt-in yang tercatat, membuka jendela 24 jam, dan memberi BSUID. Pesan konfirmasi opt-in boleh berkategori utility.
- Sediakan cara berhenti (mis. tombol atau kata "STOP"), dan hormati.

## Dibanding SMS

|                       | WhatsApp (Meta langsung, kartu IDR)                               | SMS Zenziva (masking)                                                                  | SMS Twilio                                                                                                            |
| --------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Biaya per pesan       | Rp356,65                                                          | Rp650–790 per SMS, tergantung operator dan tier deposit, + PPN 11 % [22]               | $0,4414 ≈ **Rp8.137** per segmen [20]                                                                                 |
| Panjang               | Body hingga 1.024 karakter, satu tagihan                          | 160 karakter. Lebih panjang = beberapa SMS @153 karakter, ditagih per SMS              | 160 karakter per segmen                                                                                               |
| Sender ID             | Nama tampilan bisnis                                              | Masking wajib registrasi. 3–14 hari kerja. Top-up min. Rp2.000.000. Maks. 11 karakter. | Alphanumeric wajib pra-registrasi. 3–4 minggu. Tanpa registrasi, Telkomsel/XL/Smart memblokir sejak 21 Sep 2024 [21]. |
| Syarat jaga sender ID | Kualitas pesan (blok, laporan)                                    | Belum dicek                                                                            | Operator mencabut sender ID dengan < 1.000 SMS per 3 bulan per operator. Twilio menyarankan ≥ 5.000 SMS [21].         |
| Balasan "SELESAI"     | Ya, tombol atau teks, lewat webhook                               | **Tidak.** Masking satu arah.                                                          | **Tidak.** Two-way SMS tidak didukung di Indonesia [21].                                                              |
| Isi wajib             | Template disetujui                                                | —                                                                                      | Pesan via sender domestik wajib memuat nama merek [21]                                                                |
| Keandalan             | Status kirim dan baca lewat webhook. Hanya ditagih bila terkirim. | Ditagih bila sampai ke operator, termasuk nomor tidak aktif.                           | Ditagih per segmen. Gagal: $0,001.                                                                                    |
| Jangkauan             | Butuh WhatsApp di smartphone.                                     | Semua HP, termasuk HP fitur (non-smartphone).                                          | Semua HP.                                                                                                             |

Jangkauan: SMS menjangkau HP fitur, WhatsApp tidak. Kami tidak menemukan angka resmi berapa anggota keluarga target yang hanya punya HP fitur. Ini perlu dicek ke pengguna, bukan ditebak.

SMS hanya layak sebagai cadangan kode masuk. Untuk pengingat dengan balasan, SMS tidak bisa dipakai karena tidak ada jalur balasan.

## Usulan kanal dan biaya bulanan

**Kode masuk:** WhatsApp, template **authentication** dengan **kode** (bukan tautan). Karena app Android, pakai tombol one-tap autofill atau zero-tap. Cadangan SMS jangan dibangun dulu. Syarat sender ID (deposit Rp2 jt, minimal ±1.000 SMS per 3 bulan per operator) terlalu berat untuk volume kita.

**Pengingat:** WhatsApp, template **utility** dengan tombol quick reply "SELESAI". Teks bebas "SELESAI" juga diterima, untuk tugas terakhir yang dikirim ke anggota itu. Anggota mendaftar sendiri lewat tautan `wa.me` (opt-in).

**Penyedia:** Meta Cloud API langsung, akun dengan mata uang **IDR**. Murah, tanpa biaya bulanan, cocok dengan Workers (`fetch` + HMAC). Mulai verifikasi bisnis sedini mungkin (hingga 14 hari kerja) agar batas 250 penerima/hari tidak menghambat.

**Asumsi volume:**

- 100 keluarga Plus.
- Pengingat: 100 × 5 anggota × 8 = **4.000 template utility/bulan**.
- Kode masuk: asumsi 3 pengguna app per keluarga → 300 pengguna × 2 = **600 template authentication/bulan**. (Jumlah pengguna app per keluarga tidak disebut di brief. Ini tebakan kami.)
- 50 % pengingat dibalas "SELESAI" → 2.000 pesan masuk (gratis di Meta).

**Hitungan Meta langsung (kartu IDR):**

- Pengingat: 4.000 × Rp356,65 = Rp1.426.600
- Kode masuk: 600 × Rp356,65 = Rp213.990
- **Total dasar: Rp1.640.590/bulan** (tanpa pesan konfirmasi balik)
- Bila setiap balasan dijawab "Tercatat": 2.000 pesan service − 1.000 gratis = 1.000 × Rp356,65 = Rp356.650 → total Rp1.997.240.
- Kasus terburuk (100 % membalas dan semua dijawab): 3.000 × Rp356,65 = Rp1.069.950 → total Rp2.710.540.
- Belum termasuk pajak atas tagihan Meta. Belum dicek.

**Dibanding pemasukan:** 100 × Rp25.000 = Rp2.500.000/bulan.

| Skenario                                   | Biaya/bulan                                     | Per keluarga | Sisa dari Rp25.000 |
| ------------------------------------------ | ----------------------------------------------- | ------------ | ------------------ |
| Meta langsung, tanpa konfirmasi            | Rp1.640.590                                     | Rp16.406     | Rp8.594            |
| Meta langsung, konfirmasi 50 %             | Rp1.997.240                                     | Rp19.972     | Rp5.028            |
| Meta langsung, terburuk                    | Rp2.710.540                                     | Rp27.105     | −Rp2.105           |
| Meta langsung, kartu USD, tanpa konfirmasi | 4.600 × $0,025 = $115 ≈ Rp2.120.025             | Rp21.200     | Rp3.800            |
| Twilio (+ 2.000 pesan masuk @ $0,005)      | $138 + $10 = $148 ≈ Rp2.728.380                 | Rp27.284     | −Rp2.284           |
| Zenziva                                    | Rp2.188.200 + PPN ≈ Rp2.428.902                 | Rp24.289     | Rp711              |
| SMS Zenziva (1 SMS @Rp720, tanpa balasan)  | 4.600 × Rp720 = Rp3.312.000 + PPN ≈ Rp3.676.320 | Rp36.763     | −Rp11.763          |
| SMS Twilio                                 | 4.600 × $0,4414 = $2.030,44 ≈ Rp37.431.161      | Rp374.312    | sangat rugi        |

Kesimpulan biaya: pengingat memakan **±57 %** dari harga Plus (Rp14.266 dari Rp25.000 per keluarga). Jangan kirim pesan konfirmasi setelah "SELESAI". Cukup tandai di app. Kode masuk sebaiknya tidak dihitung ke Plus, karena dipakai semua pengguna. Bila anggota atau pengingat per keluarga bertambah, Plus perlu batas jumlah pengingat per bulan.

## Sumber

Semua dibaca 18 Desember 2026, kecuali [26] (17 Des 2026 23:29 UTC).

1. https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing (diperbarui 15 Des 2026)
2. https://whatsappbusiness.com/products/platform-pricing/ (kalkulator tarif: Indonesia, USD dan IDR)
3. https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/authentication-international-rates
4. https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/send-messages
5. https://developers.facebook.com/documentation/business-messaging/whatsapp/getting-opt-in
6. https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/overview
7. https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-review
8. https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-categorization
9. https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/components
10. https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/utility-templates/utility-templates
11. https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/authentication-templates/authentication-templates
12. https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits
13. https://developers.facebook.com/documentation/business-messaging/whatsapp/whatsapp-business-accounts
14. https://developers.facebook.com/documentation/business-messaging/whatsapp/display-names
15. https://developers.facebook.com/documentation/business-messaging/whatsapp/business-phone-numbers/phone-numbers
16. https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/overview
17. https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/create-webhook-endpoint
18. https://www.facebook.com/business/help/2058515294227817
19. https://www.twilio.com/en-us/whatsapp/pricing
20. https://www.twilio.com/en-us/sms/pricing/id
21. https://www.twilio.com/en-us/guidelines/id/sms
22. https://zenziva.id/pricing (tab SMS Masking dan WhatsApp Business)
23. https://www.wati.io/id/pricing/
24. https://qontak.com/harga/
25. https://faq.whatsapp.com/1217634902127718
26. https://www.google.com/finance/quote/USD-IDR
