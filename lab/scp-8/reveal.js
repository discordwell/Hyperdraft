const fs = await import('node:fs'), P = JSON.parse(fs.readFileSync('~/lab/scp-8/parked.json')), out = []
const desk = process.env.S !== 'phone'; if (desk) await mouse(1728, 934); else await fresh(390, 844)
await page().goto(`${B}/draft/scp`); await page().evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp'])))
await page().goto(`${B}/play/${P[process.env.N]}`); await page().waitForSelector('.t-play', { timeout: 20000 }); await wait(4200)
const b = await box('.scp-doorway[data-now], .scp-ways .scp-tape'); out.push(JSON.stringify(b))
const w = await page().evaluate(() => [...document.querySelectorAll('.scp-ways button, .t-controls button, .scp-way')].map((e) => `${e.className} ${e.textContent} ${Math.round(e.getBoundingClientRect().left + e.getBoundingClientRect().width / 2)},${Math.round(e.getBoundingClientRect().top + e.getBoundingClientRect().height / 2)}`)); out.push(w.join('\n'))
const at = w.map((s) => /Open/.test(s) && s.match(/(\d+),(\d+)$/)).find(Boolean)
if (at) { if (desk) await page().mouse.click(+at[1], +at[2]); else { await tap(+at[1], +at[2]); await wait(500); await tap(+at[1], +at[2]) } } else if (desk) await page().mouse.click(b.x, b.y); else await tap(b.x, b.y)
for (let i = 0; i < 16; i++) { await wait(120); await shot(`rv-${process.env.N}-${desk ? 1728 : 390}-${String(i).padStart(2, '0')}`) }
return out.join('\n') + problems().join('\n')
