/* =====================================================================
 * Berita Kegiatan (v3.13, panduan & bilah bawah v3.14) — portal publik + feed kegiatan mitra.
 *  - Portal / feed : ''  (belum login) · #/berita · #/majalah
 *  - Artikel berita: #/berita/<idLaporan>[/<noKegiatan>]
 *  - Versi majalah lama tetap ada: #/majalah/<id>
 * Data: majalah_daftar (daftar laporan terbit) & majalah_baca (isi lengkap), publik tanpa login.
 * Foto dimuat malas (IntersectionObserver) agar portal tetap ringan.
 * ===================================================================== */
'use strict';
const LOGO_PROV = 'https://res.cloudinary.com/twobznku/image/upload/f_auto/q_auto/Coat_of_arms_of_Central_Sulawesi_k6ch8y.png';
const BR = { n: 6, q: '', f: null, art: null, lb: null };

/* ----------------------------- util ----------------------------- */
let brIO = null;
function brPhotos(root, preview) {
  const els = root.querySelectorAll('[data-foto]:not(.ok):not(.err):not(.q)');
  if (!('IntersectionObserver' in window)) { magLoadPhotos(root, preview); return; }
  if (!brIO) brIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; const el = e.target; brIO.unobserve(el);
      magFotoUrl(el.dataset.foto, el.dataset.pv === '1').then(function (u) { el.style.backgroundImage = 'url("' + u + '")'; el.classList.add('ok'); }).catch(function () { el.classList.add('err'); });
    });
  }, { rootMargin: '500px 0px' });
  Array.prototype.forEach.call(els, function (el) { el.classList.add('q'); if (preview) el.dataset.pv = '1'; brIO.observe(el); });
}
function brTgl(iso) { if (!iso) return ''; const d = new Date(iso); return isNaN(d) ? String(iso) : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); }
function brAgo(iso) { const d = new Date(iso); if (!iso || isNaN(d)) return ''; const h = Math.floor((Date.now() - d) / 86400000); if (h < 1) return 'hari ini'; if (h === 1) return 'kemarin'; if (h < 7) return h + ' hari lalu'; if (h < 31) return Math.floor(h / 7) + ' minggu lalu'; return ''; }
function brAv(n) { let h = 0; String(n || '').split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) % 360; }); return '<span class="bp-av" style="--h:' + h + '" aria-hidden="true">' + esc(initials(n)) + '</span>'; }
function brList() { return (MAG.daftar || []).filter(function (r) { return r.jenis === 'program'; }); }
function brKeg(r) { return (r.keg || []).map(function (k) { return typeof k === 'string' ? { j: k, s: '' } : k; }); }
function brFotos(r) { const o = []; if (r.sampul) o.push(r.sampul); brKeg(r).forEach(function (k) { if (k.f && o.indexOf(k.f) < 0) o.push(k.f); }); return o; }
function brLink(id, k) { return '#/berita/' + id + (k ? '/' + k : ''); }
function brUrl(id) { return location.origin + location.pathname + brLink(id); }
function brImg(id, cls) { return id ? '<div class="img ' + (cls || '') + '" data-foto="' + esc(id) + '"></div>' : '<div class="img none ' + (cls || '') + '">' + brWave() + '</div>'; }
function brWave() { return '<svg viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70 Q25 55 50 70 T100 70 T150 70 T200 70 V120 H0Z" opacity=".35"/><path d="M0 88 Q25 73 50 88 T100 88 T150 88 T200 88 V120 H0Z" opacity=".55"/></svg>'; }
function brPara(t) { return magPara(t); }

/* ----------------------------- kerangka (header & footer) ----------------------------- */
function brHeader(mode) {
  const dalamApp = !!(S.token && S.me);
  const cta = dalamApp ? '<button class="bp-btn gold" data-mg="app"><span class="mi">dashboard</span><span>Kembali ke aplikasi</span></button>'
    : '<button class="bp-btn line hide-sm" data-mg="masuk"><span class="mi">how_to_reg</span><span>Daftar mitra</span></button><button class="bp-btn gold" data-mg="masuk"><span class="mi">login</span><span>Masuk</span></button>';
  return '<header class="bp-h' + (mode === 'art' ? ' solid' : '') + '"><div class="bp-hin">' +
    '<a class="bp-brand" href="#/berita" aria-label="Beranda SI-MITRA KONSERVASI"><img class="logo-img" src="' + LOGO_PROV + '" alt="Lambang Provinsi Sulawesi Tengah" width="46" height="46" decoding="async"><span><b>SI-MITRA KONSERVASI</b><small>Dinas Kelautan dan Perikanan · Provinsi Sulawesi Tengah</small></span></a>' +
    '<nav class="bp-nav" aria-label="Navigasi portal"><a data-bp-go="bpTop">Beranda</a><a data-bp-go="bpFeed">Berita Kegiatan</a><a data-bp-go="bpTentang">Tentang</a><a data-bp-go="bpMitra">Bermitra</a><a href="#/panduan">Panduan</a></nav>' +
    '<div class="bp-cta"><a class="bp-ic bp-hpd" href="#/panduan" aria-label="Panduan mitra" title="Panduan mitra"><span class="mi">menu_book</span></a>' + cta + '</div></div></header>';
}
function brFooter() {
  return '<footer class="bp-f"><div class="bp-fin"><div class="bp-fb"><img class="logo-img" src="' + LOGO_PROV + '" alt="" width="52" height="52" decoding="async"><div><b>SI-MITRA KONSERVASI</b><span>Sistem Informasi Kemitraan Kawasan Konservasi</span><span>Dinas Kelautan dan Perikanan Provinsi Sulawesi Tengah</span></div></div>' +
    '<div class="bp-fl"><b>Jelajahi</b><a data-bp-go="bpFeed">Berita kegiatan</a><a data-bp-go="bpMitra">Cara bermitra</a><a href="#/panduan">Panduan mitra</a><a data-pwa="install" class="pwa-only">Pasang aplikasi di HP</a></div>' +
    '<div class="bp-fl"><b>Layanan</b><a data-mg="masuk">Masuk / daftar mitra</a><a data-bp="verif">Verifikasi dokumen</a></div></div>' +
    '<div class="bp-fc">© ' + new Date().getFullYear() + ' Dinas Kelautan dan Perikanan Provinsi Sulawesi Tengah</div></footer>' + brTabbar();
}
/** Bilah navigasi bawah ala aplikasi (hanya tampil di HP, lihat berita.css). */
function brTabbar() {
  const h = location.hash, dalamApp = !!(S.token && S.me);
  const on = function (x) { return x ? ' class="on" aria-current="page"' : ''; };
  const pd = h.indexOf('#/panduan') === 0, art = /^#\/(berita|majalah)\/./.test(h);
  return '<nav class="bp-tab" aria-label="Navigasi bawah">' +
    '<a data-bp-go="bpTop"' + on(!pd && !art) + '><span class="mi">home</span><span>Beranda</span></a>' +
    '<a data-bp-go="bpFeed"' + on(art) + '><span class="mi">newspaper</span><span>Berita</span></a>' +
    '<a href="#/panduan"' + on(pd) + '><span class="mi">menu_book</span><span>Panduan</span></a>' +
    '<a data-pwa="install" class="pwa-only"><span class="mi">install_mobile</span><span>Pasang</span></a>' +
    (dalamApp ? '<a data-mg="app"><span class="mi">dashboard</span><span>Aplikasi</span></a>' : '<a data-mg="masuk"><span class="mi">login</span><span>Masuk</span></a>') + '</nav>';
}

/* ----------------------------- feed ----------------------------- */
function brPost(r, feat) {
  const K = brKeg(r), F = brFotos(r).slice(0, 4), ag = brAgo(r.terbit), cap = r.capaian_persen !== '' && r.capaian_persen !== undefined && r.capaian_persen !== null ? Number(r.capaian_persen) : null;
  const media = '<a class="bf-media n' + Math.max(1, Math.min(F.length, 4)) + '" href="' + brLink(r.id) + '" aria-label="' + esc(r.judul) + '">' + (F.length ? F.map(function (id, i) { return brImg(id, i === 0 ? 'm' : '') + (i === 3 && brFotos(r).length > 4 ? '<span class="bf-more">+' + (brFotos(r).length - 4) + '</span>' : ''); }).join('') : brImg('', 'm')) + '<span class="bf-kaw"><span class="mi">location_on</span>' + esc(r.kawasan || 'Kawasan konservasi') + '</span></a>';
  const keg = K.length ? '<ul class="bf-keg">' + K.slice(0, feat ? 4 : 3).map(function (k, i) { return '<li><a href="' + brLink(r.id, i + 1) + '"><span class="mi">check_circle</span><span><b>' + esc(k.j || 'Kegiatan ' + (i + 1)) + '</b>' + (k.s && k.s !== k.j ? '<small>' + esc(k.s) + '</small>' : '') + '</span></a></li>'; }).join('') + (K.length > (feat ? 4 : 3) ? '<li class="mo"><a href="' + brLink(r.id) + '">+' + (K.length - (feat ? 4 : 3)) + ' kegiatan lainnya</a></li>' : '') + '</ul>' : '';
  return '<article class="bf-post' + (feat ? ' feat' : '') + '">' +
    '<header class="bf-ph">' + brAv(r.lembaga) + '<div><b>' + esc(r.lembaga || 'Mitra') + '</b><small>melaporkan ' + (K.length ? K.length + ' kegiatan' : 'kegiatan') + ' · <time datetime="' + esc(r.terbit) + '">' + esc(brTgl(r.terbit)) + '</time>' + (ag ? ' · ' + ag : '') + '</small></div>' + (feat ? '<span class="bf-new">Terbaru</span>' : '') + '</header>' +
    media + '<div class="bf-body"><h3><a href="' + brLink(r.id) + '">' + esc(r.judul) + '</a></h3>' + (r.ringkas ? '<p class="bf-ex">' + esc(r.ringkas) + (String(r.ringkas).length >= 170 ? '…' : '') + '</p>' : '') + keg + '</div>' +
    '<footer class="bf-pf">' + (r.periode ? '<span><span class="mi">event</span>' + esc(r.periode) + '</span>' : '') + (cap !== null && !isNaN(cap) ? '<span class="cap" title="Capaian program"><i style="--p:' + Math.max(0, Math.min(100, cap)) + '%"></i>' + esc(cap) + '%</span>' : '') + '<span class="sp"></span><button class="bp-ic" data-bp="share" data-id="' + esc(r.id) + '" aria-label="Salin tautan berita" title="Salin tautan"><span class="mi">share</span></button><a class="bf-rd" href="' + brLink(r.id) + '">Baca berita <span class="mi">arrow_forward</span></a></footer></article>';
}
function brFiltered() {
  const q = BR.q.toLowerCase().trim(), f = BR.f;
  return brList().filter(function (r) {
    if (f && f.t === 'kaw' && r.kawasan !== f.v) return false;
    if (f && f.t === 'mit' && r.lembaga !== f.v) return false;
    if (!q) return true;
    return (r.judul + ' ' + r.lembaga + ' ' + r.kawasan + ' ' + r.periode + ' ' + (r.ringkas || '') + ' ' + brKeg(r).map(function (k) { return k.j + ' ' + k.s; }).join(' ')).toLowerCase().indexOf(q) > -1;
  });
}
function brFeedHtml() {
  if (MAG.daftar === null) return '<div class="bf-skel">' + [1, 2].map(function () { return '<div class="bf-post sk"><div class="l1"></div><div class="l2"></div><div class="l3"></div></div>'; }).join('') + '</div>';
  const L = brFiltered(); if (!brList().length) return '<div class="bf-empty"><span class="mi">photo_library</span><b>Belum ada berita kegiatan</b><p>Laporan kegiatan para mitra yang sudah disetujui akan tampil di sini.</p></div>';
  if (!L.length) return '<div class="bf-empty"><span class="mi">search_off</span><b>Tidak ada kegiatan yang cocok</b><p>Coba kata kunci lain atau hapus filter.</p><button class="bp-btn soft" data-bp="reset">Tampilkan semua</button></div>';
  const feat = !BR.q && !BR.f;
  return L.slice(0, BR.n).map(function (r, i) { return brPost(r, feat && i === 0); }).join('') + (L.length > BR.n ? '<button class="bp-btn soft bf-load" data-bp="more">Muat lebih banyak <span class="mi">expand_more</span></button>' : '');
}
function brChips() {
  const L = brList(), kaw = {}; L.forEach(function (r) { if (r.kawasan) kaw[r.kawasan] = (kaw[r.kawasan] || 0) + 1; });
  const ks = Object.keys(kaw).sort(); if (!ks.length) return '';
  const on = function (t, v) { return BR.f && BR.f.t === t && BR.f.v === v ? ' on' : ''; };
  return '<div class="bf-chips" role="toolbar" aria-label="Saring menurut kawasan"><button class="bf-chip' + (BR.f ? '' : ' on') + '" data-bp="reset">Semua</button>' + ks.map(function (k) { return '<button class="bf-chip' + on('kaw', k) + '" data-bp="f" data-t="kaw" data-v="' + esc(k) + '">' + esc(k) + ' <i>' + kaw[k] + '</i></button>'; }).join('') + (BR.f && BR.f.t === 'mit' ? '<button class="bf-chip on" data-bp="reset">' + esc(BR.f.v) + ' <span class="mi">close</span></button>' : '') + '</div>';
}
function brAside() {
  const L = brList(), mit = {}; L.forEach(function (r) { if (r.lembaga) mit[r.lembaga] = (mit[r.lembaga] || 0) + Math.max(1, brKeg(r).length); });
  const M = Object.keys(mit).sort(function (a, b) { return mit[b] - mit[a]; }).slice(0, 8);
  return '<aside class="bf-side">' +
    (M.length ? '<section class="bf-box"><h4><span class="mi">groups</span> Mitra aktif melapor</h4><ul class="bf-mit">' + M.map(function (m) { return '<li><button data-bp="f" data-t="mit" data-v="' + esc(m) + '"' + (BR.f && BR.f.t === 'mit' && BR.f.v === m ? ' class="on"' : '') + '>' + brAv(m) + '<span>' + esc(m) + '</span><i>' + mit[m] + '</i></button></li>'; }).join('') + '</ul></section>' : '') +
    '<section class="bf-box cta"><span class="mi">volunteer_activism</span><h4>Kegiatan Anda ingin tampil di sini?</h4><p>Ajukan kemitraan pengelolaan kawasan konservasi bersama DKP Sulawesi Tengah.</p><button class="bp-btn gold" data-bp-go="bpMitra">Cara bermitra</button></section></aside>';
}
function brHeroSide() {
  const items = []; brList().forEach(function (r) { brKeg(r).forEach(function (k, i) { if (items.length < 4) items.push({ r: r, k: k, i: i + 1 }); }); if (!brKeg(r).length && items.length < 4) items.push({ r: r, k: { j: r.judul }, i: 0 }); });
  if (MAG.daftar === null) return '<div class="bh-card"><div class="bh-ch">Kabar terbaru dari lapangan</div>' + [1, 2, 3].map(function () { return '<div class="bh-it sk"><div class="img"></div><div><i></i><i></i></div></div>'; }).join('') + '</div>';
  if (!items.length) return '<div class="bh-card empty"><span class="mi">sailing</span><b>Kabar kegiatan segera hadir</b><small>Laporan kegiatan mitra yang disetujui akan terbit di portal ini.</small></div>';
  return '<div class="bh-card"><div class="bh-ch"><span class="dot"></span>Kabar terbaru dari lapangan</div>' + items.map(function (x) { return '<a class="bh-it" href="' + brLink(x.r.id, x.i) + '">' + brImg(x.k.f || x.r.sampul) + '<div><b>' + esc(x.k.j || x.r.judul) + '</b><small>' + esc(x.r.lembaga) + ' · ' + esc(brTgl(x.r.terbit)) + '</small></div></a>'; }).join('') + '<a class="bh-all" data-bp-go="bpFeed">Lihat semua berita kegiatan <span class="mi">arrow_downward</span></a></div>';
}
function beritaPortal() {
  const root = magEl(); root.hidden = false; document.body.classList.add('mag-open'); root.classList.add('gal'); BR.art = null;
  const L = brList(), mit = {}, kaw = {}; let nk = 0; L.forEach(function (r) { mit[r.lembaga] = 1; kaw[r.kawasan] = 1; nk += Math.max(1, brKeg(r).length); });
  const dalamApp = !!(S.token && S.me); const v = function (n) { return MAG.daftar === null ? '–' : n; };
  root.innerHTML = '<div class="bp" id="bpTop">' + brHeader() +
    '<section class="bp-hero"><div class="bp-hbg" aria-hidden="true"></div><div class="bp-hg"><div class="bp-ht">' +
    '<span class="bp-eye"><span class="mi">waves</span>Portal Kemitraan Kawasan Konservasi</span>' +
    '<h1>Menjaga laut Sulawesi Tengah, <em>bersama para mitra.</em></h1>' +
    '<p>Ikuti kabar kegiatan kelompok masyarakat, lembaga, dan pelaku usaha yang bermitra dengan Dinas Kelautan dan Perikanan dalam mengelola kawasan konservasi perairan.</p>' +
    '<div class="bp-hb"><button class="bp-btn gold lg" data-bp-go="bpFeed"><span class="mi">newspaper</span> Lihat berita kegiatan</button>' + (dalamApp ? '' : '<button class="bp-btn line lg" data-mg="masuk"><span class="mi">handshake</span> Ajukan kemitraan</button>') + '</div></div>' + brHeroSide() + '</div></section>' +
    '<div class="bp-stats"><div><b>' + v(nk) + '</b><span>Kegiatan dilaporkan</span></div><div><b>' + v(L.length) + '</b><span>Laporan terbit</span></div><div><b>' + v(Object.keys(mit).length) + '</b><span>Mitra melapor</span></div><div><b>' + v(Object.keys(kaw).length) + '</b><span>Kawasan konservasi</span></div></div>' +
    '<main class="bp-m"><section id="bpFeed" class="bp-sec"><div class="bp-sh"><div><span class="bp-k">Berita Kegiatan</span><h2>Kabar dari lapangan</h2><p>Laporan kegiatan mitra yang telah ditinjau dan disetujui UPTD.</p></div><label class="bp-q"><span class="mi">search</span><input type="search" data-bp-q placeholder="Cari kegiatan, mitra, atau kawasan…" aria-label="Cari berita kegiatan" value="' + esc(BR.q) + '"></label></div>' +
    '<div id="bfChips">' + brChips() + '</div><div class="bf-wrap"><div class="bf-feed" id="bfFeed">' + brFeedHtml() + '</div><div id="bfSide">' + brAside() + '</div></div></section>' +
    '<section id="bpTentang" class="bp-sec"><div class="bp-sh c"><div><span class="bp-k">Tentang portal</span><h2>Transparan, terukur, terbuka</h2></div></div><div class="bp-f3">' +
    '<div><span class="mi">photo_camera</span><b>Langsung dari lapangan</b><p>Setiap berita disusun dari laporan kegiatan mitra, lengkap dengan foto dokumentasi di lokasi.</p></div>' +
    '<div><span class="mi">fact_check</span><b>Ditinjau UPTD</b><p>Laporan baru terbit setelah ditinjau dan disetujui Admin UPTD wilayah kawasan.</p></div>' +
    '<div><span class="mi">public</span><b>Terbuka untuk umum</b><p>Dapat dibaca siapa saja tanpa login. Bagikan tautan berita ke rekan, media, atau masyarakat.</p></div></div></section>' +
    '<section id="bpMitra" class="bp-band"><div class="bp-bin"><div><span class="bp-k gold">Bermitra</span><h2>Ingin kegiatan Anda tampil di sini?</h2><p>Ajukan kemitraan, laksanakan program bersama DKP Sulawesi Tengah, lalu laporkan hasilnya. Laporan yang disetujui terbit sebagai berita kegiatan.</p></div>' +
    '<ol class="bp-steps"><li><b>1</b><span>Ajukan kemitraan</span></li><li><b>2</b><span>Telaah &amp; kesepakatan</span></li><li><b>3</b><span>Laksanakan program</span></li><li><b>4</b><span>Laporan terbit</span></li></ol>' +
    '<div>' + (dalamApp ? '<button class="bp-btn gold lg" data-mg="app">Kembali ke aplikasi</button>' : '<button class="bp-btn gold lg" data-mg="masuk"><span class="mi">login</span> Masuk / Daftar mitra</button>') + '</div></div></section>' +
    (typeof pdPortalSection === 'function' ? pdPortalSection() : '') +
    '</main>' + brFooter() + '</div>';
  brPhotos(root, false); brHeadScroll(root);
}
function brFeedRefresh() {
  const f = document.getElementById('bfFeed'); if (!f) return;
  f.innerHTML = brFeedHtml(); const c = document.getElementById('bfChips'); if (c) c.innerHTML = brChips(); const s = document.getElementById('bfSide'); if (s) s.innerHTML = brAside();
  brPhotos(magEl(), false);
}
function brHeadScroll(root) {
  const h = root.querySelector('.bp-h'); if (!h || h.classList.contains('solid')) return;
  const on = function () { h.classList.toggle('sc', root.scrollTop > 40); }; on();
  if (!root._bpSc) { root._bpSc = 1; root.addEventListener('scroll', function () { const x = root.querySelector('.bp-h:not(.solid)'); if (x) x.classList.toggle('sc', root.scrollTop > 40); }, { passive: true }); }
}

/* ----------------------------- artikel ----------------------------- */
function brArtikelHtml(d, opt) {
  opt = opt || {}; const isi = d.isi || {}, ev = d.jenis === 'evaluasi', J = MAG_JENIS[d.jenis] || MAG_JENIS.program;
  const K = (isi.kegiatan || []).filter(function (k) { return k && (k.judul || k.teks || k.foto); });
  const sampul = isi.sampul || (K.filter(function (k) { return k.foto; })[0] || {}).foto || ((isi.galeri || [])[0] || {}).id || '';
  const lead = magKalimat(isi.ringkasan), cap = d.capaian_persen !== '' && d.capaian_persen !== undefined && d.capaian_persen !== null && !isNaN(Number(d.capaian_persen)) ? Number(d.capaian_persen) : null;
  const tgl = d.terbit ? brTgl(d.terbit) : 'Belum terbit';
  const share = opt.preview ? '' : '<div class="ba-share"><button class="bp-ic" data-bp="share" data-id="' + esc(d.id) + '" title="Salin tautan" aria-label="Salin tautan"><span class="mi">link</span></button><a class="bp-ic" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(d.judul + ' — ' + brUrl(d.id)) + '" title="Bagikan ke WhatsApp" aria-label="Bagikan ke WhatsApp"><span class="mi">forum</span></a><button class="bp-ic" data-bp="print" title="Cetak / simpan PDF" aria-label="Cetak"><span class="mi">print</span></button></div>';
  const toc = K.length > 1 ? '<nav class="ba-toc" aria-label="Kegiatan dalam berita ini"><b>Dalam berita ini</b><ol>' + K.map(function (k, i) { return '<li><a data-bp-go="bk' + (i + 1) + '">' + esc(k.judul || 'Kegiatan ' + (i + 1)) + '</a></li>'; }).join('') + '</ol></nav>' : '';
  const kegs = K.map(function (k, i) {
    const q = String(k.sorotan || '').trim();
    return '<section class="ba-k" id="bk' + (i + 1) + '"><span class="ba-kn">' + (ev ? 'Temuan' : 'Kegiatan') + ' ' + String(i + 1).padStart(2, '0') + '</span><h2>' + esc(k.judul || (ev ? 'Temuan' : 'Kegiatan') + ' ' + (i + 1)) + '</h2>' + (k.foto ? '<figure class="ba-fig" data-bp="lb" data-foto-id="' + esc(k.foto) + '">' + brImg(k.foto) + '</figure>' : '') + (q ? '<blockquote class="ba-q">' + esc(q) + '</blockquote>' : '') + brPara(k.teks) + '</section>';
  }).join('');
  const gal = (isi.galeri || []).filter(function (g) { return g && g.id; });
  const galHtml = gal.length ? '<section class="ba-gal" id="bkGal"><h2>Galeri kegiatan</h2><div class="ba-gg n' + Math.min(gal.length, 5) + '">' + gal.map(function (g, i) { return '<figure data-bp="lb" data-foto-id="' + esc(g.id) + '" data-ket="' + esc(g.ket || '') + '">' + brImg(g.id) + (g.ket ? '<figcaption>' + esc(g.ket) + '</figcaption>' : '') + '</figure>'; }).join('') + '</div></section>' : '';
  const blok = [];
  if (!ev && isi.dampak) blok.push(['eco', 'Dampak & manfaat', isi.dampak]);
  if (isi.kendala) blok.push(['report', ev ? 'Permasalahan' : 'Kendala di lapangan', isi.kendala]);
  if (isi.rekomendasi) blok.push(['flag', ev ? 'Rekomendasi tindak lanjut' : 'Rencana & rekomendasi', isi.rekomendasi]);
  if (isi.kesimpulan) blok.push(['format_quote', ev ? 'Kesimpulan' : 'Penutup', isi.kesimpulan]);
  const blokHtml = blok.length ? '<section class="ba-blk">' + blok.map(function (b) { return '<div class="bb"><h3><span class="mi">' + b[0] + '</span>' + esc(b[1]) + '</h3>' + brPara(b[2]) + '</div>'; }).join('') + '</section>' : '';
  const info = '<dl class="ba-info"><div><dt>' + (ev ? 'Wilayah UPTD' : 'Mitra pelaksana') + '</dt><dd>' + esc(ev ? (d.wilayah_nama || '-') : (d.lembaga || '-')) + '</dd></div><div><dt>Kawasan</dt><dd>' + esc(d.kawasan || '-') + '</dd></div>' + (d.wilayah_nama && !ev ? '<div><dt>Wilayah UPTD</dt><dd>' + esc(d.wilayah_nama) + '</dd></div>' : '') + (d.periode ? '<div><dt>Periode</dt><dd>' + esc(d.periode) + '</dd></div>' : '') + '<div><dt>Terbit</dt><dd>' + esc(tgl) + '</dd></div>' + (d.edisi ? '<div><dt>Nomor laporan</dt><dd>' + esc(String(d.edisi).padStart(2, '0')) + '</dd></div>' : '') + '</dl>';
  const capHtml = cap !== null ? '<div class="ba-cap"><div class="t"><span>Capaian program</span><b>' + esc(cap) + '%</b></div><div class="bar"><i style="width:' + Math.max(0, Math.min(100, cap)) + '%"></i></div><small>' + esc(magNilai(cap)) + '</small></div>' : '';
  const rel = opt.preview ? '' : brList().filter(function (r) { return r.id !== d.id; }).slice(0, 3);
  const relHtml = rel && rel.length ? '<section class="ba-rel"><div class="bp-sh"><div><span class="bp-k">Berita kegiatan lainnya</span><h2>Kabar lain dari lapangan</h2></div><a class="bp-btn soft" href="#/berita">Semua berita <span class="mi">arrow_forward</span></a></div><div class="ba-rg">' + rel.map(function (r) { return '<a class="ba-rc" href="' + brLink(r.id) + '">' + brImg(r.sampul) + '<div><small>' + esc(r.kawasan) + '</small><b>' + esc(r.judul) + '</b><span>' + esc(r.lembaga) + ' · ' + esc(brTgl(r.terbit)) + '</span></div></a>'; }).join('') + '</div></section>' : '';
  return '<article class="ba">' +
    '<div class="ba-top"><nav class="ba-bc">' + (opt.preview ? '<span>Pratinjau</span>' : '<a href="#/berita">Berita Kegiatan</a>') + '<span class="mi">chevron_right</span><span>' + esc(d.kawasan || J.nama) + '</span></nav>' +
    '<span class="ba-cat">' + esc(J.nama) + '</span><h1>' + esc(d.judul) + '</h1>' + (lead ? '<p class="ba-lead">' + esc(lead) + '</p>' : '') +
    '<div class="ba-meta">' + brAv(ev ? (d.wilayah_nama || 'UPTD') : d.lembaga) + '<div><b>' + esc(ev ? (d.wilayah_nama || 'UPTD') : (d.lembaga || 'Mitra')) + '</b><small><span class="mi">calendar_today</span>' + esc(tgl) + (d.kawasan ? ' <span class="mi">location_on</span>' + esc(d.kawasan) : '') + '</small></div><span class="sp"></span>' + share + '</div></div>' +
    (sampul ? '<figure class="ba-hero" data-bp="lb" data-foto-id="' + esc(sampul) + '">' + brImg(sampul) + '</figure>' : '') +
    '<div class="ba-wrap"><div class="ba-body"><div class="ba-txt dc">' + brPara(lead ? magSisa(isi.ringkasan, lead) || '' : isi.ringkasan) + '</div>' + toc + kegs + galHtml + blokHtml + '</div>' +
    '<aside class="ba-side"><div class="ba-sc">' + capHtml + info + (opt.preview || ev ? '' : '<a class="bp-btn soft blk" href="#/majalah/' + esc(d.id) + '"><span class="mi">auto_stories</span> Baca versi majalah</a>') + '</div></aside></div>' + relHtml + '</article>';
}
function brScrollTo(id) { const t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function beritaTampil(d, opt) {
  opt = opt || {}; const root = magEl(); root.hidden = false; root.classList.remove('gal'); document.body.classList.add('mag-open');
  MAG.data = null; BR.art = { d: d, preview: !!opt.preview };
  if (opt.preview) {
    MAG.preview = true;
    root.innerHTML = '<div class="bp art pv"><header class="bp-pv"><button class="bp-ic dk" data-bp="tutup" aria-label="Tutup pratinjau"><span class="mi">close</span></button><div><small>Pratinjau berita kegiatan</small><b>' + esc(d.judul) + '</b></div><span class="sp"></span><button class="bp-ic dk" data-bp="print" title="Cetak" aria-label="Cetak"><span class="mi">print</span></button></header>' + brArtikelHtml(d, opt) + '</div>';
  } else {
    MAG.preview = false;
    root.innerHTML = '<div class="bp art">' + brHeader('art') + brArtikelHtml(d, opt) + brFooter() + '</div>';
  }
  root.scrollTop = 0; brPhotos(root, !!opt.preview);
  if (opt.k) setTimeout(function () { brScrollTo('bk' + opt.k); }, 60);
}
function beritaArtikel(id, k) {
  const root = magEl(); root.classList.remove('gal'); root.hidden = false; document.body.classList.add('mag-open');
  const r = brList().filter(function (x) { return x.id === id; })[0];
  // Tampilan instan: kerangka artikel dari data daftar selagi isi lengkap dimuat
  if (r) { beritaTampil({ id: r.id, jenis: 'program', judul: r.judul, periode: r.periode, capaian_persen: r.capaian_persen, lembaga: r.lembaga, kawasan: r.kawasan, wilayah_nama: r.wilayah_nama, edisi: r.edisi, terbit: r.terbit, isi: { ringkasan: r.ringkas, sampul: r.sampul } }, {}); const b = root.querySelector('.ba-body'); if (b) b.insertAdjacentHTML('beforeend', '<div class="ba-load"><span class="spin"></span> Memuat isi berita…</div>'); }
  else root.innerHTML = '<div class="bp art">' + brHeader('art') + '<div class="pub-load lt"><span class="spin"></span>Membuka berita…</div></div>';
  api('majalah_baca', { id: id }).then(function (d) { if (location.hash.indexOf(id) < 0) return; const y = root.scrollTop; beritaTampil(d, { k: k }); if (!k && y) root.scrollTop = y; })
    .catch(function (e) { root.innerHTML = '<div class="bp art">' + brHeader('art') + '<div class="pub-load lt">' + esc(e.message) + '<br><a class="bp-btn gold" href="#/berita">Lihat semua berita</a></div></div>'; });
}

/* ----------------------------- lightbox ----------------------------- */
function brLightbox(el) {
  const art = el.closest('.ba'); if (!art) return; const all = Array.prototype.slice.call(art.querySelectorAll('[data-bp="lb"]'));
  const ids = []; all.forEach(function (x) { if (ids.indexOf(x.dataset.fotoId) < 0) ids.push(x.dataset.fotoId); });
  BR.lb = { ids: ids, i: Math.max(0, ids.indexOf(el.dataset.fotoId)), kets: {} }; all.forEach(function (x) { if (x.dataset.ket) BR.lb.kets[x.dataset.fotoId] = x.dataset.ket; });
  brLbShow();
}
function brLbShow() {
  const L = BR.lb; if (!L) return; let box = document.getElementById('bpLb'); if (!box) { box = document.createElement('div'); box.id = 'bpLb'; box.className = 'bp-lb'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Foto kegiatan'); magEl().appendChild(box); }
  const id = L.ids[L.i];
  box.innerHTML = '<button class="x" data-bp="lbx" aria-label="Tutup"><span class="mi">close</span></button>' + (L.ids.length > 1 ? '<button class="nv p" data-bp="lbp" aria-label="Sebelumnya"><span class="mi">chevron_left</span></button><button class="nv n" data-bp="lbn" aria-label="Berikutnya"><span class="mi">chevron_right</span></button>' : '') + '<figure><div class="img" data-foto="' + esc(id) + '"></div><figcaption>' + esc(L.kets[id] || '') + (L.ids.length > 1 ? ' <i>' + (L.i + 1) + ' / ' + L.ids.length + '</i>' : '') + '</figcaption></figure>';
  magLoadPhotos(box, BR.art && BR.art.preview);
}
function brLbClose() { const b = document.getElementById('bpLb'); if (b) b.remove(); BR.lb = null; }

/* ----------------------------- aksi ----------------------------- */
function brShare(id) { const u = brUrl(id); (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast('ok', 'Tautan berita disalin.'); }).catch(function () { window.prompt('Salin tautan berita:', u); }); }
function brPrint() {
  const root = magEl(); magLoadPhotos(root, BR.art && BR.art.preview); const t0 = Date.now();
  (function wait() { if (!root.querySelectorAll('.ba [data-foto]:not(.ok):not(.err)').length || Date.now() - t0 > 8000) { document.body.classList.add('br-print'); setTimeout(function () { window.print(); document.body.classList.remove('br-print'); }, 150); } else setTimeout(wait, 150); })();
}
function brGo(id) {
  if (document.getElementById(id)) { brScrollTo(id); return; }
  BR.goto = id; location.hash = '#/berita';
}
function beritaInit() {
  const root = magEl();
  root.addEventListener('click', function (e) {
    const go = e.target.closest('[data-bp-go]'); if (go) { e.preventDefault(); e.stopPropagation(); brGo(go.dataset.bpGo); return; }
    const b = e.target.closest('[data-bp]'); if (!b) return; const a = b.dataset.bp;
    if (a === 'more') { BR.n += 6; brFeedRefresh(); }
    else if (a === 'f') { BR.f = { t: b.dataset.t, v: b.dataset.v }; BR.n = 6; brFeedRefresh(); brScrollTo('bpFeed'); }
    else if (a === 'reset') { BR.f = null; BR.q = ''; BR.n = 6; const q = root.querySelector('[data-bp-q]'); if (q) q.value = ''; brFeedRefresh(); }
    else if (a === 'share') { e.preventDefault(); brShare(b.dataset.id); }
    else if (a === 'print') brPrint();
    else if (a === 'lb') brLightbox(b);
    else if (a === 'lbx') brLbClose();
    else if (a === 'lbp' || a === 'lbn') { BR.lb.i = (BR.lb.i + (a === 'lbn' ? 1 : -1) + BR.lb.ids.length) % BR.lb.ids.length; brLbShow(); }
    else if (a === 'tutup') { BR.art = null; magClose(); }
    else if (a === 'verif') { e.preventDefault(); if (S.token) return; location.hash = '#/masuk'; setTimeout(function () { const v = document.querySelector('#authScreen [data-act="openVerif"]'); if (v) v.click(); }, 120); }
  });
  root.addEventListener('click', function (e) { if (e.target.id === 'bpLb') brLbClose(); });
  root.addEventListener('input', debounce(function (e) { if (!e.target.matches('[data-bp-q]')) return; BR.q = e.target.value; BR.n = 6; brFeedRefresh(); }, 120));
  document.addEventListener('keydown', function (e) {
    if (BR.lb) { if (e.key === 'Escape') brLbClose(); else if (e.key === 'ArrowRight') { BR.lb.i = (BR.lb.i + 1) % BR.lb.ids.length; brLbShow(); } else if (e.key === 'ArrowLeft') { BR.lb.i = (BR.lb.i - 1 + BR.lb.ids.length) % BR.lb.ids.length; brLbShow(); } return; }
    if (e.key === 'Escape' && BR.art && BR.art.preview) { BR.art = null; magClose(); }
  });
}
/* Ringkas untuk dasbor aplikasi */
function brMini(r) { return '<a class="bm-c" href="' + brLink(r.id) + '" data-act="bacaBerita" data-id="' + esc(r.id) + '">' + brImg(r.sampul) + '<div><small>' + esc(r.kawasan) + ' · ' + esc(brTgl(r.terbit)) + '</small><b>' + esc(r.judul) + '</b><span>' + esc(r.lembaga) + '</span></div></a>'; }
