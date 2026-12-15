const { chromium } = require(process.env.PW || 'playwright');
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const base = '' + (process.env.BASE || 'http://localhost:8765') + '/index.html';
  const errs = [];
  const ctx = await br.newContext({ viewport: { width: 1100, height: 900 } });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base + '#catur');
  await p.waitForTimeout(1500);
  const sq = (s) => p.evaluate((s) => {
    const t = use3 ? $('c3') : $('bd'), r = t.getBoundingClientRect();
    if (use3) { const q = window.pt3(s); return { x: r.left + q.x * r.width, y: r.top + q.y * r.height }; }
    const f = s.charCodeAt(0) - 97, k = 8 - +s[1], fl = me == 'b';
    return { x: r.left + ((fl ? 7 - f : f) + 0.5) / 8 * r.width, y: r.top + ((fl ? 7 - k : k) + 0.5) / 8 * r.height };
  }, s);
  const drag = async (a, b, btn = 'right', mods = []) => {
    const A = await sq(a), B = await sq(b);
    for (const m of mods) await p.keyboard.down(m);
    await p.mouse.move(A.x, A.y); await p.mouse.down({ button: btn });
    if (a != b) { await p.mouse.move((A.x + B.x) / 2, (A.y + B.y) / 2, { steps: 4 }); await p.mouse.move(B.x, B.y, { steps: 4 }); }
    await p.mouse.up({ button: btn });
    for (const m of mods) await p.keyboard.up(m);
  };
  const info = () => p.evaluate(() => {
    const s = document.getElementById('ov');
    return { poly: s.querySelectorAll('polyline').length, strokes: [...s.querySelectorAll('polyline')].map((x) => x.getAttribute('stroke')), paths: [...s.querySelectorAll('path')].map((x) => x.getAttribute('fill')) };
  });
  for (const mode of ['3D', '2D']) {
    if (mode == '2D') { await p.click('#v3'); await p.waitForTimeout(600); }
    await p.click('#arwc');
    await drag('e2', 'e4');
    await drag('g1', 'f3', 'right', ['Shift']);
    await drag('b1', 'c3', 'right', ['Control']);
    await drag('d1', 'h5', 'right', ['Alt']);
    await drag('g1', 'h3');         // kuda: bukan L tapi tanpa cek aturan -> lurus-miring? (g1-h3 adalah L)
    await drag('d4', 'd4');         // sorot kotak (merah)
    await drag('c4', 'c4', 'right', ['Shift']);
    console.log(mode, await info(), 'use3=', await p.evaluate(() => use3));
    await p.screenshot({ path: 'a_' + mode + '.png' });
    // klik kiri menghapus
    const q = await sq('e5'); await p.mouse.click(q.x, q.y);
    console.log(mode, 'setelah klik kiri:', await info());
  }
  console.log('galat JS:', errs);
  await br.close();
})();
