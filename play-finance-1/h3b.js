const p = S.page; const log = [];
await p.evaluate(() => { window.ev = []; });
const hist = async (n) => { await p.evaluate(() => { window.ev = []; }); await p.locator('[aria-label="What happened"]').tap(); await sleep(1300); await S.shot(n); log.push(n + ' popup ' + await p.locator('.t-inspect').count() + ' ' + JSON.stringify(await p.evaluate(() => window.ev.slice(-8)))); await p.locator('.t-close').last().tap(); await sleep(700); };
for (let i = 0; i < 5; i++) {
  const hand = await p.$$eval('.t-hand-card', a => a.map(e => e.getAttribute('aria-label')));
  const pick = ['Squirrel', 'Hedgehog', 'Golden Goose', 'Dividend', 'Trust Fund'].find(n => hand.includes(n));
  if (pick) { await S.play(pick, 195, 420).catch(() => {}); await sleep(1500); }
  await hist('h' + i);
  await p.locator('.t-end').tap(); await sleep(1500); await S.wait(40000); await sleep(1500);
  log.push((await p.locator('.t-end').allInnerTexts()).join());
  if (/No block/.test(log[log.length - 1])) { await hist('hb' + i); await p.locator('.t-end').tap(); await sleep(1500); await S.wait(40000); await sleep(1200); }
}
return log.join('\n');
