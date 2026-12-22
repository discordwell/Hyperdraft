await page.mouse.move(500, 700); await wait(400); const f = { x: 1080, y: 240 }; await page.mouse.move(f.x, f.y); await wait(1500); await shot('b4-' + size)
return page.evaluate(() => [...document.querySelectorAll('.mx-skull,.t-fate')].map((e) => e.className))
