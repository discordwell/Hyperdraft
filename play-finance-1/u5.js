S.attack = async (...names) => { for (const n of names) { const [nm, i] = n.split('#'); const a = (await S.at(nm)).filter(e => !e.h)[i || 0]; await S.drag(a.x, a.y, 864, 300); await sleep(700); } S.n++; await S.shot('' + S.n); return S.n + ' ' + (await S.info()).slice(0, 700); };
S.short = async () => (await S.go('w')).split('\n').map((l) => l.replace(/Bear Raid v Quick Money, Hard/, '').replace(/Rate today/, 'R').slice(0, 360)).join('\n');
const a = await S.attack('Weasel', 'Bear Cub');
return a + '\n' + await S.short();
