# 10.1 · Paywall Rukun Plus dan verifikasi langganan: evidence

> [!info] Run 18 Des, 17:08–17:11, API lokal (migrasi 0008) dan dev client di emulator `Pixel_Lite_API35`. Keluarga uji baru (base 88): Laras admin (+6281713000088), Sari (+6281713000090), Budi tanpa aplikasi (+6281713000091).

![07 tanpa Plus, paywall, sheet SIMULASI, Plus aktif, 07 dengan WhatsApp, kartu tugas Budi, berhenti langganan, paywall untuk anggota biasa](collage.png)

| Langkah                                        | Diharapkan                                                                                               | Terlihat                         | Hasil |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------- | -------------------------------- | ----- |
| Laras: 07, PIC Budi, ketuk WhatsApp atau SMS   | paywall Rukun Plus (D1)                                                                                  | sama                             | OK    |
| LANGGANAN                                      | sheet berlabel SIMULASI pengganti Google Play                                                            | sama                             | OK    |
| BAYAR                                          | server memverifikasi struk; "Aktif sejak …"                                                              | "Aktif sejak Jumat, 18 Desember" | OK    |
| Kembali ke 07, nyalakan WhatsApp, SIMPAN TUGAS | kartu tugas "BUDI · WHATSAPP · HARI INI"                                                                 | sama                             | OK    |
| Saya                                           | baris Rukun Plus dengan AKTIF                                                                            | sama                             | OK    |
| BERHENTI LANGGANAN                             | Plus berakhir, tombol LANGGANAN kembali                                                                  | sama                             | OK    |
| Sari (bukan admin): Saya → Rukun Plus          | "Hanya admin keluarga yang bisa berlangganan.", tombol mati                                              | sama                             | OK    |
| Test API                                       | verifikasi, struk palsu atau keluarga lain 400, bukan admin 403, 401, 404, tugas WhatsApp tanpa Plus 403 | lulus                            | OK    |

> [!warning] Belum dicek
>
> - Google Play Billing sungguhan: tidak ada akun Play (keputusan 10.1). `plus.ts` menerbitkan dan memeriksa struk tiruan bertanda tangan HMAC.
