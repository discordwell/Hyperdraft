const fs2 = await import('node:fs'), P2 = JSON.parse(fs2.readFileSync('~/lab/scp-7/parked.json'))
await mouse(1728, 934); await page().goto(`${B}/draft/scp`); await page().evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp'])))
await page().goto(`${B}/play/${P2.house}`); await page().waitForSelector('.t-play'); await wait(5000)
for (const n of [2, 4]) { const r = await page().evaluate((n) => { const e = document.querySelectorAll('.scp-hand .t-hand-card')[n - 1].getBoundingClientRect(); return [e.left + 30, e.top + 60] }, n); await page().mouse.move(...r); await wait(180); await shot(`up-${n}-a`); await wait(1200); await shot(`up-${n}-b`); await page().mouse.move(900, 300); await wait(600) }
