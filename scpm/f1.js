const DOORS = /Doorbreaker|Containment Door|Black Vault|Last-Door|Hallway|Lattice|Choir|Theater|Desk|Labyrinth/
let seed = 0
for (seed = 1; seed < 400; seed++) {
  const n = await page.evaluate(async (seed) => { const j = await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'scp', deck: 'corridor', foe_deck: 'graves', level: 'regular', seed }) })).json(); const p = await (await fetch(`/api/table/${j.id}?since=-1`)).json(); const b = p.steps.at(-1).board; return b.you.hand.filter((c) => b.cards[c].door).length }, seed)
  if (n >= 4) break
}
await start({ deck: 'corridor', foe_deck: 'graves', level: 'regular', seed }, 'fast'); await idle()
for (let i = 0; i < 3; i++) { const p = await page_(); await move(p.moves.find((m) => !m.why_not && m.kind === 'door' && m.placement === 'door/2').id) }
await page.reload(); await page.waitForSelector('.t-play'); await idle(); await wait(1500)
const p = await page_(), no = p.moves.find((m) => m.why_not && m.kind === 'door')
const w = page.viewportSize().width
await drag(`[data-thing="${no.source}"]`, '[data-place="door/2"]'); await wait(350); await shot(`m-fourth-${w}`)
return [seed, no, (await page_()).last]
