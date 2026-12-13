/* Ringkasan progres semua game, ditambahkan ke dialog ★ (extra2.js memanggil window.blProgres).
   Hanya membaca localStorage (kunci bl_*), tidak menulis apa pun. */
(() => {
  const load = (k) => {
    try {
      return JSON.parse(localStorage.getItem('bl_' + k));
    } catch (e) {
      return null;
    }
  };
  const mk = (tag, parent, text, cls) => {
    const e = document.createElement(tag);
    if (text != null) e.textContent = text;
    if (cls) e.className = cls;
    parent && parent.appendChild(e);
    return e;
  };
  const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const num = (v) => typeof v === 'number' && isFinite(v);
  const MODE_BALOK = ['Hitung seluruh balok', 'Tampak atas', 'Tampak depan'],
    MODE_FOKUS = ['Go/No-Go', 'Flanker'];
  const ERR = {
    kata: 'terkecoh arti kata',
    warna: 'terkecoh warna tulisan',
    lain: 'salah pilih lainnya',
    waktu: 'waktu habis',
  };

  /* tren: bandingkan paruh akhir dan paruh awal dari 10 nilai terakhir */
  function trend(v) {
    if (v.length < 6) return '';
    const h = v.slice(-10),
      k = h.length >> 1,
      d = Math.round(avg(h.slice(k)) - avg(h.slice(0, k)));
    return Math.abs(d) < 3 ? 'stabil' : (d > 0 ? 'naik ' : 'turun ') + Math.abs(d) + ' poin';
  }
  /* grafik garis kecil; skala menyesuaikan rentang data (minimal 20 poin) supaya perubahan kecil tetap terlihat */
  function spark(parent, v, label) {
    if (v.length < 2) return;
    const W = 100,
      H = 24,
      ns = 'http://www.w3.org/2000/svg',
      s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', `0 0 ${W} ${H}`);
    s.setAttribute('preserveAspectRatio', 'none');
    s.setAttribute('class', 'spark');
    s.setAttribute('role', 'img');
    s.setAttribute('aria-label', label + ': ' + v.join(', '));
    const lo0 = Math.max(0, Math.min(...v) - 5),
      hi0 = Math.min(100, Math.max(...v) + 5),
      span = Math.max(20, hi0 - lo0),
      lo = Math.max(0, Math.min(lo0, 100 - span));
    const p = document.createElementNS(ns, 'polyline');
    p.setAttribute(
      'points',
      v
        .map(
          (y, i) =>
            `${((i * W) / (v.length - 1)).toFixed(1)},${(H - 2 - Math.max(0, Math.min(1, (y - lo) / span)) * (H - 4)).toFixed(1)}`,
        )
        .join(' '),
    );
    s.appendChild(p);
    parent.appendChild(s);
  }

  window.blProgres = (dlg) => {
    let any = false;
    const head = (t) => {
      any = true;
      mk('h3', dlg, t);
    };
    const row = (t) => mk('p', dlg, t, 'prog');

    /* ruang */
    const rs = load('rstat') || {},
      bs = load('bstat') || {};
    const rk = Object.keys(rs)
        .filter((k) => rs[k] && rs[k][0])
        .sort(),
      bk = Object.keys(bs)
        .filter((k) => bs[k] && bs[k][0])
        .sort();
    if (rk.length || bk.length) {
      head('Ruang');
      rk.forEach((k) => {
        const s = rs[k];
        row(
          `Rotasi level ${+k + 1}: akurasi ${pct(s[1], s[0])}% (${s[1]} dari ${s[0]}). Salah: cermin ${s[2]}, bentuk lain ${s[3]}, waktu habis ${s[4]}.`,
        );
      });
      if (num(load('rotasi'))) row(`Rotasi, beruntun terbaik: ${load('rotasi')}.`);
      bk.forEach((k) => {
        const [m, l] = k.split('_'),
          s = bs[k];
        row(`${MODE_BALOK[+m] || 'Balok'}, level ${+l + 1}: akurasi ${pct(s[1], s[0])}% (${s[1]} dari ${s[0]}).`);
      });
    }

    /* fokus */
    const ss = load('sstat') || {},
      fs = load('fstat') || {};
    const sk = Object.keys(ss)
        .filter((k) => Array.isArray(ss[k]) && ss[k].length)
        .sort(),
      fk = Object.keys(fs)
        .filter((k) => Array.isArray(fs[k]) && fs[k].length)
        .sort();
    if (sk.length || fk.length) {
      head('Fokus');
      sk.forEach((k) => {
        const h = ss[k],
          a = h.map((x) => x.a),
          t = h.map((x) => x.t).filter(num),
          best = load('stroopRT' + k),
          tr = trend(a);
        row(
          `Stroop level ${+k + 1}: ${h.length} putaran, akurasi rata-rata ${Math.round(avg(a))}%` +
            (tr ? ` (${tr})` : '') +
            (t.length ? `, reaksi rata-rata ${avg(t).toFixed(2)} detik` : '') +
            (num(best) ? `, terbaik ${best} detik` : '') +
            '.',
        );
        spark(dlg, a, 'Akurasi Stroop level ' + (+k + 1));
        const E = { kata: 0, warna: 0, lain: 0, waktu: 0 };
        h.slice(-10).forEach((x) => x.e && Object.keys(E).forEach((q) => (E[q] += x.e[q] | 0)));
        const top = Object.keys(E).sort((x, y) => E[y] - E[x])[0];
        if (E[top] > 0) row(`Kesalahan Stroop terbanyak (10 putaran terakhir): ${ERR[top]} (${E[top]}x).`);
      });
      fk.forEach((k) => {
        const [m, l] = k.split('_'),
          h = fs[k],
          a = h.map((x) => x.a),
          rt = h.map((x) => x.rt).filter(num),
          ef = h.map((x) => x.eff).filter(num),
          tr = trend(a);
        row(
          `${MODE_FOKUS[+m] || 'Fokus'}, level ${+l + 1}: ${h.length} putaran, akurasi rata-rata ${Math.round(avg(a))}%` +
            (tr ? ` (${tr})` : '') +
            (rt.length ? `, reaksi rata-rata ${Math.round(avg(rt))} ms` : '') +
            (ef.length ? `, efek konflik rata-rata ${Math.round(avg(ef))} ms` : '') +
            '.',
        );
        spark(dlg, a, 'Akurasi ' + (MODE_FOKUS[+m] || 'Fokus') + ' level ' + (+l + 1));
      });
    }

    /* perencanaan */
    const hv = [3, 4, 5, 6, 7, 8].filter((n) => num(load('hsteps' + n))),
      gv = [3, 4, 5].filter((n) => num(load('geser' + n)));
    if (hv.length || gv.length) {
      head('Perencanaan');
      hv.forEach((n) => {
        const r = load('hsteps' + n),
          mn = 2 ** n - 1;
        row(
          `Hanoi ${n} cakram: rekor ${r} langkah (minimum ${mn}${r == mn ? ', sempurna' : ', selisih +' + (r - mn)}).`,
        );
      });
      gv.forEach((n) => {
        const t = load('geserT' + n);
        row(`Geser ${n}×${n}: rekor ${load('geser' + n)} langkah` + (num(t) ? `, tercepat ${t} detik` : '') + '.');
      });
    }

    /* rekor lain */
    const o = [];
    if (num(load('sudoku'))) o.push(`Sudoku sulit tercepat ${load('sudoku')} detik`);
    if (num(load('kode'))) o.push(`Kode terpecahkan dalam ${load('kode')} tebakan`);
    if (num(load('pola'))) o.push(`Pola, beruntun terbaik ${load('pola')}`);
    if (num(load('nback'))) o.push(`Dual n-back sampai N = ${load('nback')}`);
    const c = load('cstat');
    if (Array.isArray(c) && c[1]) o.push(`Soal coding: ${pct(c[0], c[1])}% benar (${c[0]} dari ${c[1]})`);
    if (num(load('mbest'))) o.push(`Matematika, beruntun terbaik ${load('mbest')}`);
    if (o.length) {
      head('Rekor lain');
      o.forEach((t) => row(t + '.'));
    }

    if (!any)
      mk(
        'p',
        dlg,
        'Belum ada statistik game. Mainkan Rotasi, Stroop, Hanoi atau Geser beberapa kali, lalu buka lagi.',
        'mute',
      );
  };
})();
