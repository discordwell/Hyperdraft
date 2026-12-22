const m = S.page.mouse;
const a = (await S.at('Weasel'))[0];
await S.drag(a.x, a.y, 864, 330, 'q1'); await sleep(1500); await S.shot('q2');
const c = (await S.at('Bear Cub'))[0];
await S.drag(c.x, c.y, 800, 330); await sleep(1500); await S.shot('q3');
return await S.info() + '\n' + await S.dom('button');
