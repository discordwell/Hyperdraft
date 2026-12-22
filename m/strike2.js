const m = page.url().split('/').pop(); await page.goto('http://127.0.0.1:8262/play/'+m); await page.waitForSelector('.t-play',{timeout:60000}); await wait(6000); await shot('s3-'+size);
return 1
