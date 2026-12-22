await page.goto('http://localhost:8272/draft/draft'); await wait(800)
await page.evaluate(() => {
  localStorage.clear()
  const e = (id, won, lost, at) => ({ id, won, lost, at })
  localStorage.setItem('hyperdraft:draft:run', JSON.stringify({ id: 'aaaaaaaaaaaaaa03', level: 'hard', at: '' }))
})
await page.goto('http://localhost:8272/draft/draft/run/aaaaaaaaaaaaaa03'); await wait(2600); await shot('over-' + size)
await page.goto('http://localhost:8272/draft/draft'); await wait(3500); await shot('door-' + size)
await page.locator('.t-door-ready .t-button').first().click(); await wait(900); await shot('door2-' + size)
