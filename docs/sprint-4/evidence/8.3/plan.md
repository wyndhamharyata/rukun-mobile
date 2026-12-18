# 8.3 · Balasan SELESAI menjadi status tugas: evidence

> [!info] Run 18 Des, 17:21–17:22, API lokal, `/sim/wa`, dan dev client di emulator dengan Sari masuk. Keluarga uji base 88 dengan Plus; Budi tanpa aplikasi (+6281713000091).

![Ruang di ponsel Sari sebelum, WhatsApp tiruan Budi dengan SELESAI dan terima kasih, ruang setelah](collage.png)

| Langkah                                       | Diharapkan                                                  | Terlihat                            | Hasil |
| --------------------------------------------- | ----------------------------------------------------------- | ----------------------------------- | ----- |
| Budi mengetuk SELESAI pada pengingat          | tugas "Bawa kursi lipat…" selesai, Budi diberi terima kasih | "Terima kasih. … ditandai selesai." | OK    |
| Ponsel Sari di ruang                          | kartu tugas Budi dicoret tanpa reload (4.2)                 | "BUDI · 17.22", dicentang           | OK    |
| Test: SELESAI diketik                         | tugas dari pesan terakhir yang membawa tugas                | lulus                               | OK    |
| Test: nomor tidak dikenal, tugas anggota lain | diabaikan                                                   | lulus                               | OK    |
