page.setDefaultTimeout(40000)
const phone = (page.viewportSize()?.width ?? 1728) < 500, k = phone ? 'p' : 'd', out = []
const tool = (name, args) => page.evaluate(async ([name, args]) => { const r = await fetch('/mcp', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }) }); return (await r.text()).slice(0, 3000) }, [name, args])
await start({ level: 'hard', seed: 10, deck: 'blackfiles', foe_deck: 'graves', guest: 'foe' })
const code = (await page_()).guest.code
out.push((await tool('sit', { code, name: 'Tester' })).slice(0, 300)); await wait(800)
for (let r = 0; r < 3; r++) {
  for (let n = 0; n < 4; n++) {
    const p = await page_(), b = (await steps()).pop().board, m = p.moves.filter((m) => !m.why_not); if (p.turn !== 'you') break
    const at = (x) => b.cells[Number(x.placement.split('/')[1]) - 1], kind = (x) => b.cards[x.source]?.kind
    const pick = m.find((x) => x.kind === 'drop') ?? (b.cells[0].doors.length ? null : m.find((x) => x.kind === 'door' && /1$/.test(x.placement))) ?? (b.cells[0].card ? null : m.find((x) => x.kind === 'lay' && x.placement === 'cell/1' && kind(x) !== 'monster')) ?? (b.cells[1].card ? null : m.find((x) => x.kind === 'lay' && x.placement === 'cell/2' && kind(x) === 'monster')) ?? m.find((x) => x.kind === 'heat' && x.placement === 'cell/1' && at(x).heat < 3) ?? m.find((x) => x.kind === 'heat') ?? m.find((x) => x.kind === 'gain')
    if (!pick) break
    out.push(pick.label); await move(pick.id); await wait(150)
  }
  await page.reload(); await page.waitForSelector('.t-play'); await wait(1500)
  if ((await page_()).turn === 'you') await page.locator('.t-controls .t-end').click()
  await wait(1500)
  const b = (await steps()).pop().board, spot = 1; if (r === 0) out.push((await page_()).moves.map((m) => m.id).join(' '))
  void tool('play', { code, moves: [`run:${spot}`] }).then((x) => out.push(x.slice(0, 300))); await wait(3000)
  const q = await page_(); if (q.turn === 'you') { const l = q.moves.find((m) => m.kind === 'close'); out.push('close ' + l?.id); if (l) { await page.locator(`button[data-move="${l.id}"], [data-move="${l.id}"] button`).first().click(); await wait(400); await page.locator(`[data-move="${l.id}"] button`).first().click().catch(() => {}); await wait(1500) } }
  void tool('play', { code, moves: ['take'] }).then((x) => out.push(x.slice(0, 900))); await wait(5000); await shot(`gsus${k}${r}`); const w = page.waitForSelector('.scp-worked', { timeout: 30000 }).then(() => shot(`back${k}${r}`)).catch((e) => out.push('no tape'))
  void tool('play', { code, moves: ['back'] }); await w
  break
}
return out.join('\n')
