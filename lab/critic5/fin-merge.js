// goes on by the program until a Merger can be made on two Traders, then leaves it to the pointer
await page.goto('http://127.0.0.1:18879/draft/finance'); await wait(500)
const r = await page.evaluate(async () => {
  localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['finance'])); localStorage.setItem('hyperdraft:table:pace', '"fast"')
  for (const seed of [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12]) {
    const id = (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'finance', level: 'regular', seed }) })).json()).id
    for (let i = 0; i < 160; i++) {
      const p = await (await fetch(`/api/table/${id}?since=999999`)).json(); if (p.over) break; if (p.turn !== 'you') { await new Promise((r) => setTimeout(r, 120)); continue }
      const m = p.moves.filter((m) => !m.why_not); const mer = m.find((x) => /Merger/.test(x.label) && x.targets.length === 2); if (mer) return { id, label: mer.label, n: i }
      const pick = m.find((x) => /keep/i.test(x.kind + x.label)) ?? m.find((x) => /^Play/.test(x.label) && x.kind === 'play' && !x.targets.length) ?? m.find((x) => /Borrow 1/.test(x.label)) ?? m.find((x) => /end|pass|done|let|nothing/i.test(x.kind + x.label)) ?? m[0]
      await fetch(`/api/table/${id}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move: pick.id, at: p.last }) })
    }
  }
  return null })
await page.evaluate(() => localStorage.setItem('hyperdraft:table:pace', '"normal"'))
return r
