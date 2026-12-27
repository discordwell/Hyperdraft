const o = []
for (const [n, tall] of [['busy', 844], ['short', 664], ['small', 596]]) {
  let page = await S.page('phone', { fresh: true }); if (n === 'busy') { page = await S.scene('phone', 19001, 'forge', 'mirth', { shot: false }); await page.evaluate(() => localStorage.setItem('hyperdraft:table:record', JSON.stringify({ clankers: { matches: { hard: { played: 3, won: 2, lost: 1, streak: 1, best: 1, last: [{ id: 'a', at: 1, won: 1, lost: 0 }, { id: 'b', at: 2, won: 0, lost: 1 }, { id: 'c', at: 3, won: 1, lost: 0 }] } }, runs: {}, guests: {}, decks: {} } }))) }
  await page.setViewportSize({ width: n === 'small' ? 360 : 390, height: tall })
  await page.goto(B + '/draft/clankers'); await page.waitForSelector('.t-start, .t-door-ready', { timeout: 60000 }); await wait(1500); await S.shot(page, `five-${n}-0`)
  const seat = page.locator('.t-seat').nth(0); await seat.locator('.t-seat-face').tap(); await wait(650); await S.shot(page, `five-${n}-1`)
  await S.film(page, `play-${n}`); page.reel.mark('Play'); await page.locator('.t-door .t-main').first().tap(); await wait(4000); await S.cut(page); await S.shot(page, `five-${n}-2`)
  o.push((page.wrong ?? []).join('|'))
}
return o.join('\n')
