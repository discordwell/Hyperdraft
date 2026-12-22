await page.goto('http://127.0.0.1:8262/play/5dbbe6d393874cd9');await wait(4000);
await page.locator('.t-bar button, header button').last().click();await wait(600);
await page.locator('button',{hasText:'How it plays'}).click();await wait(4500);await shot('intro1-'+size);
await page.locator('button',{hasText:'Next'}).click();await wait(4000);await shot('intro2-'+size);return 1
