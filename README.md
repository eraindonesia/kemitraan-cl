# SI-MITRA KONSERVASI SULTENG — Frontend

Frontend statis (HTML/CSS/JS murni) untuk GitHub Pages. Backend: Google Apps Script (REST API).

Satu-satunya berkas yang perlu diedit: `js/config.js` → isi `API_URL` dengan URL Web App (`/exec`).
Jangan menaruh kata sandi, token, atau kunci rahasia di folder ini: semua berkas bersifat publik.

## Struktur penting (v3.14)
- `index.html` — satu halaman aplikasi (SPA). Versi aset: `?v=3.14`.
- `sw.js`, `manifest.webmanifest`, `icons/` — PWA (aplikasi bisa dipasang di HP). Naikkan `VER` di `sw.js` setiap rilis.
- `panduan/` — Panduan Mitra: gambar slide, PDF, dan PPTX. Teks slide: `js/panduan-data.js`. Halaman: `#/panduan`.
