const open=async id=>{await page.goto('http://127.0.0.1:8262/play/'+id);await page.waitForSelector('.t-play',{timeout:60000});await wait(6500)};
await open('f82dfac7b7004ea2');await shot('crowd-'+size);await open('53aa84f2771b4573');await shot('main-'+size);await open('90c3a0098a504283');await shot('burn-'+size);return 1
