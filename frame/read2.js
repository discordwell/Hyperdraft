const q = P.page, cdp = await P.context.newCDPSession(q);
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
const b = S.fake.phone.steps[0].board, h = b.you.hand; S.answer = null;
await q.goto(B + '/play/scene'); await wait(1500);
await touch('touchStart', 330, 760); await wait(800); await P.shot('phone-press'); await touch('touchEnd'); await wait(400); await P.shot('phone-pressed');
b.cards.k1 = { ...b.cards[h[0]] }; b.cards.k2 = { ...b.cards[h[1]] }; b.cards.k3 = { ...b.cards[h[2]] };
const mk = (id, o) => ({ id, label: id, kind: 'choose', source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [], ...o });
S.answer = (u) => (u.pathname.endsWith('/preview') ? { ok: true, sure: true, board: b } : { ...S.fake.phone, moves: [mk('a', { source: 'k1' }), mk('b', { source: 'k2' }), mk('c', { source: 'k3' })], turn: 'you', ask: 'choice' });
await q.goto(B + '/play/scene'); await wait(1500); await P.shot('phone-choice');
const r = await q.locator('.t-choice-one').nth(1).boundingBox();
await touch('touchStart', r.x + 40, r.y + 50); await wait(800); await touch('touchEnd'); await wait(400); await P.shot('phone-choice-read');
S.answer = null;
// a watched match, paused
return await P.problems();
