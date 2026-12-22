const size = page.viewportSize().width
await start({ deck: 'nightshift', foe_deck: 'graves', level: 'regular', seed: SEED }, 'normal'); await idle()
const go = async (re) => { const p = await page_(); const m = p.moves.find((x) => !x.why_not && re.test(x.label)); if (m) await move(m.id); return m?.label }
await go(/^Lay The Helpful Knife in cell 1/); await go(/^Heat cell 1/); await go(/^Heat cell 1/)
while ((await page_()).moves.some((m) => m.id === 'gain')) await go(/^Gain 2/)
await page.reload(); await page.waitForSelector('.t-play'); await idle(); await wait(1200)
await page.evaluate(() => {
  const look = new MutationObserver(() => {
    const r = document.querySelector('.scp-reveal'); if (!r || !/Knife/.test(r.innerText) || window.kept) return
    window.kept = true; setTimeout(() => { const c = r.cloneNode(true); r.parentElement.append(c); c.style.zIndex = 999; c.getAnimations({ subtree: true }).forEach((a) => { a.currentTime = 1000; a.pause() }) }, 200)
  }); look.observe(document.body, { childList: true, subtree: true })
})
await page.locator('.t-end').click()
for (let i = 0; i < 300; i++) {
  if (await page.evaluate(() => window.kept)) { await wait(1500); await shot(`m-knife-${size}`); return 'kept' }
  const p = await page_(), w = await page.evaluate(() => document.querySelector('.t-play')?.hasAttribute('data-watching'))
  if (p.turn === 'you' && !w) return p.moves.filter((m) => !m.why_not).slice(0, 4).map((m) => m.label)
  await wait(120)
}
