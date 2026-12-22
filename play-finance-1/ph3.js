await S.tap(319, 244); await sleep(500); await S.shot('p1'); await S.tap(195, 796); await sleep(1000); await S.shot('p2');
await S.wait(40000); await sleep(1500); await S.shot('p3');
S.lines = async () => (await S.go('w')).split('\n').map(l => l.replace(/Rate today/, 'R').slice(0, 260)).join('\n');
return await S.info() + '\n' + await S.things();
