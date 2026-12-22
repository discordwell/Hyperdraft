const out = []
for (let seed = 1; seed < 60; seed++) {
  const hand = await page.evaluate(async (seed) => { const j = await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'scp', deck: 'nightshift', foe_deck: 'graves', level: 'regular', seed }) })).json(); const p = await (await fetch(`/api/table/${j.id}?since=-1`)).json(); const b = p.steps.at(-1).board; return b.you.hand.map((c) => b.cards[c].name) }, seed)
  if (!hand.includes('The Helpful Knife')) continue
  await start({ deck: 'nightshift', foe_deck: 'graves', level: 'regular', seed }, 'normal'); await idle()
  const go = async (re) => { const p = await page_(); const m = p.moves.find((x) => !x.why_not && re.test(x.label)); if (m) await move(m.id); return m?.label }
  const did = [await go(/^Lay The Helpful Knife in cell 1/), await go(/^Heat cell 1/), await go(/^Heat cell 1/)]
  while ((await page_()).moves.some((m) => m.id === 'gain')) did.push(await go(/^Gain 2/))
  await page.reload(); await page.waitForSelector('.t-play'); await idle(); await wait(800)
  did.push(await go(/^End turn/))
  await page.reload(); await page.waitForSelector('.t-play')
  let shots = 0
  for (let i = 0; i < 300; i++) {
    const r = await page.evaluate(() => document.querySelector('.scp-reveal')?.innerText ?? null)
    if (r) { await wait(700); await shot(`m-knife-${size_()}-${shots++}`); out.push([seed, did, r]); return out }
    const p = await page_(); const w = await page.evaluate(() => document.querySelector('.t-play')?.hasAttribute('data-watching'))
    if (p.turn === 'you' && !w) { const l = await go(/^Lock up The Helpful Knife|^Leave/); if (!l) break; did.push(l); if (/^Lock/.test(l)) { await wait(100) } }
    await wait(150)
  }
  out.push([seed, did, 'no'])
  if (out.length > 3) return out
}
return out
function size_() { return page.viewportSize().width }
