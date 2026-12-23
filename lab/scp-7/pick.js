// a choice of cards, both chairs: play Archive Sprint / Deepwell when they come
const raw = (id) => page().evaluate(async (i) => await (await fetch(`/api/table/${i}`)).json(), id), act = (id, move, at) => page().evaluate(async ([i, move, at]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) }) }, [id, move, at])
let got = 0
for (const [side, deck, foe, seed, w, h] of [['t', 'graves', 'nightshift', 3, 390, 844]]) { if (w > 1000) await mouse(w, h); else await fresh(w, h); const id = await start(B, 'scp', 'regular', seed, deck, foe); let seen = 0
  for (let n = 0; n < 90 && seen < 2; n++) { let p = await raw(id); for (let i = 0; i < 100 && !p.over && !(p.moves ?? []).some((m) => !m.why_not); i++) { await wait(120); p = await raw(id) } if (p.over) break
    const moves = p.moves.filter((m) => !m.why_not); if (moves.some((m) => m.kind === 'pick' || m.kind === 'keep' || m.kind === 'drop')) { seen++; await page().goto(`${B}/play/${id}`); await page().waitForSelector('.t-play'); await wait(3500); await shot(`pick-${++got}-${w}`) }
    const r = { pick: 0, play: 1, break: 2, take: 2, open: 2, run: 4, draw: 3, gain: 3.5, end_turn: 9, back: 8 }; const m = [...moves].sort((x, y) => (r[x.kind] ?? 5) + ((n * 7 + x.id.length * 3) % 5) / 4 - (r[y.kind] ?? 5) - ((n * 7 + y.id.length * 3) % 5) / 4)[0]; await act(id, m.id, p.last ?? (await st()).last) } }
return 'pictures ' + got
