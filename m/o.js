await page.goto('http://127.0.0.1:8262/play/e9276cbb9fba4d7a'); await page.waitForSelector('.t-play',{timeout:60000}); await wait(3500); await shot('first-'+size); return 1
