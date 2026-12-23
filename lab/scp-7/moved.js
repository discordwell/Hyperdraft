// every thing that can be pressed is tapped once; then: what lies now where its neighbours lay, and was a move made?
const W = +(process.env.W ?? 390), H = +(process.env.H ?? 844), GAMES = (process.env.GAMES ?? 'graves:nightshift:3 blackfiles:serpent:4').split(' '), out = { push: (l) => console.log(l), join: () => 'done' }, seen = new Set()
const gather = () => page().evaluate(() => { const P = 'button, [data-place], .t-board [data-thing], a, .scp-tokens', o = {}, key = (e) => e.dataset.thing ? 'T:' + e.dataset.thing : e.dataset.place ? 'P:' + e.dataset.place : 'B:' + (e.dataset.move ?? e.className?.split(' ').slice(0, 3).join('.') + ':' + (e.getAttribute('aria-label') ?? ''))
  window.__key = (e) => { const p = e?.closest(P); return p ? key(p) : null }
  for (const e of document.querySelectorAll(P)) { const r = e.getBoundingClientRect(); if (!r.width || e.closest('.t-strip')) continue; const x = r.left + r.width / 2, y = r.top + r.height / 2; if (window.__key(document.elementFromPoint(x, y)) === key(e)) o[key(e)] = [x, y, Math.round(r.width), Math.round(r.height), !!e.closest('.t-hand')] } return o })
const now = (pts) => page().evaluate((pts) => pts.map(([x, y]) => window.__key?.(document.elementFromPoint(x, y))), pts)
const act = (id, move, at) => page().evaluate(async ([i, move, at]) => { await fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) }) }, [id, move, at])
const raw = (id) => page().evaluate(async (i) => await (await fetch(`/api/table/${i}`)).json(), id)
await fresh(W, H)
for (const g of GAMES) { const [deck, foe, seed] = g.split(':'), id = await start(B, 'scp', 'regular', +seed, deck, foe); let n = 0, looked = 0
  for (; n < 160 && looked < 9; n++) { let p = await raw(id); for (let i = 0; i < 100 && !p.over && !(p.moves ?? []).some((m) => !m.why_not); i++) { await wait(150); p = await raw(id) } if (p.over) break
    const moves = p.moves.filter((m) => !m.why_not), b = p.steps.at(-1).board, kinds = [...new Set(moves.map((m) => m.kind))].sort().join(' '), what = b.run ? `run ${b.run.office ? 'office' : ''} ${b.run.door === null ? 'last' : b.cards[b.run.door]?.shut ? 'shut' : 'open'} ${kinds}` : `${b.question ? b.question.kind : 'house'} ${kinds}`
    const name = `${b.you.side} ${what}`
    if (!seen.has(name)) { seen.add(name); looked++; await page().goto(`${B}/play/${id}`); await page().waitForSelector('.t-play'); await wait(3500); await mine(9000); const all = await gather(), from = (await st()).last; out.push(`== ${name}`); await shot(`mv-${W}-${b.you.side}-${looked}`)
      for (const [k, [x, y, w, h, hand]] of Object.entries(all)) { if (k.startsWith('B:t-undo') || /t-end|t-pile/.test(k) || k.includes('t-button.t-undo') ) continue; const isEnd = moves.find((m) => k === 'B:' + m.id && m.kind === 'end_turn'); if (isEnd) continue
        await tap(x, y); await wait(520); const s = await st(); const others = Object.entries(all).filter(([o]) => o !== k), then = await now(others.map(([, v]) => v)); const moved = others.map(([o, v], i) => [o, then[i], v[4]]).filter(([o, t]) => t !== o), hands = moved.filter((m) => m[2]).length, rest = moved.filter((m) => !m[2])
        if (rest.length || s.last !== from) out.push(`  ${k} (${w}x${h}): ${s.last !== from ? 'ONE TAP MADE A MOVE ' : ''}${rest.map(([o, t]) => `${o} -> ${t}`).join('; ')}${hands ? ` [${hands} of the hand]` : ''}`)
        if (Math.min(w, h) < 30 && /^B:/.test(k)) out.push(`  small: ${k} ${w}x${h}`)
        if (s.last !== from) break; await page().keyboard.press('Escape'); await wait(300) } }
    const r = b.you.side === 'guards' ? { lock: 0, close: 1, play: 1.6, door: .7, lay: .9, heat: 2, gain: 3, draw: 3.2, leave: 1.1, end_turn: 9 } : { break: 0, way: 0, take: 2, open: 1, pick: 1, play: 1.5, run: 1.4, gain: 3.2, draw: 3.4, back: 8, end_turn: 9 }
    const m = [...moves].sort((x, y) => (r[x.kind] ?? 5) + ((n * 7 + x.id.length * 3) % 5) / 4 - (r[y.kind] ?? 5) - ((n * 7 + y.id.length * 3) % 5) / 4)[0]; await act(id, m.id, (await st()).last) } }
return out.join('\n')
