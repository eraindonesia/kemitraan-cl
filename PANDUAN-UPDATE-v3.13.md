# SI-MITRA KONSERVASI SULTENG — Update v3.12 → v3.13

**Isi update:** laporan hasil program mitra kini tampil sebagai **Berita Kegiatan** (activity feed), dan portal depan didesain ulang dengan **lambang Provinsi Sulawesi Tengah** di sudut kiri atas.
Data di spreadsheet tidak berubah. URL `/exec` tetap sama, jadi `js/config.js` tidak perlu diubah.

## Isi paket
| Berkas | Untuk |
|---|---|
| `Code.gs` | Backend. Hanya 2 baris berubah: versi 3.13 dan foto tiap kegiatan ikut dikirim ke feed |
| `Migrasi.gs`, `appsscript.json` | Sama dengan v3.12 (tidak perlu diganti) |
| `si-mitra-frontend-v3.13.zip` | Frontend. `index.html` ada di akar ZIP |

## Langkah update (±5 menit)
1. **Backend**: buka proyek Apps Script → `Code.gs` → Ctrl+A → tempel isi `Code.gs` baru → Ctrl+S.
2. Jalankan fungsi **`bersihkanCache`** sekali (agar feed langsung memakai data baru).
3. **Deploy → Kelola deployment → ikon pensil → Versi: Versi baru → Deploy**. URL `/exec` tetap sama.
4. **Frontend**: salin isi ZIP ke folder repo Anda (timpa berkas lama), lalu dari folder itu:
   ```
   git add .
   git commit -m "v3.13 berita kegiatan & portal baru"
   git push
   ```
5. Buka situs, tekan **Ctrl+Shift+R**. Sidebar aplikasi harus menulis **v3.13**.

> Bila langkah 1–3 belum dilakukan, frontend v3.13 tetap jalan: foto di feed memakai foto sampul laporan.

## Yang berubah
**Portal depan (publik, tanpa login)**
- Header baru: lambang Provinsi Sulawesi Tengah + nama DKP di kiri atas, menu Beranda · Berita Kegiatan · Tentang · Bermitra · Panduan.
- Hero baru dengan kartu "Kabar terbaru dari lapangan" (4 kegiatan terbaru) dan kartu statistik (kegiatan, laporan, mitra, kawasan).
- Teks berjalan di bawah layar dihapus agar tampilan lebih tenang.
- Footer baru dengan lambang provinsi.

**Berita Kegiatan (pengganti galeri majalah)**
- Feed: tiap laporan terbit tampil sebagai kiriman: mitra, tanggal, kawasan, kolase foto, ringkasan, daftar kegiatan, capaian.
- Saring per kawasan, per mitra (panel "Mitra aktif melapor"), dan kotak cari. "Muat lebih banyak" per 6 kiriman.
- Halaman berita: `#/berita/<id>` (judul, lead, foto utama, tiap kegiatan sebagai sub-berita, galeri dengan penampil foto, dampak/kendala/rekomendasi, panel capaian & info, bagikan ke WhatsApp, cetak/PDF, berita lainnya). `#/berita/<id>/<n>` langsung menuju kegiatan ke-n.
- Versi majalah tetap tersedia lewat tombol **Baca versi majalah**; tautan lama `#/majalah/<id>` tetap berfungsi.
- Pratinjau di menu Pelaporan dan kartu di Dasbor memakai tampilan berita.

**Kecepatan**
- Daftar berita disimpan di browser: kunjungan berikutnya tampil seketika lalu diperbarui di belakang.
- Foto dimuat saat akan terlihat di layar (lazy load).
