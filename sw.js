/* =====================================================================
 * Service worker SI-MITRA KONSERVASI SULTENG (v3.14)
 * Aturan:
 *  - Data API (script.google.com / googleusercontent), login Google, peta, Drive:
 *    TIDAK disentuh. Selalu langsung ke server, jadi data tetap segar.
 *  - Halaman (index.html): jaringan dulu (maks. 3,5 dtk), bila gagal pakai salinan.
 *  - CSS/JS/ikon/vendor (sudah berversi ?v=): dari salinan, langsung tampil.
 *  - Gambar slide panduan: disimpan saat pertama dilihat (bisa dibaca ulang tanpa sinyal).
 *  - Huruf Google Fonts & lambang provinsi: salinan, diperbarui di belakang.
 * Saat merilis versi baru: ubah VER di bawah (dan ?v= di index.html).
 * ===================================================================== */
const VER = '3.14';
const SHELL = 'simitra-shell-' + VER;
const RUNTIME = 'simitra-rt-' + VER;
const PANDUAN = 'simitra-panduan-v1'; // ganti v1 → v2 bila gambar slide panduan diperbarui
const FONTS = 'simitra-fonts-v1';
const KEEP = [SHELL, RUNTIME, PANDUAN, FONTS];
const Q = '?v=' + VER;
const ASSETS = [
  './', 'manifest.webmanifest',
  'css/style.css' + Q, 'css/majalah.css' + Q, 'css/berita.css' + Q, 'css/panduan.css' + Q,
  'js/config.js' + Q, 'js/core.js' + Q, 'js/api.js' + Q, 'js/dashboard.js' + Q, 'js/peta.js' + Q, 'js/detail.js' + Q,
  'js/actions.js' + Q, 'js/halaman.js' + Q, 'js/majalah.js' + Q, 'js/berita.js' + Q, 'js/pelaporan.js' + Q,
  'js/panduan-data.js' + Q, 'js/panduan.js' + Q, 'js/pwa.js' + Q,
  'vendor/leaflet/leaflet.js', 'vendor/leaflet/leaflet.css',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-64.png',
  'panduan/slide/slide-01.jpg'
];
const FONT_CSS = [ // sama dengan <link> di index.html
  'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap',
  'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,700;0,9..144,800;0,9..144,900;1,9..144,700&display=swap',
  'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,400,0,0&display=swap'
];
const LOGO_HOST = 'res.cloudinary.com';
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', function (e) {
  e.waitUntil(Promise.all([caches.open(SHELL).then(function (c) {
    // satu per satu: satu berkas gagal tidak menggagalkan pemasangan
    return Promise.all(ASSETS.map(function (u) { return fetch(new Request(u, { cache: 'reload' })).then(function (r) { if (r.ok) return c.put(u, r); }).catch(function () {}); }));
  }), precacheFonts()]));
});
/* Simpan huruf (termasuk ikon) sejak awal agar ikon tetap tampil saat sinyal hilang. */
function precacheFonts() {
  return caches.open(FONTS).then(function (c) {
    return Promise.all(FONT_CSS.map(function (u) {
      return c.match(u, { ignoreVary: true }).then(function (hit) {
        if (hit) return;
        return fetch(u, { mode: 'cors' }).then(function (r) {
          if (!r.ok) return; return r.clone().text().then(function (css) {
            const files = (css.match(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g) || []).map(function (x) { return x.slice(4, -1); });
            return c.put(u, r).then(function () { return Promise.all(files.map(function (f) { return fetch(f, { mode: 'cors' }).then(function (fr) { if (fr.ok) return c.put(f, fr); }).catch(function () {}); })); });
          });
        }).catch(function () {});
      });
    }));
  });
}
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('simitra-') === 0 && KEEP.indexOf(k) < 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('message', function (e) { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

function timeout(ms, p) { return new Promise(function (res, rej) { const t = setTimeout(function () { rej(new Error('timeout')); }, ms); p.then(function (v) { clearTimeout(t); res(v); }, function (x) { clearTimeout(t); rej(x); }); }); }
function put(cacheName, req, res) { if (res && (res.ok || res.type === 'opaque')) { const c = res.clone(); caches.open(cacheName).then(function (ca) { ca.put(req, c); }); } return res; }

self.addEventListener('fetch', function (e) {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Lintas domain: hanya huruf & lambang. Selain itu (API GAS, login, peta, Drive) dibiarkan.
  if (url.origin !== self.location.origin) {
    const font = FONT_HOSTS.indexOf(url.hostname) > -1, logo = url.hostname === LOGO_HOST && url.pathname.indexOf('Coat_of_arms') > -1;
    if (!font && !logo) return;
    e.respondWith(caches.open(FONTS).then(function (c) {
      return c.match(req, { ignoreVary: true }).then(function (hit) {
        const net = fetch(req).then(function (r) { return put(FONTS, req, r); }).catch(function () { return hit; });
        return hit || net;
      });
    }));
    return;
  }

  // Navigasi halaman: jaringan dulu, salinan bila lambat/luring.
  if (req.mode === 'navigate') {
    e.respondWith(timeout(3500, fetch(req)).then(function (r) { if (r.ok && url.search === '') put(SHELL, './', r.clone()); return r; })
      .catch(function () { return caches.match('./', { ignoreSearch: true }).then(function (hit) { return hit || fetch(req); }); }));
    return;
  }

  // Berkas unduhan besar (PDF/PPTX panduan): langsung jaringan.
  if (/\.(pdf|pptx)$/i.test(url.pathname)) return;

  // Slide panduan: simpan saat dilihat.
  if (url.pathname.indexOf('/panduan/') > -1) {
    e.respondWith(caches.open(PANDUAN).then(function (c) { return c.match(req).then(function (hit) { return hit || fetch(req).then(function (r) { if (r.ok) c.put(req, r.clone()); return r; }); }); }));
    return;
  }

  // Aset statis berversi: salinan dulu, isi salinan dari jaringan bila belum ada.
  e.respondWith(caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (r) { return put(RUNTIME, req, r); });
  }));
});
