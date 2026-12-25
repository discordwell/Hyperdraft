// node test.mjs : what must hold of the rules. A minute at most.
import assert from 'node:assert/strict';
import { ahead, CARDS, DECKS, FIGHTS, forecast, home, legal, over, start, step } from './rules.mjs';
import { play } from './table.mjs';

const all = []; for (const f of Object.keys(FIGHTS)) for (const h of ['', '-hard']) for (const d of Object.keys(DECKS)) all.push({ fight: f + h, deck: d });
let rn = 7; const pick = (list) => { rn = (rn * 16807) % 2147483647; return list[rn % list.length]; };
const check = (name, f) => { const t = Date.now(); const said = f(); console.log(`ok  ${name}${said ? `: ${said}` : ''} (${Date.now() - t} ms)`); };

check('the forecast is what happens, step leaves its input alone, one end in every list, health and helpers add up', () => {
  let turns = 0, longest = 0;
  for (let seed = 1; seed <= 25; seed++) for (const o of all) {
    let s = start({ seed, ...o });
    while (over(s) === null) {
      const l = legal(s); assert.equal(l.filter((a) => a.kind === 'end').length, 1); assert.equal(new Set(l.map((a) => a.key)).size, l.length);
      const a = pick(l), was = JSON.stringify(s), seen = JSON.stringify(forecast(s)), days = ahead(s, 5);
      const r = step(s, a.key); assert.equal(JSON.stringify(s), was);
      assert.equal(JSON.stringify(JSON.parse(JSON.stringify(r.state))), JSON.stringify(r.state));
      if (a.key === 'end') { turns++; assert.equal(JSON.stringify(r), seen); assert.equal(r.state.hp, days[0].hp); if (over(r.state) === null) assert.equal(JSON.stringify(days[1].state), JSON.stringify(r.state)); }
      s = r.state; assert.ok(home(s) >= 0, 'nobody is out twice'); assert.ok(s.hp >= 0 && s.hp <= s.hpMax);
    }
    longest = Math.max(longest, s.turn);
  }
  assert.ok(longest < 40); return `${turns} random turns, the longest fight ${longest}`;
});
check('the same seed gives the same fight', () => { for (const o of all) { const run = () => { let s = start({ seed: 5, ...o }); let i = 0; while (over(s) === null) { const l = legal(s); s = step(s, l[(i++ * 7) % l.length].key).state; } return JSON.stringify(s); }; assert.equal(run(), run()); } });
check('nobody who sends no one out lasts: no fight locks up', () => { for (const o of all) { let s = start({ seed: 3, ...o }); while (over(s) === null && s.turn < 60) s = step(s, 'end').state; assert.equal(over(s), 'lost'); } });
check('the first night can be stopped whole, with one helper out', () => { for (const o of all) for (let seed = 1; seed <= 10; seed++) { let s = start({ seed, ...o }); s = step(s, 'errand>f1').state; assert.equal(forecast(s).state.hp, s.hp); } });
check('three that land at once are worth three times three that land one after another', () => {
  const hurt = (keys) => { let s = start({ seed: 1, fight: 'sack', deck: ['snow', 'snow', 'snow', 'boards', 'boards'] }); const hp = s.foes[0].hp; for (const k of keys) s = step(s, k === 'end' ? k : `c${s.hand.find((q) => q.c === 'snow').id}>f1`).state; return hp - s.foes[0].hp; };
  assert.equal(hurt(['s', 's', 's', 'end']), 36); assert.equal(hurt(['s', 'end', 's', 'end', 's', 'end']), 12);
});
check('waiting at the door holds it, and sooner lands with what is home today', () => {
  let s = start({ seed: 1, fight: 'sack', deck: ['axe', 'wait', 'snow', 'whistle', 'boards'] }); const id = (c) => `c${s.hand.find((k) => k.c === c).id}`; const go = (k) => { s = step(s, k).state; };
  go(`${id('snow')}>f1`); go(`${id('wait')}>j${s.jobs[0].id}`); assert.equal(ahead(s, 2)[0].door, 4); assert.equal(ahead(s, 2)[1].door, 5);
  go(`${id('axe')}>f1`); go('end'); const hp = s.foes[0].hp; go('end'); assert.equal(hp - s.foes[0].hp, (4 + 8) * 2);
  s = start({ seed: 1, fight: 'sack', deck: ['axe', 'wait', 'snow', 'whistle', 'boards'] }); const was = s.foes[0].hp;
  go('errand>f1'); go(`${id('axe')}>f1`); go('end'); go(`${id('whistle')}>j${s.jobs[0].id}`); assert.equal(was - s.foes[0].hp, 2 + 8 * 2); assert.equal(home(s), 5);
});
check('the riser gets up unless enough lands in one day; the heap falls back when anything reaches it', () => {
  let s = start({ seed: 1, fight: 'three', deck: ['log', 'axe', 'snow', 'snow', 'snow'] }); const go = (k) => { s = step(s, k).state; }; const id = (c) => `c${s.hand.find((k) => k.c === c).id}`;
  go(`${id('log')}>f2`); go('end'); go('end'); { const h = s.foes[0]; assert.equal(h.now, h.hit + 2 * h.more); } go('errand>f1'); go('end'); assert.equal(s.foes[0].now, s.foes[0].hit); assert.equal(s.foes[1].hp, 0);
});
check('ten thousand steps a second', () => { let n = 0; const t = Date.now(); let s = start({ seed: 1, fight: 'three-hard', deck: 'many' }), k = 1; while (Date.now() - t < 400) { if (over(s)) s = start({ seed: ++k, fight: 'three-hard', deck: 'many' }); s = step(s, pick(legal(s)).key).state; n++; } assert.ok(n > 4000); return `${Math.round(n / 0.4)} a second`; });
check('on hard the lazy plans lose most of what the player that looks three turns ahead wins', () => {
  const fights = Object.keys(FIGHTS), N = 6, rate = (who) => { let won = 0; for (const f of fights) for (const deck of Object.keys(DECKS)) for (let seed = 101; seed < 101 + N; seed++) won += play(who, { seed, fight: `${f}-hard`, deck }).won; return won / (fights.length * 4 * N); };
  const top = rate('AHEAD'); const lazy = ['NOBODY', 'ERRAND', 'NOW', 'SHORT', 'DOOR', 'SAFE', 'TONIGHT'].map((w) => [w, rate(w)]);
  assert.ok(top >= 0.8, `AHEAD ${top}`); for (const [w, v] of lazy) assert.ok(v < 0.4, `${w} ${v}`);
  return `AHEAD ${Math.round(top * 100)}%, ${lazy.map(([w, v]) => `${w} ${Math.round(v * 100)}%`).join(', ')}`;
});
