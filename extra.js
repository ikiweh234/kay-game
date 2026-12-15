/* Pengaturan, cadangan data, suara/getar, tambahan Sudoku dan PGN, offline. */
(() => {
  const get = (k) => {
    try {
      return JSON.parse(localStorage.getItem(k));
    } catch (e) {
      return null;
    }
  };
  const put_ = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  };
  const mk = (tag, parent, text) => {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    parent && parent.appendChild(e);
    return e;
  };
  const keys = () => Object.keys(localStorage).filter((k) => k.startsWith('bl_'));
  const opt = Object.assign({ sfx: true, vib: true, app: 'marun' }, get('bl_opt'));

  /* warna aplikasi */
  const APP = {
    asli: ['Hijau benteng'],
    tinta: [
      'Tinta biru',
      '#111527',
      '#1a2036',
      '#2e3654',
      '#232a45',
      '#2e3756',
      '#0c1020',
      '#f0b44c',
      '#b3bde0',
      '#4a5a96',
    ],
    arang: [
      'Arang hangat',
      '#161514',
      '#211f1d',
      '#3a3531',
      '#2b2825',
      '#383330',
      '#100f0e',
      '#ff9466',
      '#d2c7bd',
      '#8a6f58',
    ],
    anggur: [
      'Anggur malam',
      '#1a1024',
      '#261935',
      '#42305a',
      '#31214a',
      '#3e2b5c',
      '#130b1b',
      '#ffc857',
      '#cdbfe0',
      '#7a5a9a',
    ],
    grafit: [
      'Grafit mint',
      '#101317',
      '#1a1f26',
      '#303844',
      '#242b34',
      '#2f3844',
      '#0a0c0f',
      '#5eead4',
      '#b6c9c9',
      '#4f7f84',
    ],
    marun: [
      'Marun kastel',
      '#1f0f12',
      '#2d171c',
      '#4d2a31',
      '#3a1f25',
      '#4a2930',
      '#16090c',
      '#f2c14e',
      '#d9b8b0',
      '#8a5560',
    ],
    samudra: [
      'Biru samudra',
      '#0b1f2e',
      '#12303f',
      '#25506a',
      '#183b4d',
      '#21506a',
      '#081722',
      '#4fd1e6',
      '#a7c7d6',
      '#3f7f9a',
    ],
    zamrud: [
      'Zamrud',
      '#0a2118',
      '#11332a',
      '#27594a',
      '#174235',
      '#205345',
      '#07160f',
      '#e8c15a',
      '#a8cdbd',
      '#3f8a6c',
    ],
    zaitun: [
      'Zaitun',
      '#1b1f10',
      '#272d17',
      '#475223',
      '#2f361c',
      '#3b4425',
      '#12150a',
      '#d4c25a',
      '#c3c9a0',
      '#77853a',
    ],
    senja: [
      'Senja jingga',
      '#231410',
      '#321e17',
      '#5a3526',
      '#41271d',
      '#523325',
      '#190d0a',
      '#ff9f5a',
      '#dcbfae',
      '#b5654a',
    ],
    lavender: [
      'Lavender kabut',
      '#1a1826',
      '#252236',
      '#433e63',
      '#2d2a45',
      '#3a3659',
      '#121020',
      '#b9a2ff',
      '#c4bfe0',
      '#6f64a8',
    ],
    emas: [
      'Hitam emas',
      '#0f0e0b',
      '#1a1812',
      '#3d3724',
      '#242016',
      '#302b1c',
      '#0a0907',
      '#e8b923',
      '#c9bf9f',
      '#7a6a34',
    ],
  };
  /* tiap warna aplikasi punya tema papan pasangan */
  const PAIR = { asli: 'klasik', tinta: 'malam', arang: 'walnut', grafit: 'marmer' };
  const board = (k) => PAIR[k] || k;
  function theme() {
    const s = document.documentElement.style;
    const mt = document.querySelector('meta[name=theme-color]');
    if (mt) mt.content = (APP[opt.app] || APP.asli)[1] || '#0d2b2c';
    const acc = (APP[opt.app] || APP.asli)[7];
    acc ? s.setProperty('--brass-hi', 'color-mix(in srgb,' + acc + ' 65%,#fff)') : s.removeProperty('--brass-hi');
    ['--bg', '--card', '--line', '--surf', '--surf-hi', '--well', '--acc', '--mute', '--d'].forEach((v, i) => {
      const c = (APP[opt.app] || APP.asli)[i + 1];
      c ? s.setProperty(v, c) : s.removeProperty(v);
    });
    dispatchEvent(new Event('bl-theme'));
  }
  theme();

  /* suara dan getar */
  let ac,
    last = 0;
  function fx(kind) {
    if (Date.now() - last < 150) return;
    last = Date.now();
    const [notes, buzz] = {
      good: [[660, 880], 30],
      bad: [
        [220, 160],
        [60, 40, 60],
      ],
      win: [
        [523, 659, 784, 1047],
        [40, 40, 90],
      ],
    }[kind];
    if (opt.vib && navigator.vibrate) navigator.vibrate(buzz);
    if (!opt.sfx) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      ac.resume();
      notes.forEach((f, i) => {
        const o = ac.createOscillator(),
          g = ac.createGain(),
          t = ac.currentTime + i * 0.09;
        o.frequency.value = f;
        g.gain.setValueAtTime(0.12, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        o.connect(g).connect(ac.destination);
        o.start(t);
        o.stop(t + 0.15);
      });
    } catch (e) {}
  }
  let armed = false;
  addEventListener('pointerdown', () => (armed = true), { once: true });
  addEventListener('keydown', () => (armed = true), { once: true });
  new MutationObserver((list) => {
    if (!armed) return;
    for (const m of list) {
      for (const n of m.addedNodes)
        if (n.classList && n.classList.contains('toast') && /selesai/.test(n.textContent)) return fx('win');
      const e = m.target.nodeType == 1 ? m.target : m.target.parentElement;
      if (!e) continue;
      if (e.id == 'cst') {
        if (/Kamu menang/.test(e.textContent)) fx('win');
        continue;
      }
      if (e.id == 'sst' && /^Selesai/.test(e.textContent)) {
        fx('win');
        continue;
      }
      if (e.matches('p,div,span') && e.id != 'slife') {
        if (e.classList.contains('bad')) fx('bad');
        else if (e.classList.contains('good')) fx('good');
      }
    }
  }).observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['class'],
  });

  /* Sudoku: urungkan, catatan otomatis, jeda */
  const $ = (id) => document.getElementById(id);
  if ($('shint')) {
    let hist = [],
      owner = null,
      paused = 0;
    const snap = () => ({ A: A.slice(), N: N.map((x) => [...x]) });
    const keep = () => {
      if (owner !== S) {
        owner = S;
        hist = [];
      }
      hist.push(snap());
    };
    const orig = put;
    put = (n) => {
      if (!S || done || paused || ss < 0 || S.p[ss]) return;
      if (!nm && n && A[ss] == n) return;
      keep();
      orig(n);
    };
    const row = $('shint').parentNode,
      btn = (t, fn) => {
        const b = mk('button', null, t);
        b.type = 'button';
        b.onclick = fn;
        row.appendChild(b);
        return b;
      };
    btn('Urungkan', () => {
      if (!S || done || paused || owner !== S || !hist.length) return;
      const h = hist.pop();
      A = h.A;
      N = h.N.map((x) => new Set(x));
      sdraw();
    });
    btn('Catatan otomatis', () => {
      if (!S || done || paused) return;
      keep();
      used = true;
      A.forEach((v, i) => {
        if (!v) N[i] = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((k) => !peers[i].some((j) => A[j] == k)));
      });
      sdraw();
    });
    const pb = btn('Jeda', () => {
      if (!S || done) return;
      paused
        ? resume()
        : ((paused = Date.now()), ($('sd').style.visibility = 'hidden'), (pb.textContent = 'Lanjutkan'));
    });
    const resume = () => {
      paused = 0;
      $('sd').style.visibility = '';
      pb.textContent = 'Jeda';
    };
    setInterval(() => {
      if (!paused) return;
      if ((owner && owner !== S) || done) return resume();
      const now = Date.now();
      t0 += now - paused;
      paused = now;
    }, 200);
    ['snew', 'slv'].forEach((id) => $(id).addEventListener(id == 'slv' ? 'change' : 'click', resume));
    $('shint').addEventListener(
      'click',
      (e) => {
        if (paused) e.stopImmediatePropagation();
      },
      true,
    );
  }

  /* Catur: simpan PGN */
  if ($('ana'))
    mk('button', $('ana').parentNode, 'Unduh PGN').onclick = () => {
      const t = $('pgn').textContent;
      if (t) save('benteng-partai.pgn', t, 'application/x-chess-pgn');
    };
  function save(name, text, type) {
    const a = mk('a', document.body);
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name;
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /* dialog Pengaturan */
  const open = mk('button', document.body, '⚙');
  open.className = 'set-btn';
  open.setAttribute('aria-label', 'Pengaturan');
  const d = mk('dialog', document.body);
  d.className = 'set';
  mk('h2', d, 'Pengaturan');
  function select(label, items, value, fn) {
    const l = mk('label', d, label),
      s = mk('select', l);
    items.forEach(([v, t]) => (mk('option', s, t).value = v));
    s.value = value;
    s.onchange = () => fn(s.value);
    return s;
  }
  function check(label, key) {
    const l = mk('label', d, label),
      c = mk('input', l);
    c.type = 'checkbox';
    c.checked = opt[key];
    c.onchange = () => {
      opt[key] = c.checked;
      put_('bl_opt', opt);
    };
  }
  const bsel = select(
    'Tema papan',
    BL_theme.list.map((t) => [t.id, t.name]),
    BL_theme.cur.id,
    (v) => BL_theme.set(v),
  );
  select(
    'Warna aplikasi (papan ikut menyesuaikan)',
    Object.entries(APP).map(([k, v]) => [k, v[0]]),
    opt.app,
    (v) => {
      opt.app = v;
      put_('bl_opt', opt);
      theme();
      BL_theme.set(board(v));
      bsel.value = BL_theme.cur.id;
    },
  );
  check('Suara', 'sfx');
  check('Getar (jika didukung perangkat)', 'vib');
  mk('p', d, 'Cadangan berisi progres dan skor. Simpan berkasnya untuk pindah perangkat.').className = 'mute';
  /* cadangan: bl_cad = {s: kali pertama dibuka, t: terakhir diekspor atau diimpor, r: terakhir diingatkan}; tidak ikut diekspor */
  const DAY = 864e5,
    cad = () => Object.assign({ s: Date.now() }, get('bl_cad'));
  const lastBackup = () => {
    const c = cad();
    return c.t || null;
  };
  function exportBackup() {
    const data = {};
    keys()
      .filter((k) => k !== 'bl_cad')
      .forEach((k) => (data[k] = localStorage.getItem(k)));
    save(
      'benteng-cadangan-' + new Date().toLocaleDateString('sv') + '.json',
      JSON.stringify({ app: 'benteng-logika', data }),
      'application/json',
    );
    put_('bl_cad', Object.assign(cad(), { t: Date.now() }));
    showAge();
  }
  const age = mk('p', d);
  age.className = 'mute';
  function showAge() {
    const t = lastBackup();
    age.textContent = t
      ? 'Cadangan terakhir: ' + (Math.floor((Date.now() - t) / DAY) || 'kurang dari 1') + ' hari lalu.'
      : 'Kamu belum pernah mengekspor cadangan di perangkat ini.';
  }
  mk('button', d, 'Ekspor cadangan').onclick = exportBackup;
  const file = mk('input', d);
  file.type = 'file';
  file.accept = '.json,application/json';
  file.hidden = true;
  mk('button', d, 'Impor cadangan').onclick = () => file.click();
  const msg = mk('p', null);
  msg.setAttribute('role', 'status');
  /* ganti seluruh data lalu muat ulang; game berjalan tidak boleh menimpanya */
  function replace(data) {
    const old = keys().map((k) => [k, localStorage.getItem(k)]);
    try {
      old.forEach(([k]) => localStorage.removeItem(k));
      Object.entries(data).forEach(([k, v]) => localStorage.setItem(k, v));
      if (Object.keys(data).length) localStorage.setItem('bl_cad', JSON.stringify({ s: Date.now(), t: Date.now() }));
    } catch (e) {
      old.forEach(([k, v]) => localStorage.setItem(k, v));
      msg.textContent = 'Penyimpanan penuh atau diblokir. Data lama dipertahankan.';
      return;
    }
    localStorage.setItem = () => {};
    Storage.prototype.setItem = () => {};
    location.reload();
  }
  file.onchange = async () => {
    try {
      const j = JSON.parse(await file.files[0].text());
      const e = Object.entries(j.data);
      if (
        j.app != 'benteng-logika' ||
        !e.length ||
        !e.every(([k, v]) => k.startsWith('bl_') && typeof v == 'string' && JSON.parse(v) !== undefined)
      )
        throw 0;
      ask('Data di perangkat ini akan diganti dengan isi cadangan.', 'Ganti data', () => replace(j.data));
    } catch (e) {
      msg.textContent = 'Berkas itu bukan cadangan Benteng Logika yang valid.';
    }
    file.value = '';
  };
  function ask(text, label, fn) {
    msg.textContent = text + ' ';
    mk('button', msg, label).onclick = fn;
  }
  mk('button', d, 'Reset semua data').onclick = () =>
    ask('Semua progres dan skor akan dihapus permanen.', 'Ya, hapus', () => replace({}));
  d.appendChild(msg);
  mk('button', d, 'Tutup').onclick = () => d.close();
  open.onclick = () => {
    msg.textContent = '';
    showAge();
    d.showModal();
  };

  /* pengingat cadangan: muncul sekali setiap 3 hari jika sudah lebih dari 14 hari tanpa cadangan dan ada progres yang tersimpan */
  setTimeout(() => {
    const c = cad(),
      base = c.t || c.s,
      AUTO = [
        'bl_opt',
        'bl_cad',
        'bl_hsave',
        'bl_geser',
        'bl_sudo',
        'bl_arwk',
        'bl_anp',
      ] /* kunci yang ditulis aplikasi sendiri saat dibuka, belum tentu ada progres */,
      hasData = keys().some((k) => !AUTO.includes(k));
    if (!c.t && !get('bl_cad')) put_('bl_cad', c);
    if (!hasData || Date.now() - base < 14 * DAY || (c.r && Date.now() - c.r < 3 * DAY)) return;
    put_('bl_cad', Object.assign(c, { r: Date.now() }));
    const b = mk(
      'div',
      document.body,
      (c.t
        ? 'Sudah ' + Math.floor((Date.now() - c.t) / DAY) + ' hari sejak cadangan terakhir. '
        : 'Progresmu hanya tersimpan di browser ini. ') + 'Simpan cadangan supaya tidak hilang. ',
    );
    b.className = 'bk-note';
    b.setAttribute('role', 'status');
    mk('button', b, 'Cadangkan').onclick = () => {
      exportBackup();
      b.remove();
    };
    mk('button', b, 'Nanti').onclick = () => b.remove();
  }, 4000);

  if ('serviceWorker' in navigator && location.protocol.startsWith('http'))
    navigator.serviceWorker.register('sw.js').catch(() => {});
})();
