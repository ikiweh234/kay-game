const $ = (i) => document.getElementById(i),
  R = (n) => (Math.random() * n) | 0,
  el = (t, p, x) => {
    const e = document.createElement(t);
    if (x != null) e.textContent = x;
    p && p.appendChild(e);
    return e;
  };
const store = (k, v) => {
  try {
    if (v === undefined) return JSON.parse(localStorage.getItem("bl_" + k));
    localStorage.setItem("bl_" + k, JSON.stringify(v));
  } catch (e) {
    return null;
  }
};
const best = (k, v, low) => {
  const o = store(k);
  if (o == null || (low ? v < o : v > o)) store(k, v);
};
/* tab */
[
  ["catur", "Catur"],
  ["gambit", "Gambit"],
  ["sudoku", "Sudoku"],
  ["kode", "Kode"],
  ["pola", "Pola"],
  ["memori", "Memori"],
  ["english", "English"],
  ["belajar", "Belajar"],
  ["harian", "Harian"],
  ["rotasi", "Rotasi"],
  ["stroop", "Stroop"],
  ["hanoi", "Hanoi"],
  ["geser", "Geser"],
].forEach(([id, n]) => {
  const b = el("button", $("nav"), n);
  b.onclick = () => {
    document.querySelectorAll("section").forEach((s) => s.classList.toggle("on", s.id == id));
    [...$("nav").children].forEach((c) => c.classList.toggle("on", c == b));
    if (id == "harian") daily();
  };
  if (id == "catur") setTimeout(() => b.click());
});
/* papan */
const GL = { p: "♟", n: "♞", b: "♝", r: "♜", q: "♛", k: "♚" };
function draw(box, g, flip, sel, last, click) {
  box.innerHTML = "";
  const b = g.board(),
    tg = sel ? g.moves({ square: sel, verbose: true }).map((m) => m.to) : [];
  for (let i = 0; i < 64; i++) {
    const j = flip ? 63 - i : i,
      r = j >> 3,
      f = j % 8,
      s = "abcdefgh"[f] + (8 - r),
      p = b[r][f],
      d = el("div", box);
    d.className =
      "sq " +
      ((r + f) % 2 ? "d" : "l") +
      (s == sel ? " sel" : "") +
      (tg.includes(s) ? " mv" : "") +
      (last && (s == last.from || s == last.to) ? " last" : "");
    if (p) {
      const x = el("span", d, GL[p.type] + "︎");
      x.className = p.color;
    }
    d.onclick = () => click(s);
  }
}
/* catur */
let g = new Chess(),
  sel = null,
  me = "w",
  eng = null,
  busy = false,
  hinting = false,
  last = null,
  gen = 0;
function engine() {
  if (eng) eng.terminate();
  try {
    eng = new Worker("stockfish.js");
  } catch (e) {
    $("cst").textContent = "Engine gagal dimuat.";
    return;
  }
  eng.onerror = () => ($("cst").textContent = "Engine gagal dimuat. Muat ulang halaman.");
  eng.onmessage = (e) => {
    const m = String(e.data).match(/^bestmove (\w\d)(\w\d)(\w)?/);
    if (!m) return;
    busy = false;
    if (hinting) {
      hinting = false;
      sel = m[1];
      cdraw();
      $("cst").textContent = "Saran: " + m[1] + " → " + m[2];
      return;
    }
    last = g.move({ from: m[1], to: m[2], promotion: m[3] || "q" });
    cdraw();
    status();
  };
  eng.postMessage("uci");
}
function ask(skill, depth) {
  busy = true;
  eng.postMessage("setoption name Skill Level value " + skill);
  eng.postMessage("position fen " + g.fen());
  eng.postMessage(depth ? "go depth " + depth : "go movetime 3000");
}
function status() {
  let t = g.turn() == me ? "Giliranmu." : "Engine berpikir…";
  if (g.in_check()) t = "Skak! " + t;
  if (g.game_over()) {
    t = g.in_checkmate()
      ? g.turn() == me
        ? "Skakmat. Kamu kalah, coba lihat lagi langkahmu."
        : "Skakmat. Kamu menang!"
      : "Seri.";
  }
  $("cst").textContent = t;
  $("pgn").textContent = g.pgn();
}
function reply() {
  status();
  if (!g.game_over() && g.turn() != me) {
    const [s, d] = $("lvl").value.split(",").map(Number);
    ask(s, d);
  }
}
function cdraw() {
  render((s) => {
    if (busy || g.turn() != me) return;
    const m = sel && g.move({ from: sel, to: s, promotion: "q" });
    if (m) {
      last = m;
      sel = null;
      cdraw();
      reply();
    } else {
      const p = g.get(s);
      sel = p && p.color == me ? s : null;
      cdraw();
    }
  });
}
let pick = () => {},
  use3 = false;
function render(click) {
  pick = click;
  $("bd").style.display = use3 ? "none" : "";
  $("c3").style.display = use3 ? "" : "none";
  use3 ? draw3() : draw($("bd"), g, me == "b", sel, last, click);
}
function start() {
  g = new Chess();
  me = $("side").value;
  sel = last = null;
  busy = hinting = false;
  engine();
  cdraw();
  reply();
}
$("new").onclick = start;
$("side").onchange = start;
$("undo").onclick = () => {
  if (busy) return;
  g.undo();
  if (g.turn() != me) g.undo();
  sel = last = null;
  cdraw();
  reply();
};
$("hint").onclick = () => {
  if (!busy && !g.game_over() && g.turn() == me) {
    hinting = true;
    ask(20, 0);
    $("cst").textContent = "Mencari saran…";
  }
};
start();
/* gambit */
const O = [
  [
    "Gambit Menteri",
    "w",
    "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3",
    "Korbankan pion c untuk menguasai pusat. Andalan banyak juara dunia, termasuk dipakai Carlsen.",
  ],
  [
    "Marshall Attack (hitam, level elite)",
    "b",
    "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 exd5 Nxd5 Nxe5 Nxe5 Rxe5 c6",
    "Melawan Ruy Lopez: hitam memberi satu pion demi inisiatif dan serangan ke raja putih.",
  ],
  [
    "Catalan (gambit posisional, level elite)",
    "w",
    "d4 Nf6 c4 e6 g3 d5 Bg2 dxc4 Nf3 Be7 O-O O-O Qc2 a6",
    "Putih membiarkan pion c4 diambil demi tekanan gajah di diagonal panjang.",
  ],
  [
    "Gambit Raja",
    "w",
    "e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5",
    "Serangan tajam gaya klasik. Varian Kieseritzky; dipopulerkan para penyerang seperti Spassky.",
  ],
  [
    "Gambit Evans",
    "w",
    "e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4",
    "Pion b dikorbankan demi tempo dan pusat. Pernah dipakai Kasparov.",
  ],
  [
    "Gambit Skotlandia",
    "w",
    "e4 e5 Nf3 Nc6 d4 exd4 Bc4 Nf6 e5 d5 Bb5 Ne4 Nxd4",
    "Buka pusat lebih awal dan kembangkan perwira dengan cepat.",
  ],
  [
    "Gambit Smith-Morra",
    "w",
    "e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 e6 O-O",
    "Melawan Sisilia: satu pion ditukar dengan lajur terbuka.",
  ],
  [
    "Gambit Danish",
    "w",
    "e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2",
    "Dua pion dikorbankan, kedua gajah membidik sayap raja.",
  ],
  [
    "Gambit Benko (hitam)",
    "b",
    "d4 Nf6 c4 c5 d5 b5 cxb5 a6 bxa6 Bxa6",
    "Hitam memberi pion untuk tekanan jangka panjang di lajur a dan b.",
  ],
  [
    "Gambit Budapest (hitam)",
    "b",
    "d4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+ Nbd2 Qe7",
    "Kejutan untuk Gambit Menteri: hitam segera menyerang pion e5.",
  ],
];
/* cabang balasan lawan */
for (const [n, label, mv, desc] of [
  [
    "Gambit Menteri",
    "diterima",
    "d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6",
    "Hitam mengambil pion. Jangan buru-buru merebutnya; kembangkan dulu, gajah akan mengambilnya kembali.",
  ],
  [
    "Gambit Menteri",
    "pertahanan Slav",
    "d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4",
    "Hitam menopang d5 dengan pion c. a4 mencegah b5.",
  ],
  [
    "Gambit Raja",
    "ditolak",
    "e4 e5 f4 Bc5 Nf3 d6 Nc3 Nf6 Bc4",
    "Hitam tidak mengambil pion. Awas, fxe5 yang terburu-buru bisa dihukum skak menteri di h4.",
  ],
  [
    "Gambit Raja",
    "balasan Falkbeer",
    "e4 e5 f4 d5 exd5 e4 d3 Nf6",
    "Hitam membalas dengan gambit. Serang pion e4 dengan d3.",
  ],
  [
    "Gambit Evans",
    "ditolak",
    "e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bb6 a4 a6 Nc3",
    "Hitam mundur. a4 mengancam menjebak gajah.",
  ],
  [
    "Gambit Skotlandia",
    "lawan Bc5",
    "e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5 c3 Nf6",
    "Hitam melindungi pion dengan gajah. c3 menantang pusat.",
  ],
  [
    "Gambit Smith-Morra",
    "ditolak",
    "e4 c5 d4 cxd4 c3 Nf6 e5 Nd5 Nf3",
    "Hitam menyerang e4. Majukan pion dan lanjutkan pengembangan.",
  ],
  [
    "Gambit Danish",
    "balasan d5",
    "e4 e5 d4 exd4 c3 d5 exd5 Qxd5 cxd4",
    "Balasan terpercaya hitam: langsung memukul pusat.",
  ],
  [
    "Gambit Benko",
    "putih menolak",
    "d4 Nf6 c4 c5 d5 b5 Nf3 g6 cxb5 a6",
    "Putih menunda mengambil pion. Siapkan gajah di g7.",
  ],
  ["Gambit Budapest", "varian Bc5", "d4 Nf6 c4 e5 dxe5 Ng4 Nf3 Bc5 e3 Nc6", "Gajah ke c5 menekan f2."],
  [
    "Marshall Attack",
    "putih menghindar (a4)",
    "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O a4 Bb7",
    "Banyak pemain putih menghindari Marshall. Cukup pertahankan b5 dengan gajah.",
  ],
  [
    "Catalan",
    "hitam menahan diri",
    "d4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O dxc4 Qc2 a6",
    "Hitam baru mengambil pion setelah rokade.",
  ],
]) {
  let i = O.findIndex((o) => o[0].startsWith(n));
  const c = O[i][1];
  while (O[i + 1] && O[i + 1][0].startsWith(n)) i++;
  O.splice(i + 1, 0, [n + ": " + label, c, mv, desc]);
}
let og,
  oi,
  os = null,
  ol = null;
O.forEach((o, i) => (el("option", $("gs"), o[0]).value = i));
const cur = () => O[$("gs").value],
  line = () => cur()[2].split(" ");
function gdraw(msg) {
  const c = cur()[1];
  draw($("gbd"), og, c == "b", os, ol, gclick);
  const l = line();
  $("gst").textContent =
    (msg || "") +
    (oi >= l.length
      ? " Selesai! Lanjutkan latihan atau pilih gambit lain."
      : $("quiz").checked
        ? " Giliranmu, ingat langkahnya."
        : " Mainkan: " + l[oi]);
}
function auto() {
  const l = line();
  while (oi < l.length && og.turn() != cur()[1]) ol = og.move(l[oi++]);
}
function greset() {
  og = new Chess();
  oi = 0;
  os = ol = null;
  $("gdesc").textContent = cur()[3];
  auto();
  gdraw();
}
function gclick(s) {
  if (oi >= line().length) return;
  const m = os && og.move({ from: os, to: s, promotion: "q" });
  if (m) {
    if (m.san.replace(/[+#]/, "") == line()[oi].replace(/[+#]/, "")) {
      ol = m;
      oi++;
      os = null;
      auto();
      gdraw("Benar.");
    } else {
      og.undo();
      os = null;
      gdraw("Bukan itu.");
    }
  } else {
    const p = og.get(s);
    os = p && p.color == og.turn() ? s : null;
    gdraw();
  }
}
$("gs").onchange = $("greset").onclick = greset;
$("quiz").onchange = () => gdraw();
$("gshow").onclick = () => {
  if (oi < line().length) gdraw("Jawaban: " + line()[oi] + ".");
};
greset();
/* sudoku */
let rnd = Math.random;
const mix = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (rnd() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const box = (i) => ((i / 27) | 0) * 3 + (((i % 9) / 3) | 0),
  peers = [...Array(81)].map((_, i) =>
    [...Array(81).keys()].filter(
      (j) => j != i && (j % 9 == i % 9 || ((j / 9) | 0) == ((i / 9) | 0) || box(j) == box(i)),
    ),
  );
const cand = (a, i) => {
  let m = 1022;
  for (const j of peers[i]) m &= ~(1 << a[j]);
  return m;
};
const bits = (m) => [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => (m >> n) & 1);
function solve(a, lim, rand) {
  let bi = -1,
    bc = null;
  for (let i = 0; i < 81; i++)
    if (!a[i]) {
      const c = bits(cand(a, i));
      if (!bc || c.length < bc.length) {
        bi = i;
        bc = c;
        if (c.length < 2) break;
      }
    }
  if (bi < 0) {
    if (rand) rand.s = a.slice();
    return 1;
  }
  if (rand) mix(bc);
  let n = 0;
  for (const v of bc) {
    a[bi] = v;
    n += solve(a, lim - n, rand);
    if (n >= lim) break;
  }
  a[bi] = 0;
  return n;
}
const units = [];
for (let k = 0; k < 9; k++) {
  const I = [...Array(81).keys()];
  units.push(
    I.filter((i) => i % 9 == k),
    I.filter((i) => ((i / 9) | 0) == k),
    I.filter((i) => box(i) == k),
  );
}
function singles(p) {
  const a = p.slice();
  let ch = true;
  while (ch) {
    ch = false;
    for (let i = 0; i < 81; i++)
      if (!a[i]) {
        const c = bits(cand(a, i));
        if (c.length == 1) {
          a[i] = c[0];
          ch = true;
        }
      }
    for (const u of units)
      for (let n = 1; n < 10; n++) {
        const w = u.filter((i) => !a[i] && (cand(a, i) >> n) & 1);
        if (w.length == 1) {
          a[w[0]] = n;
          ch = true;
        }
      }
  }
  return a.every((x) => x);
}
function make(n) {
  if (n) {
    const r = {};
    solve(Array(81).fill(0), 1, r);
    const p = r.s.slice();
    let c = 81;
    for (const i of mix([...Array(81).keys()])) {
      if (c <= n) break;
      const v = p[i];
      p[i] = 0;
      if (singles(p)) c--;
      else p[i] = v;
    }
    return { p, s: r.s, hard: false };
  }
  let fallback;
  for (let t = 0; t < 40; t++) {
    const r = {};
    solve(Array(81).fill(0), 1, r);
    const p = r.s.slice();
    for (const i of mix([...Array(81).keys()])) {
      const v = p[i];
      p[i] = 0;
      if (solve(p.slice(), 2) != 1) p[i] = v;
    }
    fallback = { p, s: r.s, hard: false };
    if (!singles(p)) return { p, s: r.s, hard: true };
  }
  return fallback;
}
let S,
  A,
  N,
  ss = -1,
  nm = false,
  t0,
  done,
  used,
  L = 3,
  lost = false;
function slife() {
  $("slife").innerHTML = "♥".repeat(L) + "<i>" + "♥".repeat(3 - L) + "</i>";
}
function ssave() {
  if (S)
    store("sudo", {
      S,
      A,
      N: N.map((x) => [...x]),
      done,
      used,
      L,
      lost,
      t: done ? 0 : Date.now() - t0,
      lv: $("slv").value,
    });
}
function sdraw() {
  slife();
  ssave();
  const d = $("sd");
  d.innerHTML = "";
  const sv = ss >= 0 ? A[ss] : 0;
  A.forEach((v, i) => {
    const c = el("div", d);
    c.className =
      (S.p[i] ? "fix" : "usr") +
      (i == ss ? " sel" : "") +
      (ss >= 0 && i != ss && peers[ss].includes(i) ? " peer" : "") +
      (sv && v == sv && i != ss ? " same" : "") +
      (v && !S.p[i] && v != S.s[i] ? " err" : "");
    if (v) c.textContent = v;
    else if (N[i].size) {
      c.classList.add("nt");
      for (let k = 1; k < 10; k++) el("small", c, N[i].has(k) ? k : "");
    }
    c.onclick = () => {
      ss = i;
      sdraw();
    };
  });
  d.classList.toggle("lost", !!lost);
  d.classList.toggle("win", !!done && !lost);
  [...$("pad").children].forEach((b, k) => {
    if (k < 9) {
      const n = 9 - A.filter((x) => x == k + 1).length;
      b.dataset.left = n > 0 ? n : "";
      b.classList.toggle("full", n <= 0);
    }
  });
}
const sm = (t, c) => {
  $("sst").textContent = t;
  $("sst").className = "mute" + (c ? " " + c : "");
};
function put(n) {
  if (ss < 0 || S.p[ss] || done) return;
  if (!nm && n && A[ss] == n) return;
  if (nm && n) {
    A[ss] = 0;
    N[ss].has(n) ? N[ss].delete(n) : N[ss].add(n);
  } else {
    A[ss] = n;
    N[ss].clear();
  }
  sdraw();
  if (!(nm && n) && n && n != S.s[ss]) {
    L--;
    sdraw();
    if (L <= 0) {
      done = lost = true;
      sdraw();
      sm("Kesempatan habis (3 kali salah). Tekan Puzzle baru untuk mencoba lagi.", "bad");
      return;
    }
    sm("Salah! Sisa percobaan: " + L + ".", "bad");
    return;
  }
  if (A.every((v, i) => v == S.s[i])) {
    done = true;
    const s = ((Date.now() - t0) / 1000) | 0;
    if (!used && S.hard) best("sudoku", s, true);
    sdraw();
    sm("Selesai dalam " + s + " detik!", "good");
  }
}
function snew() {
  sm("Membuat puzzle…");
  setTimeout(() => {
    S = make(+$("slv").value);
    A = S.p.slice();
    N = A.map(() => new Set());
    ss = -1;
    done = used = lost = false;
    L = 3;
    t0 = Date.now();
    sdraw();
    sm(
      S.p.filter((x) => x).length +
        " angka awal. Solusinya tunggal" +
        (S.hard ? " dan butuh teknik lanjutan (tidak cukup angka tunggal)." : "."),
    );
  }, 30);
}
for (let n = 1; n <= 9; n++) el("button", $("pad"), n).onclick = () => put(n);
el("button", $("pad"), "Hapus").onclick = () => put(0);
$("snew").onclick = $("slv").onchange = snew;
$("notes").onclick = (e) => {
  nm = !nm;
  e.target.textContent = "Catatan: " + (nm ? "hidup" : "mati");
  e.target.classList.toggle("on", nm);
};
$("schk").onclick = () => {
  const w = A.filter((v, i) => v && !S.p[i] && v != S.s[i]).length;
  sm(
    w
      ? w + " angka salah (merah). Hapus lalu isi ulang; tiap jawaban salah baru mengurangi percobaan."
      : "Belum ada angka yang salah.",
  );
};
$("shint").onclick = () => {
  if (done) return;
  let i = ss >= 0 && A[ss] != S.s[ss] ? ss : A.findIndex((v, i) => v != S.s[i]);
  used = true;
  ss = i;
  const k = nm;
  nm = false;
  put(S.s[i]);
  nm = k;
};
setInterval(() => {
  if (S && !done) {
    const s = ((Date.now() - t0) / 1000) | 0;
    $("stime").textContent = ((s / 60) | 0) + ":" + String(s % 60).padStart(2, "0");
  }
}, 1000);
(() => {
  const v = store("sudo");
  if (v && v.S && !v.done) {
    S = v.S;
    A = v.A;
    N = v.N.map((x) => new Set(x));
    done = false;
    used = v.used;
    L = v.L ?? 3;
    lost = !!v.lost;
    t0 = Date.now() - v.t;
    $("slv").value = v.lv;
    sdraw();
    sm("Puzzle sebelumnya dilanjutkan.");
  } else snew();
})();
addEventListener("pagehide", ssave);
document.addEventListener("visibilitychange", () => document.hidden && ssave());
setInterval(() => {
  if (S && !done) ssave();
}, 5000);
document.addEventListener("keydown", (e) => {
  if ($("sudoku").classList.contains("on")) {
    if (/^[1-9]$/.test(e.key)) put(+e.key);
    if (e.key == "Backspace") put(0);
  }
  if ($("memori").classList.contains("on")) {
    if (e.key.toLowerCase() == "a") $("np").click();
    if (e.key.toLowerCase() == "l") $("nh").click();
  }
});
/* kode */
let code, tries, kover;
function knew() {
  code = [..."0123456789"]
    .sort(() => Math.random() - 0.5)
    .slice(0, 5)
    .join("");
  tries = 0;
  kover = false;
  $("klog").innerHTML = "";
  $("ki").value = "";
  kend(false);
  kun(new Set());
}
let seen;
function kun(s) {
  seen = s;
  $("kun").textContent =
    "Angka yang belum pernah dicoba: " + ([..."0123456789"].filter((c) => !s.has(c)).join(" ") || "tidak ada");
}
function kend(x) {
  kover = x;
  $("ki").disabled = $("kf").querySelector("button").disabled = x;
  $("ki").placeholder = x ? "Selesai" : "12345";
}
$("knew").onclick = knew;
$("kf").onsubmit = (e) => {
  e.preventDefault();
  const v = $("ki").value;
  if (kover) return;
  if (!/^\d{5}$/.test(v) || new Set(v).size < 5) {
    el("div", $("klog"), "Masukkan 5 angka yang berbeda.");
    return;
  }
  tries++;
  let b = 0,
    w = 0;
  [...v].forEach((c, i) => (code[i] == c ? b++ : code.includes(c) && w++));
  el("div", $("klog"), tries + ".  " + v + "  →  " + b + " tepat, " + w + " geser");
  kun(new Set([...seen, ...v]));
  if (b == 5) {
    kend(true);
    best("kode", tries, true);
    el("b", $("klog"), "Terpecahkan!");
  } else if (tries == 8) {
    kend(true);
    el("b", $("klog"), "Habis. Kodenya " + code + ". Tekan Kode baru.");
  }
  $("ki").value = "";
};
knew();
/* pola */
let lv = 2,
  ans,
  why,
  streak = 0;
function pgen() {
  const q = polaGen(lv),
    s = q.s;
  why = q.why;
  ans = s.pop();
  $("pq").textContent = s.join(", ") + ", ?";
  $("plv").textContent = "Tingkat " + ["Sedang", "Sulit", "Sangat sulit"][lv - 1];
}
$("pf").onsubmit = (e) => {
  e.preventDefault();
  if ($("pi").value.trim() == "") return;
  const ok = Number($("pi").value) === ans;
  streak = ok ? streak + 1 : 0;
  best("pola", streak);
  $("pst").className = ok ? "good" : "bad";
  $("pst").textContent = (ok ? "Benar" : "Salah, jawabannya " + ans) + " (" + why + "). Beruntun: " + streak;
  lv = Math.max(1, Math.min(3, lv + (ok ? (streak % 2 ? 0 : 1) : -1)));
  $("pi").value = "";
  pgen();
};
pgen();
/* n-back */
const cells = [...Array(9)].map(() => el("div", $("ng")));
let nn = 2,
  seq,
  step,
  timer,
  pp,
  ph,
  score,
  total;
$("nstart").onclick = () => {
  clearInterval(timer);
  seq = [];
  step = 0;
  score = total = 0;
  pp = ph = false;
  $("ninfo").textContent = "N = " + nn;
  $("nst").textContent = "";
  tick();
  timer = setInterval(tick, 2800);
};
function judge() {
  if (step <= nn) return;
  const c = seq[step - 1],
    o = seq[step - 1 - nn];
  for (const [m, p] of [
    [c[0] == o[0], pp],
    [c[1] == o[1], ph],
  ]) {
    if (m || p) {
      total++;
      if (m && p) score++;
    }
  }
}
function tick() {
  if (step) {
    judge();
  }
  if (step == 20 + nn) {
    clearInterval(timer);
    timer = null;
    const pc = total ? Math.round((score / total) * 100) : 0;
    if (pc >= 80) best("nback", nn);
    $("nst").textContent = "Akurasi " + pc + "%. ";
    if (pc >= 80) nn++;
    else if (pc < 50 && nn > 1) nn--;
    $("nst").textContent += "Ronde berikutnya N = " + nn;
    return;
  }
  pp = ph = false;
  $("np").classList.remove("on");
  $("nh").classList.remove("on");
  const o = seq[step - nn],
    c = [o && Math.random() < 0.3 ? o[0] : R(9), o && Math.random() < 0.3 ? o[1] : "BDKMRSTL"[R(8)]];
  seq.push(c);
  step++;
  cells.forEach((x) => (x.className = ""));
  $("nl").textContent = " ";
  setTimeout(() => {
    cells[c[0]].className = "lit";
    $("nl").textContent = c[1];
  }, 200);
}
$("np").onclick = () => {
  pp = true;
  $("np").classList.add("on");
};
$("nh").onclick = () => {
  ph = true;
  $("nh").classList.add("on");
};
/* belajar */
const Q = {
  Coding: [
    [
      "x = [1,2,3]\ny = x\ny.append(4)\nprint(len(x))",
      ["3", "4", "Error"],
      1,
      "y = x tidak menyalin list. Keduanya nama untuk list yang sama di memori, jadi append lewat y juga mengubah x. Isinya [1,2,3,4], panjangnya 4. Untuk menyalin, pakai y = x.copy().",
    ],
    [
      "print(7 // 2 + 7 % 2)",
      ["4", "4.5", "3"],
      0,
      "// adalah pembagian bulat ke bawah: 7 // 2 = 3. % adalah sisa bagi: 7 % 2 = 1. Lalu 3 + 1 = 4. Hasilnya int, bukan 4.5.",
    ],
    [
      "Kompleksitas binary search?",
      ["O(n)", "O(log n)", "O(n log n)"],
      1,
      "Binary search membandingkan elemen tengah, lalu membuang separuh data. Untuk 1.000.000 data cukup sekitar 20 langkah, karena 2^20 kira-kira satu juta. Syaratnya data sudah terurut.",
    ],
    [
      "def f(n):\n  return 1 if n<2 else n*f(n-1)\nprint(f(4))",
      ["10", "24", "Error"],
      1,
      "Ini rekursi. f(4) = 4 \u00d7 f(3), f(3) = 3 \u00d7 f(2), f(2) = 2 \u00d7 f(1), dan f(1) = 1 (kondisi berhenti). Jadi 4 \u00d7 3 \u00d7 2 \u00d7 1 = 24.",
    ],
    [
      'print("abc"[::-1])',
      ["abc", "cba", "c"],
      1,
      "Format slicing adalah [awal:akhir:langkah]. Awal dan akhir kosong berarti seluruh string, langkah -1 berarti berjalan mundur, sehingga menjadi cba.",
    ],
    [
      "Di x86-64, register penampung nilai balik fungsi?",
      ["rax", "rsp", "rip"],
      0,
      "Pada konvensi System V x86-64, fungsi menaruh nilai balik di rax. rsp menunjuk puncak stack, dan rip menunjuk instruksi berikutnya.",
    ],
    [
      "print(list(range(2,10,3)))",
      ["[2, 5, 8]", "[2, 5, 8, 11]", "[3, 6, 9]"],
      0,
      "range(2,10,3) mulai dari 2 dan bertambah 3: 2, 5, 8. Angka berikutnya 11 sudah melewati batas 10. Batas akhir range tidak pernah ikut.",
    ],
    [
      'a = "5" + "3"\nprint(a)',
      ["8", "53", "Error"],
      1,
      "Kedua nilai bertanda kutip, jadi tipenya string. Pada string, + berarti menyambung: '5' + '3' = '53'. Untuk menjumlahkan, ubah dulu dengan int().",
    ],
    [
      "print(bool([]), bool([0]))",
      ["False False", "False True", "True True"],
      1,
      "bool pada list hanya melihat apakah list punya isi. [] kosong sehingga False. [0] punya satu elemen sehingga True, walaupun elemennya 0.",
    ],
    [
      'd = {"a":1}\nprint(d.get("b", 0))',
      ["0", "None", "Error"],
      0,
      "d.get(kunci, default) mengembalikan default jika kunci tidak ada. Kunci b tidak ada, jadi hasilnya 0. Kalau memakai d['b'], akan muncul KeyError.",
    ],
    [
      "x = 10\ndef f():\n  x = 5\nf()\nprint(x)",
      ["5", "10", "Error"],
      1,
      "x = 5 di dalam f() membuat variabel lokal baru yang hilang setelah fungsi selesai. x di luar tetap 10. Untuk mengubah yang di luar, perlu 'global x'.",
    ],
    [
      "print([n*n for n in range(4) if n%2])",
      ["[1, 9]", "[0, 4]", "[1, 4, 9]"],
      0,
      "range(4) berisi 0, 1, 2, 3. Syarat if n%2 bernilai benar hanya untuk n ganjil, yaitu 1 dan 3. Dikuadratkan menjadi [1, 9].",
    ],
    [
      "Struktur data LIFO?",
      ["Queue", "Stack", "Tree"],
      1,
      "LIFO berarti Last In, First Out. Stack seperti tumpukan piring: yang terakhir ditaruh diambil pertama. Dipakai pada pemanggilan fungsi dan fitur undo.",
    ],
    [
      "Struktur data FIFO?",
      ["Queue", "Stack", "Heap"],
      0,
      "FIFO berarti First In, First Out. Queue seperti antrean kasir: yang datang lebih dulu dilayani lebih dulu.",
    ],
    [
      "Biner 1011 dalam desimal?",
      ["9", "11", "13"],
      1,
      "Nilai tiap posisi dari kiri: 8, 4, 2, 1. Untuk 1011 berarti 8 + 0 + 2 + 1 = 11.",
    ],
    [
      "Heksadesimal 0x2F dalam desimal?",
      ["47", "32", "215"],
      0,
      "Heksadesimal berbasis 16 dan F bernilai 15. Jadi 2F = 2\u00d716 + 15 = 47.",
    ],
    [
      "mov rax, 7\nadd rax, 5\nshl rax, 1\n; rax = ?",
      ["12", "24", "19"],
      1,
      "mov mengisi rax = 7. add membuatnya 7 + 5 = 12. shl rax, 1 menggeser bit ke kiri satu kali, sama dengan dikali 2, jadi 24.",
    ],
    [
      "xor rax, rax menghasilkan?",
      ["rax = 0", "rax = 1", "rax tetap"],
      0,
      "XOR bernilai 0 jika dua bit sama. Karena rax di-XOR dengan dirinya, semua bit sama sehingga hasilnya 0. Ini cara umum mengosongkan register karena instruksinya pendek.",
    ],
  ],
};
let sj = "Matematika";
function learn() {
  const d = $("lq");
  d.innerHTML = "";
  if (sj == "Matematika") return math(d);
  const q = Q[sj][R(Q[sj].length)];
  el("pre", d, q[0]);
  const row = el("div", d);
  row.className = "row";
  const out = el("p", d);
  let ok = false;
  const exp = el("div", d),
    show = () => {
      if (ok) return;
      ok = true;
      [...row.children].forEach((b, i) => {
        b.disabled = true;
        if (i == q[2]) b.classList.add("pri");
      });
      skip.remove();
      el("b", exp, "Penjelasan");
      el("p", exp, q[3]);
      el("button", exp, "Soal berikutnya").onclick = learn;
    };
  q[1].forEach(
    (o, i) =>
      (el("button", row, o).onclick = () => {
        if (i == q[2]) {
          out.className = "good";
          out.textContent = "Benar.";
        } else {
          out.className = "bad";
          out.textContent = "Kurang tepat. Jawaban yang benar: " + q[1][q[2]] + ".";
        }
        show();
      }),
  );
  const skip = el("button", d, "Tidak tahu, jelaskan");
  skip.onclick = show;
}
let mrun = 0;
function math(d) {
  const [s, ans, why] = mathGen();
  el("pre", d, s).style.whiteSpace = "pre-wrap";
  const f = el("form", d);
  f.className = "row";
  const i = el("input", f);
  i.id = "mi";
  i.inputMode = "numeric";
  i.placeholder = "Jawabanmu";
  i.autocomplete = "off";
  el("button", f, "Jawab").className = "pri";
  const out = el("p", d);
  let done = false,
    miss = false;
  const end = (ok, t) => {
    done = true;
    i.disabled = true;
    out.className = ok ? "good" : "bad";
    out.textContent = t + " " + why + " Beruntun: " + mrun;
    el("button", d, "Soal berikutnya").onclick = learn;
  };
  f.onsubmit = (e) => {
    e.preventDefault();
    if (done || !i.value.trim()) return;
    if (Number(i.value.replace(/rp|[.\s]/gi, "")) === ans) {
      if (!miss) mrun++;
      end(true, "Benar.");
    } else {
      miss = true;
      mrun = 0;
      out.className = "bad";
      out.textContent = "Belum tepat, coba lagi.";
    }
  };
  el("button", d, "Menyerah, lihat jawaban").onclick = () => {
    if (!done) {
      mrun = 0;
      end(false, "Jawabannya " + ans + ".");
    }
  };
}
["Matematika", "Coding"].forEach((n) => {
  const b = el("button", $("subj"), n);
  if (n == sj) b.className = "on";
  b.onclick = () => {
    sj = n;
    [...$("subj").children].forEach((c) => c.classList.toggle("on", c == b));
    learn();
  };
});
learn();
/* harian */
function daily() {
  const k = new Date().toLocaleDateString("sv"),
    log = store("log") || {},
    t = log[k] || {};
  const h = $("hab");
  h.innerHTML = "";
  ["Tidur 7-9 jam", "Olahraga 30 menit", "Asah otak 20-30 menit", "Belajar hal sulit 30 menit"].forEach(
    (n, i) => {
      const l = el("label", h);
      l.style.display = "block";
      const c = el("input", l);
      c.type = "checkbox";
      c.checked = !!t[i];
      l.append(" " + n);
      c.onchange = () => {
        t[i] = c.checked;
        log[k] = t;
        store("log", log);
        daily();
      };
    },
  );
  const d = new Date();
  let s = 0;
  const has = (x) => Object.values(log[x.toLocaleDateString("sv")] || {}).some((v) => v);
  if (!has(d)) d.setDate(d.getDate() - 1);
  while (has(d)) {
    s++;
    d.setDate(d.getDate() - 1);
  }
  $("streak").textContent = "Beruntun: " + s + " hari";
  const f = (k, u) => (store(k) == null ? "–" : store(k) + u);
  $("best").innerText =
    "Sudoku sulit tercepat (tanpa bantuan): " +
    f("sudoku", " detik") +
    "\nKode tersedikit tebakan: " +
    f("kode", "") +
    "\nPola beruntun: " +
    f("pola", "") +
    "\nN-back tertinggi: " +
    f("nback", "") +
    "\nRotasi beruntun: " +
    f("rotasi", "") +
    "\nStroop level lulus: " +
    f("stroop", "") +
    "\nHanoi terbanyak: " +
    f("hanoi", " cakram") +
    "\nGeser 3×3 / 4×4 / 5×5: " +
    f("geser3", "") +
    " / " +
    f("geser4", "") +
    " / " +
    f("geser5", "") +
    " langkah";
}
