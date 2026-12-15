(() => {
  /* simpan dan lanjutkan permainan */
  const saved = store('game');
  if (saved && saved.pgn && g.load_pgn(saved.pgn)) {
    me = saved.me;
    $('side').value = me;
    sel = null;
    const h = g.history({ verbose: true });
    last = h[h.length - 1] || null;
    busy = false;
    engine();
    cdraw();
    reply();
  }
  const old = cdraw;
  cdraw = () => {
    old();
    store('game', { pgn: g.pgn(), me });
  };
  /* analisis */
  let w = null;
  const out = $('anr');
  const stop = () => {
    if (w) {
      w.terminate();
      w = null;
    }
    $('ana').disabled = false;
  };
  ['new', 'side', 'undo'].forEach((i) =>
    $(i).addEventListener('click', () => {
      stop();
      out.innerHTML = '';
    }),
  );
  /* pilihan kecepatan analisis (kunci bl_anp) */
  const hint = () => {
    const v = $('anp').value;
    $('anph').textContent = v == 'fast' ? 'Lebih cepat, sedikit kurang akurat.' : v == 'deep' ? 'Paling akurat, bisa lama di HP.' : '';
  };
  if (['auto', 'fast', 'bal', 'deep'].includes(store('anp'))) $('anp').value = store('anp');
  $('anp').onchange = () => {
    store('anp', $('anp').value);
    hint();
  };
  hint();
  $('ana').onclick = () => {
    const moves = g.history({ verbose: true });
    out.innerHTML = '';
    if (!moves.some((m) => m.color == me)) {
      out.textContent = 'Mainkan beberapa langkah dulu.';
      return;
    }
    stop();
    $('ana').disabled = true;
    const r = new Chess(),
      pos = [{ fen: r.fen() }];
    moves.forEach((m) => {
      r.move(m.san);
      pos.push({ fen: r.fen(), over: r.game_over(), mate: r.in_checkmate() });
    });
    const R0 = window.BLReview,
      bookN = R0 ? R0.bookPlies(moves).n : 0; /* langkah buku tidak perlu dianalisis */
    /* profil kecepatan: waktu per posisi menyesuaikan jumlah posisi supaya permainan panjang tidak terlalu lama */
    const need = pos.filter((p, k) => k >= bookN && !p.over).length,
      env = {
        touch: !!(window.matchMedia && matchMedia('(pointer:coarse)').matches),
        cores: navigator.hardwareConcurrency,
        mem: navigator.deviceMemory,
      },
      P = R0 ? R0.plan($('anp').value, need, env) : { key: 'deep', depth: 12, ms: 4000 };
    let i = 0,
      sc = {},
      done = 0,
      t0 = Date.now();
    const st = el('p', out),
      who = me,
      kill = el('button', out, 'Hentikan analisis');
    kill.onclick = () => {
      stop();
      kill.remove();
      st.textContent = 'Analisis dihentikan.';
    };
    w = new Worker('stockfish.js');
    w.onerror = () => {
      stop();
      st.textContent = 'Analisis gagal. Muat ulang halaman.';
    };
    const next = () => {
      if (i == pos.length) return finish();
      const sisa = done > 2 ? Math.max(1, Math.round((((Date.now() - t0) / done) * (need - done)) / 1000)) : null;
      st.textContent =
        'Menganalisis posisi ' + (i + 1) + ' dari ' + pos.length + (sisa ? ' (sisa sekitar ' + (sisa >= 90 ? Math.round(sisa / 60) + ' menit' : sisa + ' detik') + ')' : '') + '…';
      const p = pos[i];
      if (i < bookN) {
        p.v = 0;
        i++;
        return next();
      }
      if (p.over) {
        p.v = p.mate ? -2000 : 0;
        i++;
        return next();
      }
      sc = {};
      w.postMessage('position fen ' + p.fen);
      w.postMessage('go depth ' + P.depth + ' movetime ' + P.ms);
    };
    w.onmessage = (e) => {
      const s = String(e.data);
      let m;
      if ((m = s.match(/score (cp|mate) (-?\d+)/)))
        sc[+((s.match(/multipv (\d+)/) || [])[1] || 1)] =
          m[1] == 'cp' ? Math.max(-2000, Math.min(2000, +m[2])) : +m[2] > 0 ? 2000 : -2000;
      else if ((m = s.match(/^bestmove (\S+)/))) {
        pos[i].v = sc[1] || 0;
        pos[i].v2 = sc[2]; /* skor langkah terbaik kedua (MultiPV 2); kosong jika hanya satu langkah legal */
        pos[i].best = m[1];
        done++;
        i++;
        next();
      }
    };
    const finish = () => {
      stop();
      kill.remove();
      const bad = [],
        R = window.BLReview,
        res = R ? moves.map((m, k) => (k < bookN ? { cls: 'book', loss: 0 } : R.classify(pos[k], pos[k + 1], m))) : null;
      moves.forEach((m, k) => {
        if (m.color != who) return;
        const loss = pos[k].v + pos[k + 1].v,
          b = pos[k].best;
        if (!b || b == m.from + m.to + (m.promotion || '')) return;
        if (res ? !R.BURUK.includes(res[k].cls) : loss < 80) return;
        const t = new Chess(pos[k].fen),
          x = t.move({ from: b.slice(0, 2), to: b.slice(2, 4), promotion: b[4] || 'q' });
        bad.push({ k, m, loss, x: x ? x.san : b, cls: res && res[k].cls });
      });
      bad.sort((a, b) => b.loss - a.loss);
      st.textContent = bad.length ? 'Kesalahan terbesarmu:' : 'Tidak ada kesalahan besar. Bagus.';
      bad
        .slice(0, 3)
        .forEach((b) =>
          el(
            'p',
            out,
            'Langkah ' +
              ((b.k >> 1) + 1) +
              ': ' +
              b.m.san +
              (b.cls
                ? ' (' + R.NAMA[b.cls].toLowerCase() + ')'
                : b.loss >= 300
                  ? ' (blunder)'
                  : b.loss >= 150
                    ? ' (kesalahan)'
                    : ' (kurang tepat)') +
              '. Lebih baik: ' +
              b.x +
              '.',
          ),
        );
      if (res) document.dispatchEvent(new CustomEvent('bl:review', { detail: { moves, pos, res, who } }));
    };
    w.postMessage('uci');
    w.postMessage('setoption name MultiPV value 2');
    next();
  };
})();
