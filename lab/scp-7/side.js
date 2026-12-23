// a job that breaks in, carried over a cell and over the office: a match with The Door That Opens Sideways in the hand
const out = [], raw = (id) => page().evaluate(async (i) => await (await fetch(`/api/table/${i}`)).json(), id), act = (id, move, at) => page().evaluate(async ([i, move, at]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) }) }, [id, move, at])
await fresh(390, 844); let found
for (let seed = 1; seed < 14 && !found; seed++) { const id = await start(B, 'scp', 'regular', seed, 'graves', 'nightshift'); for (let n = 0; n < 24; n++) { let p = await raw(id); for (let i = 0; i < 100 && !p.over && !(p.moves ?? []).some((m) => !m.why_not); i++) { await wait(100); p = await raw(id) } if (p.over) break
  const b = p.steps.at(-1).board, side = b.you.hand.find((c) => /Sideways/.test(b.cards[c].name)); const ms = p.moves.filter((m) => m.source === side && !m.why_not && m.kind === 'play'); if (side && ms.length && !b.run && b.cells.some((c) => c.card)) { found = { id, side, ms }; break }
  const m = p.moves.filter((m) => !m.why_not && !['back'].includes(m.kind)).sort((x, y) => (x.kind === 'end_turn') - (y.kind === 'end_turn') || (x.kind === 'run') - (y.kind === 'run'))[0]; await act(id, m.id, p.last ?? (await st()).last) } }
if (!found) return 'not found'
out.push(JSON.stringify(found.ms.map((m) => [m.label, m.placement, m.targets])))
await page().goto(`${B}/play/${found.id}`); await page().waitForSelector('.t-play'); await wait(4000); const c = await thingAt(found.side); let k = 0
for (const place of [...new Set(found.ms.map((m) => m.placement))].slice(0, 3)) { const to = await placeAt(place); await down(c.l + 20, c.y); await wait(60); await slide(c.l + 20, c.y, to.x, to.y); await wait(700); await shot('side-' + k++); await slide(to.x, to.y, 385, 838); await up(); await wait(800) }
return out.join('\n')
