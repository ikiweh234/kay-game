(() => {
  const act = (w = 1) => document.dispatchEvent(new CustomEvent('bl:act', { detail: { w } })),
    rnd = (n) => (Math.random() * n) | 0,
    mix = (a) => {
      a = a.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = rnd(i + 1);
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
  const levels = (id, names) => {
    const s = $(id);
    names.forEach((n, i) => (el('option', s, 'Level ' + (i + 1) + ': ' + n).value = i));
    const v = store(id);
    if (v != null && v < names.length) s.value = v;
    s.addEventListener('change', () => store(id, +s.value));
    return s;
  };
  const up = (id) => {
    const s = $(id);
    if (+s.value < s.options.length - 1) {
      s.value = +s.value + 1;
      store(id, +s.value);
    }
  };

  /* ===== rotasi balok 3D ===== */
  const rx = ([x, y, z]) => [x, -z, y],
    ry = ([x, y, z]) => [z, y, -x],
    rz = ([x, y, z]) => [-y, x, z];
  const ROT = (() => {
    const seen = new Map(),
      q = [(c) => c];
    const probe = (f) => f([1, 2, 3]).join();
    seen.set(probe(q[0]), q[0]);
    while (q.length) {
      const f = q.shift();
      for (const r of [rx, ry, rz]) {
        const h = (c) => r(f(c)),
          k = probe(h);
        if (!seen.has(k)) {
          seen.set(k, h);
          q.push(h);
        }
      }
    }
    return [...seen.values()];
  })();
  const norm = (s) => {
    const m = [0, 1, 2].map((i) => Math.min(...s.map((c) => c[i])));
    return s.map((c) => c.map((v, i) => v - m[i]));
  };
  const desc = (s) => {
    const n = norm(s),
      H = Math.max(...n.map((c) => c[1])) + 1,
      o = [];
    for (let y = 0; y < H; y++) {
      const L = n
        .filter((c) => c[1] == y)
        .map((c) => '(' + c[0] + ',' + c[2] + ')')
        .join(' ');
      o.push('lapisan ' + (y + 1) + (y ? '' : ' (paling bawah)') + ': ' + (L || 'kosong'));
    }
    return n.length + ' balok. Koordinat (x,z) per lapisan dari bawah, ' + o.join('; ');
  };
  const key = (s) =>
    norm(s)
      .map((c) => c.join(''))
      .sort()
      .join('|');
  const canon = (s) => ROT.map((r) => key(s.map(r))).sort()[0];
  const AX = [rx, ry, rz],
    pw = (f, k) => (c) => {
      for (let i = 0; i < k; i++) c = f(c);
      return c;
    },
    AXROT = () => {
      const f = AX[rnd(3)];
      return [1, 2, 3].map((k) => pw(f, k));
    };
  const DIR = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ];
  const has = (s, p) => s.some((c) => c[0] == p[0] && c[1] == p[1] && c[2] == p[2]),
    add = (a, b) => a.map((v, i) => v + b[i]);
  function grow(n) {
    const s = [[0, 0, 0]];
    while (s.length < n) {
      const p = add(s[rnd(s.length)], DIR[rnd(6)]);
      if (!has(s, p)) s.push(p);
    }
    return s;
  }
  const connected = (s) => {
    const seen = [s[0]];
    for (let i = 0; i < seen.length; i++)
      for (const d of DIR) {
        const p = add(seen[i], d);
        if (has(s, p) && !has(seen, p)) seen.push(p);
      }
    return seen.length == s.length;
  };
  function mutate(s) {
    for (let t = 0; t < 200; t++) {
      const o = s.slice();
      o.splice(rnd(o.length), 1);
      const p = add(o[rnd(o.length)], DIR[rnd(6)]);
      if (has(s, p)) continue;
      o.push(p);
      if (connected(o)) return o;
    }
    return null;
  }
  /* gambar: proyeksi sisi yang terlihat */
  function view(yaw, pitch) {
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cp = Math.cos(pitch),
      sp = Math.sin(pitch);
    return ([x, y, z]) => {
      const X = x * cy + z * sy,
        Z = -x * sy + z * cy;
      return [X, y * cp - Z * sp, y * sp + Z * cp];
    };
  }
  function faces(s, yaw, pitch) {
    const V = view(yaw, pitch),
      m = [0, 1, 2].map((i) => (Math.min(...s.map((c) => c[i])) + Math.max(...s.map((c) => c[i]))) / 2),
      out = [];
    s.forEach((c, ci) =>
      DIR.forEach((d) => {
        if (has(s, add(c, d))) return;
        const n = V(d);
        if (n[2] <= 0.01) return;
        const a = d.findIndex((v) => v),
          u = (a + 1) % 3,
          w = (a + 2) % 3;
        const pts = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([i, j]) => {
          const p = c.map((v, k) => v - m[k]);
          p[a] += d[a] / 2;
          p[u] += i / 2;
          p[w] += j / 2;
          return V(p);
        });
        out.push({
          ci,
          pts,
          z: pts.reduce((t, p) => t + p[2], 0) / 4,
          fill: a == 1 ? '#f6d58e' : a == 0 ? '#e5ac45' : '#a87526',
        });
      }),
    );
    return out.sort((a, b) => a.z - b.z);
  }
  const YAW = 0.65,
    PIT = 0.55;
  const rad = (s) => {
    const m = [0, 1, 2].map((i) => (Math.min(...s.map((c) => c[i])) + Math.max(...s.map((c) => c[i]))) / 2);
    return Math.max(...s.map((c) => Math.hypot(...c.map((v, i) => v - m[i])))) + 0.9;
  };
  const svg = (s, R, yaw = YAW, pit = PIT) =>
    `<svg viewBox="${-R} ${-R} ${2 * R} ${2 * R}" aria-hidden="true">${faces(s, yaw, pit)
      .map(
        (f) =>
          `<polygon points="${f.pts.map((p) => p[0].toFixed(3) + ',' + (-p[1]).toFixed(3)).join(' ')}" fill="${f.fill}" stroke="#2a1b04" stroke-width=".07" stroke-linejoin="round"/>`,
      )
      .join('')}</svg>`;
  /* semua balok harus terlihat supaya gambarnya tidak menipu */
  const clear = (s) => new Set(faces(s, YAW, PIT).map((f) => f.ci)).size == s.length && Math.max(...norm(s).flat()) < 6;
  function pose(s, rots, not) {
    for (const r of mix(rots)) {
      const t = norm(s.map(r));
      if (clear(t) && key(t) != not) return t;
    }
    return null;
  }
  const LV = [
    { n: 4, d: '4 balok, putar satu sumbu' },
    { n: 6, d: '6 balok' },
    { n: 8, d: '8 balok' },
    { n: 10, d: '10 balok' },
  ];
  function round(lv) {
    const { n } = LV[lv];
    for (;;) {
      const base = norm(grow(n));
      const mirror = base.map(([x, y, z]) => [-x, y, z]);
      if (!clear(base) || canon(mirror) == canon(base)) continue;
      const rots = lv == 0 ? AXROT() : ROT;
      const good = pose(base, rots, key(base));
      if (!good) continue;
      const used = new Set([canon(base)]),
        opts = [{ s: good, ok: true, why: 'benar' }],
        wantMir = Math.random() < 0.65;
      for (let t = 0; t < 300 && opts.length < 4; t++) {
        const mir = wantMir && opts.length == 1;
        let c = mir ? mirror : mutate(t % 2 ? base : mirror);
        if (!c || used.has(canon(c))) continue;
        const p = pose(c, rots);
        if (!p) continue;
        used.add(canon(c));
        opts.push({ s: p, ok: false, why: mir ? 'cermin' : 'bentuk lain' });
      }
      if (opts.length == 4) return { base, opts: mix(opts) };
    }
  }
  window.rotasiTest = { round, canon };
  const rl = levels(
    'rlv',
    LV.map((l) => l.d),
  );
  let run = 0,
    ok10 = 0;
  function spin(node, s, R) {
    let d = null,
      y = YAW,
      p = PIT;
    node.onpointerdown = (e) => {
      d = [e.clientX, e.clientY, y, p];
      node.setPointerCapture(e.pointerId);
    };
    node.onpointermove = (e) => {
      if (!d) return;
      y = d[2] + (e.clientX - d[0]) * 0.015;
      p = Math.max(-1.4, Math.min(1.4, d[3] + (e.clientY - d[1]) * 0.015));
      node.innerHTML = svg(s, R, y, p);
    };
    node.onpointerup = node.onpointercancel = () => (d = null);
    node.tabIndex = 0;
    node.onkeydown = (e) => {
      const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!k) return;
      e.preventDefault();
      y += k[0] * 0.2;
      p = Math.max(-1.4, Math.min(1.4, p + k[1] * 0.2));
      node.innerHTML = svg(s, R, y, p);
    };
    node.classList.add('spin');
  }
  const rrow = rl.parentNode,
    rtl = el('label', rrow),
    rtc = el('input', rtl);
  rtc.type = 'checkbox';
  rtc.checked = !!store('rtm');
  rtl.append(' Batas waktu 30 detik');
  rtc.onchange = () => {
    store('rtm', rtc.checked);
    rnew();
  };
  const rkb = document.createElement('p');
  rkb.className = 'mute';
  rkb.textContent =
    'Keyboard: tombol 1 sampai 4 memilih jawaban. Tekan Tab ke gambar target lalu panah untuk memutarnya; setelah menjawab, tiap pilihan juga bisa diputar. Pembaca layar membaca koordinat balok per lapisan.';
  $('rnext').after(rkb);
  addEventListener('keydown', (e) => {
    if (!$('rotasi').classList.contains('on') || !/^[1-4]$/.test(e.key) || e.target.tagName == 'SELECT') return;
    const b = $('ro').children[e.key - 1];
    if (b) b.click();
  });
  const rtimer = document.createElement('p');
  rtimer.className = 'mute';
  $('rt').before(rtimer);
  const rst = document.createElement('p');
  rst.className = 'mute';
  $('rm').after(rst);
  const RS = () => store('rstat') || {};
  const rshow = () => {
    const s = RS()[rl.value];
    rst.textContent =
      s && s[0]
        ? `Level ${+rl.value + 1}: akurasi ${Math.round((s[1] / s[0]) * 100)}% (${s[1]} dari ${s[0]}). Salah pilih cermin ${s[2]}, bentuk lain ${s[3]}, waktu habis ${s[4]}.`
        : '';
  };
  const rrec = (why) => {
    const a = RS(),
      k = rl.value,
      s = a[k] || [0, 0, 0, 0, 0];
    s[0]++;
    if (why == 'benar') s[1]++;
    else if (why == 'cermin') s[2]++;
    else if (why == 'bentuk lain') s[3]++;
    else s[4]++;
    a[k] = s;
    store('rstat', a);
    rshow();
  };
  let rtv = null;
  function rnew() {
    clearInterval(rtv);
    const q = round(+rl.value),
      t = $('rt'),
      o = $('ro'),
      m = $('rm');
    const R = Math.max(...[q.base, ...q.opts.map((o) => o.s)].map(rad));
    t.innerHTML = svg(q.base, R);
    t.setAttribute('role', 'img');
    t.setAttribute('aria-label', 'Bentuk target. ' + desc(q.base) + '. Tombol panah memutar gambar.');
    spin(t, q.base, R);
    o.innerHTML = '';
    m.textContent = '';
    m.className = '';
    rtimer.textContent = '';
    rshow();
    $('rnext').style.display = 'none';
    let done = false;
    const finish = (c) => {
      if (done) return;
      done = true;
      clearInterval(rtv);
      rtimer.textContent = '';
      [...o.children].forEach((x, j) => {
        const z = q.opts[j];
        x.classList.add(z.ok ? 'benar' : 'redup');
        x.querySelector('small').textContent = z.why;
        spin(x, z.s, R);
      });
      if (c && c.ok) {
        run++;
        best('rotasi', run);
        rrec('benar');
        m.className = 'good';
        m.textContent = 'Benar. Beruntun: ' + run;
        if (run % 5 == 0 && +rl.value < LV.length - 1) {
          up('rlv');
          m.textContent += '. Naik ke level ' + (+rl.value + 1) + '!';
        }
      } else {
        run = 0;
        rrec(c ? c.why : 'waktu');
        m.className = 'bad';
        m.textContent = c ? 'Belum tepat. Itu ' + c.why + '.' : 'Waktu habis.';
      }
      m.textContent += ' Geser gambar untuk memutar dan membandingkan.';
      $('rnext').style.display = '';
      if (c && c.ok) act();
    };
    q.opts.forEach((c, i) => {
      const b = el('button', o);
      b.className = 'shape';
      b.setAttribute('aria-label', 'Pilihan ' + (i + 1) + '. ' + desc(c.s));
      b.innerHTML = svg(c.s, R);
      el('small', b, 'Pilihan ' + (i + 1));
      b.onclick = () => finish(c);
    });
    if (rtc.checked) {
      let left = 30;
      rtimer.textContent = 'Sisa 30 detik';
      rtv = setInterval(() => {
        if (!$('rotasi').classList.contains('on')) {
          clearInterval(rtv);
          rtimer.textContent = '';
          return;
        }
        left--;
        rtimer.textContent = 'Sisa ' + left + ' detik';
        if (left <= 0) finish(null);
      }, 1000);
    }
  }
  $('rnext').onclick = rnew;
  rl.addEventListener('change', () => {
    run = 0;
    rnew();
  });
  rnew();

  /* ===== stroop ===== */
  const C = [
    ['MERAH', '#ff5c5c'],
    ['BIRU', '#5aa8ff'],
    ['HIJAU', '#4ade80'],
    ['KUNING', '#ffe14d'],
    ['UNGU', '#c58bff'],
    ['PUTIH', '#ffffff'],
  ];
  const SL = [
      { c: 4, ms: 4000, d: '4 warna, 4 detik' },
      { c: 5, ms: 2500, d: '5 warna, 2,5 detik' },
      { c: 6, ms: 2200, d: '6 warna, aturan bergantian', sw: true },
    ],
    N = 20,
    NP = 10;
  const sl = levels(
    'slvl',
    SL.map((l) => l.d),
  );
  let st = null;
  const sg = $('sgo'),
    sp = el('button', sg.parentNode, 'Latihan (10 soal, tanpa waktu)'),
    sinfo = document.createElement('p');
  sinfo.className = 'mute';
  $('smsg').after(sinfo);
  const SY = ['▲', '●', '■', '◆', '★', '✚'],
    sbl = el('label', sg.parentNode),
    sbc = el('input', sbl);
  sbc.type = 'checkbox';
  sbc.checked = !!store('stbantu');
  sbl.append(' Tanda bantu warna (simbol di samping kata dan tombol)');
  sbc.onchange = () => store('stbantu', sbc.checked);
  const sshow = () => {
    const L = +sl.value,
      h = (store('sstat') || {})[L] || [];
    if (!h.length) {
      sinfo.textContent = '';
      return;
    }
    const r = h.slice(-5),
      a = Math.round(r.reduce((x, y) => x + y.a, 0) / r.length),
      b = store('stroopRT' + L),
      E = { kata: 0, warna: 0, lain: 0, waktu: 0 };
    r.forEach((y) => y.e && Object.keys(E).forEach((k) => (E[k] += y.e[k] | 0)));
    const ne = E.kata + E.warna + E.lain + E.waktu;
    sinfo.textContent =
      `Level ${L + 1}: ${h.length} putaran tercatat. Rata-rata akurasi ${r.length} putaran terakhir ${a}%.` +
      (b != null ? ` Waktu reaksi terbaik ${b} detik.` : '') +
      (ne
        ? ` Salah pilih di putaran itu: terkecoh arti kata ${E.kata}, terkecoh warna tulisan ${E.warna}, lainnya ${E.lain}, waktu habis ${E.waktu}.`
        : '');
  };
  function sstop(msg) {
    if (st) {
      clearTimeout(st.t);
      st = null;
    }
    $('sword').textContent = '–';
    $('sword').style.color = '';
    $('srule').textContent = '';
    $('sopt').innerHTML = '';
    $('smsg').textContent = msg || '';
    sg.textContent = 'Mulai';
    sshow();
  }
  function pick(j) {
    if (!st) return;
    if (j == st.a) {
      st.ok++;
      st.time += performance.now() - st.from;
      $('smsg').textContent = 'Benar.';
    } else {
      st.er[st.bw ? (j == st.k ? 'warna' : 'lain') : j == st.w ? 'kata' : 'lain']++;
      $('smsg').textContent = 'Salah.' + (st.pr ? ' Jawabannya ' + C[st.a][0] + '.' : '');
    }
    snext();
  }
  function snext() {
    const L = SL[+sl.value],
      T = st.pr ? NP : N;
    if (st.i > 0 && st.i % 10 == 0 && !st.pr) {
      if (st.ok - (st.lk | 0) >= 7) act();
      st.lk = st.ok;
    }
    if (st.i == T) {
      const a = Math.round((st.ok / T) * 100),
        av = st.ok ? +(st.time / st.ok / 1000).toFixed(2) : null;
      let m = 'Benar ' + st.ok + ' dari ' + T + ' (' + a + '%). Rata-rata ' + (av == null ? '–' : av) + ' detik.';
      if (st.pr) m += ' Ini latihan, tidak dicatat.';
      else {
        const S = store('sstat') || {},
          k = +sl.value;
        (S[k] = S[k] || []).push({ a, t: av, d: Date.now(), e: st.er });
        S[k] = S[k].slice(-20);
        store('sstat', S);
        if (a >= 85) {
          if (av != null) best('stroopRT' + k, av, true);
          best('stroop', k + 1);
          if (k < 2) {
            up('slvl');
            m += ' Lulus, naik ke level ' + (k + 1) + '.';
          } else m += ' Lulus level tertinggi.';
        } else m += ' Butuh 85% untuk naik level.';
      }
      return sstop(m);
    }
    st.i++;
    const w = rnd(L.c);
    let k = rnd(L.c);
    if (Math.random() < 0.75) while (k == w) k = rnd(L.c);
    const byWord = L.sw && Math.random() < 0.35;
    st.a = byWord ? w : k;
    st.w = w;
    st.k = k;
    st.bw = byWord;
    st.from = performance.now();
    $('srule').textContent =
      st.i + ' / ' + T + (st.pr ? ' (latihan)' : '') + '. Pilih ' + (byWord ? 'ARTI KATA' : 'WARNA TULISAN');
    $('sword').textContent = (sbc.checked ? SY[k] + ' ' : '') + C[w][0];
    $('sword').style.color = C[k][1];
    const o = $('sopt');
    o.innerHTML = '';
    mix([...Array(L.c).keys()]).forEach((j, p) => {
      el('button', o, p + 1 + '  ' + (sbc.checked ? SY[j] + ' ' : '') + C[j][0]).onclick = () => pick(j);
    });
    clearTimeout(st.t);
    if (!st.pr)
      st.t = setTimeout(() => {
        $('smsg').textContent = 'Waktu habis.';
        st.er.waktu++;
        snext();
      }, L.ms);
  }
  const sstart = (pr) => {
    if (st) return sstop('Dihentikan.');
    st = { i: 0, ok: 0, time: 0, pr, er: { kata: 0, warna: 0, lain: 0, waktu: 0 } };
    sg.textContent = 'Berhenti';
    $('smsg').textContent = '';
    snext();
  };
  sg.onclick = () => sstart(false);
  sp.onclick = () => sstart(true);
  addEventListener('keydown', (e) => {
    if (!st || !$('stroop').classList.contains('on')) return;
    const n = +e.key;
    if (n >= 1 && n <= 6) {
      const b = $('sopt').children[n - 1];
      if (b) b.click();
    }
  });
  sl.addEventListener('change', () => sstop());
  addEventListener('hashchange', () => {
    if (st && location.hash != '#stroop') sstop('Dihentikan karena pindah halaman.');
  });
  sstop();

  /* ===== menara hanoi ===== */
  const hl = levels(
    'hlv',
    [3, 4, 5, 6, 7, 8].map((n) => n + ' cakram'),
  );
  let P,
    hs,
    hm,
    hdone,
    hh = [],
    haid = false;
  function hdraw() {
    const n = +hl.value + 3,
      b = $('hb');
    store('hsave', { l: +hl.value, P, hm, hdone, hh, haid });
    b.innerHTML = '';
    P.forEach((p, i) => {
      const d = el('button', b);
      d.className = 'peg' + (hs === i ? ' sel' : '');
      d.setAttribute('aria-label', 'Tiang ' + 'ABC'[i] + ', ' + p.length + ' cakram');
      p.forEach((v) => {
        const x = el('span', d);
        x.style.width = 28 + (72 * v) / n + '%';
        x.style.background = `hsl(${38 + v * 22} 75% 62%)`;
      });
      el('small', d, 'ABC'[i]);
      d.onclick = () => htap(i);
    });
    const hr = store('hsteps' + n);
    $('hn').textContent =
      'Langkah ' +
      hm +
      '. Minimum ' +
      (2 ** n - 1) +
      '.' +
      (hr != null
        ? ' Rekormu ' + hr + ' langkah' + (hr == 2 ** n - 1 ? ' (sempurna)' : ', selisih +' + (hr - (2 ** n - 1))) + '.'
        : '');
  }
  function hnew() {
    const n = +hl.value + 3;
    P = [[...Array(n)].map((_, i) => n - i), [], []];
    hs = null;
    hm = 0;
    hdone = false;
    hh = [];
    haid = false;
    $('hmsg').textContent = '';
    hdraw();
  }
  function htap(i) {
    if (hdone) return;
    const m = $('hmsg');
    if (hs === null) {
      if (P[i].length) hs = i;
    } else if (hs === i) hs = null;
    else {
      const v = P[hs].at(-1),
        t = P[i].at(-1);
      if (t && t < v) {
        m.className = 'bad';
        m.textContent = 'Cakram besar tidak boleh di atas cakram kecil.';
        hs = null;
      } else {
        hh.push([hs, i]);
        P[i].push(P[hs].pop());
        hm++;
        hs = null;
        m.textContent = '';
      }
    }
    const n = +hl.value + 3;
    if (P[2].length == n) {
      hdone = true;
      if (!haid && n >= 4) act();
      if (!haid) {
        best('hanoi', n);
        best('hsteps' + n, hm, true);
      }
      m.className = 'good';
      m.textContent =
        (hm == 2 ** n - 1
          ? 'Sempurna, langkah minimum!'
          : 'Selesai dalam ' + hm + ' langkah. Coba capai ' + (2 ** n - 1) + '.') +
        (haid ? ' Memakai petunjuk, tidak dicatat dan tidak membuka level.' : '');
      if (hm == 2 ** n - 1 && !haid && +hl.value < 5) {
        hdraw();
        up('hlv');
        m.textContent += ' Tekan Mulai ulang untuk level berikutnya.';
        return;
      }
    }
    hdraw();
  }
  const hrow = $('hnew').parentNode,
    hund = el('button', hrow, 'Urungkan'),
    hhint = el('button', hrow, 'Petunjuk');
  hund.onclick = () => {
    if (hdone || !hh.length) return;
    const [f, t] = hh.pop();
    P[f].push(P[t].pop());
    hm--;
    hs = null;
    $('hmsg').textContent = '';
    hdraw();
  };
  hhint.onclick = () => {
    if (hdone) return;
    const n = +hl.value + 3,
      mv = hnext(P, n);
    if (!mv) return;
    haid = true;
    hs = mv[0];
    $('hmsg').className = '';
    $('hmsg').textContent =
      'Petunjuk: pindahkan cakram teratas dari tiang ' +
      'ABC'[mv[0]] +
      ' ke tiang ' +
      'ABC'[mv[1]] +
      '. Rekor tidak dicatat.';
    hdraw();
  };
  $('hnew').onclick = hnew;
  hl.addEventListener('change', hnew);
  const hv = store('hsave');
  if (
    hv &&
    !hv.hdone &&
    Array.isArray(hv.P) &&
    hv.P.length == 3 &&
    hv.P.flat().length == hv.l + 3 &&
    hv.P.flat().every(Number.isInteger)
  ) {
    hl.value = hv.l;
    P = hv.P;
    hm = hv.hm | 0;
    hs = null;
    hdone = false;
    hh = Array.isArray(hv.hh) ? hv.hh : [];
    haid = !!hv.haid;
    hdraw();
  } else hnew();

  /* ===== puzzle geser ===== */
  /*<solver>*/
  const gsolve = (S, n, maxD, cap) => {
    const N = n * n,
      A = S.slice(),
      dist = (v, p) => Math.abs((((v - 1) / n) | 0) - ((p / n) | 0)) + Math.abs(((v - 1) % n) - (p % n)),
      NB = [...Array(N)].map((_, p) => {
        const r = (p / n) | 0,
          c = p % n,
          o = [];
        if (r > 0) o.push(p - n);
        if (r < n - 1) o.push(p + n);
        if (c > 0) o.push(p - 1);
        if (c < n - 1) o.push(p + 1);
        return o;
      });
    let h0 = 0;
    for (let p = 0; p < N; p++) if (A[p]) h0 += dist(A[p], p);
    let e = A.indexOf(0),
      nodes = 0,
      bound = h0;
    const path = [];
    const dfs = (g, h, prev) => {
      if (++nodes > cap) throw 0;
      if (g + h > bound) return g + h;
      if (h == 0) return -1;
      let min = 1e9;
      for (const q of NB[e]) {
        if (q == prev) continue;
        const v = A[q],
          nh = h - dist(v, q) + dist(v, e),
          oe = e;
        A[e] = v;
        A[q] = 0;
        e = q;
        path.push(q);
        const r = dfs(g + 1, nh, oe);
        if (r == -1) return -1;
        if (r < min) min = r;
        path.pop();
        A[q] = v;
        A[oe] = 0;
        e = oe;
      }
      return min;
    };
    try {
      while (bound <= maxD) {
        const r = dfs(0, h0, -1);
        if (r == -1) return path.slice();
        if (r >= 1e9) return null;
        bound = r;
      }
    } catch (x) {}
    return null;
  };
  /* Cadangan jika pencarian optimal kehabisan simpul: metode lapis demi lapis.
   Baris atas ke bawah (dua ubin terakhir tiap baris dipasang bersamaan), lalu dua baris terakhir kolom demi kolom,
   sisa 2x2 diselesaikan penuh. Tiap tahap adalah BFS kecil atas posisi petak kosong dan ubin yang sedang dipasang,
   jadi selalu ketemu untuk posisi yang bisa diselesaikan, tetapi jalannya tidak selalu terpendek. */
  const glayers = (S, n) => {
    const N = n * n,
      A = S.slice(),
      locked = new Array(N).fill(false),
      path = [];
    const nb = (p) => {
      const r = (p / n) | 0,
        c = p % n,
        o = [];
      if (r > 0) o.push(p - n);
      if (r < n - 1) o.push(p + n);
      if (c > 0) o.push(p - 1);
      if (c < n - 1) o.push(p + 1);
      return o;
    };
    /* geser ubin terpilih ke target; tracked = nilai ubin yang dilacak, targets = posisi tujuannya */
    const stage = (tracked, targets) => {
      const start = [A.indexOf(0), ...tracked.map((v) => A.indexOf(v))];
      const key = (s) => s.join(',');
      const prev = new Map([[key(start), null]]);
      let queue = [start],
        goal = null;
      const done = (s) => targets.every((t, i) => s[i + 1] === t);
      if (done(start)) return;
      while (queue.length && !goal) {
        const next = [];
        for (const s of queue) {
          for (const q of nb(s[0])) {
            if (locked[q]) continue;
            const t = s.slice();
            t[0] = q;
            for (let i = 1; i < t.length; i++) if (t[i] === q) t[i] = s[0];
            const k = key(t);
            if (prev.has(k)) continue;
            prev.set(k, [key(s), q]);
            if (done(t)) {
              goal = k;
              break;
            }
            next.push(t);
          }
          if (goal) break;
        }
        queue = next;
      }
      if (!goal) throw new Error('tahap tidak terpecahkan');
      const moves = [];
      for (let k = goal; prev.get(k); k = prev.get(k)[0]) moves.push(prev.get(k)[1]);
      moves.reverse().forEach((q) => {
        const e = A.indexOf(0);
        A[e] = A[q];
        A[q] = 0;
        path.push(q);
      });
    };
    const lock = (...ps) => ps.forEach((p) => (locked[p] = true));
    for (let r = 0; r < n - 2; r++) {
      for (let c = 0; c < n - 2; c++) {
        stage([r * n + c + 1], [r * n + c]);
        lock(r * n + c);
      }
      stage([r * n + n - 1, r * n + n], [r * n + n - 2, r * n + n - 1]);
      lock(r * n + n - 2, r * n + n - 1);
    }
    for (let c = 0; c < n - 2; c++) {
      const top = (n - 2) * n + c,
        bot = (n - 1) * n + c;
      stage([top + 1, bot + 1], [top, bot]);
      lock(top, bot);
    }
    const rest = [];
    for (let p = 0; p < N; p++) if (!locked[p] && A[p]) rest.push(A[p]);
    stage(
      rest,
      rest.map((v) => v - 1),
    ); /* nilai v seharusnya ada di indeks v-1 */
    return path;
  };
  /* petunjuk: cari yang terpendek dulu (terbukti optimal); jika kehabisan simpul, pakai metode lapis demi lapis */
  const ghintsolve = (S, n) => {
    const p = gsolve(S, n, 90, 8e5);
    if (p) return { p, exact: true };
    try {
      return { p: glayers(S, n), exact: false };
    } catch (e) {
      return null;
    }
  };
  const hnext = (P, n) => {
    const peg = (k) => P.findIndex((p) => p.includes(k)),
      f = (k, t) => {
        if (!k) return null;
        const s = peg(k);
        if (s == t) return f(k - 1, t);
        const a = 3 - s - t;
        for (let j = 1; j < k; j++) if (peg(j) != a) return f(k - 1, a);
        return [s, t];
      };
    return f(n, 2);
  };
  /*</solver>*/

  const gl = levels('glv', ['3 × 3', '4 × 4', '5 × 5']);
  let T, gm, gdone, gt, gmin, gh, gaid;
  const GD = [26, 30, 26];
  const solved = () => T.every((v, i) => v == (i + 1) % T.length);
  const near = (a, b, n) => Math.abs(((a / n) | 0) - ((b / n) | 0)) + Math.abs((a % n) - (b % n)) == 1;
  const grow2 = $('gnew').parentNode,
    gund = el('button', grow2, 'Urungkan'),
    ghint = el('button', grow2, 'Petunjuk');
  function gsave() {
    store('geser', { l: +gl.value, T, gm, s: gt ? Date.now() - gt : 0, gdone, gmin, gh, gaid });
  }
  function gdraw(hi) {
    const n = +gl.value + 3,
      b = $('gb');
    b.innerHTML = '';
    b.style.gridTemplateColumns = `repeat(${n},1fr)`;
    T.forEach((v, i) => {
      const d = el('button', b, v || '');
      d.className = 'tile' + (v ? '' : ' kosong') + (v && v == i + 1 ? ' pas' : '') + (hi === i ? ' hint' : '');
      if (!v) d.setAttribute('aria-label', 'Kosong');
      d.onclick = () => gtap(i);
    });
    $('gn').textContent = 'Langkah ' + gm + (gmin ? '. Minimum ' + gmin + '.' : '');
  }
  function gnew() {
    const n = +gl.value + 3,
      D = GD[+gl.value];
    for (;;) {
      T = [...Array(n * n)].map((_, i) => (i + 1) % (n * n));
      let e = n * n - 1,
        prev = -1;
      for (let k = 0; k < D; k++) {
        const o = T.map((_, i) => i).filter((i) => i != prev && near(i, e, n)),
          i = o[rnd(o.length)];
        [T[e], T[i]] = [T[i], T[e]];
        prev = e;
        e = i;
      }
      if (solved()) continue;
      const p = gsolve(T, n, D, 1.5e6);
      if (p && p.length >= D * 0.7) {
        gmin = p.length;
        break;
      }
    }
    gm = 0;
    gdone = false;
    gt = 0;
    gh = [];
    gaid = false;
    $('gmsg').textContent = '';
    gdraw();
    gsave();
  }
  function gtap(i) {
    const n = +gl.value + 3,
      e = T.indexOf(0);
    if (gdone || !near(i, e, n)) return;
    if (!gt) gt = Date.now();
    gh.push(e);
    [T[e], T[i]] = [T[i], T[e]];
    gm++;
    $('gmsg').textContent = '';
    if (solved()) {
      gdone = true;
      if (!gaid) act();
      const s = ((Date.now() - gt) / 1000) | 0,
        m = $('gmsg');
      m.className = 'good';
      m.textContent =
        'Selesai! ' +
        gm +
        ' langkah' +
        (gmin
          ? gm == gmin
            ? ' (sempurna, sama dengan minimum)'
            : ' (minimum ' + gmin + ', selisih +' + (gm - gmin) + ')'
          : '') +
        ', ' +
        s +
        ' detik.' +
        (gaid ? ' Memakai petunjuk, tidak dicatat sebagai rekor.' : '') +
        (n < 5 ? ' Pilih level berikutnya.' : '');
      if (!gaid) {
        best('geser' + n, gm, true);
        best('geserT' + n, s, true);
      }
    }
    gdraw();
    gsave();
  }
  gund.onclick = () => {
    if (gdone || !gh.length) return;
    const e0 = gh.pop(),
      e = T.indexOf(0);
    [T[e], T[e0]] = [T[e0], T[e]];
    gm--;
    $('gmsg').textContent = '';
    gdraw();
    gsave();
  };
  ghint.onclick = () => {
    if (gdone) return;
    const n = +gl.value + 3,
      hs = ghintsolve(T, n),
      p = hs && hs.p,
      m = $('gmsg');
    if (!p || !p.length) {
      m.className = 'bad';
      m.textContent = 'Petunjuk tidak tersedia untuk posisi ini. Coba urungkan beberapa langkah.';
      return;
    }
    gaid = true;
    m.className = '';
    m.textContent =
      'Petunjuk: geser angka ' +
      T[p[0]] +
      '. ' +
      (hs.exact
        ? 'Sisa minimal ' + p.length + ' langkah dari posisi ini.'
        : 'Ada jalan sekitar ' + p.length + ' langkah dari posisi ini (belum tentu yang terpendek).') +
      ' Rekor tidak dicatat.';
    gdraw(p[0]);
    gsave();
  };
  $('gnew').onclick = gnew;
  gl.addEventListener('change', gnew);
  const sv = store('geser');
  if (sv && !sv.gdone && sv.T && sv.T.length == (sv.l + 3) ** 2) {
    gl.value = sv.l;
    T = sv.T;
    gm = sv.gm;
    gt = sv.s ? Date.now() - sv.s : 0;
    gdone = false;
    gmin = sv.gmin || null;
    gh = sv.gh || [];
    gaid = !!sv.gaid;
    gdraw();
  } else gnew();
  window.rotasiLib = { svg, rad, mix, rnd, faces, YAW, PIT, act };
  window.geserTest = () => ({ T, n: +gl.value + 3 });
})();
