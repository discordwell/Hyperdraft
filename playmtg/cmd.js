await page.goto('http://127.0.0.1:8411/'); await page.waitForTimeout(1500); await shot('front'); log(page.url()); log(await page.evaluate(()=>document.body.innerText.slice(0,1500)));
