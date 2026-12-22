// clicks the bell/attack at once and watches until there is a choice again; pictures w1.. at each change
S.go = async (pre, max) => {
  const p = S.page; const out = []; let last = '';
  if (await p.locator('.t-end').count()) await p.locator('.t-end').click();
  const t = Date.now(); let k = 0;
  await p.mouse.move(864, 700);
  while (Date.now() - t < (max || 60000)) {
    const s = (await p.innerText('body')).replace(/\n+/g, ' ').replace(/.*?Day/, 'Day').slice(0, 400);
    if (s !== last) { last = s; k++; if (k < 40) await S.shot(pre + k); out.push(pre + k + ' ' + ((Date.now() - t) / 1000).toFixed(1) + ' ' + s); }
    if (Date.now() - t > 1200) { const b = await p.$('[data-move]'); if (b) break; }
    if (/Rematch|Play again/i.test(await p.innerText('body'))) break;
    await sleep(150);
  }
  await sleep(1300); S.n++; await S.shot('' + S.n);
  return out.join('\n') + '\nshot ' + S.n + '\n' + await S.info();
};
return await S.go('w');
