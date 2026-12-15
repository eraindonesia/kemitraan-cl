# SI-MITRA KONSERVASI SULTENG — Update v3.11 → v3.12

Paket ini berisi perbaikan semua bug hasil audit (5 tinggi, 6 sedang, beberapa ringan) plus peningkatan kecepatan.
Data di spreadsheet **tidak berubah**. URL `/exec` tetap sama, jadi `js/config.js` tidak perlu diubah.

## Isi paket
| Berkas | Untuk |
|---|---|
| `Code.gs` | Backend, ganti seluruh isi berkas Code.gs di Apps Script |
| `Migrasi.gs` | Modul migrasi, ganti seluruh isi berkas Migrasi.gs di Apps Script |
| `si-mitra-frontend-v3.12.zip` | Frontend. `index.html` ada di akar ZIP; folder hasil ekstrak itulah yang di-push ke GitHub |

## Langkah update (±10 menit)
1. **Backend**: buka proyek Apps Script → `Code.gs` → Ctrl+A → tempel isi `Code.gs` baru → Ctrl+S. Ulangi untuk `Migrasi.gs`.
2. Pilih fungsi **`migrasiSkema`** → ▷ Jalankan **sekali**. Ini menambah sheet/kolom yang belum ada dan memformat kolom tanggal, nomor, telepon sebagai teks (mencegah tanggal BA/PKS mundur 1 hari dan angka 0 di depan hilang).
3. Jalankan **`bersihkanCache`** sekali.
4. **Deploy → Kelola deployment → ikon pensil → Versi: Versi baru → Deploy**. URL `/exec` tetap sama.
5. **Frontend**: ekstrak ZIP, buka folder hasil ekstrak (yang berisi `index.html`), lalu dari folder itu:
   ```
   git add .
   git commit -m "v3.12"
   git push
   ```
   Commit v3.12 sudah disiapkan di dalam repo, jadi bila `git status` bersih cukup `git push`. Bila folder ini belum tersambung ke repo GitHub Anda: `git remote add origin https://github.com/USERNAME/NAMA-REPO.git` lalu `git push -u origin main`.
6. Buka aplikasi, tekan **Ctrl+Shift+R**. Footer harus menulis **v3.12**.

> Setelah mengedit Sheets secara manual, jalankan `bersihkanCache()` agar perubahan langsung terlihat (tanpa itu, paling lama 30 menit).

## Yang diperbaiki
**Tinggi**
1. Simpan PKS di tahap 10 tidak lagi menghapus para pihak / ruang lingkup / masa berlaku. Hanya kolom yang dikirim yang diubah, sesuai peran.
2. Semua penulisan sheet (tambah, ubah, hapus, notifikasi dibaca, unggah) kini di dalam kunci (LockService). Nomor dan baris tidak bisa bentrok saat dua orang menyimpan bersamaan.
3. Cache tabel diberi versi: setelah simpan, data lama tidak pernah terbaca lagi (termasuk aksi Maju tahap).
4. Tanggal BA/PKS/jadwal/lapor tidak lagi mundur 1 hari (kolom diformat teks + pembacaan tanggal yang aman zona waktu).
5. `Migrasi.gs` ditulis ulang: semua tabel ikut (Pengajuan_Program, Laporan, Jadwal, Batas_Bagian, Wilayah, Program_Dinas, AppConfig counter), aman diulang, ada dry-run (`migrasiPindai`), delta sync, dan id pengguna/batas dipetakan ulang.

**Sedang**
6. Simpan Master/AppConfig di dalam kunci, nomor urut tidak mundur.
7. Logout/ganti akun membersihkan semua data pengguna sebelumnya di browser.
8. Antrean notifikasi tidak lagi memproses atau menghilangkan pesan secara ganda.
9. Admin UPTD bisa mengisi tanggal lapor Gubernur di tahap 10.
10. Batas 10 foto laporan dicek di dalam kunci.
11. Unggah berkas: item divalidasi sebelum file dibuat di Drive; bila gagal, file dibuang (tidak ada file yatim).

**Ringan**
- PRL bisa mengunggah PKS bertanda tangan (sesuai PRD).
- Sandi: hash baru HMAC iteratif + perbandingan waktu-konstan; hash lama otomatis di-upgrade saat login. Ganti sandi mengeluarkan sesi di perangkat lain. Sandi awal dibangkitkan dengan acak kuat.
- Cache idempotensi tidak lagi menyimpan token dan dipisah per pengguna.
- Nilai sel yang diawali `= + - @` di-escape (anti formula injection).
- Akses Script Properties lewat satu pintu (`PROPS_()`).

## Kecepatan
- Beberapa permintaan baca dalam satu klik digabung menjadi **1 panggilan** (`batch`).
- Respons baca berat di-cache per pengguna di server (5 menit) dan otomatis kadaluarsa setelah ada simpan.
- Bila server sibuk, frontend mengulang otomatis (tanpa pesan error).
- Ping pemanas saat aplikasi dibuka.
- Hasil uji (latensi buatan 700 ms): login → dashboard 1 panggilan (±1,1 dtk), kembali ke menu yang pernah dibuka 0 panggilan, buka detail 1 panggilan.

## Belum diubah (perlu keputusan Anda)
- Admin/UPTD yang **belum diberi wilayah** masih melihat semua pengajuan. Bila ingin dibatasi (tidak melihat apa pun sampai wilayah diisi), beri tahu.
