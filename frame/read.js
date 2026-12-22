const out = [];
const { page: p } = D, base = S.fake.desk, b = base.steps[0].board, h = b.you.hand;
const mk = (id, o) => ({ id, label: id, kind: 'choose', source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [], ...o });
const prev = { ok: true, sure: true, board: b };
const withMoves = (moves) => (u, r) => (u.pathname.endsWith('/preview') ? prev : { ...base, moves, turn: 'you', ask: 'choice' });
// 1. a choice of cards nobody's board shows: hover reads
b.cards.k1 = { ...b.cards[h[0]] }; b.cards.k2 = { ...b.cards[h[1]] }; b.cards.k3 = { ...b.cards[h[2]] };
S.answer = withMoves([mk('a', { source: 'k1' }), mk('b', { source: 'k2' }), mk('c', { source: 'k3' })]);
await p.goto(B + '/play/scene'); await wait(1500);
await p.locator('.t-choice-one').nth(1).hover(); await wait(900); await D.shot('desk-choice'); out.push(await D.problems());
// 2. numbers
S.answer = withMoves([1, 2, 3, 4, 5, 6, 7, 8].map((x) => mk('x' + x, { source: h[0], x, label: `Pay ${x}` })));
await p.goto(B + '/play/scene'); await wait(1500);
const box = await p.locator(`[data-thing="${h[0]}"]`).boundingBox();
await p.mouse.move(box.x + 40, box.y + 60); await p.mouse.down(); for (let i = 1; i < 9; i++) await p.mouse.move(box.x + 40 + i * 50, box.y - i * 45); await wait(300); await p.mouse.up(); await wait(600); await D.shot('desk-numbers');
// 3. gone
S.answer = () => ({ status: 410, detail: 'The rules have changed since this match began.' });
await p.goto(B + '/play/scene'); await wait(1500); await D.shot('desk-gone');
S.answer = null;
// phone: slide along the hand, long press, choice long press
const q = P.page, cdp = await P.context.newCDPSession(q);
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
await q.goto(B + '/play/scene'); await wait(1500);
await touch('touchStart', 60, 790); await wait(80); for (let x = 60; x < 220; x += 12) { await touch('touchMove', x, 790); await wait(25) } await wait(250); await P.shot('phone-slide'); await touch('touchEnd'); await wait(300); await P.shot('phone-slid');
await touch('touchStart', 330, 760); await wait(750); await P.shot('phone-press'); await touch('touchEnd'); await wait(400); await P.shot('phone-pressed');
out.push(await P.problems());
return out;
