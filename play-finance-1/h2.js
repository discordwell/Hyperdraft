S.at = async (name, sel) => {
  const all = await S.page.$$eval(sel || '.t-thing', (a, n) => a.map(e => { const r = e.getBoundingClientRect(); return { l: e.getAttribute('aria-label') || '', h: e.className.includes('hand'), x: r.x + r.width / 2, y: r.y + r.height * 0.4 }; }), name);
  return all.filter(e => e.l.startsWith(name));
};
S.hand = async (name) => { const a = (await S.at(name)).filter(e => e.h); if (!a.length) throw new Error('no ' + name + ' in hand'); return a[0]; };
S.play = async (name, x, y, hold) => { const c = await S.hand(name); await S.drag(c.x, c.y, x, y, hold); };
S.things = async () => (await S.dom('.t-thing')) + '\n' + (await S.dom('button'));
S.end = async (max) => {
  // rings the bell, then watches: a line of text each time the strip or the numbers change, a picture each time
  const p = S.page; const out = []; let last = '';
  await p.locator('.t-end').click(); const t = Date.now(); let k = 0;
  await p.mouse.move(864, 700);
  while (Date.now() - t < (max || 60000)) {
    const s = (await p.innerText('body')).replace(/\n+/g, ' ').slice(0, 330);
    if (s !== last) { last = s; k++; out.push(((Date.now() - t) / 1000).toFixed(1) + ' ' + s); if (k < 25) await S.shot('t' + k); }
    if (Date.now() - t > 1500 && true) { const b = await p.$('[data-move]'); if (b) break; }
    if (/won|lost|wins|over/i.test(s) && /Rematch|Again/i.test(await p.innerText('body'))) break;
    await sleep(200);
  }
  await sleep(1200); S.n++; await S.shot('' + S.n);
  return out.join('\n') + '\nshot ' + S.n + '\n' + await S.info();
};
return 'ok';
