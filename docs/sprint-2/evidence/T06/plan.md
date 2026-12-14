# T06 · Versi web: evidence

> [!info] Run 14 Dec, 13:58, local API and Metro on 8090, web build in Helium through Playwright. Laras (+6281713000001) and Sari (+6281713000002) of Keluarga Anindita, each in their own browser context.

![Laras: Ruang, Laras: 05 with Sari's message, Sari: 05](collage.png)

| Langkah                                                          | Diharapkan                                 | Terlihat                              |     |
| ---------------------------------------------------------------- | ------------------------------------------ | ------------------------------------- | --- |
| Buka `localhost:8090`                                            | A1 Masuk                                   | sama                                  | OK  |
| Laras isi nomor, KIRIM LINK MASUK, buka `/m#…` dari pane api     | masuk ke 04                                | 04 Keluarga Anindita                  | OK  |
| Sari masuk dengan cara yang sama, keduanya buka `acara-keluarga` | 05 di dua jendela                          | sama                                  | OK  |
| Sari kirim pesan                                                 | pesan tampil di jendela Laras tanpa reload | sama, `POST …/messages 201` lalu pull | OK  |
| `npm run check`                                                  | lulus                                      | 57 test API, 12 test ponsel           | OK  |

> [!warning] Belum dicek
> Build Android. Di ponsel, jalur kode tidak berubah (cookie dari SecureStore tetap dikirim sebagai header), tetapi emulator sedang dipakai sehingga tidak dijalankan.
