await S.play('Black Swan', 1300, 560); await sleep(3500);
await S.shot('x1');
const slip = await S.page.$$eval('[data-move]', a => a.map(e => { const r = e.getBoundingClientRect(); return [e.getAttribute('data-move'), r.x + r.width / 2, r.y + r.height / 2]; }));
const b = slip.find(s => s[0].includes('borrow')); await S.page.mouse.click(b[1], b[2]); await sleep(2000);
await S.play('Bear Cub', 300, 600); await sleep(2500); await S.shot('x2');
const a = await S.attack('Weasel', 'Bear Cub');
await S.shot('x3');
const r = await S.go('w');
return a + '\n' + r.split('\n').map(l => l.slice(0, 330)).join('\n');
