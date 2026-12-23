const fs = await import('node:fs'), P = JSON.parse(fs.readFileSync('~/lab/scp-8/parked.json')), pre = process.env.PRE ?? 'q', names = (process.env.N ?? Object.keys(P).join(' ')).split(' ')
for (const size of (process.env.S ?? '390x844 1728x934').split(' ')) { const [w, h] = size.split('x').map(Number); if (w > 1000) await mouse(w, h); else await fresh(w, h); await page().goto(`${B}/draft/scp`); await page().evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp'])))
  for (const n of names) { await page().goto(`${B}/play/${P[n]}`); await page().waitForSelector('.t-play', { timeout: 20000 }); await wait(4200); await shot(`${pre}-${n}-${w}`) } }
return problems().join('\n')
