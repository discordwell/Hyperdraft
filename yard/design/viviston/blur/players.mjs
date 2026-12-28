// Dull players and one who looks ahead. A plan is the keys before 'end'. All weigh plans of the same kind; what they look at differs.
// node players.mjs [fights each] [decks; plain, strong+ is strong against late foes] [seconds] [players] [fights] : who wins how often, with how much hull, in how many turns.
import * as R from './rules.mjs';

export const dice = (seed) => { let a = (seed ^ 0x9e3779b9) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const of = (list, rnd) => list[Math.floor(rnd() * list.length)];
const foeHp = (s) => s.foes.reduce((a, f) => a + f.hp, 0);
const total = (s) => s.foes.reduce((a, f) => a + f.max, 0);

/** The same fight with an unknown order of what is not in hand: no player sees the pile. */
export function blind(s, rnd) {
  const draw = s.draw.slice();
  for (let i = draw.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [draw[i], draw[j]] = [draw[j], draw[i]]; }
  return { ...s, draw, rng: Math.floor(rnd() * 2 ** 31) };
}

/** One whole turn at random. rule: { melt: chance, go: chance, ok(state, key) } */
export function turn(s, rnd, { melt = 0.6, more = 0.55, go = 0.7, mayMelt = null, mayGo = null } = {}) {
  const keys = [];
  const left = new Set(s.hand.map((t) => t.id));
  const press = (k) => { s = R.step(s, k).state; keys.push(k); };
  const tryMelt = () => {
    let list = R.legal(s).filter((a) => a.kind === 'melt').map((a) => a.key);
    if (mayMelt) list = mayMelt(s, list);
    if (list.length) press(of(list, rnd));
  };
  if (rnd() < melt) { tryMelt(); while (rnd() < more && s.hand.length > 1) tryMelt(); }
  for (let guard = 0; guard < 14 && R.over(s) === null; guard++) {
    const t = s.hand.filter((x) => !left.has(-x.id));
    if (t.length === 0) break;
    const x = of(t, rnd);
    left.add(-x.id);
    if (rnd() > go) continue;
    const list = R.legal(s).filter((a) => a.kind === 'go' && +a.key.split(':')[1] === x.id).map((a) => a.key);
    if (mayGo && !mayGo(s, x)) continue;
    if (list.length) press(of(list, rnd));
  }
  return { keys, s };
}
const plans = (s, n, rnd, how) => { const m = new Map(); for (let i = 0; i < n; i++) { const p = turn(s, rnd, how); m.set(p.keys.join(' '), p); } return [...m.values()]; };

/** What a fight is worth as it stands, in hundredths of her hull. */
export function worth(s, w = {}) {
  const o = R.over(s);
  if (o === 'won') return 1000 + (100 * s.hull) / s.hullMax - s.turn;
  if (o === 'lost') return -1000 - foeHp(s);
  let sour = 0;
  for (const f of s.foes) if (f.hp > 0) sour += Math.min(f.hp, f.sour * 3);
  return ((w.hull ?? 1) * 100 * s.hull) / s.hullMax - ((w.foe ?? 1) * 100 * (foeHp(s) - sour)) / total(s) - 5 * R.alive(s).length + 0.25 * s.hand.reduce((a, t) => a + Math.min(t.flesh, 15), 0);
}
const top = (list, f) => { let best = null, most = -Infinity; for (const x of list) { const v = f(x); if (v > most) { most = v; best = x; } } return best; };
const after = (p) => R.step(p.s, 'end').state;

function playout(s, rnd, deep = 5) {
  for (let i = 0; i < deep && R.over(s) === null; i++) { const seen = plans(s, 7, rnd).map((p) => after(p)); s = top(seen, worth); }
  return worth(s);
}

const isAimed = (s, t) => s.foes.some((f) => f.shots.some((x) => x.at === t.id && x.n > 0));

/** How each plays a turn: (state, dice) -> keys. */
export const PLAYERS = {
  /** Looks some turns ahead in several worlds, and forgets nothing about melting. */
  AHEAD: (s, rnd) => {
    const all = plans(s, 90, rnd).map((p) => ({ ...p, v: worth(after(p)) })).sort((a, b) => b.v - a.v);
    const kept = [], seen = new Set();
    for (const p of all) { const m = p.keys.filter((k) => k[0] === 'm').join(); if (!seen.has(m) && kept.length < 9) { seen.add(m); kept.push(p); } }
    for (const p of all) if (kept.length < 13 && !kept.includes(p)) kept.push(p);
    const worlds = [1, 2, 3, 4, 5].map(() => Math.floor(rnd() * 2 ** 31));
    return top(kept, (p) => { let v = 0; for (const w of worlds) { const d = dice(w); v += playout(R.step(blind(p.s, d), 'end').state, d); } return v; }).keys;
  },
  /** Never melts, and is otherwise clever about this turn. */
  APART: (s, rnd) => top(plans(s, 90, rnd, { melt: 0 }), (p) => worth(after(p))).keys,
  /** Melts all it has into one heap, every turn. */
  HEAP: (s, rnd) => top(plans(s, 90, rnd, { melt: 1, more: 1 }), (p) => worth(after(p))).keys,
  /** Melts any two pairs every turn, and is otherwise clever about this turn. */
  MELT: (s, rnd) => { const keys = []; for (let i = 0; i < 2 && s.hand.length > 1; i++) { const m = of(R.legal(s).filter((a) => a.kind === 'melt'), rnd).key; s = R.step(s, m).state; keys.push(m); } return [...keys, ...top(plans(s, 60, rnd, { melt: 0 }), (p) => worth(after(p))).keys]; },
  /** Everything goes out, every turn. */
  CHARGE: (s, rnd) => top(plans(s, 50, rnd, { go: 1 }), (p) => worth(after(p))).keys,
  /** What is aimed at stands; the rest goes out. */
  STAND: (s, rnd) => top(plans(s, 50, rnd, { go: 1, mayGo: (q, t) => !isAimed(q, t) }), (p) => worth(after(p))).keys,
  /** Never lets the hull be touched if it can help it. */
  HIDE: (s, rnd) => top(plans(s, 90, rnd), (p) => worth(after(p), { hull: 20 })).keys,
  /** The best this turn, nothing about the next. */
  NOW: (s, rnd) => top(plans(s, 120, rnd), (p) => worth(after(p))).keys,
};

export function play(name, { seed, fight, deck, health, late }, limit = 24) {
  const rnd = dice(seed * 7919 + name.length);
  let s = R.start({ seed, fight, deck, health, late });
  let melts = 0;
  while (R.over(s) === null && s.turn < limit) {
    let keys = PLAYERS[name](blind(s, rnd), rnd);
    for (let i = 0, again = 0; i < keys.length && R.over(s) === null; i++) {
      if (!R.legal(s).some((a) => a.key === keys[i])) continue;
      if (keys[i][0] === 'm') melts++;
      const r = R.step(s, keys[i]);
      s = r.state;
      // What was drawn is news: think again.
      if (again < 3 && r.events.some((e) => e.t === 'draw') && R.over(s) === null) { keys = PLAYERS[name](blind(s, rnd), rnd); i = -1; again++; }
    }
    if (R.over(s) === null) s = R.step(s, 'end').state;
  }
  return { won: R.over(s) === 'won', hull: s.hull, turns: s.turn, melts, torn: s.torn.length };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const n = +(process.argv[2] ?? 20), decks = (process.argv[3] ?? 'plain,strong').split(','), secs = +(process.argv[4] ?? 90);
  const names = process.argv[5] ? process.argv[5].split(',') : Object.keys(PLAYERS);
  const fights = (process.argv[6] ?? Object.keys(R.FIGHTS).join()).split(',');
  const stop = Date.now() + secs * 1000;
  for (const deck of decks) {
    console.log(`\n${deck.padEnd(8)}${fights.map((f) => f.padEnd(20)).join('')}all`);
    for (const name of names) {
      const cells = []; let w = 0, g = 0, hullAll = 0;
      for (const fight of fights) {
        let won = 0, hull = 0, turns = 0, k = 0, melts = 0;
        for (; k < n && Date.now() < stop; k++) { const r = play(name, { seed: 1000 + k, fight, deck: deck.replace('+', ''), late: deck.endsWith('+') }); won += r.won; hull += Math.max(0, r.hull); turns += r.turns; melts += r.melts; }
        w += won; g += k; hullAll += hull;
        cells.push(k ? `${String(Math.round((100 * won) / k)).padStart(3)}% h${Math.round(hull / k)} t${(turns / k).toFixed(1)} m${(melts / k).toFixed(1)}`.padEnd(20) : '-'.padEnd(20));
      }
      console.log(name.padEnd(8) + cells.join('') + (g ? `${Math.round((100 * w) / g)}% h${(hullAll / g).toFixed(1)}` : '-'));
    }
  }
}
