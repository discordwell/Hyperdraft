const size = page.viewportSize().width, out = []
for (const seed of [2, 3, 4, 7]) {
  await start({ deck: 'nightshift', foe_deck: 'graves', level: 'regular', seed }, 'normal'); await idle()
  const go = async (re) => { const p = await page_(); const m = p.moves.find((x) => !x.why_not && re.test(x.label)); if (m) await move(m.id); return m?.label }
  await go(/^Lay The Helpful Knife in cell 1/); await go(/^Heat cell 1/); await go(/^Heat cell 1/)
  while ((await page_()).moves.some((m) => m.id === 'gain')) await go(/^Gain 2/)
  await page.reload(); await page.waitForSelector('.t-play'); await idle(); await wait(1200)
  await page.locator('.t-end').click()
  let locked = false, n = 0
  for (let i = 0; i < 400; i++) {
    const r = await page.evaluate(() => document.querySelector('.scp-reveal')?.innerText ?? null)
    if (r) { await wait(900); await shot(`m-knife-${size}-${seed}`); out.push([seed, r]); if (/Knife/.test(r)) return out; await wait(2500); continue }
    const p = await page_(), w = await page.evaluate(() => document.querySelector('.t-play')?.hasAttribute('data-watching'))
    if (p.over) break
    if (p.turn === 'you' && !w) {
      const t = page.locator('.scp-lock [data-move], .scp-lock button').first()
      if (p.moves.some((m) => /^Lock up The Helpful/.test(m.label) && !m.why_not) && await t.count()) { await t.click(); await wait(350); await t.click().catch(() => 0); locked = true; await wait(200); if (n++ > 3) break; continue }
      out.push([seed, 'turn', p.moves.filter((m) => !m.why_not).slice(0, 4).map((m) => m.label)]); await shot('m-knife-stuck'); break
    }
    await wait(120)
  }
}
return out
