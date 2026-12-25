const s = await get('phone'); await M.begin(s); const p = s.page
await s.shot('c-door'); const b = await p.locator('.t-ways button', { hasText: 'Hard' }).boundingBox(); const t = Date.now(); await s.tap([b.x + b.width / 2, b.y + b.height / 2])
await p.waitForSelector('.t-play', { timeout: 60000 }); const ms = Date.now() - t; await wait(600); await s.shot('c-600'); await wait(1200); await s.shot('c-1800')
M.take(p.url().split('/play/')[1].split('?')[0]); return M.the() + ' ' + ms + '\n' + await M.look(s)
