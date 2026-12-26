// Dull plans and players that look ahead. `node players.mjs [games] [deck] [seconds]` prints one table.
// Everybody chooses from the same kind of random whole turns; they differ in what they count afterwards.
import * as R from './rules.mjs';

export const dice = (seed) => { let a = (seed ^ 0x9e3779b9) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const hulls = (s) => s.foes.reduce((n, f) => n + f.hull + 6, 0);
const wounds = (s) => s.wounds.reduce((n, w) => n + w.n, 0);
const isHeld = (s, id) => s.arms.some((a) => a.on === id);

/** Whole turns to choose from: `n` different ones. `may` leaves out what a dull player never does. */
export function plans(state, n, rnd, may = () => true) {
  const out = [{ keys: [], state }], seen = new Set();
  for (let i = 0; i < n * 2 && out.length < n; i++) {
    let s = state; const keys = [];
    const long = 3 + Math.floor(rnd() * 6);
    while (keys.length < long) {
      // A hand that already grabbed this turn is left where it is; a random player would only undo itself.
      const open = R.legal(s).filter((a) => { if (a.kind === 'end' || !may(a, s)) return false; const [v, who] = a.key.split(':'); if (v === 'drop') return !R.arm(s, who).acted && rnd() < 0.3; if (v === 'put') return rnd() < 0.4; return true; });
      if (!open.length) break;
      // First what kind of thing to do, then which: or the many places to stand a crate would drown the rest.
      const kinds = [...new Set(open.map((a) => a.kind))], w = { grab: 6, strike: 3, throw: 4, put: 2, drop: 0.5 };
      let x = rnd() * kinds.reduce((m, k) => m + w[k], 0); const kind = kinds.find((k) => (x -= w[k]) <= 0) ?? kinds[0];
      const of = open.filter((a) => a.kind === kind), a = of[Math.floor(rnd() * of.length)];
      s = R.step(s, a.key).state; keys.push(a.key);
    }
    const k = JSON.stringify(s); if (!seen.has(k)) { seen.add(k); out.push({ keys, state: s }); }
  }
  return out;
}
const best = (list, score) => { let top = null, most = -Infinity; for (const p of list) { const v = score(p); if (v > most) { most = v; top = p; } } return top; };

/** What a position is worth, a turn having ended. */
export function worth(s) {
  if (s.over === 'won') return 1000 + s.blood * 3 + s.kept.reduce((n, k) => n + 2 + k.n / 4, 0) - s.turn;
  if (s.over === 'lost') return -1000 + s.turn - hulls(s);
  return s.blood * 1.6 - hulls(s) - 1.6 * wounds(s) + s.things.reduce((n, x) => n + (x.land != null ? -x.n : x.home !== null || isHeld(s, x.id) ? x.n * 0.35 : 0), 0) + s.arms.reduce((n, a) => n + (a.on?.[0] === 'f' ? a.grip * 0.5 : 0), 0) - 2 * s.turn;
}
/** The best few turns, each bettered by leaving a key out or putting one in. */
function climb(state, list, rnd, tries) {
  const val = (p) => worth(R.step(p.state, 'end').state);
  const run = (keys) => { let s = state; const did = []; for (const k of keys) if (R.legal(s).some((a) => a.key === k)) { s = R.step(s, k).state; did.push(k); } return { keys: did, state: s }; };
  return list.map((p) => {
    let v = val(p);
    for (let i = 0; i < tries; i++) {
      const keys = [...p.keys];
      if (keys.length && rnd() < 0.6) keys.splice(Math.floor(rnd() * keys.length), 1);
      let q = run(keys);
      if (rnd() < 0.8) { const more = plans(q.state, 2, rnd)[1]; if (more) q = { keys: [...q.keys, ...more.keys], state: more.state }; }
      const w = val(q); if (w > v) { v = w; p = q; }
    }
    return p;
  });
}
/** Looks `deep` turns ahead with a few of the best kept, and what is hidden dealt anew. */
function ahead(state, deep, rnd, wide = 90) {
  const known = R.guess(state, Math.floor(rnd() * 1e9));
  const first = plans(known, wide, rnd).map((p) => ({ p, v: worth(R.step(p.state, 'end').state) })).sort((a, b) => b.v - a.v).map((x) => x.p);
  let beam = [...climb(known, first.slice(0, 5), rnd, 14), ...first.slice(5, 12)].map((p) => { const s = R.step(p.state, 'end').state; return { root: p, s, v: worth(s) }; });
  for (let d = 1; d < deep; d++) {
    beam.sort((a, b) => b.v - a.v);
    const next = [];
    for (const b of beam.slice(0, 8)) {
      if (b.s.over) { next.push(b); continue; }
      // Two different deals, or it would plan on the card it happens to have guessed.
      let v = 0;
      let last = null;
      for (let g = 0; g < 2; g++) {
        const p = best(plans(R.guess(b.s, Math.floor(rnd() * 1e9)), 24, rnd).map((q) => { const s = R.step(q.state, 'end').state; return { s, v: worth(s) }; }), (q) => q.v);
        v += p.v / 2; last = p.s;
      }
      next.push({ root: b.root, s: last, v });
    }
    beam = next;
  }
  return best(beam, (b) => b.v).root.keys;
}
const after = (p) => R.step(p.state, 'end').state;
const holds = (s, on) => s.arms.filter((a) => a.on?.[0] === on).length;
const target = (a) => a.key.split(':')[2]?.[0];
export const PLAYERS = {
  THREE: (s, rnd) => ahead(s, 3, rnd),
  TWO: (s, rnd) => ahead(s, 2, rnd),
  // A careful beginner: a dozen ideas, and what the board says at once.
  ONE: (s, rnd) => best(plans(R.guess(s, 1), 14, rnd), (p) => worth(after(p))).keys,
  // Every hand on a foe, and nothing else ever.
  SQUEEZE: (s, rnd) => best(plans(s, 40, rnd, (a) => a.kind === 'strike' || a.kind === 'throw' || (a.kind === 'grab' && 'f' === target(a))), (p) => -hulls(after(p)) + (after(p).blood) / 50).keys,
  // First every wound, then a crate before every shot, and what is over on a foe.
  TEND: (s, rnd) => best(plans(s, 60, rnd), (p) => { const t = after(p); return 3 * t.blood - 3 * wounds(t) + holds(t, 'f') - hulls(t) / 50; }).keys,
  // Only crates before the shots and hands on the wounds; never a hand on a foe.
  HIDE: (s, rnd) => best(plans(s, 40, rnd, (a) => a.kind !== 'strike' && a.kind !== 'throw' && !(a.kind === 'grab' && target(a) === 'f')), (p) => { const t = after(p); return t.blood - wounds(t); }).keys,
  // Every crate at a foe as soon as it can be thrown.
  THROW: (s, rnd) => best(plans(s, 40, rnd, (a) => a.kind !== 'grab' || 'cks'.includes(target(a)) || !s.things.length), (p) => -hulls(after(p)) + 2 * p.state.arms.filter((a) => a.on && 'cks'.includes(a.on[0])).length + after(p).blood / 50).keys,
  // Catches as many as it can, every turn.
  CATCH: (s, rnd) => best(plans(s, 50, rnd), (p) => 20 * p.state.foes.filter((f) => R.caught(p.state, f)).length - hulls(after(p)) / 5 - (p.state.foes.length ? 0 : -500) + after(p).blood / 20).keys,
  // Holds on to whatever it holds until it slips.
  KEEP: (s, rnd) => best(plans(s, 40, rnd, (a) => a.kind !== 'drop' && a.kind !== 'throw'), (p) => worth(after(p))).keys,
  RANDOM: (s, rnd) => plans(s, 3, rnd).at(-1).keys,
};
export function play(who, opts, watch) {
  let s = R.start(opts); const rnd = dice(opts.seed * 77 + 5);
  while (!s.over && s.turn < 40) {
    const keys = PLAYERS[who](s, rnd);
    watch?.(s, keys);
    // New hands were drawn: think again.
    let more = false;
    for (const k of keys) { const r = R.step(s, k); s = r.state; if (r.events.some((e) => e.t === 'draw')) { more = true; break; } }
    if (!more) s = R.step(s, 'end').state;
  }
  return s;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const games = +(process.argv[2] ?? 20), decks = process.argv[3] ? [process.argv[3]] : Object.keys(R.DECKS), until = Date.now() + 1000 * +(process.argv[4] ?? 90);
  const only = process.argv[5]?.split(',') ?? Object.keys(PLAYERS), at = process.argv[6]?.split(',') ?? Object.keys(R.FIGHTS);
  console.log(`won of ${games}, blood left when won, turns, things kept\n${'deck player'.padEnd(16)}${at.map((f) => f.padEnd(22)).join('')}`);
  for (const deck of decks) for (const who of only) {
    let line = `${deck} ${who}`.padEnd(16);
    for (const fight of at) {
      let won = 0, blood = 0, turns = 0, kept = 0, n = 0;
      for (let seed = 1; seed <= games && Date.now() < until; seed++) { const s = play(who, { seed, fight, deck }); n++; turns += s.turn; if (s.over === 'won') { won++; blood += s.blood; kept += s.kept.length; } }
      line += (n ? `${String(Math.round(100 * won / n)).padStart(3)}% b${(blood / (won || 1)).toFixed(0).padStart(2)} t${(turns / n).toFixed(1)} k${(kept / (won || 1)).toFixed(1)}${n < games ? '(' + n + ')' : ''}` : '-').padEnd(22);
    }
    console.log(line);
  }
}
