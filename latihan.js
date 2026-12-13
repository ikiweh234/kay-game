/* Dua latihan baru: Hitung balok dan tampak (ruang), Fokus: Go/No-Go dan Flanker. Memakai window.rotasiLib dari games.js. */
(() => {
  const { svg, rad, mix, rnd, faces, YAW, PIT, act } = window.rotasiLib;
  const sel = (p, opts, key, def) => {
    const s = el('select', p);
    opts.forEach((t, i) => (el('option', s, t).value = i));
    const v = store(key);
    s.value = v != null && v < opts.length ? v : def;
    s.addEventListener('change', () => store(key, +s.value));
    return s;
  };
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const dayStat = (key, rec) => {
    const S = store('fstat') || {};
    (S[key] = S[key] || []).push(rec);
    S[key] = S[key].slice(-20);
    store('fstat', S);
    return S[key];
  };

  /* ===== hitung balok, tampak atas, tampak depan ===== */
  const BL = [
      [3, 3],
      [4, 4],
      [5, 4],
    ],
    MD = ['Hitung seluruh balok', 'Tampak atas', 'Tampak depan'];
  const sec = $('balok'),
    row = el('div', sec);
  row.className = 'row';
  const bm = sel(row, MD, 'bkm', 0),
    bl = sel(
      row,
      BL.map(([g, h], i) => `Level ${i + 1}: ${g}×${g}, tinggi sampai ${h}`),
      'bkl',
      0,
    );
  const note = el(
    'p',
    sec,
    'Sisi depan struktur adalah sisi yang menghadap kanan-bawah pada gambar, dan sisi kiri menghadap kiri-bawah. Tampak atas: bagian depan ada di bawah. Tampak depan: kiri ke kanan sama seperti gambar. Keyboard: tombol 1 sampai 4.',
  );
  note.className = 'mute';
  const fig = el('div', sec);
  fig.id = 'bkf';
  const qt = el('p', sec);
  qt.style.fontWeight = '700';
  const opt = el('div', sec);
  opt.id = 'bko';
  const msg = el('p', sec);
  msg.setAttribute('role', 'status');
  msg.style.whiteSpace = 'pre-line';
  const nx = el('button', sec, 'Soal berikutnya');
  nx.className = 'pri';
  const sti = el('p', sec);
  sti.className = 'mute';
  let run = 0;
  const mat = (M) =>
    `<svg viewBox="0 0 ${M[0].length * 10} ${M.length * 10}" aria-hidden="true">${M.map((r, i) =>
      r
        .map(
          (v, j) =>
            `<rect x="${j * 10}" y="${i * 10}" width="10" height="10" fill="${v ? '#e5ac45' : 'none'}" stroke="#7a5a1a" stroke-width=".6"/>`,
        )
        .join(''),
    ).join('')}</svg>`;
  const flipH = (M) => M.map((r) => r.slice().reverse()),
    flipV = (M) => M.slice().reverse(),
    tr = (M) => M[0].map((_, j) => M.map((r) => r[j])),
    key = (M) => M.map((r) => r.join('')).join('/');
  const bstat = () => {
    const s = (store('bstat') || {})[bm.value + '_' + bl.value];
    sti.textContent = s
      ? `${MD[+bm.value]}, level ${+bl.value + 1}: ${s[1]} benar dari ${s[0]} (${Math.round((s[1] / s[0]) * 100)}%).`
      : '';
  };
  const brec = (ok) => {
    const a = store('bstat') || {},
      k = bm.value + '_' + bl.value,
      s = a[k] || [0, 0];
    s[0]++;
    if (ok) s[1]++;
    a[k] = s;
    store('bstat', a);
    bstat();
  };
  function bnew() {
    const [g, H] = BL[+bl.value],
      md = +bm.value;
    for (;;) {
      const h = [...Array(g)].map(() => [...Array(g)].map(() => rnd(H + 1))),
        flat = h.flat(),
        tot = sum(flat);
      if (tot < g * g || flat.filter((x) => x).length < g * g * 0.6 || Math.max(...flat) < 2) continue;
      const s = [];
      h.forEach((c, x) =>
        c.forEach((n, z) => {
          for (let y = 0; y < n; y++) s.push([x, y, z]);
        }),
      );
      const hf = h.map((c) => Math.max(...c)),
        hs = [...Array(g)].map((_, z) => Math.max(...h.map((c) => c[z]))),
        sil = (hh) => [...Array(H)].map((_, r) => hh.map((v) => +(v >= H - r))),
        top = [...Array(g)].map((_, z) => h.map((c) => +(c[z] > 0))),
        front = sil(hf),
        side = sil(hs);
      const mut = (hh) => {
        const c = hh.slice(),
          i = rnd(g);
        c[i] = Math.max(0, Math.min(H, c[i] + (c[i] > 0 && Math.random() < 0.5 ? -1 : 1)));
        return c;
      };
      let right, cands, opts;
      if (md == 0) {
        const vis = new Set(faces(s, YAW, PIT).map((f) => f.ci)).size;
        opts = [...new Set([tot, vis, tot + 1, tot - 1, tot + 2, tot - 2, tot + 3].filter((n) => n > 0))];
        if (!opts.includes(tot) || opts.length < 4) continue;
        const d = mix(opts.filter((n) => n != tot));
        opts = mix([
          tot,
          ...(opts.includes(vis) && vis != tot ? [vis, ...d.filter((n) => n != vis)] : d).slice(0, 3),
        ]).map((n) => ({ ok: n == tot, html: String(n), n }));
        qt.textContent = 'Berapa jumlah seluruh balok, termasuk yang tersembunyi?';
      } else {
        right = md == 1 ? top : front;
        cands =
          md == 1
            ? [flipH(top), flipV(top), tr(top), top.map((r, i) => (i == 0 ? r.map((v) => 1 - v) : r))]
            : [flipH(front), side, flipH(side), sil(mut(hf))];
        const seen = new Set([key(right)]),
          wrong = mix(cands).filter((m) => !seen.has(key(m)) && seen.add(key(m)));
        if (wrong.length < 3) continue;
        opts = mix([{ ok: true, m: right }, ...wrong.slice(0, 3).map((m) => ({ ok: false, m }))]).map((o) => ({
          ok: o.ok,
          html: mat(o.m),
        }));
        qt.textContent = md == 1 ? 'Manakah tampak atas struktur ini?' : 'Manakah tampak depan struktur ini?';
      }
      fig.innerHTML = svg(s, rad(s));
      fig.setAttribute('role', 'img');
      fig.setAttribute('aria-label', `Struktur balok ${g} kali ${g}`);
      opt.innerHTML = '';
      opt.className = md == 0 ? 'num' : '';
      msg.textContent = '';
      msg.className = '';
      nx.style.display = 'none';
      let done = false;
      opts.forEach((o, i) => {
        const b = el('button', opt);
        b.innerHTML = o.html;
        b.setAttribute('aria-label', 'Pilihan ' + (i + 1) + (md == 0 ? ': ' + o.n : ''));
        if (md) b.className = 'shape';
        b.onclick = () => {
          if (done) return;
          done = true;
          [...opt.children].forEach((x, j) => x.classList.add(opts[j].ok ? 'benar' : 'redup'));
          const grid = [...Array(g)].map((_, z) => h.map((c) => c[z]).join(' ')).join('\n');
          if (o.ok) {
            run++;
            best('balok', run);
          } else run = 0;
          brec(o.ok);
          msg.className = o.ok ? 'good' : 'bad';
          msg.textContent =
            (o.ok ? 'Benar. Beruntun: ' + run : 'Belum tepat.') +
            (md == 0
              ? ` Total ${tot} balok, terlihat dari luar hanya ${new Set(faces(s, YAW, PIT).map((f) => f.ci)).size}.`
              : '') +
            '\nTinggi tiap kolom (baris dari belakang ke depan, kolom dari kiri ke kanan):\n' +
            grid;
          if (o.ok && run % 5 == 0 && +bl.value < BL.length - 1) {
            bl.value = +bl.value + 1;
            store('bkl', +bl.value);
            msg.textContent = 'Naik ke level ' + (+bl.value + 1) + '! ' + msg.textContent;
          }
          nx.style.display = '';
          if (o.ok) act();
        };
      });
      bstat();
      return;
    }
  }
  nx.onclick = bnew;
  bm.onchange = bl.onchange = () => {
    store('bkm', +bm.value);
    store('bkl', +bl.value);
    run = 0;
    bnew();
  };
  addEventListener('keydown', (e) => {
    if (!sec.classList.contains('on') || !/^[1-4]$/.test(e.key) || e.target.tagName == 'SELECT') return;
    const b = opt.children[e.key - 1];
    if (b) b.click();
  });
  bnew();

  /* ===== fokus: Go/No-Go dan Flanker ===== */
  const fs = $('fokus'),
    fr = el('div', fs);
  fr.className = 'row';
  const fm = sel(fr, ['Go / No-Go', 'Flanker (arah panah)'], 'fkm', 0),
    fl = sel(fr, ['Level 1: santai', 'Level 2: sedang', 'Level 3: cepat'], 'fkl', 0),
    fgo = el('button', fr, 'Mulai');
  fgo.className = 'pri';
  const desc = el('p', fs);
  desc.className = 'mute';
  const fz = el('div', fs);
  fz.id = 'fkz';
  const fb = el('div', fs);
  fb.className = 'row';
  fb.id = 'fkb';
  const fmsg = el('p', fs);
  fmsg.setAttribute('role', 'status');
  const finfo = el('p', fs);
  finfo.className = 'mute';
  const GN = [
      { ms: 1000, n: 40 },
      { ms: 800, n: 40 },
      { ms: 620, n: 40 },
    ],
    FL = [
      { ms: 3000, n: 30, neu: 0 },
      { ms: 2000, n: 30, neu: 0 },
      { ms: 1400, n: 30, neu: 1 },
    ];
  let F = null;
  const clr = () => {
    if (F) {
      clearTimeout(F.t);
      clearTimeout(F.t2);
    }
  };
  const buttons = () => {
    fb.innerHTML = '';
    desc.textContent =
      +fm.value == 0
        ? 'Ketuk TAP (atau tekan spasi) hanya saat muncul lingkaran hijau bertuliskan TAP. Jangan ketuk saat muncul kotak merah bertuliskan JANGAN. 40 percobaan.'
        : 'Panah di tengah menunjukkan arah jawabanmu. Abaikan panah di sampingnya. Tekan tombol atau panah kiri dan kanan di keyboard. 30 percobaan.';
    if (+fm.value == 0) el('button', fb, 'TAP').onclick = gnTap;
    else {
      el('button', fb, '◀ Kiri').onclick = () => flAns('←');
      el('button', fb, 'Kanan ▶').onclick = () => flAns('→');
    }
    [...fb.children].forEach((b) => b.classList.add('pri'));
  };
  const fshow = () => {
    const h = (store('fstat') || {})[fm.value + '_' + fl.value] || [];
    if (!h.length) {
      finfo.textContent = '';
      return;
    }
    const r = h.slice(-5);
    finfo.textContent =
      `${h.length} putaran tercatat di level ini. Rata-rata akurasi ${r.length} terakhir: ${Math.round(sum(r.map((x) => x.a)) / r.length)}%.` +
      (+fm.value == 1 && r.some((x) => x.eff != null)
        ? ` Efek konflik terakhir: ${r.filter((x) => x.eff != null).pop().eff} ms (makin kecil makin baik).`
        : '');
  };
  function fstop(m) {
    clr();
    F = null;
    fz.textContent = '–';
    fz.className = '';
    fgo.textContent = 'Mulai';
    fmsg.textContent = m || '';
    buttons();
    fshow();
  }
  const guard = () => {
    if (!fs.classList.contains('on')) {
      fstop('Dihentikan karena pindah halaman.');
      return false;
    }
    return true;
  };
  const avg = (a) => (a.length ? Math.round(sum(a) / a.length) : null);
  function fend() {
    const k = fm.value + '_' + fl.value;
    let a, m;
    if (F.mode == 0) {
      a = Math.round(((F.hit + F.cr) / F.cfg.n) * 100);
      const rt = avg(F.rt);
      m = `Tepat ${F.hit}, terlewat ${F.miss}, salah ketuk ${F.fa}, benar menahan ${F.cr}. Akurasi ${a}%. Rata-rata reaksi ${rt == null ? '–' : rt + ' ms'}.`;
      dayStat(k, { a, rt, d: Date.now() });
      best('fgn', a);
      if (a >= 70) act(2);
    } else {
      a = Math.round((F.ok / F.cfg.n) * 100);
      const c = avg(F.rts.con),
        i = avg(F.rts.inc),
        eff = c != null && i != null ? i - c : null;
      m =
        `Benar ${F.ok} dari ${F.cfg.n} (${a}%). Reaksi searah ${c == null ? '–' : c + ' ms'}, berlawanan ${i == null ? '–' : i + ' ms'}.` +
        (eff != null ? ` Efek konflik ${eff} ms.` : '');
      dayStat(k, { a, rt: avg([...F.rts.con, ...F.rts.inc, ...F.rts.neu]), eff, d: Date.now() });
      best('ffl', a);
      if (a >= 70) act(2);
    }
    fstop(m);
  }
  /* go/no-go */
  function gnTrial() {
    if (!F || !guard()) return;
    if (F.i == F.cfg.n) return fend();
    F.i++;
    const go = Math.random() < 0.7;
    F.go = go;
    F.resp = false;
    F.shown = true;
    F.t0 = performance.now();
    fz.className = go ? 'go' : 'nogo';
    fz.textContent = go ? 'TAP' : 'JANGAN';
    F.t = setTimeout(() => {
      F.shown = false;
      if (go) {
        if (!F.resp) {
          F.miss++;
          fmsg.textContent = 'Terlewat.';
        }
      } else if (!F.resp) F.cr++;
      fz.className = '';
      fz.textContent = '';
      F.t2 = setTimeout(gnTrial, 350 + rnd(250));
    }, F.cfg.ms);
  }
  function gnTap() {
    if (!F || F.mode != 0 || !F.shown || F.resp) return;
    F.resp = true;
    if (F.go) {
      F.hit++;
      F.rt.push(performance.now() - F.t0);
      fmsg.textContent = 'Tepat.';
    } else {
      F.fa++;
      fmsg.textContent = 'Jangan ketuk untuk kotak merah!';
    }
  }
  /* flanker */
  function flTrial() {
    if (!F || !guard()) return;
    if (F.i == F.cfg.n) return fend();
    F.i++;
    const dir = Math.random() < 0.5 ? '←' : '→',
      opp = dir == '←' ? '→' : '←',
      types = F.cfg.neu ? ['con', 'inc', 'neu'] : ['con', 'inc'],
      ty = types[rnd(types.length)],
      side = ty == 'con' ? dir : ty == 'inc' ? opp : '–';
    F.dir = dir;
    F.ty = ty;
    F.wait = false;
    fz.className = 'fl';
    fz.textContent = [side, side, dir, side, side].join(' ');
    F.t0 = performance.now();
    F.t = setTimeout(() => {
      F.wait = true;
      F.err++;
      fmsg.textContent = 'Waktu habis.';
      F.t2 = setTimeout(flTrial, 350);
    }, F.cfg.ms);
  }
  function flAns(d) {
    if (!F || F.mode != 1 || F.wait) return;
    F.wait = true;
    clearTimeout(F.t);
    const rt = performance.now() - F.t0;
    if (d == F.dir) {
      F.ok++;
      F.rts[F.ty].push(rt);
      fmsg.textContent = 'Benar.';
    } else {
      F.err++;
      fmsg.textContent = 'Salah.';
    }
    F.t2 = setTimeout(flTrial, 300);
  }
  fgo.onclick = () => {
    if (F) return fstop('Dihentikan.');
    const mode = +fm.value;
    F =
      mode == 0
        ? { mode, cfg: GN[+fl.value], i: 0, hit: 0, miss: 0, fa: 0, cr: 0, rt: [] }
        : { mode, cfg: FL[+fl.value], i: 0, ok: 0, err: 0, rts: { con: [], inc: [], neu: [] } };
    fgo.textContent = 'Berhenti';
    fmsg.textContent = '';
    (mode == 0 ? gnTrial : flTrial)();
  };
  fm.addEventListener('change', () => fstop());
  fl.addEventListener('change', () => fstop());
  addEventListener('keydown', (e) => {
    if (!F || !fs.classList.contains('on') || e.target.tagName == 'SELECT') return;
    if (F.mode == 0 && (e.key == ' ' || e.key == 'Enter')) {
      e.preventDefault();
      gnTap();
    }
    if (F.mode == 1 && (e.key == 'ArrowLeft' || e.key == 'ArrowRight')) {
      e.preventDefault();
      flAns(e.key == 'ArrowLeft' ? '←' : '→');
    }
  });
  fstop();
})();
