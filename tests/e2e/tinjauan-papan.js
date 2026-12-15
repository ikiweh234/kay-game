const { chromium } = require(process.env.PW || 'playwright');
const fs = require('fs');
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await br.newContext({ viewport: { width: 1100, height: 900 } });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript((g) => localStorage.setItem('bl_game', g), fs.readFileSync(__dirname + '/game.json', 'utf8'));
  await p.goto('' + (process.env.BASE || 'http://localhost:8765') + '/index.html#catur');
  await p.waitForTimeout(1500);
  await p.selectOption('#anp', 'fast');
  await p.click('#ana');
  await p.waitForSelector('.rvp', { timeout: 120000 });
  await p.locator('.rvc').nth(18).click();   // 10. d4 (blunder)
  await p.waitForTimeout(800);
  await p.evaluate(() => scrollTo(0, 0));
  await p.screenshot({ path: 'rv3d.png' });
  console.log('badge ada:', await p.evaluate(() => document.querySelectorAll('#ov circle').length), 'panah hijau:', await p.evaluate(() => [...document.querySelectorAll('#ov polyline')].map(x => x.getAttribute('stroke'))));
  await p.click('#v3'); await p.waitForTimeout(800);
  await p.screenshot({ path: 'rv2d.png' });
  console.log('2D badge:', await p.evaluate(() => document.querySelectorAll('#ov circle').length), errs);
  await br.close();
})();
