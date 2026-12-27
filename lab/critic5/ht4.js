const all = ['kindling','cats','depths','finance','mtg','scp','hearthstone','pokemon','yugioh','minecraft','clankers','draft']; const res = []
await page.goto('http://127.0.0.1:18879/draft/finance'); await page.evaluate((a) => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(a)), all)
for (const [g, id] of LIST) { try {
  await page.goto('http://127.0.0.1:18879/play/' + id); await wait(4500); const k = page.locator('button:has-text("Keep")'); if (await k.count()) { await k.first().click(); await wait(4500) } await page.mouse.move(860, 420); await wait(500)
  const cs = () => page.evaluate(() => [...document.querySelectorAll('.t-board [data-thing]')].map((e) => { const r = e.getBoundingClientRect(); return { id: e.dataset.thing, n: e.getAttribute('aria-label'), l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom) } }).filter((c) => c.t > 680 && c.r - c.l > 60).sort((a, b) => a.l - b.l))
  const c = await cs(); if (c.length < 3) { res.push(g + ' few cards ' + JSON.stringify(c)); await shot('hov-' + g); continue }
  const i = Math.min(3, c.length - 1), y = Math.min(905, (c[i].t + c[i].b) / 2 + 20), mid = (k) => (c[k].l + c[k].r) / 2, up = (x) => page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e?.closest('[data-thing]')?.getAttribute('aria-label') ?? e?.className }, [x, y])
  await page.mouse.move(mid(i), y, { steps: 4 }); await wait(700); await shot('hov-' + g + '-1')
  await page.mouse.move(mid(i - 1), y, { steps: 10 }); await wait(700); await shot('hov-' + g + '-2'); const L = await up(mid(i - 1))
  await page.mouse.move(mid(i), 420); await wait(400); await page.mouse.move(mid(i), y, { steps: 4 }); await wait(700); let R = '-'; if (c[i + 1]) { await page.mouse.move(mid(i + 1), y, { steps: 10 }); await wait(700); R = await up(mid(i + 1)) }
  res.push(`${g}: from ${c[i].n}; left to ${c[i - 1].n} gives ${L}; right to ${c[i + 1]?.n} gives ${R}`)
} catch (e) { res.push(g + ' ERR ' + e.message.slice(0, 120)) } }
await page.mouse.move(800, 420); return res.join('\n')
