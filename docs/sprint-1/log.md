# Sprint 1 · log harian

> [!info] Satu entri per hari kerja: **Selesai · Rencana · Hambatan**, dengan link PR.

## Senin, 7 Desember

> [!todo] Diisi Wyndham.

## Selasa, 8 Desember

> [!todo] Diisi Wyndham.

## Rabu, 9 Desember

> [!todo] Diisi Wyndham.

## Kamis, 10 Desember

**Selesai**

- Rencana Sprint 1, cara kerja, dan diagram di `docs/`. Repo publik dan 13 issue di milestone Sprint 1.
- [#14](https://github.com/wyndhamharyata/rukun-mobile/pull/14) T01: monorepo, D1 dengan drizzle, hub keluarga (Durable Object), `/sync`, adapter sync di ponsel, GitHub Actions. 12 test lulus.
- [#15](https://github.com/wyndhamharyata/rukun-mobile/pull/15) T02: UI kit dengan token hi-fi dan empat pola error.
- [#16](https://github.com/wyndhamharyata/rukun-mobile/pull/16) 1.1: login Better Auth dengan link dan kode, layar A1, A2, A2b, A3.
- [#17](https://github.com/wyndhamharyata/rukun-mobile/pull/17) 1.2: buat keluarga, M0, 01.
- [#18](https://github.com/wyndhamharyata/rukun-mobile/pull/18) 1.3: undangan, J1, J2, W1, 02, B1.
- [#20](https://github.com/wyndhamharyata/rukun-mobile/pull/20) T03: standar kode dan Prettier. [#21](https://github.com/wyndhamharyata/rukun-mobile/pull/21) T04: perbaikan audit.
- [#23](https://github.com/wyndhamharyata/rukun-mobile/pull/23) 2.1: 04 Ruang, R1, NavBar, H0, P1.
- [#24](https://github.com/wyndhamharyata/rukun-mobile/pull/24) 2.2: pesan real-time, gagal terkirim, Menghubungkan…. 57 test API dan 12 test ponsel lulus.
- Deploy production ke `rukun.mwyndham.dev`. Alur lengkap berjalan di sana dan direkam sebagai video demo. APK rilis universal dibuat.
- Board: issue dengan story points dan status, `main` dilindungi.

**Rencana**

- Jumat: rilis v0.1.0 lewat PR `release/v0.1.0`, laporan satu halaman.

**Hambatan**

- Rencana awal memakai OpenAuth dan skema SQLite di Durable Object. Saya ganti ke Better Auth (OpenAuth tidak dirawat sejak Maret 2025) dan D1 untuk semua data; Durable Object hanya memegang socket.
- Port 8081 dipakai proyek lain, jadi Metro proyek ini selalu di port 8090.
- Workerd lokal baru mendukung compatibility date sampai 2026-08-22, jadi Worker memakai 2026-08-15.
- Hermes tidak punya Web Crypto, jadi kirim pesan gagal di ponsel. `expo-crypto` mengisi `crypto`.
- Token Cloudflare belum punya izin D1, jadi deploy production pertama gagal. Izin ditambah, deploy kedua berhasil.
