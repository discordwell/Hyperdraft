// hands of every size at the desk and on a phone: which sign of a card is under the next card or under the edge of the window
const raw = (id) => page().evaluate(async (i) => await (await fetch(`/api/table/${i}`)).json(), id), act = (id, move, at) => page().evaluate(async ([i, move, at]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) }) }, [id, move, at])
const cutBy = () => page().evaluate(() => { const cards = [...document.querySelectorAll('.scp-hand .t-hand-card')]; let all = 0; const bad = []
  for (const c of cards) for (const m of c.querySelectorAll('.scp-card-n .scp-mark, .scp-card-n > .scp-mark')) { const r = m.getBoundingClientRect(); if (!r.width) continue; all++
    const free = (x, y) => y < innerHeight - 1 && document.elementsFromPoint(x, y).find((e) => e.closest('.t-hand-card'))?.closest('.t-hand-card') === c
    if (!free(r.right - 1, r.top + r.height / 2) || !free(r.right - 1, r.bottom - 2)) bad.push(`${c.querySelector('b')?.textContent}: ${m.dataset.is} ${m.textContent}${r.bottom > innerHeight - 1 ? ' (edge)' : ''}`) }
  const w = cards[0]?.getBoundingClientRect(); const f = document.querySelector('.scp-hand .scp-card-n .scp-mark'); return { cards: cards.length, card: w && Math.round(w.width), type: f && getComputedStyle(f).fontSize, all, bad } })
const out = [], seen = {}
for (const [side, deck, foe, seed] of [['t', 'graves', 'nightshift', 3], ['g', 'nightshift', 'graves', 4], ['t', 'graves', 'nightshift', 11], ['g', 'nightshift', 'graves', 12]]) {
  await mouse(1728, 934); await page().goto(`${B}/draft/scp`); await page().evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp']))); const id = await start(B, 'scp', 'regular', seed, deck, foe)
  for (let n = 0; n < 26; n++) { let p = await raw(id); for (let i = 0; i < 100 && !p.over && !(p.moves ?? []).some((m) => !m.why_not); i++) { await wait(120); p = await raw(id) } if (p.over) break
    const moves = p.moves.filter((m) => !m.why_not), size = p.steps.at(-1)?.board?.you?.hand?.length ?? 0
    if (moves.some((m) => m.kind === 'draw' || m.kind === 'end_turn') && size >= 5 && (seen[side + size] ?? 0) < 1) { seen[side + size] = 1
      for (const [w, h] of (process.env.S ?? '1728x934 1280x720').split(' ').map((v) => v.split('x').map(Number))) { if (w > 1000) await mouse(w, h); else await fresh(w, h); await page().goto(`${B}/draft/scp`); await page().evaluate(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['scp']))); await page().goto(`${B}/play/${id}`); await page().waitForSelector('.t-play'); await wait(6500); await shot(`fan-${side}${size}-${w}`); out.push(`${side}${size} ${w} ` + JSON.stringify(await cutBy())) } }
    const r = { draw: 1, pick: 0, drop: 0, keep: 0, end_turn: 9, back: 2 }, m = [...moves].sort((x, y) => (r[x.kind] ?? 12) - (r[y.kind] ?? 12))[0]; await act(id, m.id, p.last ?? (await st()).last) } }
return out.join('\n')
