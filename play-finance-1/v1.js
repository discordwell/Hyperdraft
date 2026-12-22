const h = (await S.at('their Hare'))[0]; const g = (await S.at('Grizzly'))[0];
await S.drag(g.x, g.y, h.x, h.y, 'x1'); await sleep(1500); await S.shot('x2');
const i = await S.info();
const r = await S.go('w');
return i.slice(0, 700) + '\n' + r.split('\n').map(l => l.slice(0, 330)).join('\n');
