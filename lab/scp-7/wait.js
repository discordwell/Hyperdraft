const P = JSON.parse((await import('node:fs')).readFileSync('~/lab/scp-7/parked.json')), out = []
for (const [w, h] of [[390, 844], [1728, 934]]) { if (w > 1000) await mouse(w, h); else await fresh(w, h); await page().goto(`${B}/draft/scp`); await page().evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp'])))
await page().goto(`${B}/play/${P.close}`); await page().waitForSelector('.t-play'); await wait(3500)
const seen = []; for (let i = 0; i < 60; i++) { seen.push(await page().evaluate(() => [...document.querySelectorAll('.scp-figure img')].map((e) => { const m = new DOMMatrix(getComputedStyle(e).transform); return Math.round(m.e) + ',' + Math.round(m.f) }).join(' '))); if (i % 6 === 0 && i < 48) await shot(`wait-${w}-${i / 6}`); await wait(120) }
out.push(w + ': ' + seen.join(' | ')) }
return out.join('\n')
