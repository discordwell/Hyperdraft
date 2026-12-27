const games = ['kindling','cats','depths','finance','mtg','scp','hearthstone','pokemon']; const res = []
for (const g of games) { try {
  await page.goto('http://127.0.0.1:18879/draft/' + g); await wait(800)
  const id = await page.evaluate(async (g) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: g, level: 'regular', seed: 7 }) })).json()).id }, g)
  await page.goto('http://127.0.0.1:18879/play/' + id); await wait(6500)
  const cards = await page.evaluate(() => [...document.querySelectorAll('.t-hand-card[data-thing], .t-hand [data-thing]')].filter((e, i, a) => a.indexOf(e) === i).map((e) => { const r = e.getBoundingClientRect(); return { id: e.dataset.thing, x: r.left + r.width / 2, y: Math.min(r.top + r.height * 0.5, 915), l: r.left, r: r.right } }).filter((c) => c.r > c.l).sort((a, b) => a.x - b.x))
  const at = (c) => page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('[data-thing]')?.dataset.thing ?? 'none', [c.x, c.y])
  let left = [], right = []
  for (let i = cards.length - 1; i > 0; i--) { await page.mouse.move(cards[i].x, 420); await wait(350); await page.mouse.move(cards[i].x, cards[i].y, { steps: 4 }); await wait(500); await page.mouse.move(cards[i - 1].x, cards[i - 1].y, { steps: 6 }); await wait(350); left.push((await at(cards[i - 1])) === cards[i - 1].id ? 1 : 0) }
  for (let i = 0; i < cards.length - 1; i++) { await page.mouse.move(cards[i].x, 420); await wait(350); await page.mouse.move(cards[i].x, cards[i].y, { steps: 4 }); await wait(500); await page.mouse.move(cards[i + 1].x, cards[i + 1].y, { steps: 6 }); await wait(350); right.push((await at(cards[i + 1])) === cards[i + 1].id ? 1 : 0) }
  await page.mouse.move(800, 420); res.push(`${g} ${id}: ${cards.length} cards; to the left neighbour hits ${left.join('')}, to the right ${right.join('')}`)
} catch (e) { res.push(g + ' ERR ' + e.message.slice(0, 120)) } }
return res.join('\n')
