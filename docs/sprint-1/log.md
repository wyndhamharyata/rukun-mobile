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
- 1.1a: login Better Auth dengan link dan kode. 18 test API lulus.

**Rencana**

- 1.1b: layar A1, A2, A2b, A3 dan penangan link login.
- Jumat: 1.2, 1.3, 2.1, 2.2, deploy production, video demo, laporan.

**Hambatan**

- Rencana awal memakai OpenAuth dan skema SQLite di Durable Object. Saya ganti ke Better Auth (OpenAuth tidak dirawat sejak Maret 2025) dan D1 untuk semua data; Durable Object hanya memegang socket.
- Port 8081 dipakai proyek lain, jadi Metro proyek ini selalu di port 8090.
- Workerd lokal baru mendukung compatibility date sampai 2026-08-22, jadi Worker memakai 2026-08-15.
