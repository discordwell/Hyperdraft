await S.page.mouse.click(412, 520); await sleep(500); await S.page.mouse.click(864, 844); await sleep(800);
await S.wait(30000); await sleep(1500); await S.shot('b1');
return await S.info();
