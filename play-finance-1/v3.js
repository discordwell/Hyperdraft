await S.page.reload(); await sleep(3500); await S.shot('x1');
const i = await S.info();
await S.page.goto(base + '/draft'); await sleep(2500); await S.shot('x2');
const t = await S.page.innerText('body');
await S.page.goto(base + '/draft/finance'); await sleep(2500); await S.shot('x3');
const u = await S.page.innerText('body');
return i.slice(0, 600) + '\n' + t.slice(0, 300) + '\n....' + t.slice(-300) + '\n====\n' + u + '\n' + await S.dom('a,button');
