const res = []
for (const [g, id] of [['finance','9fde90455b244784'],['kindling','11b7a916fb524453'],['scp','1bafcc910b7640b5'],['hearthstone','bb0d90eb4ece46eb'],['pokemon','96a9f88beb814f05']]) { try {
  await page.goto('http://127.0.0.1:18879/play/' + id); await wait(4500); await page.mouse.move(860, 420); await wait(500)
  const cs = () => page.evaluate(() => [...document.querySelectorAll('.t-board [data-thing]')].map((e) => { const r = e.getBoundingClientRect(); return { id: e.dataset.thing, n: e.getAttribute('aria-label'), l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom) } }).filter((c) => c.t > 680 && c.r - c.l > 60).sort((a, b) => a.l - b.l))
  const c = await cs(); if (c.length < 3) { res.push(g + ' few cards ' + JSON.stringify(c)); await shot('hov-' + g); continue }
  const i = Math.min(3, c.length - 1), y = Math.min(905, (c[i].t + c[i].b) / 2 + 20), mid = (k) => (c[k].l + c[k].r) / 2
  await page.mouse.move(mid(i), y, { steps: 4 }); await wait(700); await shot('hov-' + g + '-1')
  await page.mouse.move(mid(i - 1), y, { steps: 10 }); await wait(700); await shot('hov-' + g + '-2')
  const under = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('[data-thing]')?.getAttribute('aria-label'), [mid(i - 1), y])
  res.push(`${g}: from ${c[i].n} to the middle of ${c[i - 1].n} (${c[i-1].l}..${c[i-1].r}, at ${mid(i-1)}): under the pointer ${under}`)
} catch (e) { res.push(g + ' ERR ' + e.message.slice(0, 120)) } }
await page.mouse.move(800, 420); return res.join('\n')
