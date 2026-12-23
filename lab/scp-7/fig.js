const P = JSON.parse((await import('node:fs')).readFileSync('~/lab/scp-7/parked.json')), out = []
await mouse(1728, 934); await page().goto(`${B}/draft/scp`); await page().evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp'])))
await page().goto(`${B}/play/${P.last}`); await page().waitForSelector('.t-play'); await wait(4000)
for (const [x, y] of [[270, 700], [270, 650], [420, 620]]) { await page().mouse.move(5, 500); await wait(300); await page().mouse.move(x - 5, y); await wait(60); await page().mouse.move(x, y); for (const t of [700, 1500]) { await wait(t); out.push(`${x},${y} ${t}: ` + await page().evaluate(([x, y]) => (document.elementFromPoint(x, y)?.className ?? '') + ' | ' + (document.querySelector('.t-read-words')?.textContent ?? 'NOTHING') + ' | ' + (document.querySelector('.scp-says p')?.textContent ?? ''), [x, y])) } }
return out.join('\n')
