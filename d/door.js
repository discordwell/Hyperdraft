await page.goto('http://localhost:8272/draft/draft'); await wait(3500); await shot('door-' + size)
await page.locator('.t-door-ready .t-button').first().click(); await wait(1800); await shot('ready-' + size)
