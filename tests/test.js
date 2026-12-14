// Jalankan: node tests/test.js
const fs = require('fs'),
  vm = require('vm'),
  assert = require('assert'),
  root = __dirname + '/../';
const read = (f) => fs.readFileSync(root + f, 'utf8');
const files = [
  ...read('sw.js')
    .match(/const FILES\s*=\s*\[([\s\S]*?)\]/)[1]
    .matchAll(/'([^']+)'/g),
].map((m) => m[1]);
files.forEach((f) => assert(f === './' || fs.existsSync(root + f), 'berkas hilang: ' + f));
files
  .filter((f) => f.endsWith('.js') && f !== 'stockfish.js' && !f.startsWith('vendor/'))
  .forEach((f) => new vm.Script(read(f), { filename: f }));
/* arah sebaliknya: setiap berkas aplikasi di disk harus terdaftar di sw.js, kalau tidak hilang saat offline */
const walk = (d, p = '') =>
  fs
    .readdirSync(root + d, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(d + e.name + '/', p + e.name + '/') : [p + e.name]));
const IGNORE =
  /^(sw\.js|point\.md|package(-lock)?\.json|tests\/|LICENSE|NOTICE|README|vendor\/LICENSE|node_modules\/|\.)/;
const onDisk = walk('').filter((f) => !IGNORE.test(f));
onDisk.forEach((f) => assert(files.includes(f), 'berkas belum didaftarkan di sw.js (hilang saat offline): ' + f));
/* index.html tidak boleh bergantung pada sumber luar, dan semua rujukan lokalnya harus terdaftar */
const html = read('index.html');
const refs = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map((m) => m[1]);
refs.forEach((r) => {
  assert(!/^https?:/.test(r), 'index.html memuat sumber luar: ' + r);
  if (!/^(LICENSE|NOTICE)/.test(r)) assert(files.includes(r), 'rujukan index.html belum di sw.js: ' + r);
});
/* font yang dirujuk fonts.css harus ada */
[...read('fonts.css').matchAll(/url\(([^)]+)\)/g)].forEach((m) =>
  assert(fs.existsSync(root + m[1]), 'font hilang: ' + m[1]),
);
['LICENSE', 'NOTICE', 'LICENSE-stockfish.txt'].forEach((f) =>
  assert(fs.existsSync(root + f), 'berkas lisensi hilang: ' + f),
);
console.log('Cache offline lengkap:', files.length, 'berkas.');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(read('chess.js') + ';this.Chess=Chess', ctx);
require(root + 'puzzles.js').forEach((fen) => {
  const c = new ctx.Chess(fen);
  assert(
    c.moves().some((m) => m.includes('#')),
    'tidak ada skakmat: ' + fen,
  );
});
const words = read('english.js')
  .match(/const V\s*=\s*`([\s\S]*?)`/)[1]
  .trim()
  .split('\n')
  .map((l) => l.split('|'));
words.forEach((w) => assert(w.length === 3, 'format kata salah: ' + w));
assert(new Set(words.map((w) => w[0])).size === words.length, 'ada kata ganda');
console.log('Semua tes lulus. Jumlah kata:', words.length);
const Q = { Coding: [] };
vm.runInNewContext(read('soal.js') + read('soal2.js') + read('soal3.js'), { Q });
Q.Coding.forEach((q) => assert(q.length === 4 && q[2] < q[1].length, 'soal salah format: ' + q[0]));
/* petunjuk lanjutan tidak boleh menyarankan angka di luar kandidat */
const hint = vm.runInNewContext(
  read('extra3.js')
    .split('/* pasangan kandidat')[1]
    .replace(/^[^\n]*\n/, '') + ';advancedHint',
);
const cand = [...Array(81)].map(() => []);
cand[0] = [1, 2];
cand[1] = [1, 2];
cand[2] = [1, 2, 3];
cand[9] = [3, 4];
const h = hint(cand);
assert(h && h.i === 2 && h.v === 3, 'pasangan kandidat gagal');
console.log('Soal tambahan dan petunjuk lanjutan lulus.');

/* generator sudoku: solusi tunggal, benih sama menghasilkan soal sama, tingkat sulit memang butuh teknik lanjutan */
{
  const src = read('app.js'),
    a = src.indexOf('let rnd = Math.random;'),
    b = src.indexOf('let S,');
  assert(a > 0 && b > a, 'blok sudoku tidak ditemukan di app.js');
  const sb = {};
  vm.runInNewContext(src.slice(a, b) + ';this.api={make,solve,singles,setRnd:f=>{rnd=f}}', sb);
  const { make, solve, singles, setRnd } = sb.api;
  const seeded = (seed) => {
    let x = seed;
    return () => {
      x = (x + 0x6d2b79f5) | 0;
      let t = Math.imul(x ^ (x >>> 15), 1 | x);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const unique = (p) => solve(p.slice(), 2) === 1;
  const easy = make(40);
  assert(unique(easy.p) && easy.p.filter(Boolean).length <= 40 + 1, 'sudoku mudah tidak valid');
  const hard = make(0);
  assert(unique(hard.p), 'sudoku sulit tidak bersolusi tunggal');
  if (hard.hard) assert(!singles(hard.p), 'sudoku sulit seharusnya butuh teknik lanjutan');
  setRnd(seeded(20261213));
  const d1 = make(40);
  setRnd(seeded(20261213));
  const d2 = make(40);
  setRnd(Math.random);
  assert.deepStrictEqual(d1.p, d2.p, 'puzzle harian tidak deterministik');
  console.log('Tes generator sudoku lulus.');
}

/* suara: teks kosong tidak boleh melempar error */
{
  const w = {
    speechSynthesis: {
      speaking: false,
      pending: false,
      cancel() {},
      resume() {},
      speak() {},
      getVoices: () => [],
      addEventListener() {},
    },
    SpeechSynthesisUtterance: function () {},
    localStorage: { getItem: () => null, setItem() {} },
  };
  w.window = w;
  vm.runInNewContext(read('suara.js'), Object.assign(w, { document: { createElement: () => ({}) } }));
  assert.doesNotThrow(() => {
    w.BLSpeak.say('');
    w.BLSpeak.say(null);
    w.BLSpeak.words('');
    w.BLSpeak.spell('');
  });
  console.log('Tes suara (teks kosong) lulus.');
}

/* palet: setiap warna aplikasi lengkap dan punya tema papan pasangan */
{
  const src = read('extra.js'),
    a = src.indexOf('const APP = {'),
    b = src.indexOf('const board = (k) => PAIR[k] || k;') + 'const board = (k) => PAIR[k] || k;'.length;
  const sb = {};
  vm.runInNewContext(src.slice(a, b) + ';this.o={APP,board}', sb);
  const { APP, board } = sb.o;
  const th = vm.runInNewContext(
    read('themes.js')
      .replace(/\(\(\) => \{/, '')
      .split('const V = ')[0]
      .replace(/\/\*[\s\S]*?\*\//g, '') + ';TH'.replace('TH', 'TH'),
    {},
  );
  const ids = th.map((t) => t.id);
  assert.strictEqual(new Set(ids).size, ids.length, 'id tema papan ganda');
  Object.entries(APP).forEach(([k, v]) => {
    if (k !== 'asli')
      assert(v.length === 10 && v.slice(1).every((c) => /^#[0-9a-f]{6}$/i.test(c)), 'palet tidak lengkap: ' + k);
    assert(ids.includes(board(k)), 'tema papan pasangan hilang: ' + k);
  });
  th.forEach((t) =>
    [
      'l',
      'd',
      'frame',
      'pw',
      'pb',
      'paper',
      'ink',
      'usr',
      'cline',
      'thick',
      'peer',
      'same',
      'selc',
      'err',
      'errbg',
      'note',
    ].forEach((f) => assert(/^#[0-9a-f]{6}$/i.test(t[f]), 'warna tema papan salah: ' + t.id + '.' + f)),
  );
  console.log('Tes palet lulus:', Object.keys(APP).length, 'warna aplikasi,', ids.length, 'tema papan.');
}

/* matematika: semua pembuat soal menghasilkan angka sah, dan pemeriksa jawaban benar */
{
  const sb = {};
  vm.runInNewContext(read('math.js') + ';this.MG=MG', sb);
  const M = sb.MG;
  M.T.forEach((t) => {
    for (let i = 0; i < 300; i++) {
      const [q, a, w, d] = t[2]();
      assert(Number.isFinite(a) && !/NaN|undefined/.test(q + w), 'soal rusak: ' + t[1] + ' ' + q);
      assert(M.ok(d || a, a, d && d.includes('/') ? 0.005 : 1e-9), 'jawaban tampilan ditolak: ' + t[1]);
    }
  });
  [0, 1, 2].forEach((l) => assert(M.pool(l).length >= 5, 'tingkat ' + l + ' terlalu sedikit'));
  assert(M.ok('3.5', 3.5) && !M.ok('3.5', 35), 'bug 3.5 muncul lagi');
  assert(
    M.ok('Rp10.000', 10000) &&
      M.ok('1.234.567', 1234567) &&
      M.ok('3,5', 3.5) &&
      M.ok('1/2', 0.5) &&
      M.ok('-2', -2) &&
      M.ok('−2', -2) &&
      !M.ok('abc', 1) &&
      !M.ok('1/0', 1),
    'pemeriksa jawaban salah',
  );
  console.log('Tes matematika lulus:', M.T.length, 'jenis soal,', M.topics(-1).length, 'topik.');
}
/* coding: tanpa soal ganda, tiap soal punya tepat satu jawaban benar yang valid */
{
  const q = Q.Coding,
    txt = q.map((x) => x[0].replace(/\s+/g, ' ').toLowerCase());
  assert.strictEqual(new Set(txt).size, txt.length, 'ada soal coding ganda');
  q.forEach((x) => assert(new Set(x[1]).size === x[1].length && x[1].length >= 3, 'pilihan ganda/kurang: ' + x[0]));
  console.log('Tes coding lulus:', q.length, 'soal tambahan (belum termasuk 18 di app.js).');
}

/* misi: tidak ada penghitung klik; hanya event bl:act saat soal dijawab atau puzzle selesai */
{
  const u = read('ui.js');
  assert(!/const hit=/.test(u) && !/addEventListener\('click'/.test(u), 'penghitung klik lama masih ada');
  assert(u.includes("'bl:act'"), 'pendengar bl:act hilang');
  ['app.js', 'games.js', 'belajar.js', 'english.js', 'extra2.js', 'extra3.js'].forEach((f) =>
    assert(read(f).includes('bl:act'), f + ' tidak menembak bl:act'),
  );
  const gm = read('games.js');
  assert(/if \(c && c\.ok\) act\(\)/.test(gm), 'Rotasi hanya jawaban benar yang dihitung');
  assert(/function act\(e\)/.test(u) && u.includes('detail'), 'bobot bl:act hilang');
  assert(
    !/F\.i % 10 == 0\) act/.test(read('latihan.js')),
    'Fokus tidak boleh menghitung percobaan tanpa memeriksa akurasi',
  );
  console.log('Tes misi lulus.');
}
/* rotasi: semua level (termasuk 10 balok) menghasilkan 4 pilihan, tepat 1 benar, tanpa bentuk kembar; komposisi pengecoh bervariasi */
{
  const src = read('games.js'),
    a = src.indexOf('const act = '),
    b = src.indexOf('const rl = levels('),
    w = { window: {}, document: { dispatchEvent() {} }, Event: function () {} };
  vm.runInNewContext(src.slice(a, b) + ';this.t={round,LV,canon}', w);
  const { round, LV, canon } = w.t;
  assert.strictEqual(LV.length, 4, 'harus ada 4 level rotasi');
  let mir = 0,
    nomir = 0;
  LV.forEach((l, lv) => {
    for (let i = 0; i < (lv == 3 ? 8 : 30); i++) {
      const q = round(lv);
      assert.strictEqual(q.opts.length, 4);
      assert.strictEqual(q.opts.filter((o) => o.ok).length, 1);
      assert.strictEqual(new Set(q.opts.map((o) => canon(o.s))).size, 4, 'pilihan kembar');
      if (lv == 1) q.opts.some((o) => o.why == 'cermin') ? mir++ : nomir++;
    }
  });
  assert(mir > 0 && nomir > 0, 'komposisi pengecoh tidak bervariasi: ' + mir + '/' + nomir);
  console.log('Tes rotasi lulus (4 level). Soal dengan cermin / tanpa cermin:', mir + '/' + nomir);
}

/* geser terkontrol dan petunjuk hanoi */
{
  const src = read('games.js'),
    a = src.indexOf('/*<solver>*/'),
    b = src.indexOf('/*</solver>*/'),
    sb = {};
  vm.runInNewContext(src.slice(a, b) + ';this.s={gsolve,hnext}', sb);
  const { gsolve, hnext } = sb.s;
  const near = (x, y, n) => Math.abs(((x / n) | 0) - ((y / n) | 0)) + Math.abs((x % n) - (y % n)) == 1;
  [
    [3, 26],
    [4, 30],
    [5, 26],
  ].forEach(([n, D]) => {
    for (let k = 0; k < 15; k++) {
      const T = [...Array(n * n)].map((_, i) => (i + 1) % (n * n));
      let e = n * n - 1,
        prev = -1;
      for (let j = 0; j < D; j++) {
        const o = T.map((_, i) => i).filter((i) => i != prev && near(i, e, n)),
          i = o[(Math.random() * o.length) | 0];
        [T[e], T[i]] = [T[i], T[e]];
        prev = e;
        e = i;
      }
      const p = gsolve(T, n, D, 1.5e6);
      assert(p && p.length <= D, 'solver gagal ' + n);
      const A = T.slice();
      p.forEach((q) => {
        const z = A.indexOf(0);
        assert(near(q, z, n), 'langkah tidak bersebelahan');
        [A[z], A[q]] = [A[q], A[z]];
      });
      assert(
        A.every((v, i) => v == (i + 1) % A.length),
        'jalur tidak menyelesaikan puzzle',
      );
    }
  });
  for (let n = 3; n <= 8; n++)
    for (let k = 0; k < 100; k++) {
      const P = [[], [], []];
      for (let d = n; d >= 1; d--) P[(Math.random() * 3) | 0].push(d);
      P.forEach((p) => p.sort((x, y) => y - x));
      let m = 0;
      while (P[2].length < n) {
        const mv = hnext(P, n);
        assert(mv, 'tidak ada petunjuk');
        const [s, d] = mv,
          v = P[s].at(-1);
        assert(P[s].length && (!P[d].length || P[d].at(-1) > v), 'petunjuk ilegal');
        P[d].push(P[s].pop());
        assert(++m <= 2 ** n, 'petunjuk berputar');
      }
    }
  console.log('Tes solver geser dan petunjuk hanoi lulus.');
}
/* index.html: urutan tab app.js sama dengan urutan info ui.js, dan semua halaman punya section */
{
  const ui = read('ui.js'),
    keys = [...ui.match(/const info\s*=\s*\{([\s\S]*?)\};/)[1].matchAll(/(\w+): \[/g)].map((m) => m[1]),
    tabs = [
      ...read('app.js')
        .match(/\/\* tab \*\/\n\[([\s\S]*?)\]\.forEach/)[1]
        .matchAll(/\['(\w+)'/g),
    ].map((m) => m[1]),
    html = read('index.html');
  assert.deepStrictEqual(tabs, keys, 'urutan tab dan info tidak sama');
  assert(keys.length > 5, 'tes navigasi kosong: pola tidak cocok dengan kode');
  assert.deepStrictEqual(tabs, keys, 'urutan tab dan info tidak sama');
  console.log('Tes navigasi lulus:', keys.length, 'halaman.');
}

/* gambit: semua langkah harus legal di chess.js dan warna pemain valid */
{
  const src = read('app.js'),
    a = src.indexOf('const O = ['),
    b = src.indexOf('/* cabang balasan lawan */');
  const list = (() => {
    const w = {};
    vm.runInNewContext(src.slice(a, b).replace('const O =', 'O ='), w);
    return w.O;
  })();
  const names = list.map((o) => o[0]);
  assert.strictEqual(new Set(names).size, names.length, 'nama gambit ganda');
  list.forEach((o) => {
    assert(['w', 'b'].includes(o[1]), 'warna gambit salah: ' + o[0]);
    const c = new ctx.Chess();
    o[2].split(' ').forEach((m) => assert(c.move(m), 'langkah ilegal di ' + o[0] + ': ' + m));
  });
  console.log('Tes gambit lulus:', list.length, 'pembukaan.');
}

/* petunjuk Geser: untuk posisi yang sangat berantakan, jalan yang diberikan harus benar-benar menyelesaikan papan */
{
  const src = read('games.js'),
    a = src.indexOf('/*<solver>*/'),
    b = src.indexOf('/*</solver>*/'),
    sb = {};
  vm.runInNewContext(src.slice(a, b) + ';this.s={ghintsolve}', sb);
  const { ghintsolve } = sb.s;
  const near = (x, y, n) => Math.abs(((x / n) | 0) - ((y / n) | 0)) + Math.abs((x % n) - (y % n)) == 1;
  let exact = 0,
    cadangan = 0;
  [
    [3, 500],
    [4, 500],
    [5, 400],
    [5, 5000],
  ].forEach(([n, D]) => {
    for (let k = 0; k < 8; k++) {
      const T = [...Array(n * n)].map((_, i) => (i + 1) % (n * n));
      let e = n * n - 1,
        prev = -1;
      for (let j = 0; j < D; j++) {
        const o = T.map((_, i) => i).filter((i) => i != prev && near(i, e, n)),
          i = o[(Math.random() * o.length) | 0];
        [T[e], T[i]] = [T[i], T[e]];
        prev = e;
        e = i;
      }
      const r = ghintsolve(T, n);
      assert(r && r.p.length, 'petunjuk geser tidak ditemukan ' + n + 'x' + n);
      r.exact ? exact++ : cadangan++;
      const U = T.slice();
      let z = U.indexOf(0);
      r.p.forEach((q) => {
        assert(near(q, z, n), 'langkah petunjuk tidak sah');
        [U[z], U[q]] = [U[q], U[z]];
        z = q;
      });
      assert(
        U.every((v, i) => v == (i + 1) % (n * n)),
        'petunjuk tidak menyelesaikan papan ' + n + 'x' + n,
      );
    }
  });
  console.log('Tes petunjuk geser lulus (solusi eksak ' + exact + ', cadangan lapis demi lapis ' + cadangan + ').');
}

/* review.js: klasifikasi langkah (brilian sampai blunder) */
{
  const c2 = { Chess: ctx.Chess };
  vm.createContext(c2);
  vm.runInContext(read('review.js'), c2);
  const R = c2.BLReview;
  assert(R, 'BLReview tidak terpasang');
  assert(Math.abs(R.wp(0) - 50) < 1e-9, 'wp(0) harus 50');
  assert(R.wp(300) > 70 && R.wp(-300) < 30, 'wp harus naik terhadap skor');
  const S = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const mv = { from: 'e2', to: 'e4' };
  /* skor v dari sudut pandang pihak yang jalan */
  assert.strictEqual(R.classify({ fen: S, v: 20, best: 'e2e4' }, { v: -20 }, mv).cls, 'best', 'langkah terbaik');
  assert.strictEqual(R.classify({ fen: S, v: 20, best: 'd2d4' }, { v: -25 }, mv).cls, 'best', 'selisih kecil = terbaik');
  assert.strictEqual(R.classify({ fen: S, v: 20, best: 'd2d4' }, { v: 120 }, mv).cls, 'mistake', 'turun ~13%: kesalahan');
  assert.strictEqual(R.classify({ fen: S, v: 20, best: 'd2d4' }, { v: 0 }, mv).cls, 'excellent', 'turun ~2%: sangat bagus');
  assert.strictEqual(R.classify({ fen: S, v: 20, best: 'd2d4' }, { v: 20 }, mv).cls, 'good', 'turun ~4%: bagus');
  assert.strictEqual(R.classify({ fen: S, v: 20, best: 'd2d4' }, { v: 60 }, mv).cls, 'inacc', 'turun ~7%: kurang tepat');
  assert.strictEqual(R.classify({ fen: S, v: 20, best: 'd2d4' }, { v: 700 }, mv).cls, 'blunder', 'turun besar: blunder');
  /* pengorbanan: benteng ke petak yang diserang pion tanpa dukungan = korban; tukar pion = bukan */
  const f1 = '4k3/1p6/8/8/8/8/8/R3K3 w - - 0 1';
  assert(R.sacrifice(f1, { from: 'a1', to: 'a6' }), 'Ra6 (dimakan pion b) harus dihitung korban');
  assert(!R.sacrifice(f1, { from: 'a1', to: 'a2' }), 'Ra2 aman, bukan korban');
  const f2 = '4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1';
  assert(!R.sacrifice(f2, { from: 'e4', to: 'd5' }), 'mengambil pion bukan korban');
  /* brilian: langkah terbaik + korban + posisi sesudahnya masih sehat; tidak berlaku bila sudah menang telak */
  assert.strictEqual(R.classify({ fen: f1, v: 0, best: 'a1a6' }, { v: 0 }, { from: 'a1', to: 'a6' }).cls, 'brilliant');
  assert.strictEqual(R.classify({ fen: f1, v: 900, best: 'a1a6' }, { v: 0 }, { from: 'a1', to: 'a6' }).cls, 'best', 'sudah menang telak bukan brilian');
  assert.strictEqual(R.classify({ fen: f1, v: 0, best: 'e1d1' }, { v: 400 }, { from: 'a1', to: 'a6' }).cls, 'blunder', 'korban yang merugikan bukan brilian');
  assert(R.acc(0) > 99 && R.acc(30) < 40, 'akurasi menurun terhadap kerugian');
  console.log('Tes klasifikasi langkah lulus.');
}
