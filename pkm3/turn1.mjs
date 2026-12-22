import { match, W } from './lib.mjs'
for (const size of ['desk', 'phone']) { let s, m; for (let seed = 1; seed < 30 && !s; seed++) { m = await match({ size, deck: 'Festival', foe: 'Dragapult', seed }); s = await m.until((s) => s.board.turn >= 1); const c = s?.board.cards; if (!(s && s.board.turn === 1 && s.board.you.hand.some((h) => c[h].kind === 'Supporter') && s.moves.some((x) => x.kind === 'energy' && x.targets[0] === s.board.you.active))) { s = null; await m.close() } }
  if (!s) { console.log('none'); continue } await m.show()
  const e = s.moves.find((x) => x.kind === 'energy' && x.targets[0] === s.board.you.active), sup = s.board.you.hand.find((h) => s.board.cards[h].kind === 'Supporter')
  await m.drag(await m.thing(e.source, 0.5, 0.3), await m.thing(e.targets[0], 0.5, 0.4), { on: async () => { await W(700); await m.page.screenshot({ path: `/tmp/pkm3/shots/first-${size}-a.png` }) } })
  await W(1500); const p = await m.thing(sup, 0.4, 0.3); if (size === 'desk') { await m.page.mouse.move(p.x, p.y, { steps: 4 }); await W(1500) } else { await m.tap(p); await W(600) }
  await m.page.screenshot({ path: `/tmp/pkm3/shots/first-${size}-b.png` }); await m.close() }
