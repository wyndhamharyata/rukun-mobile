# 7.2 · Mikrofon, pratinjau, Ulangi, dan Kirim: evidence

> [!info] Run 18 Des, 08:51–08:54, API lokal, dev client di emulator `Pixel_Lite_API35` (dengan `-allow-host-audio`), dan transcriber di laptop (`npm run stt`: whisper-server dengan Whisper large-v3-turbo Q8, bridge, tunnel `stt.mwyndham.dev`). Akun Rina (+6281713000065).

![05 merekam, teks di kolom pesan, pesan dengan SUARA, menunggu saat laptop mati, teks setelah laptop hidup lagi, Balas, Balas merekam, pratinjau dengan ULANGI dan KIRIM, ULANGI merekam ulang](collage.png)

| Langkah                                                                                | Diharapkan                                                   | Terlihat                                                                 | Hasil |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------ | ----- |
| Ketuk mikrofon di 05 pertama kali                                                      | izin mikrofon diminta                                        | dialog Android "Allow Rukun to record audio?"                            | OK    |
| Izin dicabut, ketuk mikrofon di Balas, pilih Don't allow                               | error pola 1                                                 | "Izin mikrofon ditolak. Izinkan di Pengaturan, lalu coba lagi."          | OK    |
| Izinkan, lalu bicara                                                                   | mikrofon merah, kolom "Merekam…"                             | sama                                                                     | OK    |
| Ketuk mikrofon lagi                                                                    | teks masuk ke kolom pesan                                    | `POST …/voice` 200 dalam ±1,2 detik, teks di kolom                       | OK    |
| Kirim                                                                                  | pesan dengan tag SUARA (hi-fi 13)                            | sama                                                                     | OK    |
| Matikan bridge laptop, rekam lagi                                                      | kolom "Suara sedang diproses…"                               | `POST …/voice` 202, lalu `GET …/voice/:id` 202 tiap 5 detik              | OK    |
| Keluar dari ruang dan masuk lagi                                                       | masih menunggu                                               | sama                                                                     | OK    |
| Hidupkan bridge                                                                        | bridge mengambil rekaman, teks muncul di kolom               | `drained … (204)`, teks di kolom                                         | OK    |
| Sederhana: Kabar, BALAS, rekam                                                         | mikrofon besar dengan MEREKAM (hi-fi 13S)                    | sama                                                                     | OK    |
| Berhenti                                                                               | teks di kotak balasan, ULANGI dan KIRIM                      | sama                                                                     | OK    |
| ULANGI                                                                                 | merekam ulang                                                | MEREKAM, mikrofon menyala                                                | OK    |
| KIRIM                                                                                  | kembali ke Kabar (alur 2.2)                                  | sama                                                                     | OK    |
| Bridge lewat tunnel, rekaman `say -v Damayanti` (curl)                                 | teks bahasa Indonesia yang tepat                             | "Iya, Mama bawa nasi kuning untuk ulang tahun Ibu hari Sabtu." 1,5 detik | OK    |
| Stage dev: rekaman lewat Worker Cloudflare, tunnel, laptop                             | teks langsung                                                | 200 dalam 1,5 detik, teks yang sama                                      | OK    |
| Ponsel asli (itel P661N, Android 13), Laras di Keluarga Anindita, product owner bicara | teks bahasa Indonesia benar                                  | 4 rekaman, `POST …/voice` 200 dalam 1,1–1,2 detik; dicek product owner   | OK    |
| Tunnel tanpa kunci                                                                     | ditolak                                                      | 401                                                                      | OK    |
| Test API                                                                               | langsung, menunggu dan diambil laptop, 400, 401, 404, 7 hari | lulus                                                                    | OK    |

> [!bug] Ditemukan saat cek
>
> Mikrofon emulator merekam nada dengung, bukan suara laptop, bahkan setelah emulator dijalankan ulang dengan `-allow-host-audio`. Whisper mengubah dengung itu menjadi "Intro". Alur aplikasi tetap teruji, tetapi isi teks dari emulator belum. Kemungkinan macOS belum memberi izin mikrofon ke aplikasi yang menjalankan emulator.

> [!warning] Belum dicek
>
> - Suara sungguhan lewat mikrofon emulator (lihat di atas). Suara sungguhan dicek di ponsel asli.
> - Production: rute baru ter-deploy saat rilis v0.3.0. Sampai itu bridge mencatat 404 dari production tiap 15 detik.
