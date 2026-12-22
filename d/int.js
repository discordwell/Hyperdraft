await page.goto('http://localhost:8272/draft/draft'); await wait(2500)
const has = await page.evaluate(() => !!document.querySelector('.di'))
await shot('int-' + size)
return [has, await page.evaluate(() => [...document.querySelectorAll('.mx-tie i')].map((e) => { const r = e.getBoundingClientRect(); return [r.width, r.height, r.top] })), await page.evaluate(() => [...document.querySelectorAll('button')].map((b) => b.textContent).slice(0, 20))]
