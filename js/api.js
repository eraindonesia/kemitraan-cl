/* =====================================================================
 * Klien REST untuk Google Apps Script (GAS-PRO-API)
 * - POST memakai Content-Type text/plain  → tidak memicu CORS preflight (GAS tidak menanganinya)
 * - Token sesi dikirim di body, bukan di header/URL
 * - Deduplikasi permintaan baca yang sedang berjalan + 1x retry khusus baca
 * - Timeout, pesan galat ramah, logout otomatis saat sesi habis
 * ===================================================================== */
'use strict';
const READ_ACTIONS = /^(me|boot|dashboard|daftar|detail|master|daftar_user|berkas_ambil|peta|dokumen_list|laporan_daftar|laporan_baca|laporan_foto|majalah_daftar|majalah_baca|majalah_foto)$/;
const inflight = {};
let writeEpoch = 0;

function apiUrl() {
  const u = (window.SIMITRA_CONFIG && window.SIMITRA_CONFIG.API_URL) || '';
  if (!/^https:\/\/script\.google(usercontent)?\.com\/.+\/exec/.test(u) && !/^http:\/\/(127\.0\.0\.1|localhost)/.test(u)) throw new Error('API_URL belum diisi. Edit js/config.js dengan URL Web App (/exec).');
  return u;
}
function netError(e) {
  if (e && e.name === 'AbortError') return new Error('Server tidak merespons (timeout). Coba lagi sebentar.');
  if (e instanceof SyntaxError) return new Error('Respons server tidak valid. Pastikan deployment Web App diatur "Siapa saja" dan memakai versi terbaru.');
  if (e && e.code) return e;
  return new Error(e && e.message && !/Failed to fetch|NetworkError|Load failed/i.test(e.message) ? e.message : 'Tidak dapat terhubung ke server. Periksa koneksi internet.');
}
async function rawFetch(url, opts) {
  const ctl = new AbortController(); const t = setTimeout(function () { ctl.abort(); }, (window.SIMITRA_CONFIG && window.SIMITRA_CONFIG.TIMEOUT_MS) || 45000);
  try { const res = await fetch(url, Object.assign({ signal: ctl.signal, redirect: 'follow' }, opts)); return await res.json(); }
  finally { clearTimeout(t); }
}
function unwrap(r) {
  if (r && r.success) return r.data;
  const e = new Error((r && r.message) || 'Permintaan gagal.'); e.code = r && r.code;
  if (e.code === 'AUTH' && S.token) forceLogout(e.message);
  throw e;
}
function newReqId() { try { return crypto.randomUUID().replace(/-/g, ''); } catch (e) { return Date.now().toString(36) + Math.random().toString(36).slice(2, 14) + Math.random().toString(36).slice(2, 10); } }
async function doPostOnce(action, data, reqId) {
  const b = { action: action, data: data || {}, token: S.token }; if (reqId) b.reqId = reqId; // idempoten untuk aksi tulis (Prinsip 6)
  return unwrap(await rawFetch(apiUrl(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(b) }));
}
const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
async function runApi(action, data, retry) {
  const rid = READ_ACTIONS.test(action) ? null : newReqId();
  for (let coba = 0; ; coba++) {
    try { return await doPostOnce(action, data, rid); }
    catch (e) {
      // SERVER_BUSY: server belum menulis apa pun → aman diulang, juga untuk aksi tulis (reqId sama = tetap idempoten)
      if (e.code === 'SERVER_BUSY' && coba < 3) { await sleep(700 * (coba + 1)); continue; }
      if (retry && !e.code && coba < 1) { await sleep(800); continue; }   // baca: ulang sekali bila jaringan putus
      throw netError(e);
    }
  }
}
/* ---- Penggabung baca (gas-scale-turbo2 §4.2): semua baca pada tik yang sama → 1 POST 'batch' (maks. 10) ---- */
const BATCHABLE = /^(me|boot|dashboard|daftar|detail|master|daftar_user|peta|dokumen_list|laporan_daftar|laporan_baca|majalah_daftar|majalah_baca)$/;
let bq = null, batchOff = false;
function antreBaca(action, data) {
  return new Promise(function (ok, no) {
    if (!bq) { bq = []; setTimeout(kirimAntre, 0); }
    bq.push({ action: action, data: data, ok: ok, no: no });
  });
}
function kirimAntre() {
  const q = bq || []; bq = null;
  while (q.length) {
    const p = q.splice(0, 10);
    if (p.length === 1 || batchOff) { p.forEach(function (j) { runApi(j.action, j.data, true).then(j.ok, j.no); }); continue; }
    runApi('batch', { calls: p.map(function (j) { return { action: j.action, data: j.data || {} }; }) }, true).then(function (hasil) {
      p.forEach(function (j, i) {
        const r = hasil && hasil[i];
        try { j.ok(unwrap(r || { success: false, message: 'Respons batch tidak lengkap.' })); } catch (e) { j.no(e); }
      });
    }, function (e) {
      if (e && e.code === 'NOT_FOUND') { batchOff = true; p.forEach(function (j) { runApi(j.action, j.data, true).then(j.ok, j.no); }); return; } // server lama tanpa 'batch'
      p.forEach(function (j) { j.no(e); });
    });
  }
}
/** POST ke GAS. Baca: dedupe + gabung + retry. Tulis: menaikkan epoch sehingga baca berikutnya tidak menumpang hasil lama. */
function api(action, data) {
  if (!READ_ACTIONS.test(action)) { writeEpoch++; return runApi(action, data, false); }
  const k = writeEpoch + '|' + action + '|' + JSON.stringify(data || {});
  if (inflight[k]) return inflight[k];
  const p = BATCHABLE.test(action) ? antreBaca(action, data) : runApi(action, data, true); inflight[k] = p;
  p.then(function () { delete inflight[k]; }, function () { delete inflight[k]; });
  return p;
}
/** GET publik (tanpa token), mis. data master untuk halaman login. */
async function apiGet(action) {
  const u = apiUrl() + (apiUrl().indexOf('?') > -1 ? '&' : '?') + 'action=' + encodeURIComponent(action);
  try { return unwrap(await rawFetch(u, { method: 'GET' })); } catch (e) { throw netError(e); }
}
/** Bangunkan mesin GAS saat halaman dibuka (ping ringan no-cors, maks. 1x per 4 menit) agar klik pertama tidak menunggu cold start. */
(function hangatkan() {
  try {
    const t = +sessionStorage.getItem('sm_warm') || 0; if (Date.now() - t < 240000) return;
    sessionStorage.setItem('sm_warm', String(Date.now()));
    fetch(apiUrl() + (apiUrl().indexOf('?') > -1 ? '&' : '?') + 'action=ping', { mode: 'no-cors' }).catch(function () {});
  } catch (e) {}
})();
