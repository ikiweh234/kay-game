/* Tinjauan permainan: klasifikasi langkah (brilian sampai blunder), ikon di papan, dan panah analisis.
   Bagian atas (klasifikasi) murni dan bisa diuji di Node; bagian bawah memasang antarmuka. */
(() => {
  const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const NAMA = {
    brilliant: 'Brilian',
    best: 'Terbaik',
    excellent: 'Sangat bagus',
    good: 'Bagus',
    inacc: 'Kurang tepat',
    mistake: 'Kesalahan',
    blunder: 'Blunder',
  };
  const SIM = { brilliant: '!!', best: '★', inacc: '?!', mistake: '?', blunder: '??' };
  const WARNA = {
    brilliant: '#1baca6',
    best: '#81b64c',
    inacc: '#f7c631',
    mistake: '#ffa459',
    blunder: '#ca3431',
  };
  const BURUK = ['inacc', 'mistake', 'blunder'];
  /* peluang menang (0..100) dari skor centipawn */
  const wp = (cp) => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
  const cap = (m) => (m.captured ? VAL[m.captured] : 0);
  /* pengorbanan: setelah langkah m, dalam 3 ply (balasan lawan terburuk bagiku, lalu aku mengambil balik)
     materialku tetap turun minimal 2 poin pion */
  function sacrifice(fen, m) {
    const t = new Chess(fen),
      mv = t.move({ from: m.from, to: m.to, promotion: m.promotion });
    if (!mv) return false;
    const base = cap(mv),
      opp = t.moves({ verbose: true });
    if (!opp.length) return false;
    let worst = Infinity;
    for (const o of opp) {
      t.move({ from: o.from, to: o.to, promotion: o.promotion });
      let rec = 0;
      t.moves({ verbose: true }).forEach((r) => (rec = Math.max(rec, cap(r))));
      worst = Math.min(worst, base - cap(o) + rec);
      t.undo();
    }
    return worst <= -2;
  }
  /* p0 = posisi sebelum langkah, p1 = sesudahnya ({fen, v, best}); v dari sudut pandang pihak yang jalan */
  function classify(p0, p1, m) {
    const loss = Math.max(0, wp(p0.v) - wp(-p1.v)),
      isBest = !!p0.best && p0.best === m.from + m.to + (m.promotion || '');
    let cls =
      isBest || loss <= 0.5
        ? 'best'
        : loss <= 2
          ? 'excellent'
          : loss <= 5
            ? 'good'
            : loss <= 10
              ? 'inacc'
              : loss <= 20
                ? 'mistake'
                : 'blunder';
    if ((cls == 'best' || cls == 'excellent') && p0.v < 300 && -p1.v > -50 && sacrifice(p0.fen, m)) cls = 'brilliant';
    return { cls, loss };
  }
  /* akurasi perkiraan per langkah (rumus yang dipakai Lichess) */
  const acc = (loss) => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * loss) - 3.1669));
  (typeof window !== 'undefined' ? window : globalThis).BLReview = { wp, sacrifice, classify, acc, NAMA, BURUK };
  if (typeof document === 'undefined' || typeof $ !== 'function' || !$('bd')) return;

  /* ---------- panah dan ikon di papan ---------- */
  const NS = 'http://www.w3.org/2000/svg',
    svg = document.createElementNS(NS, 'svg'),
    box = $('catur'),
    COL = { g: '#6fbf4a', r: '#e04a4a' };
  svg.id = 'ov';
  svg.setAttribute('viewBox', '0 0 1 1');
  svg.setAttribute('aria-hidden', 'true');
  box.appendChild(svg);
  let arrows = [], // gambar pengguna: {a, b, c}; a == b berarti lingkaran
    hintA = null,
    drag = null,
    arm = false,
    swallow = false,
    key = '',
    RV = null; // tinjauan: {on, v, moves, pos, res, who}
  const is3 = () => use3 && !!window.pt3;
  const P = (s) => {
    if (is3()) return window.pt3(s);
    const f = s.charCodeAt(0) - 97,
      r = 8 - +s[1],
      fl = me == 'b';
    return { x: ((fl ? 7 - f : f) + 0.5) / 8, y: ((fl ? 7 - r : r) + 0.5) / 8, u: 1 / 8 };
  };
  const sqAt = (e) => {
    if (is3()) return window.sq3(e.clientX, e.clientY);
    const r = $('bd').getBoundingClientRect(),
      x = (e.clientX - r.left) / r.width,
      y = (e.clientY - r.top) / r.height;
    if (!(x >= 0 && x < 1 && y >= 0 && y < 1)) return null;
    let c = Math.floor(x * 8),
      w = Math.floor(y * 8);
    if (me == 'b') {
      c = 7 - c;
      w = 7 - w;
    }
    return 'abcdefgh'[c] + (8 - w);
  };
  const add = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach((k) => n.setAttribute(k, attrs[k]));
    (parent || svg).appendChild(n);
    return n;
  };
  function arrow(a, b, color, op) {
    const A = P(a),
      B = P(b),
      u = (A.u + B.u) / 2,
      dx = Math.abs(a.charCodeAt(0) - b.charCodeAt(0)),
      dy = Math.abs(a[1] - b[1]),
      pts = [A, B];
    /* langkah kuda digambar bentuk L */
    if (dx * dy == 2) pts.splice(1, 0, P(dx == 2 ? b[0] + a[1] : a[0] + b[1]));
    const T = pts[pts.length - 1],
      Q = pts[pts.length - 2],
      len = Math.hypot(T.x - Q.x, T.y - Q.y) || 1,
      d = [(T.x - Q.x) / len, (T.y - Q.y) / len],
      hl = 0.4 * u,
      hw = 0.32 * u,
      E = [T.x - d[0] * hl * 0.9, T.y - d[1] * hl * 0.9],
      g = add('g', { opacity: op });
    const line = pts.slice(0, -1).map((p) => p.x + ',' + p.y);
    line.push(E[0] + ',' + E[1]);
    add(
      'polyline',
      {
        points: line.join(' '),
        fill: 'none',
        stroke: color,
        'stroke-width': 0.17 * u,
        'stroke-linejoin': 'round',
      },
      g,
    );
    add(
      'polygon',
      {
        points: [
          T.x + ',' + T.y,
          T.x - d[0] * hl - d[1] * hw + ',' + (T.y - d[1] * hl + d[0] * hw),
          T.x - d[0] * hl + d[1] * hw + ',' + (T.y - d[1] * hl - d[0] * hw),
        ].join(' '),
        fill: color,
      },
      g,
    );
  }
  function ring(a, color, op) {
    const A = P(a);
    add('ellipse', {
      cx: A.x,
      cy: A.y,
      rx: 0.45 * A.u,
      ry: 0.45 * A.u,
      fill: 'none',
      stroke: color,
      'stroke-width': 0.07 * A.u,
      opacity: op,
    });
  }
  function badge(s, cls) {
    const A = P(s),
      r = 0.21 * A.u,
      cx = Math.min(1 - r, A.x + 0.3 * A.u),
      cy = Math.max(r, A.y - 0.3 * A.u),
      t = SIM[cls];
    add('circle', { cx, cy, r, fill: WARNA[cls], stroke: '#fff', 'stroke-width': 0.025 * A.u });
    const x = add('text', {
      x: cx,
      y: cy,
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
      'font-weight': 800,
      'font-family': 'system-ui,sans-serif',
      'font-size': r * (t.length > 1 ? 1.05 : 1.2),
      fill: cls == 'inacc' ? '#3a2e00' : '#fff',
    });
    x.textContent = t;
  }
  function ov() {
    const t = is3() ? $('c3') : $('bd');
    svg.innerHTML = '';
    if (!t.offsetWidth) {
      svg.style.display = 'none';
      return;
    }
    svg.style.cssText =
      'left:' + t.offsetLeft + 'px;top:' + t.offsetTop + 'px;width:' + t.offsetWidth + 'px;height:' + t.offsetHeight + 'px';
    const rv = RV && RV.on ? RV : null,
      cur = rv && rv.v ? rv.res[rv.v - 1] : null,
      mv = rv && rv.v ? rv.moves[rv.v - 1] : null,
      list = arrows.slice();
    if (drag) list.push({ a: drag.s, b: drag.to, c: drag.c, tmp: 1 });
    list.filter((x) => x.a == x.b).forEach((x) => ring(x.a, COL[x.c], x.tmp ? 0.5 : 0.85));
    const best = cur && BURUK.includes(cur.cls) && rv.pos[rv.v - 1].best;
    if (best) arrow(best.slice(0, 2), best.slice(2, 4), COL.g, 0.85);
    else if (hintA && !rv) arrow(hintA.from, hintA.to, COL.g, 0.85);
    list.filter((x) => x.a != x.b).forEach((x) => arrow(x.a, x.b, COL[x.c], x.tmp ? 0.5 : 0.85));
    if (cur && SIM[cur.cls]) badge(mv.to, cur.cls);
  }
  /* gambar dengan klik kanan + seret; atau mode panah (untuk layar sentuh) */
  function bind(t) {
    t.addEventListener('contextmenu', (e) => e.preventDefault());
    t.addEventListener(
      'pointerdown',
      (e) => {
        const mine = e.button == 2 || (arm && e.button == 0);
        swallow = mine && e.button == 0;
        if (!mine) {
          if (e.button == 0 && arrows.length) {
            arrows = [];
            ov();
          }
          return;
        }
        const s = sqAt(e);
        if (!s) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        drag = { s, to: s, c: e.shiftKey ? 'r' : 'g' };
        try {
          t.setPointerCapture(e.pointerId);
        } catch (_) {}
        ov();
      },
      true,
    );
    t.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const s = sqAt(e);
      if (s && s != drag.to) {
        drag.to = s;
        ov();
      }
    });
    t.addEventListener('pointerup', () => {
      if (!drag) return;
      const { s, to, c } = drag,
        i = arrows.findIndex((x) => x.a == s && x.b == to);
      drag = null;
      if (i < 0) arrows.push({ a: s, b: to, c });
      else if (arrows[i].c == c) arrows.splice(i, 1);
      else arrows[i].c = c;
      ov();
    });
    t.addEventListener('pointercancel', () => {
      drag = null;
      ov();
    });
    t.addEventListener(
      'click',
      (e) => {
        if (!swallow) return;
        swallow = false;
        e.stopImmediatePropagation();
        e.preventDefault();
      },
      true,
    );
  }
  bind($('bd'));
  bind($('c3'));
  $('arw').onclick = () => {
    arm = !arm;
    box.classList.toggle('arm', arm);
    $('arw').textContent = 'Mode panah: ' + (arm ? 'hidup' : 'mati');
    $('arw').setAttribute('aria-pressed', arm);
  };
  $('arwc').onclick = () => {
    arrows = [];
    hintA = null;
    ov();
  };
  document.addEventListener('bl:hint', (e) => {
    hintA = e.detail;
    ov();
  });
  document.addEventListener('bl:paint3', ov);
  addEventListener('resize', ov);
  if (window.ResizeObserver) new ResizeObserver(ov).observe($('bd'));

  /* render: saat tinjauan aktif, papan menampilkan posisi tinjauan, bukan permainan aktif */
  const oldRender = render;
  render = (click) => {
    if (RV && RV.on) {
      pick = () => {};
      $('bd').style.display = use3 ? 'none' : '';
      $('c3').style.display = use3 ? '' : 'none';
      const gm = new Chess(RV.pos[RV.v].fen),
        mv = RV.v ? RV.moves[RV.v - 1] : null;
      use3 ? draw3(gm, null, mv) : draw($('bd'), gm, me == 'b', null, mv, () => {});
    } else oldRender(click);
    const k = RV && RV.on ? 'r' + RV.v : g.fen();
    if (k != key) {
      key = k;
      arrows = [];
      hintA = null;
    }
    ov();
  };

  /* ---------- panel tinjauan ---------- */
  const out = $('anr'),
    stat = (d, side) => {
      const n = {},
        l = [];
      d.moves.forEach((m, k) => {
        if (m.color != side) return;
        n[d.res[k].cls] = (n[d.res[k].cls] || 0) + 1;
        l.push(acc(d.res[k].loss));
      });
      return { n, a: l.length ? l.reduce((x, y) => x + y, 0) / l.length : null };
    };
  function exit() {
    if (!RV) return;
    const was = RV.on;
    RV.on = false;
    if (was) cdraw();
    setCap();
  }
  function setCap() {
    const c = $('rvl');
    if (!c || !RV) return;
    if (!RV.on || !RV.v) {
      c.textContent = RV.on ? 'Posisi awal.' : 'Tinjauan ditutup. Pilih langkah untuk membukanya lagi.';
      return;
    }
    const k = RV.v - 1,
      m = RV.moves[k],
      r = RV.res[k];
    let t = 'Langkah ' + ((k >> 1) + 1) + (m.color == 'w' ? ' (putih): ' : ' (hitam): ') + m.san + '. ' + NAMA[r.cls] + '.';
    const b = RV.pos[k].best;
    if (BURUK.includes(r.cls) && b) {
      const x = new Chess(RV.pos[k].fen).move({ from: b.slice(0, 2), to: b.slice(2, 4), promotion: b[4] || 'q' });
      t += ' Lebih baik: ' + (x ? x.san : b) + ' (panah hijau).';
    }
    c.textContent = t;
  }
  function go(v) {
    RV.v = Math.max(0, Math.min(RV.moves.length, v));
    RV.on = true;
    sel = null;
    cdraw();
    setCap();
    out.querySelectorAll('.rvc').forEach((c, i) => c.classList.toggle('on', i == RV.v - 1));
  }
  document.addEventListener('bl:review', (e) => {
    RV = Object.assign({ on: false, v: 0 }, e.detail);
    const d = RV,
      p = el('div', out),
      me_ = stat(d, d.who),
      op = stat(d, d.who == 'w' ? 'b' : 'w');
    p.className = 'rvp';
    const sum = el('p', p);
    sum.textContent =
      'Akurasi perkiraan: kamu ' +
      (me_.a == null ? '-' : Math.round(me_.a) + '%') +
      ', lawan ' +
      (op.a == null ? '-' : Math.round(op.a) + '%') +
      '. Langkahmu: ' +
      Object.keys(NAMA)
        .filter((c) => me_.n[c])
        .map((c) => NAMA[c].toLowerCase() + ' ' + me_.n[c])
        .join(', ') +
      '.';
    const nav = el('div', p);
    nav.className = 'row';
    [
      ['⏮', 'Awal', () => go(0)],
      ['◀', 'Langkah sebelumnya', () => go((RV.on ? RV.v : RV.moves.length + 1) - 1)],
      ['▶', 'Langkah berikutnya', () => go(RV.on ? RV.v + 1 : 1)],
      ['⏭', 'Akhir', () => go(RV.moves.length)],
      ['Kembali ke permainan', '', exit],
    ].forEach(([t, l, f]) => {
      const b = el('button', nav, t);
      if (l) b.setAttribute('aria-label', l);
      b.onclick = f;
    });
    const cap_ = el('p', p);
    cap_.id = 'rvl';
    cap_.className = 'mute';
    cap_.textContent = 'Pilih langkah di bawah atau pakai ◀ ▶ (juga tombol panah keyboard). Ikon muncul di papan.';
    const ls = el('div', p);
    ls.className = 'rvs';
    d.moves.forEach((m, k) => {
      const c = el('button', ls, (m.color == 'w' ? ((k >> 1) + 1) + '. ' : '') + m.san);
      c.className = 'rvc';
      c.onclick = () => go(k + 1);
      if (SIM[d.res[k].cls]) {
        const s = el('i', c, SIM[d.res[k].cls]);
        s.style.background = WARNA[d.res[k].cls];
        s.style.color = d.res[k].cls == 'inacc' ? '#3a2e00' : '#fff';
      }
    });
  });
  const drop = () => {
    exit();
    RV = null;
    const p = out.querySelector('.rvp');
    if (p) p.remove();
  };
  ['new', 'undo', 'ana'].forEach((i) => $(i).addEventListener('click', drop));
  $('side').addEventListener('change', drop);
  $('hint').addEventListener('click', exit);
  document.addEventListener('keydown', (e) => {
    if (!RV || !RV.on || /INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
    if (e.key == 'ArrowLeft') go(RV.v - 1);
    else if (e.key == 'ArrowRight') go(RV.v + 1);
    else return;
    e.preventDefault();
  });
})();
