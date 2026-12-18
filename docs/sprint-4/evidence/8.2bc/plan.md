# 8.2b, 8.2c · Tugas dan pengingat lewat WhatsApp: evidence

> [!info] Run 18 Des, 17:17, API lokal (migrasi 0009, `--test-scheduled`), dev client di emulator dengan Sari masuk, dan `/sim/wa`. Keluarga uji base 88 dengan Plus: Laras (admin), Sari (aplikasi), Budi tanpa aplikasi (+6281713000091, sudah opt-in).

![Push pengingat di emulator Sari, WhatsApp tiruan Budi: tugas baru dan pengingat](collage.png)

| Langkah                                                 | Diharapkan                                                       | Terlihat                                                        | Hasil |
| ------------------------------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------- | ----- |
| Laras membuat tugas untuk Budi, WhatsApp menyala (8.2b) | WhatsApp "Laras memberi Anda tugas: …" dengan deadline dan ruang | sama, "terkirim"                                                | OK    |
| Cron 18.00 WIB (`/__scheduled?cron=0+11+*+*+*`) (8.2c)  | tugas besok: Budi lewat WhatsApp, Sari lewat push                | "Pengingat: …" di WhatsApp Budi; push "Pengingat tugas" di Sari | OK    |
| Test: cron dua kali                                     | tiap tugas diingatkan sekali                                     | lulus                                                           | OK    |
| Test: tugas selesai, tugas lusa, keluarga tanpa Plus    | tidak diingatkan                                                 | lulus                                                           | OK    |

> [!warning] Belum dicek
>
> - Cron di Cloudflare sungguhan: dicek setelah deploy.
