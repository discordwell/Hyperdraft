const id = 'ID'; await page.goto('http://localhost:8272/play/' + id); await page.waitForSelector('.t-play'); await wait(3500); await shot('m-' + size)
return page.evaluate(() => ({ strip: document.querySelector('.t-strip')?.innerText, moves: [...document.querySelectorAll('[data-can]')].map((e) => e.dataset.thing || e.dataset.place).slice(0, 30) }))
