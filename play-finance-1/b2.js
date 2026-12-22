const r = await S.read(['Tripwire', 'Dark Pool', 'Pike']);
await S.play('Tripwire', 864, 520, 'b2'); await sleep(2500); await S.shot('b3');
await S.page.evaluate(() => {});
S.lines = async () => (await S.go('w')).split('\n').map(l => l.replace(/The Deep End v Bull Run, Hard /, '').replace(/Rate today/, 'R').slice(0, 300)).join('\n');
return r.split('\n').map(l => l.slice(-300)).join('\n') + '\n' + await S.lines();
