const { chromium, devices } = require(process.env.PW || 'playwright');
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const base = '' + (process.env.BASE || 'http://localhost:8765') + '/index.html';
  const errs = [];
  const ctx = await br.newContext({ ...devices['Pixel 7'] });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base + '#catur');
  await p.waitForTimeout(1500);
  const cdp = await ctx.newCDPSession(p);
  const sqc = (s) => p.evaluate((s) => {
    const t = use3 ? $('c3') : $('bd'), r = t.getBoundingClientRect();
    if (use3) { const q = window.pt3(s); return { x: r.left + q.x * r.width, y: r.top + q.y * r.height }; }
    const f = s.charCodeAt(0) - 97, k = 8 - +s[1], fl = me == 'b';
    return { x: r.left + ((fl ? 7 - f : f) + 0.5) / 8 * r.width, y: r.top + ((fl ? 7 - k : k) + 0.5) / 8 * r.height };
  }, s);
  const touch = async (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type == 'touchEnd' ? [] : [{ x, y }] });
  const tdrag = async (a, b) => {
    const A = await sqc(a), B = await sqc(b);
    await touch('touchStart', A.x, A.y);
    if (a != b) for (let i = 1; i <= 6; i++) await touch('touchMove', A.x + (B.x - A.x) * i / 6, A.y + (B.y - A.y) * i / 6);
    await touch('touchEnd');
    await p.waitForTimeout(80);
  };
  const info = () => p.evaluate(() => { const s = document.getElementById('ov'); return { strokes: [...s.querySelectorAll('polyline')].map((x) => x.getAttribute('stroke')), sq: [...s.querySelectorAll('path')].map((x) => x.getAttribute('fill')) }; });
  const scrollY0 = await p.evaluate(() => scrollY);
  await p.locator('#arw').scrollIntoViewIfNeeded();
  // 1. tanpa mode panah: seret di papan tidak menggambar
  await p.locator('#c3').scrollIntoViewIfNeeded();
  await tdrag('e2', 'e4');
  console.log('tanpa mode panah:', await info());
  // 2. mode panah + warna
  await p.locator('#arw').scrollIntoViewIfNeeded();
  await p.tap('#arw');
  console.log('arw pressed:', await p.getAttribute('#arw', 'aria-pressed'));
  const colors = { y: '#f2b21f', g: '#6fbf4a', r: '#e04a4a', b: '#3b82f6' };
  for (const [k, c] of Object.entries(colors)) {
    await p.locator('#arwk [data-k=' + k + ']').tap();
    await p.locator('#c3').scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
    await p.tap('#arwc').catch(() => {});
    await p.locator('#c3').scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
    await tdrag('e2', 'e4');
    await tdrag('d4', 'd4');
    const i = await info();
    console.log('warna', k, 'panah', i.strokes, 'sorot', i.sq, i.strokes[0] == c ? 'OK' : 'SALAH');
  }
  // 3. Auto
  await p.locator('#arwk [data-k=""]').tap();
  await p.locator('#c3').scrollIntoViewIfNeeded();
  await p.tap('#arwc').catch(() => {});
  await tdrag('e2', 'e4'); await tdrag('d4', 'd4');
  console.log('auto:', await info());
  console.log('tersimpan bl_arwk =', await p.evaluate(() => localStorage.getItem('bl_arwk')));
  // 4. pilih merah lalu muat ulang: pilihan dipulihkan
  await p.locator('#arwk [data-k=r]').tap();
  await p.reload(); await p.waitForTimeout(1200);
  console.log('setelah muat ulang, tombol merah pressed:', await p.getAttribute('#arwk [data-k=r]', 'aria-pressed'));
  // 5. halaman tidak ikut tergulir saat menyeret di mode panah
  await p.locator('#arw').scrollIntoViewIfNeeded(); await p.tap('#arw');
  await p.locator('#c3').scrollIntoViewIfNeeded();
  const y1 = await p.evaluate(() => scrollY);
  await tdrag('a1', 'a5');
  const y2 = await p.evaluate(() => scrollY);
  console.log('scrollY sebelum/sesudah seret:', y1, y2, y1 == y2 ? 'OK' : 'HALAMAN TERGULIR');
  await p.screenshot({ path: 'm_arrows.png' });
  console.log('galat JS:', errs);
  await br.close();
})();
