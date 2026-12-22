await S.page.mouse.move(1130, 668, { steps: 3 }); await sleep(900); await S.shot('x0');
await S.page.mouse.click(1130, 668); await sleep(2000);
const h = (await S.at('their Hare'))[0];
await S.play('Toxic Loan', h.x, h.y, 'x1'); await sleep(3500); await S.shot('x2');
const i = await S.info();
return i;
