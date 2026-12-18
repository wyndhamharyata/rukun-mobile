# Sprint 4 · log harian

> [!info] Satu entri per hari kerja: **Selesai · Rencana · Hambatan**, dengan link PR. Sprint 4 dikerjakan lebih awal, sebelum 28 Desember.

## Jumat, 18 Desember

**Selesai**

- [#98](https://github.com/wyndhamharyata/rukun-mobile/pull/98) 5.1: acara dari pesan, kartu di bawah pesan, AKAN DATANG di Hari ini, dan kartu acara di 11S.
- [#99](https://github.com/wyndhamharyata/rukun-mobile/pull/99) 5.2: usulan tanggal, jam, dan tempat dari pesan; aturan di ponsel lalu revisi Gemma 3 4B di laptop. Layar 15S Acara berikutnya.
- [#100](https://github.com/wyndhamharyata/rukun-mobile/pull/100) 8.2a: satu pengirim WhatsApp tiruan dengan halaman SIMULASI, opt-in, gagal dan kirim ulang; link masuk lewat WhatsApp.
- [#101](https://github.com/wyndhamharyata/rukun-mobile/pull/101) 10.1: paywall Rukun Plus, pembelian SIMULASI, verifikasi di server, hanya admin.
- [#102](https://github.com/wyndhamharyata/rukun-mobile/pull/102) 8.2b, 8.2c: tugas lewat WhatsApp, dan pengingat H-1 pukul 18.00 WIB lewat cron.
- [#103](https://github.com/wyndhamharyata/rukun-mobile/pull/103) 8.3: balasan SELESAI di WhatsApp menandai tugas selesai.
- [#104](https://github.com/wyndhamharyata/rukun-mobile/pull/104) 9.1: pencarian pesan, tugas, dan acara, dan layar Cari.
- 10.1a (keystore rilis dan listing Play) dilewati atas keputusan product owner.
- Deploy production dengan migrasi 0006 sampai 0009, `WaQueue`, dan cron pengingat. Smoke lulus: `assetlinks.json` 200, `/api/me` 401, `/j/NOPE` 404, `/sim/wa` 404 di production.
- Smoke Sprint 4 di production dengan keluarga uji baru (base 74): pesan 201, `parse-event` lewat tunnel ke Gemma 200 dalam 4,7 detik, acara 201, Cari menemukan acaranya, Plus dengan token palsu 400 dan token asli 204.
- Halaman SIMULASI WhatsApp kini menampilkan jam WIB, bukan UTC (ditemukan saat merekam demo).
- 133 test API dan 54 test ponsel lulus.

**Rencana**

- Rilis v0.4.0 lewat PR `release/v0.4.0`, dengan video demo dan APK sebagai aset rilis.

**Hambatan**

- Deploy production pertama gagal: `WorkersCronTrigger` memakai `schedules`, bukan `body` seperti contoh di dokumentasinya. Stage dev tidak pernah di-deploy dengan cron, jadi kesalahan baru terlihat di production. Diperbaiki di #102, deploy kedua berhasil.
- API lokal menjalankan migrasi hanya saat mulai, jadi tiap migrasi baru butuh pane API dijalankan ulang.
- Tombol gear dev client menutupi ikon Cari dan TAMPILAN di emulator; harus digeser saat uji.
