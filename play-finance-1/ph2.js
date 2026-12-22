S.info = async () => { const p = S.page; const m = await p.$$eval('[data-move]', a => a.map(x => { const r = x.getBoundingClientRect(); return x.getAttribute('data-move') + ' ' + (x.getAttribute('aria-label') || x.innerText).replace(/\n/g, ' ').slice(0, 60) + ' @' + (r.x + r.width / 2 | 0) + ',' + (r.y + r.height / 2 | 0); })); return m.join('\n') + '\n--\n' + (await p.innerText('body')).replace(/\n+/g, ' | ').slice(0, 2500); };
const p = S.page;
await S.tap(109, 742); await sleep(500); await S.shot('p1');
await S.tap(297, 806); await sleep(4000); await S.shot('p2');
if (await p.locator('.t-main').count()) { await p.locator('.t-main').last().tap(); await sleep(900); await S.shot('p3'); await p.locator('.t-main').last().tap(); await sleep(900); }
await S.shot('p4');
return await S.info() + JSON.stringify(await S.problems());
