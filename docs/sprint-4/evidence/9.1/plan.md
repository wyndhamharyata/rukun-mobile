# 9.1 · Pencarian dengan filter: evidence

> [!info] Run 18 Des, 17:30–17:32, API lokal dan dev client di emulator dengan Sari masuk. Keluarga uji base 88, dengan acara "Ulang tahun Ibu", dua pesan dan dua tugas yang memuat "ulang".

![SEMUA, TUGAS, ruang yang digulir ke pesan dan disorot, tanpa hasil](collage.png)

| Langkah                                 | Diharapkan                                                                   | Terlihat             | Hasil |
| --------------------------------------- | ---------------------------------------------------------------------------- | -------------------- | ----- |
| Ikon Cari di header Hari ini            | layar Cari dengan kolom kata kunci (hi-fi 15)                                | sama                 | OK    |
| Ketik "ulang"                           | acara, pesan, tugas; kata kunci disorot kuning                               | SEMUA · 5            | OK    |
| TUGAS, ACARA                            | hanya jenis itu                                                              | TUGAS · 2, ACARA · 1 | OK    |
| Ketuk pesan "Pesan kue ulang tahun Ibu" | ruang terbuka, digulir ke pesan, disorot sebentar                            | sama                 | OK    |
| Ketik "zebra"                           | "Tidak ada hasil."                                                           | sama, SEMUA · 0      | OK    |
| Test API                                | tiga jenis, filter, % dan _ harfiah, keluarga lain tidak ikut, 400, 401, 404 | lulus                | OK    |
