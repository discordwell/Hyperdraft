// borrows everything and ends the turn on a stormy day: find a position where MY bill is 6 or more and End is the next click
const r = await page.evaluate(async () => {
  localStorage.setItem('hyperdraft:table:pace', '"fast"')
  for (const seed of [21, 22, 23, 24, 25, 26, 27, 28]) {
    const id = (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'finance', level: 'regular', seed }) })).json()).id
    for (let i = 0; i < 200; i++) {
      const p = await (await fetch(`/api/table/${id}?since=0`)).json(); if (p.over) break; if (p.turn !== 'you') { await new Promise((r) => setTimeout(r, 120)); continue }
      const m = p.moves.filter((m) => !m.why_not); const end = m.find((x) => /^End the turn/.test(x.label)); const b = p.steps.at(-1)?.board; const bill = JSON.stringify(b?.you ?? {}).match(/"(bill|due|owed)[a-z_]*":\s*(\d+)/)
      if (end && bill && +bill[2] >= 7) return { id, bill: bill[0], cap: b.you.capital, n: i, label: end.label }
      const pick = m.find((x) => /keep/i.test(x.kind + x.label)) ?? m.find((x) => /^Play/.test(x.label) && x.kind === 'play' && !x.targets.length) ?? m.find((x) => /^Borrow/.test(x.label)) ?? end ?? m.find((x) => /pass|done|let|nothing/i.test(x.kind + x.label)) ?? m[0]
      await fetch(`/api/table/${id}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move: pick.id, at: p.last }) }); if (i === 3 && seed === 21) window.__you = JSON.stringify(b?.you)
    }
  }
  return window.__you })
await page.evaluate(() => localStorage.setItem('hyperdraft:table:pace', '"normal"'))
return r
