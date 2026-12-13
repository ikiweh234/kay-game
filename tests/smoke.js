// Uji asap: memuat index.html di jsdom dengan urutan skrip yang sama seperti di browser.
// Menangkap kesalahan urutan skrip (variabel global belum ada) dan galat saat muat.
// Jalankan: npm install && node tests/smoke.js  (dilewati jika jsdom belum terpasang)
const fs = require('fs'),
  path = require('path'),
  assert = require('assert');
let JSDOM, VirtualConsole;
try {
  ({ JSDOM, VirtualConsole } = require('jsdom'));
} catch (e) {
  console.log('Uji asap dilewati (jsdom belum terpasang: npm install).');
  process.exit(0);
}
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const body = html.replace(/<script src="[^"]+"><\/script>/g, '');

/* memuat halaman baru; prep(w) dijalankan sebelum skrip aplikasi (mis. mengisi localStorage) */
function load(prep) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => {
    if (!/Not implemented|HTMLCanvasElement|getContext|WebGL/i.test(e.message)) errors.push(e.message);
  });
  vc.on('error', (e) => errors.push(String(e)));
  const dom = new JSDOM(body, {
    url: 'http://localhost/',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc,
  });
  const w = dom.window;
  w.addEventListener('error', (e) => errors.push((e.message || e.error) + ' @ ' + (e.filename || '')));
  /* bagian browser yang tidak ada di jsdom */
  w.matchMedia =
    w.matchMedia ||
    (() => ({
      matches: false,
      addListener() {},
      removeListener() {},
      addEventListener() {},
      removeEventListener() {},
    }));
  w.HTMLDialogElement.prototype.showModal =
    w.HTMLDialogElement.prototype.showModal ||
    function () {
      this.open = true;
    };
  w.HTMLDialogElement.prototype.close =
    w.HTMLDialogElement.prototype.close ||
    function () {
      this.open = false;
    };
  w.HTMLCanvasElement.prototype.getContext = () => null;
  w.requestAnimationFrame = () => 0;
  w.Worker = function () {
    return { postMessage() {}, terminate() {}, addEventListener() {} };
  };
  w.speechSynthesis = undefined;
  w.URL.createObjectURL = w.URL.createObjectURL || (() => 'blob:x');
  w.URL.revokeObjectURL = w.URL.revokeObjectURL || (() => {});
  w.HTMLAnchorElement.prototype.click = function () {
    w.__downloads = (w.__downloads || []).concat(this.download);
  };
  prep && prep(w);
  /* disisipkan sebagai elemen <script> klasik agar const/let tingkat atas dibagi antar skrip seperti di browser */
  for (const src of scripts) {
    if (src.startsWith('vendor/'))
      continue; /* three.js tidak bisa jalan tanpa WebGL; aplikasi harus tetap hidup tanpanya */
    const el = w.document.createElement('script');
    el.textContent = fs.readFileSync(path.join(root, src), 'utf8') + '\n//# sourceURL=' + src;
    w.document.body.appendChild(el);
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
  return { w, errors };
}

(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const DAY = 864e5;

  /* 1. pemuatan bersih, pengaturan, dan cadangan */
  {
    const { w, errors } = load();
    await wait(300);
    assert.deepStrictEqual(errors, [], 'galat saat memuat halaman:\n' + errors.join('\n'));
    const d = w.document;
    assert(d.querySelectorAll('section, .page, [data-page]').length > 5, 'halaman tidak terbentuk');
    assert(d.querySelector('.set-btn'), 'tombol Pengaturan tidak ada (extra.js gagal berjalan)');
    w.localStorage.setItem('bl_mbest', JSON.stringify(5));
    d.querySelector('.set-btn').click();
    const dlg = d.querySelector('dialog.set');
    assert(/belum pernah mengekspor/.test(dlg.textContent), 'status cadangan awal salah');
    [...dlg.querySelectorAll('button')].find((b) => b.textContent === 'Ekspor cadangan').click();
    assert(w.__downloads && /^benteng-cadangan-.*\.json$/.test(w.__downloads[0]), 'ekspor tidak memicu unduhan');
    assert(JSON.parse(w.localStorage.getItem('bl_cad')).t, 'waktu cadangan tidak tercatat');
    assert(/Cadangan terakhir: .*hari lalu/.test(dlg.textContent), 'umur cadangan tidak diperbarui');
    w.close();
  }

  /* 2. pengingat: tidak muncul untuk pengguna baru, muncul jika progres ada dan cadangan lebih dari 14 hari, tidak berulang dalam 3 hari */
  const note = async (prep) => {
    const { w, errors } = load(prep);
    await wait(4400);
    assert.deepStrictEqual(errors, []);
    const n = w.document.querySelector('.bk-note');
    const r = { shown: !!n, text: n && n.textContent, cad: JSON.parse(w.localStorage.getItem('bl_cad') || 'null') };
    w.close();
    return r;
  };
  const fresh = await note();
  assert(!fresh.shown, 'pengingat tidak boleh muncul untuk pengguna baru');
  assert(fresh.cad && fresh.cad.s, 'kali pertama dibuka tidak dicatat');
  const young = await note((w) => {
    w.localStorage.setItem('bl_mbest', '5');
    w.localStorage.setItem('bl_cad', JSON.stringify({ s: Date.now() - 5 * DAY }));
  });
  assert(!young.shown, 'pengingat muncul terlalu cepat');
  const nodata = await note((w) => w.localStorage.setItem('bl_cad', JSON.stringify({ s: Date.now() - 40 * DAY })));
  assert(!nodata.shown, 'pengingat muncul padahal tidak ada progres');
  const old = await note((w) => {
    w.localStorage.setItem('bl_mbest', '5');
    w.localStorage.setItem('bl_cad', JSON.stringify({ s: Date.now() - 40 * DAY }));
  });
  assert(old.shown && /Simpan cadangan/.test(old.text), 'pengingat tidak muncul untuk pengguna lama tanpa cadangan');
  const again = await note((w) => {
    w.localStorage.setItem('bl_mbest', '5');
    w.localStorage.setItem('bl_cad', JSON.stringify({ s: Date.now() - 40 * DAY, r: Date.now() - DAY }));
  });
  assert(!again.shown, 'pengingat berulang dalam 3 hari');
  const stale = await note((w) => {
    w.localStorage.setItem('bl_mbest', '5');
    w.localStorage.setItem('bl_cad', JSON.stringify({ s: Date.now() - 90 * DAY, t: Date.now() - 20 * DAY }));
  });
  assert(stale.shown && /20 hari/.test(stale.text), 'pengingat untuk cadangan lama salah');

  console.log(
    'Uji asap lulus: ' +
      scripts.length +
      ' skrip dimuat tanpa galat, pengaturan, ekspor, dan pengingat cadangan berfungsi.',
  );
  process.exit(0);
})().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
