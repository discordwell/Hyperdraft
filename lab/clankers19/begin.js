const out = []
for (const size of ['desk', 'phone']) {
  const page = await S.page(size, { fresh: true })
  await page.goto(B + '/draft/clankers'); await page.waitForSelector('.t-start, .t-door-ready', { timeout: 60000 }); await wait(1800)
  await S.shot(page, `door-${size}`)
  const main = page.locator('.t-door .t-main').first(); out.push(size, await main.textContent())
  await S.film(page, `begin-${size}`)
  page.reel.mark('Play'); await (size === 'phone' ? main.tap() : main.click())
  await wait(4200)
  out.push(JSON.stringify(await S.cut(page))); await S.shot(page, `begun-${size}`)
  out.push((page.wrong ?? []).slice(0, 5).join(' | '), page.url())
}
return out.join('\n')
