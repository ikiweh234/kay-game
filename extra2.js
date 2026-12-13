/* Contoh interaktif, XP dan pencapaian, sudoku harian, petunjuk teknik. */
(() => {
  const $ = (id) => document.getElementById(id);
  const mk = (tag, parent, text, cls) => {
    const e = document.createElement(tag);
    if (text != null) e.textContent = text;
    if (cls) e.className = cls;
    parent && parent.appendChild(e);
    return e;
  };
  const load = (k) => {
    try {
      return JSON.parse(localStorage.getItem('bl_' + k));
    } catch (e) {
      return null;
    }
  };
  const save = (k, v) => {
    try {
      localStorage.setItem('bl_' + k, JSON.stringify(v));
    } catch (e) {}
  };
  const day = (back = 0) => {
    const d = new Date();
    d.setDate(d.getDate() - back);
    return d.toLocaleDateString('sv');
  };

  /* contoh satu ronde */
  function example(id, build) {
    const s = $(id);
    if (!s) return;
    const d = mk('details', null, null, 'ex');
    s.querySelector('h2').after(d);
    mk('summary', d, 'Coba contoh dulu');
    const body = mk('div', d);
    const start = () => {
      body.textContent = '';
      build(body, start);
    };
    start();
  }
  function quiz(box, choices, right, yes, no) {
    const row = mk('div', box, null, 'row'),
      out = mk('p', box);
    out.setAttribute('role', 'status');
    choices.forEach(
      (c) =>
        (mk('button', row, c).onclick = () => {
          out.className = c === right ? 'good' : 'bad';
          out.textContent = c === right ? yes : no;
        }),
    );
  }
  example('kode', (b) => {
    mk('p', b, 'Kode rahasia: 4 0 7 2 9. Tebakanmu: 4 7 1 9 5. Apa hasilnya?');
    quiz(
      b,
      ['Tepat 1, Geser 2', 'Tepat 3, Geser 0', 'Tepat 2, Geser 1'],
      'Tepat 1, Geser 2',
      '4 ada di posisi yang benar (Tepat). 7 dan 9 ada di kode tetapi salah tempat (Geser). 1 dan 5 tidak ada.',
      'Bandingkan satu per satu: angka mana yang posisinya sama, dan mana yang hanya ada di kode?',
    );
  });
  example('pola', (b) => {
    mk('p', b, '3, 6, 12, 24, … angka berikutnya?');
    quiz(
      b,
      ['30', '36', '48'],
      '48',
      'Tiap angka dikali 2, jadi 24 × 2 = 48.',
      'Lihat hubungan dua angka berurutan: selisihnya 3, 6, 12. Selisih itu terus berlipat.',
    );
  });
  example('memori', (b, again) => {
    const seq = [0, 4, 0, 8, 4];
    let i = 0;
    mk(
      'p',
      b,
      'Contoh 2-back untuk posisi: apakah kotak sekarang sama dengan kotak 2 langkah lalu? Huruf atau suara diperiksa dengan cara yang sama.',
    );
    const info = mk('p', b),
      g = mk('div', b, null, 'ex-grid'),
      cells = [...Array(9)].map(() => mk('span', g)),
      row = mk('div', b, null, 'row'),
      out = mk('p', b);
    const show = () => {
      row.textContent = '';
      cells.forEach((c, k) => (c.className = k === seq[i] ? 'on' : ''));
      info.textContent = 'Langkah ' + (i + 1) + ' dari ' + seq.length + (i < 2 ? ': ingat dulu.' : '');
      if (i < 2)
        mk('button', row, 'Berikutnya').onclick = () => {
          i++;
          show();
        };
      else
        ['Sama', 'Beda'].forEach(
          (t) =>
            (mk('button', row, t).onclick = () => {
              const same = seq[i] === seq[i - 2],
                ok = (t === 'Sama') === same;
              out.className = ok ? 'good' : 'bad';
              out.textContent =
                (ok ? 'Benar. ' : 'Belum. ') + 'Dua langkah lalu kotaknya ' + (same ? 'sama.' : 'berbeda.');
              if (!ok) return;
              if (++i < seq.length) show();
              else {
                row.textContent = '';
                mk('button', row, 'Ulangi contoh').onclick = again;
              }
            }),
        );
    };
    show();
  });

  /* riwayat aktivitas diambil dari misi harian */
  function record() {
    const m = load('mission');
    if (!m || !m.n) return;
    const h = load('hist') || {};
    if (String(h[m.d]) !== String(m.n)) {
      h[m.d] = m.n;
      save('hist', h);
    }
  }
  record();
  setInterval(record, 2000);
  const open = mk('button', document.body, '★', 'set-btn stat-btn');
  open.setAttribute('aria-label', 'Kemajuan');
  const dlg = mk('dialog', document.body, null, 'set');
  open.onclick = () => {
    record();
    const h = load('hist') || {},
      sum = (d) => (h[d] || []).reduce((a, b) => a + b, 0),
      days = Object.keys(h).filter(sum),
      total = days.reduce((a, d) => a + sum(d), 0),
      xp = total * 10,
      level = Math.floor(Math.sqrt(xp / 100)) + 1;
    let streak = 0;
    for (let i = sum(day()) ? 0 : 1; sum(day(i)); i++) streak++;
    dlg.textContent = '';
    mk('h2', dlg, 'Level ' + level);
    mk(
      'p',
      dlg,
      xp + ' XP. ' + (level * level * 100 - xp) + ' XP lagi ke level ' + (level + 1) + '. Runtun ' + streak + ' hari.',
    );
    const top = Math.max(5, ...[...Array(14)].map((_, i) => sum(day(i)))),
      chart = mk('div', dlg, null, 'chart');
    chart.setAttribute('role', 'img');
    const vals = [];
    for (let i = 13; i >= 0; i--) {
      const v = sum(day(i));
      vals.push(v);
      mk('span', chart).style.height = (v / top) * 100 + '%';
    }
    chart.setAttribute('aria-label', 'Aksi latihan 14 hari terakhir: ' + vals.join(', '));
    mk('p', dlg, 'Aksi latihan, 14 hari terakhir (kanan = hari ini).', 'mute');
    const list = mk('ul', dlg);
    [
      ['Langkah pertama: 1 aksi', total >= 1],
      ['Rajin: 100 aksi', total >= 100],
      ['Tiga hari beruntun', streak >= 3],
      ['Seminggu beruntun', streak >= 7],
      ['Benteng utuh: 4 lantai dalam sehari', days.some((d) => h[d].every((n) => n >= 5))],
      ['Sudoku sulit selesai tanpa bantuan', load('sudoku') != null],
    ].forEach(([t, ok]) => mk('li', list, (ok ? '✓ ' : '○ ') + t, ok ? '' : 'mute'));
    window.blProgres && window.blProgres(dlg);
    mk('button', dlg, 'Tutup').onclick = () => dlg.close();
    dlg.showModal();
  };

  if (!$('shint')) return;
  const row = $('shint').parentNode,
    btn = (t, fn) => {
      const b = mk('button', row, t);
      b.type = 'button';
      b.onclick = fn;
    };
  /* puzzle harian: acak berbenih tanggal, sama untuk semua pemain */
  btn('Puzzle hari ini', () => {
    const utc = new Date().toISOString().slice(0, 10);
    let a = +utc.replace(/-/g, '');
    rnd = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    try {
      S = make(+$('slv').value);
    } finally {
      rnd = Math.random;
    }
    A = S.p.slice();
    N = A.map(() => new Set());
    ss = -1;
    done = lost = false;
    used = true;
    L = 3;
    t0 = Date.now();
    $('sd').style.visibility = '';
    sdraw();
    sm(
      'Puzzle ' +
        utc +
        ' (UTC). Semua pemain di tingkat ini mendapat soal yang sama. Waktunya tidak dihitung sebagai rekor.',
    );
  });
  /* petunjuk teknik: angka tunggal dan posisi tunggal */
  btn('Petunjuk teknik', () => {
    if (!S || done || $('sd').style.visibility) return;
    if (A.some((v, i) => v && v !== S.s[i])) return sm('Hapus dulu angka yang salah.', 'bad');
    const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9],
      cand = A.map((v, i) => (v ? [] : digits.filter((k) => !peers[i].some((j) => A[j] === k))));
    const pick = (i, text) => {
      ss = i;
      used = true;
      sdraw();
      sm('Baris ' + (Math.floor(i / 9) + 1) + ', kolom ' + ((i % 9) + 1) + ': ' + text);
    };
    let i = cand.findIndex((c) => c.length === 1);
    if (i >= 0)
      return pick(i, 'angka tunggal. Coret semua angka di baris, kolom, dan kotaknya; hanya satu yang tersisa.');
    for (const [name, at] of [
      ['baris', (u, k) => u * 9 + k],
      ['kolom', (u, k) => k * 9 + u],
      ['kotak', (u, k) => ((u / 3) | 0) * 27 + ((k / 3) | 0) * 9 + (u % 3) * 3 + (k % 3)],
    ])
      for (let u = 0; u < 9; u++)
        for (const n of digits) {
          const spots = digits.map((_, k) => at(u, k)).filter((x) => cand[x].includes(n));
          if (spots.length === 1)
            return pick(spots[0], 'posisi tunggal. Di ' + name + ' ini, angka ' + n + ' hanya bisa ditaruh di sini.');
        }
    const h = advancedHint(cand);
    if (h) return pick(h.i, 'isi ' + h.v + '. Coret kandidat lewat: ' + h.steps.join('; lalu ') + '.');
    sm('Perlu teknik yang lebih tinggi dari pasangan kandidat.');
  });
})();

/* jam catur */
(() => {
  const $ = (id) => document.getElementById(id);
  if (!$('cst')) return;
  const box = document.createElement('div');
  box.className = 'row';
  const sel = document.createElement('select');
  sel.setAttribute('aria-label', 'Jam catur');
  [
    [0, 'Tanpa jam'],
    [1, 'Jam 1 menit'],
    [3, 'Jam 3 menit'],
    [5, 'Jam 5 menit'],
    [10, 'Jam 10 menit'],
  ].forEach(([v, t]) => sel.add(new Option(t, v)));
  const out = document.createElement('span');
  box.append(sel, out);
  $('cst').before(box);
  let left,
    last = Date.now();
  const reset = () => {
    left = { w: sel.value * 60000, b: sel.value * 60000 };
    $('bd').style.pointerEvents = '';
  };
  sel.onchange = reset;
  reset();
  const f = (ms) => Math.floor(ms / 60000) + ':' + String(Math.floor(ms / 1000) % 60).padStart(2, '0');
  setInterval(() => {
    const now = Date.now(),
      dt = now - last;
    last = now;
    if (!+sel.value) {
      out.textContent = '';
      return;
    }
    if (!g.history().length) reset();
    else if (!g.game_over() && left.w > 0 && left.b > 0 && $('catur').classList.contains('on')) {
      const t = g.turn();
      if (t !== $('side').value) {
        out.textContent = 'Putih ' + f(left.w) + ' | Hitam ' + f(left.b);
        return;
      }
      left[t] = Math.max(0, left[t] - dt);
      if (!left[t]) {
        $('bd').style.pointerEvents = 'none';
        $('cst').textContent = 'Waktu ' + (t === 'w' ? 'putih' : 'hitam') + ' habis.';
      }
    }
    out.textContent = 'Putih ' + f(left.w) + ' | Hitam ' + f(left.b);
  }, 250);
})();

/* latihan taktik: skakmat satu langkah */
(() => {
  const host = document.getElementById('catur');
  if (!host || !window.Chess) return;
  const d = document.createElement('details');
  d.className = 'ex';
  d.innerHTML =
    '<summary>Latihan taktik: skakmat 1 langkah</summary><p></p><div class="board"></div><p role="status"></p><button type="button">Soal berikutnya</button>';
  host.append(d);
  const [, q, bd, out, next] = d.children;
  let n = 0,
    c,
    from;
  function draw() {
    bd.textContent = '';
    c.board().forEach((r, y) =>
      r.forEach((p, x) => {
        const sq = 'abcdefgh'[x] + (8 - y),
          b = document.createElement('div');
        b.className = 'sq ' + ((x + y) % 2 ? 'd' : 'l') + (sq === from ? ' sel' : '');
        if (p) {
          b.textContent = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }[p.type] + '\uFE0E';
          b.classList.add(p.color);
        }
        b.setAttribute('aria-label', sq);
        b.onclick = () => tap(sq);
        bd.append(b);
      }),
    );
  }
  function tap(sq) {
    if (c.game_over()) return;
    const p = c.get(sq);
    if (p && p.color === 'w') {
      from = sq;
      return draw();
    }
    if (!from || !c.move({ from, to: sq, promotion: 'q' })) return;
    from = null;
    const ok = c.in_checkmate();
    if (ok) document.dispatchEvent(new Event('bl:act'));
    out.className = ok ? 'good' : 'bad';
    out.textContent = ok ? 'Skakmat!' : 'Belum skakmat, coba lagi.';
    if (!ok) c.undo();
    draw();
  }
  function load() {
    c = new Chess(PUZZLES[n % PUZZLES.length]);
    from = null;
    out.textContent = '';
    q.textContent = 'Soal ' + ((n % PUZZLES.length) + 1) + ' dari ' + PUZZLES.length + '. Putih jalan.';
    draw();
  }
  next.onclick = () => {
    n++;
    load();
  };
  load();
})();
