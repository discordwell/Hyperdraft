const P = JSON.parse((await import('node:fs')).readFileSync('~/lab/scp-7/parked.json'))
await mouse(1728, 934); await page().goto(`${B}/draft/scp`); await page().evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp'])))
await page().goto(`${B}/play/${P.house}`); await page().waitForSelector('.t-play'); await wait(4000); const tk = await box('.scp-tokens')
for (const c of [2, 0]) { const to = await placeAt('cell/' + c); await page().mouse.move(tk.x, tk.y); await page().mouse.down(); for (let i = 1; i <= 14; i++) { await page().mouse.move(tk.x + (to.x - tk.x) * i / 14, tk.y + (to.y - tk.y) * i / 14); await wait(18) } await wait(700); await shot(`aim2-${c}`); await page().mouse.move(5, 930); await page().mouse.up(); await wait(900)
  await page().mouse.move(to.x, to.y - 20); await wait(900); await shot(`aim2-${c}-hover`) }
