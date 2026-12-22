// as guards on the page: lay and heat with the API, end the turn with the button, and catch the tape and the curtain while the bot moves
page.setDefaultTimeout(40000)
const phone = (await page.evaluate(() => innerWidth)) < 500, k = phone ? 'p' : 'd'
const out = []; let got = 0, seen = 0
const id = await start({ level: 'hard', seed: 10, deck: 'blackfiles', foe_deck: 'graves' }); out.push(id)
const t0 = Date.now()
for (let r = 0; r < 14 && Date.now() - t0 < 230000 && !(got && seen); r++) {
  for (let n = 0; n < 12; n++) {
    const p = await page_(); if (p.over) return out.join('\n') + JSON.stringify(p.over) + JSON.stringify((await steps()).filter((x) => x.kind === 'back').map((x) => [x.n, x.by]))
    if (p.turn !== 'you') break
    const b = (await steps()).pop().board, m = p.moves.filter((m) => !m.why_not), by = (f) => m.find(f)
    const pick = by((x) => x.kind === 'lock') ?? by((x) => x.kind === 'close') ?? by((x) => x.kind === 'leave') ?? by((x) => x.kind === 'drop') ?? by((x) => x.kind === 'pick') ?? m.filter((x) => x.kind === 'lay' && b.cards[x.source]?.kind !== 'monster').pop() ?? by((x) => x.kind === 'lay' && b.cells.filter((c) => c.card).length < 3) ?? by((x) => x.kind === 'heat' && b.cells[Number(x.placement.split('/')[1]) - 1].heat < 4) ?? by((x) => x.kind === 'gain') ?? by((x) => x.kind === 'end_turn') ?? m[0]
    if (pick.kind === 'end_turn' || (b.you.actions === 0 && !b.run && !b.question)) break
    await move(pick.id); await wait(80); if (!b.run) await idle()
  }
  await page.reload(); await page.waitForSelector('.t-play'); await wait(900)
  if ((await page_()).turn === 'you') await page.locator('.t-controls .t-end').click().catch(() => out.push('no end'))
  for (let i = 0; i < 400; i++) {
    const s = await page.evaluate(() => ({ w: document.querySelector('.scp-worked')?.textContent, s: !!document.querySelector('.scp-scene:not([data-gone]) .scp-suspects') }))
    if (s.w) { got++; await wait(500); await shot(`back${k}${got}`); out.push(`round ${r}: ${s.w}`); await wait(1500) }
    if (s.s && !seen) { seen++; await wait(200); await shot(`gsus${k}`) }
    const p = await page_(); if (p.over || (p.turn === 'you' && !(await page.evaluate(() => document.querySelector('.t-play').hasAttribute('data-watching'))))) break
    await wait(60)
  }
}
return out.join('\n') + '\n' + (await st()).slice(0, 600)
