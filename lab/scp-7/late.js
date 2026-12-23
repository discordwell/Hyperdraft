const P = JSON.parse((await import('node:fs')).readFileSync('~/lab/scp-7/parked.json')), out = []
for (const n of ['house', 'heat']) { await mouse(1728, 934); await page().goto(`${B}/draft/scp`); await page().evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp'])))
await page().route('**/api/table/**', async (r) => { const a = await r.fetch(); let t = await a.text(); t = t.replace(/"last_turn":\s*\d+/g, '"last_turn":7'); await r.fulfill({ response: a, body: t }) })
await page().goto(`${B}/play/${P[n]}`); await page().waitForSelector('.t-play'); await wait(4000); const b = await box('.scp-late'); out.push(JSON.stringify(b)); if (b) { await page().mouse.move(b.x, b.y); await wait(700) } await shot('late-' + n) }
return out.join('\n')
