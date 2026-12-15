/* =====================================================================
 * Panduan Mitra (v3.14) — penampil slide di portal publik, ramah HP.
 *  - Rute: #/panduan  ·  #/panduan/<nomorSlide>
 *  - Gambar slide: panduan/slide/slide-NN.jpg (thumbnail: panduan/th/)
 *  - Teks tiap slide (mode baca di HP): js/panduan-data.js
 *  - Unduh: panduan/Panduan-Mitra-SI-MITRA.pdf & .pptx
 * Geser kiri/kanan (HP), panah keyboard (laptop), ketuk gambar = layar penuh.
 * ===================================================================== */
'use strict';
const PD = { i: 0, fs: false };
const PD_DIR = 'panduan/';
const PD_HELP = { wa: '6281356583344', waTxt: '0813-5658-3344', email: 'kemitraanprl@gmail.com' };
function pdSlides() { return window.PANDUAN_SLIDES || []; }
function pdN() { return pdSlides().length; }
function pdNo(i) { return String(i + 1).padStart(2, '0'); }
function pdImg(i) { return PD_DIR + 'slide/slide-' + pdNo(i) + '.jpg'; }
function pdTh(i) { return PD_DIR + 'th/slide-' + pdNo(i) + '.jpg'; }
function pdBagian() { // kelompokkan slide per "Bagian A–E" untuk daftar isi
  const g = []; pdSlides().forEach(function (s, i) {
    const m = /^Bagian ([A-Z]) · (.+)$/.exec(s.k || ''); const key = m ? m[1] : '';
    let last = g[g.length - 1]; if (!last || last.key !== key) { last = { key: key, nama: m ? m[2] : 'Pembuka', s: [] }; g.push(last); }
    last.s.push(i);
  }); return g;
}

/* ----------------------------- kartu di portal ----------------------------- */
function pdPortalSection() {
  const g = pdBagian().filter(function (b) { return b.key; });
  return '<section id="bpPanduan" class="bp-sec"><div class="pdc">' +
    '<a class="pdc-cv" href="#/panduan" aria-label="Buka Panduan Mitra"><img src="' + pdTh(0) + '" alt="Sampul Panduan Mitra SI-MITRA" loading="lazy" decoding="async" width="480" height="270"><span class="pdc-pl"><span class="mi">play_arrow</span></span><span class="pdc-n">' + pdN() + ' slide</span></a>' +
    '<div class="pdc-tx"><span class="bp-k">Panduan pengguna</span><h2>Panduan Mitra SI-MITRA</h2><p>Langkah demi langkah dari mendaftar akun, membuat pengajuan, memantau 12 tahap, sampai menulis laporan kegiatan. Bisa dibaca langsung di HP.</p>' +
    '<ol class="pdc-bg">' + g.map(function (b) { return '<li><a href="#/panduan/' + (b.s[0] + 1) + '"><b>' + esc(b.key) + '</b><span>' + esc(b.nama.charAt(0).toUpperCase() + b.nama.slice(1)) + '</span></a></li>'; }).join('') + '</ol>' +
    '<div class="pdc-b"><a class="bp-btn gold" href="#/panduan"><span class="mi">menu_book</span> Baca panduan</a><a class="bp-btn soft" href="' + PD_DIR + 'Panduan-Mitra-SI-MITRA.pdf" download><span class="mi">picture_as_pdf</span> Unduh PDF</a>' +
    '<button class="bp-btn soft pwa-only" data-pwa="install"><span class="mi">install_mobile</span> Pasang di HP</button></div>' +
    '<p class="pdc-alt">Panduan umum aplikasi juga tersedia di <a target="_blank" rel="noopener" href="https://drive.google.com/file/d/1RPFA7NbBrI9v-8x5bXYOP5xZYC62_4kB/view">Google Drive</a>.</p></div></div></section>';
}

/* ----------------------------- halaman panduan ----------------------------- */
function panduanBuka(n) {
  const root = magEl(); const N = pdN(); let i = Math.max(0, Math.min(N - 1, (Number(n) || 1) - 1));
  root.hidden = false; document.body.classList.add('mag-open'); root.classList.add('gal'); BR.art = null; MAG.data = null;
  if (!root.querySelector('.pd')) { root.innerHTML = pdHtml(); root.scrollTop = 0; pdBind(root); pdOfflineBtn(root); }
  pdShow(i, true);
  document.title = 'Panduan Mitra · SI-MITRA';
}
function pdHtml() {
  const S0 = pdSlides(), g = pdBagian();
  const toc = g.map(function (b) {
    return '<div class="pd-tg"><b>' + (b.key ? 'Bagian ' + esc(b.key) + ' · ' : '') + esc(b.nama.charAt(0).toUpperCase() + b.nama.slice(1)) + '</b>' + b.s.map(function (i) {
      return '<button class="pd-ti" data-pd="go" data-i="' + i + '"><img src="' + pdTh(i) + '" alt="" loading="lazy" decoding="async" width="96" height="54"><span><i>' + (i + 1) + '</i>' + esc(S0[i].t) + '</span></button>';
    }).join('') + '</div>';
  }).join('');
  return '<div class="bp pd">' + brHeader('art') +
    '<section class="pd-hd"><div class="pd-hin"><nav class="ba-bc"><a href="#/berita">Beranda</a><span class="mi">chevron_right</span><span>Panduan Mitra</span></nav>' +
    '<h1>Panduan Mitra <em>SI-MITRA</em></h1><p>Cara mendaftar, mengajukan kemitraan, memantau proses, dan melaporkan kegiatan. Geser slide ke kiri atau kanan, ketuk gambar untuk layar penuh.</p>' +
    '<div class="pd-dl"><a class="bp-btn gold" href="' + PD_DIR + 'Panduan-Mitra-SI-MITRA.pdf" download><span class="mi">picture_as_pdf</span> Unduh PDF</a><a class="bp-btn line" href="' + PD_DIR + 'Panduan-Mitra-SI-MITRA.pptx" download><span class="mi">slideshow</span> Unduh PowerPoint</a><button class="bp-btn line pwa-only" data-pwa="install"><span class="mi">install_mobile</span> Pasang aplikasi di HP</button><button class="bp-btn line pd-off" data-pd="offline" hidden><span class="mi">download_for_offline</span> Simpan untuk dibaca tanpa sinyal</button></div></div></section>' +
    '<main class="pd-m"><div class="pd-main">' +
    '<div class="pd-stage" id="pdStage"><div class="pd-fr"><img id="pdImg" alt="" decoding="async" width="1600" height="900"><div class="pd-ld" id="pdLd"><span class="spin"></span></div><div class="pd-er" id="pdEr" hidden><span class="mi">cloud_off</span><b>Gambar slide belum tersimpan</b><small>Sambungkan internet. Teks slide tetap bisa dibaca di bawah.</small></div></div>' +
    '<button class="pd-nv p" data-pd="prev" aria-label="Slide sebelumnya"><span class="mi">chevron_left</span></button><button class="pd-nv n" data-pd="next" aria-label="Slide berikutnya"><span class="mi">chevron_right</span></button>' +
    '<button class="pd-fsx" data-pd="fs" aria-label="Tutup layar penuh"><span class="mi">close</span></button></div>' +
    '<div class="pd-bar"><button class="bp-ic" data-pd="prev" aria-label="Sebelumnya"><span class="mi">arrow_back</span></button><div class="pd-pg"><b id="pdCnt">1 / ' + pdN() + '</b><div class="pd-pr"><i id="pdPr"></i></div></div><button class="bp-ic" data-pd="next" aria-label="Berikutnya"><span class="mi">arrow_forward</span></button>' +
    '<span class="sp"></span><button class="bp-ic" data-pd="fs" title="Layar penuh" aria-label="Layar penuh"><span class="mi">fullscreen</span></button><button class="bp-ic" data-pd="share" title="Salin tautan slide ini" aria-label="Salin tautan slide ini"><span class="mi">link</span></button><button class="bp-ic pd-tocb" data-pd="toc" aria-label="Daftar isi" title="Daftar isi"><span class="mi">toc</span></button></div>' +
    '<div class="pd-strip" id="pdStrip" aria-label="Slide">' + S0.map(function (s, i) { return '<button data-pd="go" data-i="' + i + '" aria-label="Slide ' + (i + 1) + ': ' + esc(s.t) + '"><img src="' + pdTh(i) + '" alt="" loading="lazy" decoding="async" width="120" height="68"><i>' + (i + 1) + '</i></button>'; }).join('') + '</div>' +
    '<article class="pd-tx" id="pdTx" aria-live="polite"></article></div>' +
    '<aside class="pd-side" id="pdSide"><div class="pd-sc"><div class="pd-sh"><b>Daftar isi</b><button class="bp-ic pd-tocx" data-pd="toc" aria-label="Tutup daftar isi"><span class="mi">close</span></button></div>' + toc + '</div>' +
    '<div class="pd-help"><span class="mi">support_agent</span><b>Butuh bantuan?</b><p>Sertakan nama lembaga dan nomor REG pengajuan saat bertanya.</p>' +
    '<a class="bp-btn gold blk" target="_blank" rel="noopener" href="https://wa.me/' + PD_HELP.wa + '?text=' + encodeURIComponent('Halo admin SI-MITRA, saya ingin bertanya tentang penggunaan aplikasi.') + '"><span class="mi">chat</span> WhatsApp ' + PD_HELP.waTxt + '</a>' +
    '<a class="bp-btn soft blk" href="mailto:' + PD_HELP.email + '"><span class="mi">mail</span> ' + PD_HELP.email + '</a></div></aside></main>' + brFooter() + '</div>';
}
function pdTextHtml(i) {
  const s = pdSlides()[i]; if (!s) return '';
  const chips = s.chips && s.chips.length ? '<div class="pd-chips">' + s.chips.map(function (c, k) { return '<span' + ((s.on || []).indexOf(k) > -1 ? ' class="on"' : '') + '>' + esc(c) + '</span>'; }).join('<span class="mi">chevron_right</span>') + '</div>' : '';
  let no = 0; const items = (s.items || []).length ? '<ol class="pd-it">' + s.items.map(function (it) {
    if (it.h) { no = 0; return '<li class="h">' + esc(it.h) + '</li>'; }
    no++; return '<li><b class="nb">' + no + '</b><div><b>' + esc(it.t) + '</b>' + (it.d ? '<p>' + esc(it.d) + '</p>' : '') + '</div></li>';
  }).join('') + '</ol>' : '';
  const notes = (s.notes || []).map(function (t) { return '<p class="pd-nt"><span class="mi">info</span>' + esc(t) + '</p>'; }).join('');
  return '<span class="bp-k">' + esc(s.k) + '</span><h2>' + esc(s.t) + '</h2>' + (s.sub ? '<p class="pd-sub">' + esc(s.sub) + '</p>' : '') + chips + items + notes +
    '<div class="pd-nx">' + (i > 0 ? '<button class="bp-btn soft" data-pd="prev"><span class="mi">arrow_back</span> Sebelumnya</button>' : '<span></span>') + (i < pdN() - 1 ? '<button class="bp-btn gold" data-pd="next">Berikutnya: ' + esc(pdSlides()[i + 1].t) + ' <span class="mi">arrow_forward</span></button>' : '<a class="bp-btn gold" href="#/masuk" data-mg="masuk"><span class="mi">login</span> Mulai: masuk / daftar mitra</a>') + '</div>';
}
function pdShow(i, first) {
  const root = magEl(), N = pdN(); if (!N) return; i = (i + N) % N; const dir = i > PD.i ? 1 : -1; PD.i = i;
  const img = root.querySelector('#pdImg'), ld = root.querySelector('#pdLd'); if (!img) return;
  const s = pdSlides()[i];
  const er = root.querySelector('#pdEr'); er.hidden = true; ld.hidden = false; img.classList.remove('pdv', 'l', 'r'); void img.offsetWidth;
  img.onload = function () { ld.hidden = true; img.classList.add('pdv', first ? 'x' : dir > 0 ? 'r' : 'l'); };
  img.onerror = function () { ld.hidden = true; er.hidden = false; };
  img.src = pdImg(i); img.alt = 'Slide ' + (i + 1) + ': ' + s.t;
  root.querySelector('#pdCnt').textContent = (i + 1) + ' / ' + N;
  root.querySelector('#pdPr').style.width = ((i + 1) / N * 100) + '%';
  root.querySelector('#pdTx').innerHTML = pdTextHtml(i);
  root.querySelectorAll('[data-pd="go"]').forEach(function (b) { b.classList.toggle('on', Number(b.dataset.i) === i); });
  const st = root.querySelector('#pdStrip .on'); if (st && st.scrollIntoView) { const strip = root.querySelector('#pdStrip'); strip.scrollTo({ left: st.offsetLeft - strip.clientWidth / 2 + st.clientWidth / 2, behavior: first ? 'auto' : 'smooth' }); }
  [i + 1, i - 1].forEach(function (k) { if (k >= 0 && k < N) { const p = new Image(); p.src = pdImg(k); } }); // pramuat tetangga
  const h = '#/panduan/' + (i + 1); if (location.hash !== h) history.replaceState(null, '', location.pathname + location.search + h);
}
/* Simpan semua slide ke perangkat (lewat service worker) agar bisa dibaca tanpa sinyal. */
const PD_OFF_KEY = 'sm_pd_off';
function pdOfflineBtn(root) {
  const b = root.querySelector('.pd-off'); if (!b) return;
  const sw = 'serviceWorker' in navigator && navigator.serviceWorker.controller && window.caches;
  let done = false; try { done = localStorage.getItem(PD_OFF_KEY) === String(pdN()); } catch (e) {}
  b.hidden = !sw;
  if (done) { b.disabled = true; b.innerHTML = '<span class="mi">offline_pin</span> Tersimpan untuk dibaca tanpa sinyal'; }
}
function pdOffline(b) {
  const N = pdN(), urls = []; for (let i = 0; i < N; i++) urls.push(pdImg(i), pdTh(i));
  let n = 0; b.disabled = true;
  const step = function () { n++; b.innerHTML = '<span class="mi">downloading</span> Menyimpan… ' + Math.round(n / urls.length * 100) + '%'; };
  Promise.all(urls.map(function (u) { return fetch(u).then(function (r) { step(); if (!r.ok) throw new Error(); }); })).then(function () {
    try { localStorage.setItem(PD_OFF_KEY, String(N)); } catch (e) {}
    b.innerHTML = '<span class="mi">offline_pin</span> Tersimpan untuk dibaca tanpa sinyal'; toast('ok', 'Panduan tersimpan. Bisa dibuka walau tanpa sinyal.');
  }).catch(function () { b.disabled = false; b.innerHTML = '<span class="mi">download_for_offline</span> Coba simpan lagi'; toast('bad', 'Gagal menyimpan sebagian slide. Periksa koneksi lalu coba lagi.'); });
}
function pdFs(on) {
  const root = magEl(), st = root.querySelector('#pdStage'); if (!st) return;
  PD.fs = on === undefined ? !PD.fs : on; st.classList.toggle('fs', PD.fs); document.body.classList.toggle('pd-fs-on', PD.fs);
  try {
    if (PD.fs && st.requestFullscreen && !document.fullscreenElement) st.requestFullscreen().then(function () { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {}); }).catch(function () {});
    if (!PD.fs && document.fullscreenElement) document.exitFullscreen().catch(function () {});
  } catch (e) {}
}
function pdBind(root) {
  if (root._pdB) return; root._pdB = 1;
  root.addEventListener('click', function (e) {
    if (!root.querySelector('.pd')) return;
    const b = e.target.closest('[data-pd]'); const onImg = e.target.id === 'pdImg';
    if (onImg && !PD.fs) { pdFs(true); return; }
    if (!b) return; e.preventDefault(); const a = b.dataset.pd;
    if (a === 'next') pdShow(PD.i + 1); else if (a === 'prev') pdShow(PD.i - 1);
    else if (a === 'go') { pdShow(Number(b.dataset.i)); root.querySelector('#pdSide').classList.remove('open'); if (!PD.fs && window.innerWidth < 1081) { const st = root.querySelector('#pdStage'); if (st) st.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }
    else if (a === 'fs') pdFs();
    else if (a === 'offline') pdOffline(b);
    else if (a === 'toc') root.querySelector('#pdSide').classList.toggle('open');
    else if (a === 'share') { const u = location.origin + location.pathname + '#/panduan/' + (PD.i + 1); (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast('ok', 'Tautan slide disalin.'); }).catch(function () { window.prompt('Salin tautan:', u); }); }
  });
  let x0 = null, y0 = null; root.addEventListener('touchstart', function (e) { if (!e.target.closest('#pdStage') || e.touches.length > 1) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  root.addEventListener('touchend', function (e) {
    if (x0 === null || !root.querySelector('.pd')) return; if (window.visualViewport && window.visualViewport.scale > 1.05) { x0 = null; return; } // sedang di-zoom: jangan pindah slide
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) pdShow(PD.i + (dx < 0 ? 1 : -1));
  }, { passive: true });
  document.addEventListener('keydown', function (e) {
    if (magEl().hidden || !magEl().querySelector('.pd') || /INPUT|TEXTAREA|SELECT/.test((e.target.tagName || ''))) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); pdShow(PD.i + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); pdShow(PD.i - 1); }
    else if (e.key === 'Escape' && PD.fs) pdFs(false);
    else if (e.key === 'f') pdFs();
  });
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && PD.fs) pdFs(false); });
}

/* ----------------------------- dari dalam aplikasi / layar masuk ----------------------------- */
if (typeof ACT === 'object') Object.assign(ACT, {
  bukaPanduan: function () { closeModal(); closeNav(); if (S.token) MAG.fromApp = true; location.hash = '#/panduan'; },
  pasangApp: function () { closeModal(); if (window.SIMITRA_PWA) SIMITRA_PWA.install(); }
});
