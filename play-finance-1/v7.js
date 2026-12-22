const c = await S.hand('Margin Call');
await S.drag(c.x, c.y, 864, 420, 'x1');
for (let i = 0; i < 6; i++) { await sleep(700); await S.shot('z' + i); }
await sleep(3500); await S.shot('z9');
return S.page.url() + '\n' + (await S.page.innerText('body')).replace(/\n+/g, ' | ') + '\n' + await S.dom('button, a');
