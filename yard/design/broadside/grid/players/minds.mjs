// The players. Each one makes a plan for a whole turn: the keys before 'end'. All of them try plans on copies of the fight;
// they differ in what they look at afterwards, and that is written out below, one player a line.

import { far, gap, middle, nose } from './board.mjs';

export const DULL = ['HIDE', 'TAIL', 'PARK', 'RUN', 'NOW'];
export const PLAYERS = ['THREE', 'HIM', ...DULL];
const LONGEST = 14; // keys in a turn
const SIGHT = 3; // ends a player waits for an order to arrive

export const dice = (seed) => { let a = (seed ^ 0x9e3779b9) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

const total = (o) => Object.values(o ?? {}).reduce((a, b) => a + Number(b), 0);

/** Whole turns to choose from: `n` different ones, spread evenly over the orders to the helm, 'do nothing' among them. */
export function plans(rules, state, n, rnd) {
  const found = new Map();
  const keep = (s, keys, helm) => { const k = JSON.stringify(s); if (!found.has(k)) found.set(k, { keys, state: s, helm: helm.join('+') || 'as she goes' }); };
  keep(state, [], []);
  const helms = [null, ...rules.legal(state).filter((a) => a.kind === 'helm').map((a) => a.key)];
  for (let i = 0; i < n * 3 && found.size < n; i++) {
    const first = helms[i % helms.length];
    let s = state;
    const keys = [], helm = [];
    const press = (key) => { s = rules.step(s, key).state; keys.push(key); };
    if (first) { press(first); helm.push(first); }
    while (keys.length < LONGEST && rules.over(s) === null) {
      let open = rules.legal(s).filter((a) => a.kind !== 'end');
      if (first === null || rnd() < 0.5) open = open.filter((a) => a.kind !== 'helm');
      if (open.length === 0 || rnd() < 0.12) break;
      const a = open[Math.floor(rnd() * open.length)];
      if (a.kind === 'helm') helm.push(a.key);
      press(a.key);
    }
    keep(s, keys, helm);
  }
  return [...found.values()];
}

/** How long until the last order under way has happened, so far as a player waits for it. */
const lag = (seen) => Math.min(SIGHT, Math.max(1, ...(seen.me.orders ?? []).map((o) => o.in)));
export const hulls = (rules, s) => rules.see(s).foes.reduce((a, f) => a + f.hull, 0);

/** Ends the turn, and `ends - 1` more without another order: what that did to her, who hit her at each end, and where each left her. */
export function comes(rules, state, ends) {
  let s = state, taken = 0;
  const hits = [], cells = [];
  for (let i = 0; i < ends && rules.over(s) === null; i++) {
    const r = rules.step(s, 'end');
    const now = {};
    for (const e of r.events) if (e.t === 'hit' && e.to === 'me') { const n = e.dmg + (e.stopped ?? 0) / 2; taken += n; now[e.by] = (now[e.by] ?? 0) + n; }
    hits.push(now);
    s = r.state;
    cells.push(`${rules.see(s).me.cells}`);
  }
  return { state: s, taken, hits, cells };
}

/** What a position is worth, in hundredths of her hull: her hull, theirs, and a little for shields and loaded sides. Nothing about places. */
export function worth(rules, state, theirs) {
  const over = rules.over(state);
  const seen = rules.see(state);
  if (over === 'won') return 1000 + (100 * seen.me.hull) / seen.me.hullMax - seen.turn;
  if (over === 'lost') return -1000 + seen.turn;
  const left = seen.foes.reduce((a, f) => a + f.hull, 0);
  return (100 * seen.me.hull) / seen.me.hullMax - (100 * left) / theirs - 6 * seen.foes.length + (20 * total(seen.me.shields)) / seen.me.hullMax + 2 * total(seen.me.ready) - 0.5 * seen.turn;
}

export const best = (list, score) => { let top = null, most = -Infinity; for (const p of list) { const v = score(p); if (v > most) { most = v; top = p; } } return top; };

/** How many ends pass before an order to the helm given now has happened; when none can be given, before what is under way has. */
function reach(rules, state) {
  const under = new Set((rules.see(state).me.orders ?? []).map((o) => o.text));
  const helms = rules.legal(state).filter((a) => a.kind === 'helm');
  if (helms.length === 0) return lag(rules.see(state));
  const ins = helms.flatMap((a) => (rules.see(rules.step(state, a.key).state).me.orders ?? []).filter((o) => !under.has(o.text)).map((o) => o.in));
  return Math.min(SIGHT, Math.max(0, ...ins));
}

/**
 * Three turns of her own ahead, and then as long as her last orders need. Keeps the most promising few at each. All plans of
 * a turn are weighed after the same number of ends, or whatever takes time would look worse than doing nothing.
 */
function three(rules, state, theirs, rnd) {
  const real = plans(rules, state, 30, rnd);
  const wait = Math.max(...real.map((p) => lag(rules.see(p.state))));
  const then = (s) => worth(rules, comes(rules, s, wait).state, theirs);
  let beam = real.map((root) => { root.next = comes(rules, root.state, 1).state; root.value = root.plain = then(root.next); return { root, s: root.next, v: root.value }; });
  for (let deep = 1; deep < 3; deep++) {
    // Of every order to the helm the best goes on, so that a slow turn is not dropped before it has come round.
    const kept = [], seen = new Set();
    beam.sort((a, b) => b.v - a.v);
    for (const p of beam) if (!seen.has(p.root.helm)) { seen.add(p.root.helm); kept.push(p); }
    for (const p of beam) if (kept.length < 7 && !kept.includes(p)) kept.push(p);
    beam = kept.slice(0, 7).flatMap((p) => {
      if (rules.over(p.s) !== null) return [p];
      return plans(rules, p.s, 10, rnd).map((q) => { const s = comes(rules, q.state, 1).state; return { root: p.root, s, v: then(s) }; });
    });
    const last = new Map();
    for (const p of beam) last.set(p.root, Math.max(last.get(p.root) ?? -Infinity, p.v));
    for (const [root, v] of last) root.value = v;
  }
  return { real, wait, top: best(beam, (p) => p.v).root };
}

/** The same plan without what it would be better without: a side fired at nothing, a shield raised for nobody. The helm stays as it is. */
export function tidy(rules, state, keys, score) {
  const helm = new Set(rules.legal(state).filter((a) => a.kind === 'helm').map((a) => a.key));
  // What can no longer be pressed once something before it is left out goes with it.
  const blank = new Set();
  const run = (list) => {
    let s = state;
    const did = [];
    for (const k of list) if (rules.legal(s).some((a) => a.key === k)) {
      const r = rules.step(s, k);
      if (r.events.some((e) => e.t === 'side' && !e.hits)) blank.add(k);
      s = r.state;
      did.push(k);
    }
    return { s, did };
  };
  let kept = keys, most = score(run(keys).s);
  for (const k of [...keys].reverse()) {
    if (helm.has(k) || !kept.includes(k)) continue;
    const { s, did } = run(kept.toSpliced(kept.lastIndexOf(k), 1));
    const v = score(s);
    // Nobody fires at nothing for want of a reason not to.
    if (v > most + (blank.has(k) ? -0.01 : 0.01)) { kept = did; most = v; }
  }
  return kept;
}

/** How far she is from the seat behind a foe, nose towards it. */
function behind(grid, seen) {
  const me = middle(grid, seen.me.cells), my = nose(grid, seen.me.facing);
  const long = Math.max(...seen.me.cells.map((c) => far(middle(grid, [c]), me)));
  return Math.min(...seen.foes.map((f) => {
    const m = middle(grid, f.cells), n = nose(grid, f.facing), reach = long + Math.max(...f.cells.map((c) => far(middle(grid, [c]), m))) + 1.5;
    return far(me, [m[0] - n[0] * reach, m[1] - n[1] * reach]) + 1.5 * (1 - my[0] * n[0] - my[1] * n[1]);
  }), 99);
}

/** A choice of cards or parts, by the owner's habit and the same for everybody: the build there is most of, and never nothing. */
export function take(rules, state, had) {
  const open = rules.legal(state).filter((a) => a.kind === 'take');
  if (open.length === 0) return null;
  const a = best(open, (x) => had[x.build] ?? 0);
  if (a.build) had[a.build] = (had[a.build] ?? 0) + 1;
  return a.key;
}

/**
 * The plan of one player for this turn: { keys, looked }. `looked` is what THREE weighed, for the table.
 * A dull player sees as far as its own orders reach and no further, so that it plays its dull plan well.
 */
export function plan(rules, who, state, { theirs, rnd }) {
  const known = rules.guess ? rules.guess(state, Math.floor(rnd() * 1e9)) : state;
  const choose = (from, n, score) => tidy(rules, from, best(plans(rules, from, n, rnd), (p) => score(p.state)).keys, score);
  const after = (ends) => (s) => worth(rules, comes(rules, s, ends).state, theirs);
  if (who === 'THREE') {
    const { real, wait, top } = three(rules, known, theirs, rnd);
    return { keys: tidy(rules, known, top.keys, after(wait + 1)), looked: real };
  }
  // Eight plans, and what each has done by the end of the next turn.
  if (who === 'HIM') return { keys: choose(known, 8, after(2)) };
  if (who === 'NOW') return { keys: choose(rules.now(known), 24, after(1)) };
  const see = judge(rules, who, known);
  return { keys: choose(known, 24, (s) => see(s).score) };
}

/**
 * How a dull player looks at a turn it could make: state (its orders given, 'end' not yet pressed) -> { score, sign }. It takes the
 * highest score. `sign` is the one thing its name says, higher for more of it: hit less, nearer to the seat behind, moved less, farther away.
 */
export function judge(rules, who, state) {
  const grid = rules.GRID;
  if (who === 'NOW') {
    // For NOW the state has to come from now(): it is weighed after one end, as if everything had happened by then.
    const theirs = hulls(rules, state) || 1;
    return (s) => { const v = worth(rules, comes(rules, s, 1).state, theirs); return { score: v, sign: v }; };
  }
  const start = middle(grid, rules.see(state).me.cells), afloat = hulls(rules, state);
  const slow = reach(rules, state), ends = Math.max(1, who === 'HIDE' && slow > 0 ? slow + 1 : slow);
  const sign = {
    HIDE: ({ taken }) => -taken,
    TAIL: ({ seen }) => -behind(grid, seen),
    PARK: ({ seen }) => -far(start, middle(grid, seen.me.cells)),
    RUN: ({ seen }) => Math.min(12, ...seen.foes.map((f) => gap(grid, seen.me.cells, f.cells))) + (seen.small ?? []).filter((s) => s.mine).length,
  }[who];
  const score = {
    // The square that takes least, and of those the one that hits most. It waits one end more, to see what her new place takes.
    HIDE: ({ dealt, sign }) => dealt + 3 * sign,
    // Behind somebody, nose to its stern, and stays there.
    TAIL: ({ dealt, taken, sign }) => 4 * sign + dealt / 4 - taken / 8,
    // Where she is, with her shields up.
    PARK: ({ dealt, taken, sign, seen }) => 4 * sign + total(seen.me.shields) / 2 + dealt / 4 - taken / 4,
    // Away from them, with something of hers in their way.
    RUN: ({ dealt, taken, sign, seen }) => 3 * sign + (seen.small ?? []).filter((s) => s.mine).length + dealt / 4 - taken / 2,
  }[who];
  return (s) => {
    const r = comes(rules, s, ends);
    const over = rules.over(r.state), seen = rules.see(r.state);
    const at = { taken: r.taken, dealt: afloat - hulls(rules, r.state), seen };
    at.sign = sign(at);
    // A loaded side is worth keeping for a shot that hits.
    return { sign: at.sign, score: over === 'won' ? 1e6 : over === 'lost' ? -1e6 : score(at) + total(seen.me.ready) / 2 };
  };
}
