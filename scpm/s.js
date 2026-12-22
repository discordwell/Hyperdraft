await shot('m-now'); return await page.evaluate(() => [...document.querySelectorAll('button')].map((b) => b.className + ' | ' + b.innerText).slice(0, 20))
