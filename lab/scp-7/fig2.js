const P = JSON.parse((await import('node:fs')).readFileSync('~/lab/scp-7/parked.json')), out = []
await fresh(390, 844); await page().goto(`${B}/draft/scp`); await page().evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp'])))
await page().goto(`${B}/play/${P.labyrinth}`); await page().waitForSelector('.t-play'); await wait(4000); const said = () => page().evaluate(() => document.querySelector('.t-read-words')?.textContent.slice(0, 60) ?? 'NOTHING'), s0 = (await st()).last

await down(80, 520); await wait(60); await slide(80, 520, 200, 420); await wait(300); await shot('fig-drag'); await slide(200, 420, 30, 760); await up(); await wait(900); out.push('moves after a carry let go beside: ' + ((await st()).last - s0))
await down(80, 520); await wait(60); await slide(80, 520, 200, 420); await wait(200); await up(); await wait(1500); out.push('after a carry to the door: ' + ((await st()).last - s0))
return out.join('\n')
