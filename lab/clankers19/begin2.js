const out = [], look = (page) => page.evaluate(() => ({ met: document.querySelectorAll('.clk-met').length, layer: !!document.querySelector('.clk-begins'), arriving: !!document.querySelector('[data-arriving]'), deals: document.querySelector('.t-play')?.hasAttribute('data-deals') }))
for (const [n, o] of [['press', {}], ['calm', { still: true }]]) {
  const page = await S.page('desk', { fresh: true, ...o })
  await page.goto(B + '/draft/clankers'); await page.waitForSelector('.t-start, .t-door-ready', { timeout: 60000 }); await wait(1500)
  await S.film(page, `begin-${n}`); page.reel.mark('Play'); await page.locator('.t-door .t-main').first().click()
  await page.waitForSelector('.t-play', { timeout: 20000 })
  if (n === 'press') { await page.waitForFunction(() => document.querySelector('.clk-met') && !document.documentElement.matches(':active-view-transition') && document.querySelector('.clk-met').getAnimations().some((a) => a.playState === 'running'), null, { polling: 20 }); await wait(250); out.push(JSON.stringify(await look(page))); page.reel.mark('press'); await page.keyboard.press('Shift'); await wait(60); out.push(JSON.stringify(await look(page))) }
  await wait(1500); out.push(n, JSON.stringify(await look(page))); await S.cut(page); await S.shot(page, `begun-${n}`)
  if (n === 'press') { await S.film(page, 'begin-reload'); page.reel.mark('reload'); await page.reload(); await page.waitForSelector('.t-play'); out.push('reload', JSON.stringify(await look(page))); await wait(2500); out.push(JSON.stringify(await look(page))); await S.cut(page) }
  out.push((page.wrong ?? []).join(' | '))
}
return out.join('\n')
