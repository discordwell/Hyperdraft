const ws = await S.at('their Lone Wolf'); const w = ws[2];
await S.play('Forced Sale', w.x, w.y, 'x1'); await sleep(2500); await S.shot('x2');
await S.play('Compound Interest', 864, 580, 'x3'); await sleep(2500);
const a = await S.attack('Weasel', 'Black Swan', 'Bear Cub', 'Bear Cub#1'); await S.shot('x4');
return a + '\n' + await S.lines();
