// Dull players against one that looks ahead. node players.mjs [games] [deck] [fight] [seconds]
// Every player searches the same moves the same way (a beam over the turn). Only what it looks at differs.
import { start, legal, step, over, living, clone, shuffle, LATE, DECKS, FIGHTS } from './rules.mjs';

const cores = (s) => s.foes.reduce((n, f) => n + (f.parts[0].hp > 0 ? f.parts[0].hp + f.parts.reduce((m, p) => m + (p.k === 'shutter' ? p.hp : 0), 0) : 0), 0);
const guns = (s) => s.foes.reduce((n, f) => n + (f.parts[0].hp > 0 ? f.parts.reduce((m, p) => m + (p.k !== 'core' && (p.vol || p.k === 'lance') ? p.hp : 0), 0) : 0), 0);
// Weight that comes each turn from what is still whole.
const rate = (s) => s.foes.reduce((n, f) => n + f.parts.reduce((m, p) => {
  if (p.hp <= 0 || !(p.vol || p.k === 'lance')) return m;
  if (p.k === 'lance') return m + p.w + 1;
  return m + p.vol.flat().reduce((a, b) => a + b, 0) / p.vol.length;
}, f.parts[0].nest && f.parts[0].hp > 0 ? 1 : 0), 0);

const dead = (s) => [...s.front, ...s.back].filter((c) => !c || c.scar).length;
export const W = (process.env.W || '0.081,0.03,0.186,0.109,0.272').split(',').map(Number);

// What each player wants, of the state after END TURN. `b` is the state before it.
export const WANTS = {
  careful: (e) => living(e) - cores(e) * (W[0] + W[1] * rate(e)) - W[2] * guns(e) - W[3] * Math.max(0, e.turn + cores(e) / 20 - LATE) ** 2 - W[4] * dead(e),
  brawler: (e) => -cores(e),
  gunner: (e) => -guns(e) * 10 - cores(e),
  turtle: (e) => living(e) * 100 - cores(e) - guns(e),
  sitter: (e) => -cores(e) - guns(e),
  spender: (e, b) => -b.breath * 50 - cores(e) - guns(e),
};
const may = { // what a dull player will not do
  sitter: (s, a) => a.kind === 'use' && !s.shots.some((x) => x.at === +a.key.split(':')[1]),
  spender: (s, a) => a.kind === 'use',
};
const worth = (want, s) => {
  const e = step(s, 'end').state;
  if (e.over === 'lost') return -1e6;
  if (e.over === 'won') return 1e5 + living(e);
  return want(e, s);
};
const print = (s) => s.front.map((c) => (c ? c.u : '_')).join() + '|' + s.back.map((c) => (c ? c.u + (c.scar ? 'x' : '') : '_')).join() + '|' + s.breath + s.moves + s.foes.map((f) => f.parts.map((p) => p.hp).join()).join();

export function plans(s, want, ok, width = 5, depth = 9, few = 24) {
  let beam = [{ s, keys: [], v: worth(want, s) }];
  const done = [...beam], seen = new Set([print(s)]);
  for (let d = 0; d < depth && beam.length; d++) {
    const nextB = [];
    for (const b of beam) {
      let acts = legal(b.s).filter((a) => a.kind !== 'end' && (!ok || ok(b.s, a)));
      const mv = acts.filter((a) => a.kind === 'move');
      acts = acts.filter((a) => a.kind !== 'move');
      for (let k = 0; k < few && mv.length; k++) acts.push(mv.splice(Math.floor(Math.random() * mv.length), 1)[0]);
      for (const a of acts) {
        const t = step(b.s, a.key).state, k = print(t);
        if (seen.has(k)) continue;
        seen.add(k);
        nextB.push({ s: t, keys: [...b.keys, a.key], v: t.over === 'won' ? 1e5 + living(t) : t.over ? -1e6 : worth(want, t) });
      }
    }
    nextB.sort((x, y) => y.v - x.v);
    beam = nextB.slice(0, width).filter((x) => !x.s.over);
    done.push(...nextB.slice(0, width));
  }
  return done.sort((x, y) => y.v - x.v);
}
// What a player cannot know is dealt again: the order of the pile and where the foes will aim.
const blind = (s, k) => { const t = clone(s); t.rng = (t.rng ^ (k * 7919 + 13)) | 0; shuffle(t, t.pile); return t; };

export function turn(s, name) {
  const want = WANTS[name === 'ahead' ? 'careful' : name];
  const ps = plans(s, want, may[name]);
  if (name !== 'ahead' || ps[0].v > 9e4) return ps[0].keys;
  let best = null;
  const seen = new Set();
  for (const p of ps) {
    if (seen.size >= 5) break;
    const id = p.s.front.map((c) => (c ? c.u : '_')).join() + p.s.back.map((c) => (c ? c.u : '_')).join() + p.s.foes.map((f) => f.parts.map((x) => x.hp)).join();
    if (seen.has(id)) continue;
    seen.add(id);
    let v = 0;
    for (let k = 0; k < 2; k++) {
      let t = step(blind(p.s, k), 'end').state;
      for (let d = 0; d < 2 && !t.over; d++) { for (const key of plans(t, want, null, 2, 5, 8)[0].keys) t = step(t, key).state; if (!t.over) t = step(t, 'end').state; }
      v += t.over === 'lost' ? -100 : t.over === 'won' ? 60 + living(t) : want(t);
    }
    if (!best || v > best.v) best = { v, keys: p.keys };
  }
  return best.keys;
}
export function play(o, name, cap = 20) {
  let s = start(o); const n0 = living(s);
  while (!s.over && s.turn <= cap) {
    for (const k of turn(s, name)) if (!s.over) s = step(s, k).state;
    if (!s.over) s = step(s, 'end').state;
  }
  return { won: s.over === 'won', turns: s.turn, lost: n0 - living(s), gone: s.gone.length };
}
if (process.argv[1]?.endsWith('players.mjs')) {
  const [games = 12, deck = '', fight = '', secs = 90] = process.argv.slice(2);
  const E = process.env;
  for (const f of Object.values(FIGHTS)) for (const x of f.foes) for (const p of x.parts) p.hp = Math.round(p.hp * (p.k === 'core' ? E.H || 1 : E.G || 1));
  const until = Date.now() + secs * 1000, names = process.env.P ? process.env.P.split(',') : ['ahead', 'careful', 'brawler', 'gunner', 'turtle', 'sitter', 'spender'];
  for (const d of deck ? deck.split(',') : Object.keys(DECKS)) for (const f of fight ? fight.split(',') : Object.keys(FIGHTS)) {
    const row = [];
    for (const n of names) {
      let w = 0, t = 0, l = 0, g = 0, k = 0;
      for (; k < games && Date.now() < until; k++) { const r = play({ seed: 100 + k, fight: f, deck: d }, n); g++; if (r.won) { w++; t += r.turns; l += r.lost; } }
      row.push(`${n} ${g ? Math.round((100 * w) / g) : '-'}%${w ? ` t${(t / w).toFixed(1)} -${(l / w).toFixed(1)}` : ''}`.padEnd(23));
    }
    console.log(d.padEnd(10), f.padEnd(8), row.join(''));
  }
}
