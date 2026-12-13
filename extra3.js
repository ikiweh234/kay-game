/* latihan endgame dan petunjuk sudoku lanjutan */
(() => {
  const host = document.getElementById('catur');
  if (!host || !window.Chess) return;
  const LV = [
    ['Ratu lawan raja', '4k3/8/8/8/8/8/8/3QK3 w - - 0 1'],
    ['Benteng lawan raja', '4k3/8/8/8/8/8/8/R3K3 w - - 0 1'],
    ['Promosikan pion', '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1'],
  ];
  const d = document.createElement('details');
  d.className = 'ex';
  d.innerHTML =
    '<summary>Latihan endgame</summary><div class="row"><select aria-label="Jenis endgame"></select><button type="button">Ulangi</button></div><div class="board"></div><p role="status"></p>';
  host.append(d);
  const sel = d.querySelector('select'),
    bd = d.querySelector('.board'),
    out = d.querySelector('p');
  LV.forEach((l, i) => sel.add(new Option(l[0], i)));
  let c, from, moves, over;
  const end = (text, ok) => {
    over = true;
    if (ok) document.dispatchEvent(new Event('bl:act'));
    out.className = ok ? 'good' : 'bad';
    out.textContent = text;
  };
  function draw() {
    bd.textContent = '';
    c.board().forEach((r, y) =>
      r.forEach((p, x) => {
        const sq = 'abcdefgh'[x] + (8 - y),
          b = document.createElement('div');
        b.className = 'sq ' + ((x + y) % 2 ? 'd' : 'l') + (sq === from ? ' sel' : '');
        if (p) {
          b.textContent = { k: '♚', q: '♛', r: '♜', p: '♟', b: '♝', n: '♞' }[p.type] + '\uFE0E';
          b.classList.add(p.color);
        }
        b.setAttribute('aria-label', sq);
        b.onclick = () => tap(sq);
        bd.append(b);
      }),
    );
  }
  /* raja bertahan: makan buah kalau bisa, kalau tidak menuju tengah */
  function reply() {
    const score = (m) =>
      (m.captured ? 100 : 0) - Math.abs(m.to.charCodeAt(0) - 100.5) - Math.abs(m.to[1] - 4.5) + Math.random() * 0.5;
    c.move(c.moves({ verbose: true }).sort((a, b) => score(b) - score(a))[0]);
  }
  function tap(sq) {
    if (over) return;
    const p = c.get(sq);
    if (p && p.color === 'w') {
      from = sq;
      return draw();
    }
    if (!from) return;
    const m = c.move({ from, to: sq, promotion: 'q' });
    from = null;
    if (!m) return draw();
    moves++;
    if (m.promotion) end('Pion berhasil promosi dalam ' + moves + ' langkah.', true);
    else if (c.in_checkmate()) end('Skakmat dalam ' + moves + ' langkah.', true);
    else if (c.in_stalemate()) end('Pat: raja hitam tidak bisa jalan tetapi tidak diskak. Ulangi.');
    else {
      reply();
      if (
        c
          .board()
          .flat()
          .filter((x) => x && x.color === 'w').length < 2
      )
        end('Buahmu dimakan. Ulangi.');
      else if (moves >= 50) end('Sudah 50 langkah. Ulangi.');
      else {
        out.className = '';
        out.textContent = 'Langkah ' + moves + '. Putih jalan.';
      }
    }
    draw();
  }
  function start() {
    c = new Chess(LV[sel.value][1]);
    from = null;
    moves = 0;
    over = false;
    out.className = '';
    out.textContent = 'Putih jalan.';
    draw();
  }
  sel.onchange = d.querySelector('button').onclick = start;
  start();
})();

/* pasangan kandidat dan kandidat penunjuk */
function advancedHint(cand) {
  const N9 = [0, 1, 2, 3, 4, 5, 6, 7, 8],
    units = [];
  N9.forEach((u) =>
    units.push(
      ['baris', N9.map((k) => u * 9 + k)],
      ['kolom', N9.map((k) => k * 9 + u)],
      ['kotak', N9.map((k) => ((u / 3) | 0) * 27 + ((k / 3) | 0) * 9 + (u % 3) * 3 + (k % 3))],
    ),
  );
  const steps = [],
    drop = (cells, ds) => {
      let hit = false;
      cells.forEach((i) => {
        const n = cand[i].filter((v) => !ds.includes(v));
        if (n.length < cand[i].length) {
          cand[i] = n;
          hit = true;
        }
      });
      return hit;
    };
  const single = () => {
    let i = cand.findIndex((c) => c.length === 1);
    if (i >= 0) return [i, cand[i][0]];
    for (const [, u] of units)
      for (let v = 1; v < 10; v++) {
        const s = u.filter((i) => cand[i].includes(v));
        if (s.length === 1) return [s[0], v];
      }
  };
  const eliminate = () => {
    for (const [name, u] of units) {
      for (const a of u)
        if (cand[a].length === 2) {
          const b = u.find((x) => x !== a && String(cand[x]) === String(cand[a]));
          if (
            b !== undefined &&
            drop(
              u.filter((x) => x !== a && x !== b),
              cand[a],
            )
          )
            return 'pasangan ' + cand[a].join(' dan ') + ' di satu ' + name;
        }
      if (name === 'kotak')
        for (let v = 1; v < 10; v++) {
          const s = u.filter((i) => cand[i].includes(v));
          if (s.length < 2) continue;
          for (const [ln, l] of units)
            if (
              ln !== 'kotak' &&
              s.every((i) => l.includes(i)) &&
              drop(
                l.filter((i) => !u.includes(i)),
                [v],
              )
            )
              return 'angka ' + v + ' di sebuah kotak hanya ada pada satu ' + ln;
        }
    }
  };
  for (let t = 0; t < 30; t++) {
    const why = eliminate();
    if (!why) return null;
    steps.push(why);
    const s = single();
    if (s) return { i: s[0], v: s[1], steps };
  }
  return null;
}
