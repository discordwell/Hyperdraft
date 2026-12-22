const p = S.page; const cdp = await S.context.newCDPSession(p); S.cdp = cdp;
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
S.drag = async (x1, y1, x2, y2, hold) => {
  await touch('touchStart', x1, y1); await sleep(60);
  for (let i = 1; i <= 12; i++) { await touch('touchMove', x1 + (x2 - x1) * i / 12, y1 + (y2 - y1) * i / 12); await sleep(25); }
  if (hold) { await sleep(900); await S.shot(hold); }
  await touch('touchEnd');
};
S.tap = async (x, y) => p.touchscreen.tap(x, y);
S.hold = async (x, y, n) => { await touch('touchStart', x, y); await sleep(1100); if (n) await S.shot(n); const t = await p.innerText('body'); await touch('touchEnd'); await sleep(400); return t; };
p.mouse.move = async () => {}; p.mouse.click = async (x, y) => S.tap(x, y);
S.read = async (names) => { const out = []; for (const n of names) { const a = await S.at(n); if (!a.length) { out.push(n + ' absent'); continue; } const b = a[a.length - 1]; const t = await S.hold(b.x, b.y, 'read'); out.push(n + ' :: ' + t.replace(/\n+/g, ' | ').slice(-420)); } return out.join('\n'); };
S.attack = async (...names) => { for (const n of names) { const [nm, i] = n.split('#'); const a = (await S.at(nm)).filter(e => !e.h)[i || 0]; await S.drag(a.x, a.y, 195, 200); await sleep(700); } S.n++; await S.shot('' + S.n); return S.n + ' ' + (await S.info()).slice(0, 500); };
await p.locator('[aria-label="Old Money"]').first().tap(); await sleep(300);
await p.locator('[aria-label="Vulture Fund"]').last().tap(); await sleep(300);
await p.getByRole('button', { name: 'Regular' }).tap(); await sleep(500); await S.shot('p1');
await p.locator('.t-start').tap(); await sleep(4000); await S.shot('p2');
const x = await p.locator('.t-main').count(); if (x) { await p.locator('.t-main').last().tap(); await sleep(900); await S.shot('p3'); await p.locator('.t-main').last().tap(); await sleep(900); }
await S.shot('p4');
return await S.info() + JSON.stringify(await S.problems());
