# T01 · Setup: evidence

> [!info] Run 10 Dec, 15:40, local API (`npm run dev:api`) and the debug build on `Pixel_Lite_API35`.

| Langkah                                       | Diharapkan                                     | Terlihat                                             |     |
| --------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------- | --- |
| `npm run check`                               | types lulus, test API dan sync lulus           | tsc 7: 0 error · vitest 11 lulus · node test 1 lulus | OK  |
| `curl localhost:8787/`                        | `rukun`                                        | `rukun`                                              | OK  |
| `curl localhost:8787/api/f/x/sync` tanpa sesi | 401                                            | 401                                                  | OK  |
| 20 tulisan bersamaan ke satu keluarga         | versi 2–21, unik dan berurutan                 | 2–21 (`versions.test.ts`)                            | OK  |
| Sync keluarga lain                            | 404                                            | 404 (`sync.test.ts`, `socket.test.ts`)               | OK  |
| Socket setelah satu tulisan                   | `{"v":2}`                                      | `{"v":2}` (`socket.test.ts`)                         | OK  |
| Adapter di ponsel: poke → pull                | baris muncul, diperbarui, tidak ada pull ganda | `engine.test.ts`: pull `0, 1, 2`                     | OK  |
| Aplikasi dibuka di emulator                   | layar "Rukun"                                  | ![](app-boots.png)                                   | OK  |

> [!warning] Belum dicek
>
> - `sst deploy` ke stage dev belum dijalankan.
> - Adapter sync belum berjalan di emulator dengan sesi asli. Itu terjadi di PR 1.2, setelah login ada.
