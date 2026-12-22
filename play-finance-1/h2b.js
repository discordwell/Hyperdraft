const p = S.page; const log = [];
const hist = async (n) => { await p.evaluate(() => { window.ev = []; }); await p.locator('[aria-label="What happened"]').tap(); await sleep(1300); await S.shot(n); log.push(n + ' inspect ' + await p.locator('.t-inspect').count() + ' ' + JSON.stringify(await p.evaluate(() => window.ev))); await p.locator('.t-close').last().tap(); await sleep(700); };
await S.play('Squirrel', 195, 420); await sleep(2500); await hist('h1');
await S.play('Squirrel', 195, 420).catch(() => {}); await sleep(500);
const q = (await S.at('Squirrel')).filter(e => !e.h)[0]; log.push(JSON.stringify(q));
if (q) { await S.drag(q.x, q.y, 195, 330); await sleep(1500); await hist('h2'); const t = await S.hold(q.x, q.y, 'h3'); await sleep(500); await hist('h4'); }
return log.join('\n');
