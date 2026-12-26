// The proof: lazy plans against a player that looks three turns ahead. node table.mjs [seeds] [hard|plain] [deck,deck]
import { CARDS, DECKS, FIGHTS, aims, blow, door, home, legal, over, start, step, stops, up } from './rules.mjs';

const dice = (seed) => { let a = (seed ^ 0x9e3779b9) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** The same fight with the pile in another order: nobody knows what is drawn next. */
const blind = (s, rnd) => { const d = s.draw.slice(); for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return { ...s, draw: d, rng: Math.floor(rnd() * 4294967296) }; };

/** `n` whole turns to choose from, 'do nothing' among them. */
function plans(s0, n, rnd, only = () => true) {
  const found = new Map([['', { keys: [], state: s0 }]]);
  for (let i = 0; i < n * 2 && found.size < n; i++) {
    let s = s0; const keys = [];
    while (keys.length < 9 && over(s) === null) {
      const open = legal(s).filter((a) => a.kind !== 'end' && only(a, s));
      if (open.length === 0 || rnd() < 0.18) break;
      const a = open[Math.floor(rnd() * open.length)];
      s = step(s, a.key).state; keys.push(a.key);
      const k = keys.slice().sort().join(' ');
      if (!found.has(k)) found.set(k, { keys: keys.slice(), state: s });
    }
  }
  return [...found.values()];
}
const need = (s) => s.foes.reduce((a, f) => a + (up(f) ? f.hp + (f.type === 'rise' ? 14 : 0) + 4 : 0), 0);
/** What a position is worth once everything under way is home, with nothing more done. */
function settled(s, days) {
  for (let i = 0; i < days && over(s) === null; i++) s = step(s, 'end').state;
  return value(s);
}
const value = (s) => { const o = over(s); return o === 'won' ? 1000 + 4 * s.hp - 3 * s.turn : o === 'lost' ? -1000 - need(s) + s.turn : 1.6 * s.hp - need(s) + 5 * (s.helpers - s.sack - 5) + 1.5 * s.hand.length + 8 * (s.cap - 3); };
const horizon = (s) => Math.max(1, ...s.jobs.map((j) => j.left));
const best = (list, f) => { let t = null, m = -Infinity; for (const x of list) { const v = f(x); if (v > m) { m = v; t = x; } } return t; };

function looks(s, rnd, depth, width) {
  let beam = plans(blind(s, rnd), 90, rnd).map((p) => ({ keys: p.keys, state: p.state, v: settled(p.state, horizon(p.state)) }));
  for (let d = 1; d < depth; d++) {
    beam.sort((a, b) => b.v - a.v);
    const next = [];
    for (const p of beam.slice(0, width)) {
      if (over(p.state) !== null) { next.push(p); continue; }
      const then = step(p.state, 'end').state;
      let top = p.v;
      for (const q of plans(then, 22, rnd)) { const v = settled(q.state, horizon(q.state)); next.push({ keys: p.keys, state: q.state, v }); if (v > top) top = v; }
    }
    beam = next;
  }
  return best(beam, (p) => p.v)?.keys ?? [];
}

const size = (a) => { const c = CARDS[a.c]; return (c.h ?? 0) * (c.t ?? 0); };
const named = (s) => legal(s).filter((a) => a.kind !== 'end').map((a) => { const w = a.key.split('>')[0]; return { ...a, c: w === 'errand' ? 'errand' : s.hand.find((k) => `c${k.id}` === w).c }; });
/** Presses the best of what `pick` lets through until nothing is left. */
const greedy = (pick, order) => (s) => { const keys = []; for (;;) { if (over(s) !== null) return keys; const a = best(named(s).filter((x) => pick(x, s)), (x) => order(x, s)); if (!a) return keys; keys.push(a.key); s = step(s, a.key).state; } };
const weakest = (a, s) => { const f = s.foes.find((g) => a.key.endsWith(`>${g.id}`)); return f ? -f.hp / 1000 : 0; };

export const PLAYERS = {
  AHEAD: (s, rnd) => looks(s, rnd, 3, 14),
  // the lazy ones
  NOBODY: () => [], // never sends anybody
  ERRAND: greedy((a) => a.c === 'errand', weakest), // never plays a card
  NOW: greedy((a) => a.kind !== 'call', (a, s) => size(a) + weakest(a, s)), // sends everybody at once, the largest job first
  SHORT: greedy((a) => a.kind !== 'call' && CARDS[a.c].t === 1, (a, s) => (CARDS[a.c].dmg ?? 0) + weakest(a, s)), // only what is back tomorrow
  DOOR: greedy((a) => CARDS[a.c].shield || CARDS[a.c].bar || a.c === 'errand', (a, s) => (CARDS[a.c].shield ?? 0) + weakest(a, s)), // defends every turn
  SAFE: (s) => { const keys = []; for (;;) { const due = s.foes.reduce((n, f) => n + blow(s, f), 0); const a = best(named(s).filter((x) => { if (x.kind === 'call') return false; const t = step(s, x.key).state; return stops(t) >= due; }), (x) => size(x) + weakest(x, s)); if (!a) return keys; keys.push(a.key); s = step(s, a.key).state; } }, // sends only whom tonight's door can spare
  TONIGHT: (s, rnd) => best(plans(blind(s, rnd), 90, rnd), (p) => value(step(p.state, 'end').state)).keys, // the best of one night, no further
};

export function play(name, o, most = 30) {
  let s = start(o); const rnd = dice(o.seed * 7919 + 13); const log = [];
  while (over(s) === null && s.turn < most) { const keys = PLAYERS[name](s, rnd); for (const k of keys) s = step(s, k).state; log.push(keys); if (over(s) === null) s = step(s, 'end').state; }
  return { won: over(s) === 'won', turn: s.turn, hp: s.hp, state: s, log };
}

if (process.argv[1]?.endsWith('table.mjs')) {
  const n = Number(process.argv[2] ?? 20), hard = (process.argv[3] ?? 'hard') === 'hard', decks = process.argv[4]?.split(',') ?? Object.keys(DECKS), who = process.argv[5]?.split(',') ?? Object.keys(PLAYERS);
  const at = Date.now();
  for (const deck of decks) for (const w of who) {
    const row = Object.keys(FIGHTS).map((f) => { const r = Array.from({ length: n }, (_, i) => play(w, { seed: i + 1, fight: hard ? `${f}-hard` : f, deck })); const won = r.filter((x) => x.won); return `${f} ${String(Math.round((100 * won.length) / n)).padStart(3)}% t${(won.reduce((a, x) => a + x.turn, 0) / (won.length || 1)).toFixed(1)} hp${Math.round(won.reduce((a, x) => a + x.hp, 0) / (won.length || 1))}`; });
    console.log(deck.padEnd(6), w.padEnd(8), row.join(' | '));
  }
  console.log(`${((Date.now() - at) / 1000).toFixed(0)} s`);
}
