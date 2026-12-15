/* =====================================================================
 * PWA (v3.14) — SI-MITRA bisa dipasang di HP seperti aplikasi.
 *  - Mendaftarkan service worker (sw.js) untuk tampilan instan & buka saat sinyal lemah.
 *    Data API (Apps Script) TIDAK pernah disimpan service worker: selalu langsung ke server.
 *  - Tombol [data-pwa="install"] memunculkan dialog pasang (Android/Chrome/Edge)
 *    atau petunjuk "Tambah ke Layar Utama" (iPhone/iPad).
 *  - Bila ada versi baru, muncul bilah "Versi baru tersedia · Muat ulang".
 * ===================================================================== */
'use strict';
(function () {
  const H = document.documentElement;
  const ua = navigator.userAgent || '';
  const iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = function () { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; };
  let bip = null;
  function mark() {
    H.classList.toggle('pwa-standalone', standalone());
    H.classList.toggle('pwa-can', !standalone() && (!!bip || iOS));
  }
  mark();

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); bip = e; mark(); offerLater(); });
  window.addEventListener('appinstalled', function () { bip = null; mark(); closeSheet(); closeOffer(); try { toast('ok', 'SI-MITRA terpasang. Buka dari ikon di layar utama HP Anda.'); } catch (e) {} });

  /* ---------- dialog / petunjuk pasang ---------- */
  function sheet(html) {
    closeSheet(); const d = document.createElement('div'); d.id = 'pwaSheet'; d.className = 'pwa-sh'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Pasang aplikasi');
    d.innerHTML = '<div class="pwa-bx"><button class="pwa-x" data-pwa="close" aria-label="Tutup"><span class="mi">close</span></button><div class="pwa-hd"><img src="icons/icon-192.png" alt="" width="56" height="56"><div><b>SI-MITRA KONSERVASI</b><small>DKP Provinsi Sulawesi Tengah</small></div></div>' + html + '</div>';
    document.body.appendChild(d); requestAnimationFrame(function () { d.classList.add('pwa-in'); });
  }
  function closeSheet() { const d = document.getElementById('pwaSheet'); if (d) d.remove(); }
  function install() {
    closeOffer();
    if (standalone()) { try { toast('ok', 'Anda sudah membuka SI-MITRA sebagai aplikasi.'); } catch (e) {} return; }
    if (bip) { const p = bip; p.prompt(); (p.userChoice || Promise.resolve({})).then(function (c) { if (c && c.outcome === 'accepted') bip = null; mark(); }); return; }
    if (iOS) {
      sheet('<p>Pasang SI-MITRA di iPhone/iPad agar bisa dibuka langsung dari layar utama, layar penuh tanpa bilah alamat.</p><ol class="pwa-st">' +
        '<li><b>1</b><span>Buka situs ini dengan <b>Safari</b>.</span></li>' +
        '<li><b>2</b><span>Ketuk tombol <b>Bagikan</b> <span class="mi">ios_share</span> di bawah layar.</span></li>' +
        '<li><b>3</b><span>Pilih <b>Tambah ke Layar Utama</b> <span class="mi">add_box</span>, lalu ketuk <b>Tambah</b>.</span></li></ol>');
      return;
    }
    sheet('<p>Pasang SI-MITRA di HP agar bisa dibuka langsung dari layar utama.</p><ol class="pwa-st">' +
      '<li><b>1</b><span>Buka situs ini dengan <b>Google Chrome</b> (Android) atau Edge.</span></li>' +
      '<li><b>2</b><span>Ketuk menu <span class="mi">more_vert</span> di kanan atas.</span></li>' +
      '<li><b>3</b><span>Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.</span></li></ol>');
  }

  /* ---------- tawaran pasang (sekali, di HP, bisa ditutup 14 hari) ---------- */
  const OFF_KEY = 'sm_pwa_off';
  function offerLater() {
    if (standalone() || window.innerWidth > 860) return;
    try { const t = Number(localStorage.getItem(OFF_KEY) || 0); if (Date.now() - t < 14 * 864e5) return; } catch (e) {}
    clearTimeout(offerLater._t); offerLater._t = setTimeout(function () {
      if (document.getElementById('pwaOffer') || standalone() || !(bip || iOS)) return;
      const d = document.createElement('div'); d.id = 'pwaOffer'; d.className = 'pwa-of';
      d.innerHTML = '<img src="icons/icon-192.png" alt="" width="40" height="40"><div><b>Pasang SI-MITRA di HP</b><small>Buka lebih cepat dari layar utama</small></div><button class="pwa-ob" data-pwa="install">Pasang</button><button class="pwa-ox" data-pwa="later" aria-label="Nanti saja"><span class="mi">close</span></button>';
      document.body.appendChild(d); requestAnimationFrame(function () { d.classList.add('pwa-in'); });
    }, 6000);
  }
  function closeOffer() { const d = document.getElementById('pwaOffer'); if (d) d.remove(); }
  if (iOS) offerLater();

  document.addEventListener('click', function (e) {
    const b = e.target.closest('[data-pwa]'); if (!b) return; const a = b.dataset.pwa; e.preventDefault();
    if (a === 'install') install();
    else if (a === 'close') closeSheet();
    else if (a === 'later') { try { localStorage.setItem(OFF_KEY, String(Date.now())); } catch (x) {} closeOffer(); }
    else if (a === 'reload') { const w = b._w; window._pwaWant = true; if (w) { w.postMessage('SKIP_WAITING'); setTimeout(function () { location.reload(); }, 3000); } else location.reload(); }
  });
  document.addEventListener('click', function (e) { if (e.target.id === 'pwaSheet') closeSheet(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });

  /* ---------- service worker ---------- */
  if (!('serviceWorker' in navigator) || !(location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) return;
  function offerUpdate(w) {
    if (document.getElementById('pwaUpd')) return;
    const d = document.createElement('div'); d.id = 'pwaUpd'; d.className = 'pwa-up'; d.setAttribute('role', 'status');
    d.innerHTML = '<span class="mi">system_update</span><span>Versi baru SI-MITRA tersedia.</span><button data-pwa="reload">Muat ulang</button>';
    d.querySelector('button')._w = w; document.body.appendChild(d);
  }
  let reloading = false;
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      if (reg.waiting && navigator.serviceWorker.controller) offerUpdate(reg.waiting);
      reg.addEventListener('updatefound', function () {
        const w = reg.installing; if (!w) return;
        w.addEventListener('statechange', function () { if (w.state === 'installed' && navigator.serviceWorker.controller) offerUpdate(w); });
      });
      setInterval(function () { if (!document.hidden) reg.update().catch(function () {}); }, 30 * 60 * 1000);
    }).catch(function () {});
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (reloading || !window._pwaWant) return; reloading = true; location.reload(); }); // hanya setelah pengguna menekan "Muat ulang"
  });

  window.SIMITRA_PWA = { install: install, standalone: standalone, iOS: iOS };
})();
