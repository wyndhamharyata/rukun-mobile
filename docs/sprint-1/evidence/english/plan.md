# Kode berbahasa Inggris: evidence

> [!info] Run 10 Dec, 17:38, local API and the debug build on `Pixel_Lite_API35`. First round.

![Semua route baru di emulator](collage.png)

| Langkah                                    | Diharapkan                              | Terlihat                                   |     |
| ------------------------------------------ | --------------------------------------- | ------------------------------------------ | --- |
| `/login`, `/check-whatsapp`, `/login-code` | A1, A2, A2b seperti sebelumnya          | sama                                       | OK  |
| Link masuk untuk nomor baru                | `/name`, lalu `/start`                  | sama                                       | OK  |
| `/new-family`, lalu `/invite-members`      | 01 lalu 02                              | Keluarga Rina, Rina (Anda) ADMIN           | OK  |
| `/add-member` dengan Sederhana             | baris "Tampilan Sederhana", D1 `simple` | sama; D1 menyimpan `standard` dan `simple` | OK  |
| SELESAI                                    | `/rooms`                                | Ruang · Keluarga Rina, tiga ruang          | OK  |
| Akun lain membuka `/j/FNFWD9`, lalu GABUNG | J1, lalu `/j/[code]/pick-member`        | Siapa Anda? dengan Mama DIUNDANG           | OK  |
| Log API                                    | `(code …)`                              | `(code 240477)`                            | OK  |
| `npm run check`                            | lulus                                   | 40 test API dan 4 test ponsel lulus        | OK  |
| `npx prettier --check .`                   | bersih                                  | semua file sesuai                          | OK  |

> [!warning] Belum dicek
>
> - Baris lama di D1 lokal diubah ke `standard` dan `simple` dengan satu perintah SQL. Belum ada D1 yang sudah di-deploy, jadi tidak ada migrasi.
