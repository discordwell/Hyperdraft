const p = S.page;
await p.getByRole('button', { name: 'Yes, give up' }).click(); await sleep(2500); await S.shot('c1');
const t = (await p.innerText('body')).slice(-250).replace(/\n+/g, ' | ');
const pr = JSON.stringify(await S.problems());
await S.close();
Object.assign(S, await open({ size: 'phone', delay: 60, dir: '/tmp/play-finance-1/shots' })); S.phone = true;
await S.page.goto(base + '/draft'); await sleep(3500); await S.shot('p1');
await S.page.goto(base + '/draft/finance'); await sleep(3000); await S.shot('p2');
return t + pr + '\n' + await S.dom('a,button') + JSON.stringify(await S.problems());
