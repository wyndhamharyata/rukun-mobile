# 4.3 · Push tugas baru: evidence

> [!info] 14 Dec. Expo Push only reaches Android or iOS, so this story is proven by API tests (agreed at sprint start). The web build was checked to still load with `expo-notifications` in the bundle.

| Langkah                                                  | Diharapkan                                                                      | Terlihat                    |     |
| -------------------------------------------------------- | ------------------------------------------------------------------------------- | --------------------------- | --- |
| `PUT /api/f/:familyId/push-token` dengan token Expo      | 204, token tersimpan per anggota                                                | test lulus                  | OK  |
| Token salah bentuk                                       | 400                                                                             | test lulus                  | OK  |
| Tugas baru untuk Sari dengan Notifikasi aplikasi menyala | satu push ke Expo: "Laras memberi Anda tugas", judul tugas, `data.url` `/today` | test lulus                  | OK  |
| Notifikasi mati, atau tugas untuk diri sendiri           | tidak ada push                                                                  | test lulus                  | OK  |
| Web dimuat setelah `expo-notifications` dipasang         | 04 tampil tanpa error                                                           | sama                        | OK  |
| `npm run check`                                          | lulus                                                                           | 73 test API, 21 test ponsel | OK  |

> [!warning] Belum dicek
>
> - Push sungguhan di ponsel. Butuh project EAS (`extra.eas.projectId` di `app.json`) dan kunci FCM dari project Firebase. Keduanya akun milik Wyndham, jadi belum dibuat. Tanpa project id, ponsel melewati pendaftaran token.
> - Dev client harus dibangun ulang (`npm run android -w mobile`) karena `expo-notifications` membawa kode native.
> - Ketuk push membuka Hari ini (D6): kodenya ada di `src/push.ts`, belum pernah dijalankan.
> - Satu percobaan kirim di `waitUntil`, tanpa ulang. Queue menyusul bila push yang hilang mulai penting.
