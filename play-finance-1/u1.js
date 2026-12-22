const m = S.page.mouse;
const w = (await S.at('their Lone Wolf'))[0];
await S.play('Downgrade', w.x, w.y, 'p1'); await sleep(3500);
await S.play('Bear Market', 864, 580, 'p2'); await sleep(3500); await S.shot('p3');
const a = (await S.at('Weasel'))[0];
await S.drag(a.x, a.y, 864, 480, 'p4'); await sleep(1500); await S.shot('p5');
return await S.info() + '\n' + await S.things();
