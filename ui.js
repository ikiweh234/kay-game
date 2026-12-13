(() => {
  const I = (p) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ic = {
    beranda: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',
    catur: '<path d="M7 21h10M9 18h6l-1-7h-4zM7 11h10M8 11V4h2v2h1V4h2v2h1V4h2v7"/>',
    gambit: '<circle cx="12" cy="6" r="3"/><path d="M9 12h6M10 12l-2 7h8l-2-7M6 21h12"/>',
    sudoku: '<path d="M4 4h16v16H4zM9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16"/>',
    kode: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3M12 15v2"/>',
    pola: '<circle cx="5" cy="18" r="2"/><circle cx="11" cy="13" r="2"/><circle cx="18" cy="6" r="2"/><path d="M6.5 16.5l3-2M12.5 11.5l4-4"/>',
    memori: '<path d="M4 4h6v6H4zM14 14h6v6h-6zM14 4h6v6h-6zM4 14h6v6H4z"/>',
    english: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
    belajar: '<path d="M3 6c4-2 6-1 9 1 3-2 5-3 9-1v13c-4-2-6-1-9 1-3-2-5-3-9-1zM12 7v13"/>',
    rotasi: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
    stroop: '<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>',
    hanoi: '<path d="M12 3v17M3 20h18M7 16h10M8.500 12h7M10 8h4"/>',
    geser: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4z"/>',
    harian: '<path d="M5 5h14v15H5zM5 10h14M9 3v4M15 3v4M9 15l2 2 4-4"/>',
    balok: '<path d="M12 3l5 3v5l-5 3-5-3V6zM7 11v5l5 3 5-3v-5M12 14v5"/>',
    fokus: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  };
  const info = {
    catur: ['Catur', 'Lawan engine, lalu lihat kesalahanmu'],
    gambit: ['Gambit', 'Latih pembukaan dan balasan lawan'],
    sudoku: ['Sudoku', 'Satu solusi, tiga tingkat'],
    kode: ['Pemecah kode', 'Deduksi 5 angka dalam 8 tebakan'],
    pola: ['Pola angka', 'Temukan aturan yang tersembunyi'],
    memori: ['Memori', 'Dual n-back, posisi dan huruf'],
    english: ['English', 'Kosakata, grammar, dengar, baca'],
    belajar: ['Matematika dan coding', 'Soal isian dengan pembahasan'],
    harian: ['Catatan harian', 'Kebiasaan dan skor terbaik'],
    rotasi: ['Rotasi balok 3D', 'Penalaran ruang, 4 level'],
    stroop: ['Stroop', 'Fokus dan tahan refleks, 3 level'],
    hanoi: ['Menara Hanoi', 'Perencanaan, 6 level, ada petunjuk'],
    geser: ['Puzzle geser', 'Susun angka, minimum diketahui, ada petunjuk'],
    balok: ['Hitung balok', 'Balok tersembunyi, tampak atas dan depan'],
    fokus: ['Latihan fokus', 'Go/No-Go dan Flanker, 3 level'],
  };
  /* misi: 4 lantai benteng */
  const M = [
      ['Strategi', ['catur', 'gambit'], 'catur', 'Main catur atau latih gambit'],
      [
        'Logika',
        ['sudoku', 'kode', 'pola', 'memori', 'rotasi', 'stroop', 'hanoi', 'geser', 'balok', 'fokus'],
        'pola',
        'Sudoku, pola, rotasi, dan lainnya',
      ],
      ['English', ['english'], 'english', 'Kartu, grammar, atau dengar'],
      ['Ilmu', ['belajar'], 'belajar', 'Matematika atau coding'],
    ],
    NEED = 5;
  const today = () => new Date().toLocaleDateString('sv');
  const mis = () => {
    const m = store('mission');
    return m && m.d == today() ? m : { d: today(), n: [0, 0, 0, 0] };
  };
  const main = document.querySelector('main'),
    bar = el('div');
  bar.className = 'bar';
  main.prepend(bar);
  const back = el('button', bar);
  back.innerHTML = I('<path d="M15 5l-7 7 7 7"/>') + 'Beranda';
  back.onclick = () => go('beranda');
  const title = el('b', bar);
  const home = el('section');
  home.id = 'beranda';
  bar.after(home);
  function tower(n) {
    let s = '';
    const done = n.map((x) => x >= NEED);
    for (let i = 0; i < 4; i++) {
      const y = 150 - i * 30;
      s += `<g class="fl${done[i] ? '' : ' off'}"><path d="M20 ${y}L60 ${y + 18}V${y - 12}L20 ${y - 30}Z" fill="#b98330"/><path d="M60 ${y + 18}L100 ${y}V${y - 30}L60 ${y - 12}Z" fill="#e5ac45"/><path d="M20 ${y - 30}L60 ${y - 12}L100 ${y - 30}L60 ${y - 48}Z" fill="#f6d58e"/><path d="M36 ${y - 8}l8 3.6v10l-8-3.6zM76 ${y - 4}l8-3.6v10l-8 3.6z" fill="#3a2608"/></g>`;
    }
    const top = done.every((x) => x);
    for (const [x, y] of [
      [20, 30],
      [50, 16],
      [80, 30],
      [50, 43],
    ])
      s += `<g opacity="${top ? 1 : 0.22}"><path d="M${x} ${y}l10 5v-12l-10-5z" fill="#b98330"/><path d="M${x + 10} ${y + 5}l10-5v-12l-10 5z" fill="#e5ac45"/><path d="M${x} ${y - 12}l10 5 10-5-10-5z" fill="#f6d58e"/></g>`;
    return `<svg class="tower" viewBox="10 -4 100 176" role="img" aria-label="Benteng: ${done.filter((x) => x).length} dari 4 lantai">${s}</svg>`;
  }
  function status(id) {
    const v = (k) => store(k);
    if (id == 'catur') {
      const x = v('game');
      return x && x.pgn ? 'Lanjutkan' : '';
    }
    if (id == 'sudoku') {
      const x = v('sudo');
      return x && !x.done ? 'Lanjutkan' : '';
    }
    if (id == 'english') {
      const x = v('xp');
      return x ? x + ' XP' : '';
    }
    if (id == 'pola') {
      const x = v('pola');
      return x ? 'Rekor ' + x : '';
    }
    if (id == 'memori') {
      const x = v('nback');
      return x ? 'N = ' + x : '';
    }
    if (id == 'kode') {
      const x = v('kode');
      return x ? x + ' tebakan' : '';
    }
    return '';
  }
  function drawHome() {
    const m = mis(),
      c = m.n.filter((x) => x >= NEED).length;
    home.innerHTML = '';
    const left = el('div', home),
      h = el('div', left);
    h.className = 'hero';
    const t = el('div', h);
    t.style.flex = 1;
    t.style.minWidth = 0;
    el('h2', t, c == 4 ? 'Bentengmu berdiri penuh' : c ? 'Lanjutkan bentengmu' : 'Bangun bentengmu hari ini');
    el(
      'p',
      t,
      c == 4
        ? 'Semua latihan hari ini selesai. Istirahat juga bagian dari latihan.'
        : c + ' dari 4 lantai selesai. Tiap lantai butuh ' + NEED + ' aksi latihan.',
    );
    {
      const tw = el('div', h),
        dn = m.n.map((x) => x >= NEED);
      tw.className = 'tower3d';
      tw.tabIndex = 0;
      tw.setAttribute('role', 'img');
      tw.setAttribute(
        'aria-label',
        'Benteng 3D, ' +
          dn.filter((x) => x).length +
          ' dari 4 lantai selesai. Seret atau tekan panah kiri kanan untuk memutar.',
      );
      if (!(window.Tower3D && Tower3D.mount(tw, dn))) {
        tw.remove();
        h.insertAdjacentHTML('beforeend', tower(m.n));
      }
    }
    el('h3', left, 'Misi hari ini');
    const ml = el('div', left);
    ml.className = 'list';
    M.forEach(([name, , to, sub], i) => {
      const n = Math.min(m.n[i], NEED),
        b = item(ml, to, name, sub);
      {
        const d = el('i', b);
        d.className = 'dots';
        d.setAttribute('aria-label', n + ' dari ' + NEED);
        for (let k = 0; k < NEED; k++) el('span', d).className = k < n ? 'on' : '';
      }
    });
    const right = el('div', home);
    [
      ['Strategi', ['catur', 'gambit']],
      ['Asah logika', ['sudoku', 'kode', 'pola', 'memori']],
      ['Ruang', ['rotasi', 'balok']],
      ['Fokus', ['stroop', 'fokus']],
      ['Perencanaan', ['hanoi', 'geser']],
      ['Ilmu', ['english', 'belajar', 'harian']],
    ].forEach(([g_, ids]) => {
      el('h3', right, g_);
      const l = el('div', right);
      l.className = 'list';
      ids.forEach((id) => {
        const b = item(l, id, info[id][0], info[id][1]),
          s = status(id);
        if (s) el('i', b, s);
      });
    });
  }
  function item(p, id, name, sub) {
    const b = el('button', p);
    b.className = 'item';
    b.innerHTML = I(ic[id]);
    const s = el('span', b);
    el('b', s, name);
    el('small', s, sub);
    b.onclick = () => go(id);
    return b;
  }
  /* navigasi */
  const ids = Object.keys(info),
    navBtn = (id) => $('nav').children[ids.indexOf(id)];
  const dock = el('nav', document.body);
  dock.className = 'dock';
  dock.setAttribute('aria-label', 'Menu utama');
  ['beranda', 'catur', 'sudoku', 'english', 'belajar'].forEach((id) => {
    const b = el('button', dock);
    b.dataset.id = id;
    b.innerHTML = I(ic[id]) + '<span>' + ({ beranda: 'Beranda', belajar: 'Soal' }[id] || info[id][0]) + '</span>';
    b.onclick = () => go(id);
  });
  let cur;
  /* perpindahan halaman: putaran kubus 3D, arahnya mengikuti urutan menu */
  const order = ['beranda', ...ids];
  function show(id) {
    if (!info[id]) id = 'beranda';
    if (cur === undefined || cur === id || matchMedia('(prefers-reduced-motion:reduce)').matches) return apply(id);
    const dir = order.indexOf(id) > order.indexOf(cur) ? 1 : -1;
    document.documentElement.dataset.dir = dir > 0 ? 'maju' : 'mundur';
    if (document.startViewTransition) {
      const t = document.startViewTransition(() => apply(id));
      t.ready.catch(() => {});
      t.finished.catch(() => {});
    } else {
      apply(id);
      main.animate?.(
        [
          { transform: `perspective(1200px) translateX(${dir * 45}%) rotateY(${dir * 65}deg) scale(.85)`, opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' },
      );
    }
  }
  function apply(id) {
    cur = id;
    if (id == 'beranda') {
      document.querySelectorAll('section').forEach((s) => s.classList.toggle('on', s == home));
      drawHome();
    } else navBtn(id).click();
    back.style.display = id == 'beranda' ? 'none' : '';
    title.textContent = id == 'beranda' ? 'Benteng Logika' : info[id][0];
    [...dock.children].forEach((b) =>
      b.dataset.id == id ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'),
    );
    scrollTo(0, 0);
  }
  function go(id) {
    if (location.hash.slice(1) == id) show(id);
    else location.hash = id;
  }
  addEventListener('hashchange', () => show(location.hash.slice(1)));
  /* pemilih tema papan */
  const bars = [];
  function themeBar() {
    const d = el('div');
    d.className = 'themes';
    const lab = el('span', d);
    lab.innerHTML = 'Tema papan: <b></b>';
    BL_theme.list.forEach((t) => {
      const b = el('button', d);
      b.className = 'sw';
      b.title = t.name;
      b.dataset.id = t.id;
      b.setAttribute('aria-label', 'Tema ' + t.name);
      b.style.background = `conic-gradient(${t.l} 0 25%,${t.d} 0 50%,${t.l} 0 75%,${t.d} 0)`;
      b.onclick = () => BL_theme.set(t.id);
    });
    bars.push(d);
    return d;
  }
  const syncBars = () =>
    bars.forEach((d) => {
      d.querySelector('b').textContent = BL_theme.cur.name;
      d.querySelectorAll('.sw').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id == BL_theme.cur.id));
    });
  addEventListener('bl-theme', syncBars);
  /* papan di atas, pengaturan di bawah */
  const after = (a, ...n) =>
    n.forEach((x) => {
      a.after(x);
      a = x;
    });
  const c = $('catur'),
    rows = [...c.querySelectorAll(':scope>.row')];
  after(c.querySelector('h2'), $('c3'), $('bd'), $('cst'), themeBar(), rows[1], rows[0]);
  after($('gbd'), $('gst'), themeBar(), $('gs').parentNode, $('gdesc'));
  after(c.parentNode.querySelector('#gambit h2'), $('gbd'));
  const sst_ = el('div');
  sst_.className = 'sstat';
  $('sd').before(sst_);
  sst_.append($('slife'), $('stime'));
  const sr = $('slv').parentNode;
  after($('sd'), $('pad'), sr, themeBar(), $('sst'));
  syncBars();
  /* hitung aksi latihan */
  let tm;
  function toast(t) {
    document.querySelector('.toast')?.remove();
    const d = el('div', document.body, t);
    d.className = 'toast';
    d.setAttribute('role', 'status');
    clearTimeout(tm);
    tm = setTimeout(() => d.remove(), 3000);
  }
  function act(e) {
    const w = Math.max(1, (e && e.detail && e.detail.w) || 1),
      i = M.findIndex((x) => x[1].includes(cur));
    if (i < 0) return;
    const m = mis();
    if (m.n[i] >= NEED) return;
    m.n[i] = Math.min(NEED, m.n[i] + w);
    store('mission', m);
    if (m.n[i] >= NEED) toast('Lantai ' + M[i][0] + ' selesai');
  }
  document.addEventListener('bl:act', act);
  home.addEventListener('pointermove', (e) => {
    const t = home.querySelector('.tower');
    if (!t || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const r = t.getBoundingClientRect();
    t.style.transform = `perspective(600px) rotateY(${Math.max(-18, Math.min(18, (e.clientX - r.left - r.width / 2) / 12))}deg)`;
  });
  setTimeout(() => show(location.hash.slice(1) || 'beranda'));
})();
