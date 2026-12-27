const o = []
for (const [n, size, tall] of [['tall', 'phone', 844], ['short', 'phone', 664], ['small', 'phone', 596], ['desk', 'desk', 934]]) {
  const page = await S.page(size, { fresh: true }); if (size === 'phone') await page.setViewportSize({ width: n === 'small' ? 360 : 390, height: tall })
  await page.goto(B + '/draft/clankers'); await page.waitForSelector('.t-start, .t-door-ready', { timeout: 60000 }); await wait(1500)
  for (const [i, side] of [[0, 'you'], [1, 'foe']]) for (const deck of n === 'tall' ? ['Forge', 'Ethos', 'Mirth', 'Bulwark'] : ['Ethos']) {
    const seat = page.locator('.t-seat').nth(i), b = seat.locator('.t-seat-deck', { hasText: deck }).first(); await (size === 'phone' ? b.tap() : b.click()); await wait(1100)
    const face = seat.locator('.t-seat-face'); await (size === 'phone' ? face.tap() : face.hover()); await wait(650)
    o.push(`${n} ${side} ${deck} ` + await page.evaluate(() => [...document.querySelectorAll('.clk-stood[data-open] .clk-five > span')].map((s) => { const c = s.querySelector('img'), r = c.getBoundingClientRect(), k = c.naturalWidth ? Math.min(r.width / c.naturalWidth, r.height / c.naturalHeight) : 0; return `${Math.round(c.naturalWidth * k)}x${Math.round(c.naturalHeight * k)}` }).join(' ')))
    await S.shot(page, `five-${n}-${side}-${deck}`); if (size === 'phone') { await page.touchscreen.tap(n === 'small' ? 352 : 384, 20); await wait(350) } else await page.mouse.move(5, 5)
  }
  await S.shot(page, `five-${n}-after`)
}
return o.join('\n')
