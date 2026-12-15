# SI-MITRA KONSERVASI SULTENG — Update v3.13 → v3.14

**Isi update:** Panduan Mitra (19 slide) kini terpasang di portal depan dan bisa dibaca nyaman di HP. Aplikasi SI-MITRA juga bisa **dipasang di HP** seperti aplikasi biasa (PWA).

**Hanya frontend yang berubah.** `Code.gs`, `Migrasi.gs`, spreadsheet, dan URL `/exec` tidak berubah, jadi tidak perlu deploy ulang Apps Script. `js/config.js` tidak perlu diubah.

## Langkah update (±3 menit)
1. Salin **seluruh isi** ZIP ke folder repo frontend Anda (timpa berkas lama). Pastikan folder baru ikut tersalin: `panduan/`, `icons/`, serta berkas `sw.js` dan `manifest.webmanifest` di folder paling atas (sejajar `index.html`).
2. Dari folder repo:
   ```
   git add .
   git commit -m "v3.14 panduan mitra di portal & aplikasi bisa dipasang di HP"
   git push
   ```
3. Tunggu Vercel selesai deploy (±1 menit), buka situs, tekan **Ctrl+Shift+R**. Sidebar aplikasi harus menulis **v3.14**.

## Yang berubah
**Panduan Mitra di portal**
- Menu **Panduan** di portal kini membuka halaman `#/panduan`: penampil slide (geser kiri/kanan di HP, tombol panah di laptop, ketuk gambar untuk layar penuh), deretan gambar kecil, dan **daftar isi per bagian A–E**.
- Di bawah slide ada **teks isi slide** dengan huruf besar, sehingga tetap terbaca di layar HP yang kecil.
- Tombol **Unduh PDF** dan **Unduh PowerPoint**, tombol **WhatsApp 0813-5658-3344** dan email bantuan.
- Tautan per slide bisa dibagikan, misalnya `…/#/panduan/12` langsung ke slide "Unggah dokumen persyaratan".
- Beranda portal punya kartu **Panduan Mitra** (sampul, bagian A–E, tombol baca & unduh). Panduan lama di Google Drive tetap ditautkan sebagai "panduan umum".
- Dari dalam aplikasi: menu samping **Panduan mitra**, menu profil, dan jendela **Bantuan & panduan**. Dari halaman masuk: tombol **Panduan mitra**.

**Bisa dipasang di HP (PWA)**
- Android (Chrome/Edge): muncul tawaran **Pasang SI-MITRA di HP**, atau tekan tombol **Pasang** di bilah bawah portal / menu samping aplikasi. Ikon memakai lambang Provinsi Sulawesi Tengah.
- iPhone/iPad: tombol **Pasang** menampilkan petunjuk Safari → Bagikan → **Tambah ke Layar Utama**.
- Setelah terpasang, SI-MITRA terbuka layar penuh dari ikon di layar utama. Pintasan (tekan lama ikon): **Panduan Mitra** dan **Berita Kegiatan**.
- Bila Anda merilis versi baru, pengguna melihat bilah **"Versi baru SI-MITRA tersedia · Muat ulang"**.

**Tampilan HP**
- Portal & panduan punya **bilah navigasi bawah** ala aplikasi: Beranda · Berita · Panduan · Pasang · Masuk.
- Perbaikan: halaman masuk sebelumnya sedikit lebih lebar dari layar HP sehingga seluruh halaman tampil mengecil. Sekarang pas di layar.
- Perbaikan: pesan singkat (mis. "Tautan berita disalin") kini terlihat di portal (sebelumnya tertutup).
- Tips di jendela Bantuan diperbarui: area kegiatan ditambahkan lewat unggah Shapefile/KML di tab Peta Area.

**Kecepatan & data tetap segar**
- Tampilan aplikasi (CSS/JS/ikon/huruf) disimpan di HP, jadi aplikasi terbuka seketika, bahkan saat sinyal lemah.
- **Data dari server (Apps Script), login Google, peta, dan Drive tidak pernah disimpan oleh service worker**: selalu diambil langsung, jadi data tetap terbaru.
- Halaman utama selalu dicek ke server dulu (maks. 3,5 detik), baru memakai salinan bila sinyal hilang.
- Gambar slide panduan disimpan saat dilihat. Tombol **Simpan untuk dibaca tanpa sinyal** menyimpan semua slide sekaligus.

## Catatan untuk rilis berikutnya
- Saat mengubah CSS/JS: naikkan `?v=` di `index.html` **dan** `VER` di `sw.js` (keduanya `3.14` sekarang). Tanpa itu pengguna yang sudah memasang aplikasi tetap memakai salinan lama.
- Saat mengganti gambar slide panduan: ganti berkas di `panduan/slide/` & `panduan/th/`, lalu ubah `simitra-panduan-v1` → `v2` di `sw.js`. Teks slide ada di `js/panduan-data.js`.
- PWA butuh **https** (Vercel & GitHub Pages sudah https).
