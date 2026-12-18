# Sprint 3 · log harian

> [!info] Satu entri per hari kerja: **Selesai · Rencana · Hambatan**, dengan link PR. Sprint 3 dikerjakan lebih awal, sebelum 21 Desember.

## Jumat, 18 Desember

**Selesai**

- [#84](https://github.com/wyndhamharyata/rukun-mobile/pull/84) 6.4: tab Telepon di tampilan Sederhana.
- [#86](https://github.com/wyndhamharyata/rukun-mobile/pull/86) T09: push sungguhan lewat EAS dan FCM, dicek di emulator.
- [#88](https://github.com/wyndhamharyata/rukun-mobile/pull/88) T10: perbaikan perilaku yang melanggar spesifikasi (S1–S9), termasuk push lewat Cloudflare Queue.
- [#89](https://github.com/wyndhamharyata/rukun-mobile/pull/89) T10: keputusan untuk perilaku yang belum ditulis di spesifikasi (H1–H24, P1–P4). Kabar kini memuat pesan dari semua anggota.
- [#91](https://github.com/wyndhamharyata/rukun-mobile/pull/91) 7.1a: riset pengenalan suara bahasa Indonesia.
- [#92](https://github.com/wyndhamharyata/rukun-mobile/pull/92) 8.1a, 8.1b: riset WhatsApp Business API dan SMS.
- [#93](https://github.com/wyndhamharyata/rukun-mobile/pull/93) 7.1c, 8.1c: Whisper di laptop sendiri, dan WhatsApp untuk link masuk dan reminder.
- [#94](https://github.com/wyndhamharyata/rukun-mobile/pull/94) 7.2: balas dengan suara lewat Whisper di laptop, dengan antrean bila laptop mati. 7.1b diuji product owner di ponsel asli.
- R01 (#52–#54) dilewati atas keputusan product owner.
- Deploy production dengan migrasi 0005. Smoke lulus: `assetlinks.json` 200, `/api/me` 401, `/api/stt/jobs` tanpa kunci 401 dan dengan kunci 200.
- APK rilis untuk arm64-v8a dan armeabi-v7a, 50 MB, memakai API production, dengan push dan mikrofon.
- 102 test API dan 27 test ponsel lulus.
- Video demo Sprint 3, 38 detik, di emulator dengan APK rilis dan production: push tugas baru, balas dengan suara, dan Telepon.

**Rencana**

- Rilis v0.3.0 lewat PR `release/v0.3.0`, dengan video demo dan APK sebagai aset rilis.
- Mulai Sprint 4.

**Hambatan**

- Koneksi FCM di emulator macet setelah beberapa menit diam. Push tiba lagi setelah jaringan emulator dimatikan dan dinyalakan.
- Mikrofon emulator hanya merekam dengung. Dua sebab: AVD memakai `hw.audioInput=no`, dan Rex Server belum punya izin mikrofon macOS. Setelah keduanya diubah, emulator mendengar suara laptop.
- Production bergantung pada laptop untuk teks suara langsung. Bila laptop mati, rekaman menunggu sampai 7 hari.
