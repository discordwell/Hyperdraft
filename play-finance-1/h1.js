const p = S.page;
const log = [];
await p.goto(base + '/draft/finance'); await sleep(2000);
await p.locator('.t-start').tap(); await sleep(3500);
if (await p.locator('.t-close').count()) { await p.locator('.t-close').tap(); await sleep(500); }
await p.locator('[data-move*="keep"]').tap(); await S.wait(40000); await sleep(1500);
const hand = await S.dom('.t-hand-card');
const names = await p.$$eval('.t-hand-card', a => a.map(e => e.getAttribute('aria-label')));
log.push(hand);
await p.evaluate(() => { window.ev = []; for (const t of ['pointerover', 'pointermove', 'pointerdown', 'mousemove', 'mouseover']) addEventListener(t, (e) => window.ev.push(t + ' ' + (e.pointerType || '') + ' ' + Math.round(e.clientX) + ',' + Math.round(e.clientY) + ' ' + (e.target.closest && e.target.closest('[data-look]') ? 'LOOK' : '')), true); });
await p.locator('[aria-label="What happened"]').tap(); await sleep(1200); await S.shot('h1');
log.push(JSON.stringify(await p.evaluate(() => window.ev.slice(-30))));
log.push('inspect open: ' + await p.locator('.t-inspect').count());
await p.keyboard.press('Escape');
return log.join('\n');
