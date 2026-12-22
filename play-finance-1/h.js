S.drag = async (x1, y1, x2, y2, hold) => {
  const m = S.page.mouse;
  await m.move(x1, y1); await sleep(120); await m.down();
  for (let i = 1; i <= 12; i++) { await m.move(x1 + (x2 - x1) * i / 12, y1 + (y2 - y1) * i / 12); await sleep(25); }
  if (hold) { await sleep(900); await S.shot(hold); }
  await m.up();
};
S.n = S.n || 10;
S.see = async (ms = 1200) => { await sleep(ms); S.n++; await S.shot('' + S.n); return 'shot ' + S.n + '\n' + await S.info(); };
S.dom = async (sel) => S.page.$$eval(sel, a => a.map(e => { const r = e.getBoundingClientRect(); return e.tagName + '.' + (e.className.baseVal ?? e.className) + ' ' + (e.innerText || '').replace(/\n/g, ' ').slice(0, 50) + ' ' + (e.getAttribute('aria-label') || '') + ' @' + Math.round(r.x + r.width / 2) + ',' + Math.round(r.y + r.height / 2) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height); }).join('\n'));
return await S.dom('button, [role=button], [data-card]');
