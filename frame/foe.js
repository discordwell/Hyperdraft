// A real match on Hard: every card the other side plays, as it is held up; a trap; the log; piles; the end.
const out = []; const p = D.page;
const raw = async (path, body) => p.evaluate(async ([u, b]) => (await fetch(u, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json(), [path, body]);
await p.goto(B + '/draft/hearthstone'); await wait(500);
await p.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['hearthstone', 'cats'])); localStorage.setItem('hyperdraft:table:pace', '"normal"') });
const rank = (x) => (/toss/.test(x.kind) ? 3 : /end/.test(x.kind) ? 2 : /attack/.test(x.kind) ? 1.5 : 1);
let traps = 0, tired = 0;
// find a match in which a trap springs, without the page
let found = null;
for (let seed = 1; seed < 40 && !found; seed++) {
  let page = await raw('/api/table', { game: 'hearthstone', level: 'regular', deck: 'Paladin', foe_deck: 'Hunter', seed }); const id = page.id; let all = [];
  for (let i = 0; i < 160; i++) {
    page = await raw(`/api/table/${id}?since=${all.length - 1}&wait=5`); all.push(...page.steps); if (page.over) break; if (page.turn !== 'you') continue;
    const m = page.moves.filter((x) => !x.why_not).sort((a, c) => rank(a) - rank(c))[0]; const r = await raw(`/api/table/${id}/move`, { move: m.id, at: page.last }); if (r.steps) all.push(...r.steps);
  }
  const t = all.find((s) => s.beats.some((b) => b.kind === 'trap')); if (t) found = { id, all, page, n: t.n, tired: all.find((s) => s.beats.some((b) => b.kind === 'tired'))?.n };
  out.push([seed, all.length, page.over?.cause, t?.n]);
}
if (!found) return out;
const { id, all, page } = found;
S.at = found.n - 1; const upto = (n) => ({ ...page, id: 'scene', steps: all.slice(0, n + 1), last: n, over: null, turn: 'foe', moves: [], moving: 'foe' });
const show = async (n, name, pics) => {
  S.answer = (u) => (Number(u.searchParams.get('since')) >= n - 1 ? { ...page, id: 'scene', steps: all.slice(n, n + 1), last: n, over: null, turn: 'you', moves: [], moving: 'you' } : upto(n - 1));
  await p.goto(B + '/play/scene'); await p.waitForSelector('.t-play'); const t0 = Date.now(); let last = '';
  for (let k = 0; k < 60; k++) { await wait(120); const is = await p.evaluate(() => [document.querySelector('.t-announce-card')?.dataset.card ?? '', document.querySelector('[data-watching]') ? 1 : 0].join()); if (is !== last) { out.push([name, Date.now() - t0, is]); last = is; if (is[0] !== ',') { await wait(260); await D.shot(`${name}-${k}`); } } }
};
await show(found.n, 'trap');
const foe = all.find((s) => s.by === 'foe' && s.kind === 'play' && s.targets.length === 0 && s.n > 6); if (foe) await show(foe.n, 'foeplay');
const burn = all.find((s) => s.by === 'foe' && s.kind === 'burn' && s.n > 3); if (burn) await show(burn.n, 'foeburn');
S.answer = null;
await p.goto(B + '/play/' + id); await wait(4500); await D.shot('end'); 
await p.locator('text=Look back').click(); await wait(500); await p.evaluate(() => { const e = document.querySelector('.t-log ol'); (e.parentElement).scrollTop = 1e6; e.scrollTop = 1e6 }); await D.shot('log');
return out;
