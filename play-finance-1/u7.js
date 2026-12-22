const r = await S.read(['Toxic Loan', 'Ticker']);
await S.play('Grizzly', 1200, 560); await sleep(2500); await S.shot('v1');
await S.play('Rate Hike', 700, 420, 'v2'); await sleep(3000); await S.shot('v3');
return r + '\n' + (await S.info()).slice(0, 1200);
