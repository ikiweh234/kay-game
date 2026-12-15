const { chromium, devices } = require(process.env.PW || 'playwright');
const fs = require('fs');
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const game = fs.readFileSync(__dirname + '/game.json', 'utf8');
  for (const [name, opts, prof] of [['hp', { ...devices['Pixel 7'] }, 'fast'], ['desktop', { viewport: { width: 1100, height: 900 } }, 'bal']]) {
    const ctx = await br.newContext(opts);
    const p = await ctx.newPage();
    const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript((g) => { if (!localStorage.getItem('bl_game')) localStorage.setItem('bl_game', g); }, game);
    await p.goto('' + (process.env.BASE || 'http://localhost:8765') + '/index.html#catur');
    await p.waitForTimeout(1500);
    await p.selectOption('#anp', prof);
    await p.locator('#ana').scrollIntoViewIfNeeded();
    const t0 = Date.now();
    await p.click('#ana');
    await p.waitForTimeout(3000);
    console.log(name, 'status awal:', await p.evaluate(() => document.querySelector('#anr p').textContent), '| tombol hentikan:', await p.locator('#anr button').first().textContent());
    await p.waitForSelector('.rvp', { timeout: 240000 });
    console.log(name, prof, 'selesai dalam', ((Date.now() - t0) / 1000).toFixed(1), 'dtk');
    console.log(await p.evaluate(() => document.querySelector('.rvp p').textContent));
    console.log(await p.evaluate(() => [...document.querySelectorAll('#anr > p')].map((x) => x.textContent).join(' / ')));
    await p.locator('.rvc').nth(10).click();
    await p.waitForTimeout(500);
    console.log('keterangan:', await p.textContent('#rvl'));
    await p.locator('#catur').scrollIntoViewIfNeeded();
    await p.screenshot({ path: 'rv_' + name + '.png' });
    console.log(name, 'galat JS:', errs);
    await ctx.close();
  }
  await br.close();
})();
