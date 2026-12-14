# Sprint 2 · log harian

> [!info] Satu entri per hari kerja: **Selesai · Rencana · Hambatan**, dengan link PR.

## Senin, 14 Desember

**Selesai**

- [#69](https://github.com/wyndhamharyata/rukun-mobile/pull/69) T06: versi web untuk validasi dan demo, di Metro port 8090.
- [#70](https://github.com/wyndhamharyata/rukun-mobile/pull/70) 3.1: tombol aksi pada pesan dan action sheet.
- [#71](https://github.com/wyndhamharyata/rukun-mobile/pull/71) 3.2: form tugas 07 dengan PIC dan deadline.
- [#72](https://github.com/wyndhamharyata/rukun-mobile/pull/72) 3.3: kartu tugas di bawah pesan asalnya.
- [#73](https://github.com/wyndhamharyata/rukun-mobile/pull/73) 4.1: Hari ini, tugas saya dan tugas dari saya.
- [#74](https://github.com/wyndhamharyata/rukun-mobile/pull/74) 4.2: tandai selesai, status berubah di ruang chat.
- [#75](https://github.com/wyndhamharyata/rukun-mobile/pull/75) 6.1: layar 03 dengan slider ukuran font.
- [#76](https://github.com/wyndhamharyata/rukun-mobile/pull/76) 6.2: Kabar, Balas, dan tugas di dalam kabar.
- [#77](https://github.com/wyndhamharyata/rukun-mobile/pull/77) 6.3: Hari ini Sederhana dengan BATALKAN 5 detik.
- [#78](https://github.com/wyndhamharyata/rukun-mobile/pull/78) 4.3: push notification saat ada tugas baru, dibuktikan lewat test.
- [#81](https://github.com/wyndhamharyata/rukun-mobile/pull/81) T07: perbaikan audit dan code review Sprint 2. 89 test API dan 25 test ponsel lulus.
- Video demo Sprint 2 di web, 65 detik.
- Deploy stage dev ke workers.dev. Request sync tanpa sesi menjawab 401.
- Deploy production ke `rukun.mwyndham.dev` dengan migrasi 0001 sampai 0004. Smoke lulus: `assetlinks.json` 200, `/api/me` 401, `/j/NOPE` 404.
- APK rilis untuk arm64-v8a dan armeabi-v7a, 48 MB, memakai API production.

**Rencana**

- Rilis v0.2.0 lewat PR `release/v0.2.0`, dengan video demo dan APK sebagai aset rilis.

**Hambatan**

- Emulator dipakai pekerjaan lain, jadi semua layar dicek di versi web. Android, tombol kembali, dan keyboard belum dicek.
- Push sungguhan butuh projectId EAS dan kunci FCM. Pengiriman ke Expo hanya dibuktikan lewat test.
- Stage dev belum pernah di-deploy, jadi `BetterAuthSecret` untuk dev belum ada. Deploy pertama gagal. Secret dibuat, deploy kedua berhasil.
- Membuka URL langsung di web kembali ke tab awal. Layar Laras, 03, dan galeri kit belum terlihat di cek audit.
