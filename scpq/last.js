page.setDefaultTimeout(40000)
await start({ level: 'regular', seed: 33, deck: 'graves', foe_deck: 'corridor' }); await idle()
let p = await page_(); const say = []
for (const f of [(m) => m.kind === 'play' && /Sato|Defector/.test(m.label), (m) => m.id === 'run:0', (m) => m.kind === 'break']) { p = await page_(); const m = p.moves.find((m) => !m.why_not && f(m)); say.push(m?.label ?? 'none'); if (m) { await move(m.id); await wait(500); await idle() } }
await page.reload(); await page.waitForSelector('.t-play'); await wait(1500); await shot('officep')
await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', '[]')); await page.goto(`${base}/draft/scp`); await wait(2500); await shot('introp0')
const b = page.locator('.t-start, .t-door-ready .t-button').first(); if (await b.count()) { await b.click(); await wait(3500); await shot('introp1') }
return say.join('\n') + page.url()
