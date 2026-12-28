// All the rules of the toy. Plain JSON state, nothing imported. Her hand is her body: a thing in it either goes out
// (does its acts; what was aimed at it reaches the hull) or stands (its flesh takes what is aimed at it).
// Drop A on B, as often as you like, and they are one thing for the rest of the fight. B's flesh stays, A's is lost.

export const HAND = 5;
export const HULL = 60;

/** Acts, in words a hover can use. `n` is a number on the card. */
export const VERBS = {
  hit: 'hits', rake: 'hits every foe', daze: "off each of that foe's shots", sour: 'sours: the foe loses this much every turn', draw: 'draws', mend: 'flesh to every other thing in hand',
};
/** Habits. They spread over the whole thing they are melted into. */
export const HABITS = {
  twin: (n) => (n === 1 ? 'goes out twice' : `goes out ${n + 1} times`),
  again: (n) => (n === 1 ? 'its first act twice' : `its first act ${n + 1} times`),
  swell: (n) => `+${n} to every number each time it goes out`,
  chorus: (n) => `+${n} to every number for each body in it`,
  shoal: (n) => `+${n} to every number for each other thing in hand`,
  wake: (n) => `+${n} to every number for each thing that went out before it this turn`,
  scar: (n) => `+${n} to every number each time it is struck`,
  loud: () => 'every shot turns to it',
  nerve: () => 'struck, it goes out at whoever struck it, and stays',
  slip: () => 'goes out and what was aimed at it misses',
  stay: () => 'back in hand next turn',
  keep: () => 'melting it loses no flesh',
  cord: (n) => `melted, it draws ${n}, once`,
  burst: (n) => `torn, it goes out ${n + 1} times`,
  once: () => 'goes out once, then is gone',
  proud: () => 'half of every number once it is melted',
};

/** The people. acts in order; habits; flesh. */
export const CARDS = {
  arm: { name: 'Arm', acts: [['hit', 6]], hab: {}, flesh: 6 },
  hide: { name: 'Hide', acts: [['daze', 3]], hab: {}, flesh: 13 },
  twins: { name: 'Twins', acts: [['hit', 2]], hab: { twin: 1 }, flesh: 6 },
  bud: { name: 'Bud', acts: [['hit', 3]], hab: { swell: 2 }, flesh: 7 },
  lung: { name: 'Lung', acts: [['draw', 2]], hab: {}, flesh: 5 },
  gland: { name: 'Gland', acts: [['sour', 2]], hab: {}, flesh: 6 },
  fronds: { name: 'Fronds', acts: [['rake', 4]], hab: {}, flesh: 6 },
  bell: { name: 'Bell', acts: [['hit', 2]], hab: { loud: 1 }, flesh: 26 },
  nerve: { name: 'Nerve', acts: [['hit', 5]], hab: { nerve: 1 }, flesh: 12 },
  choir: { name: 'Choir', acts: [['hit', 1]], hab: { chorus: 2 }, flesh: 6 },
  shoal: { name: 'Shoal', acts: [['hit', 2]], hab: { shoal: 3 }, flesh: 5 },
  wake: { name: 'Wake', acts: [['hit', 2]], hab: { wake: 3 }, flesh: 5 },
  eel: { name: 'Eel', acts: [['hit', 4]], hab: { slip: 1 }, flesh: 4 },
  heart: { name: 'Heart', acts: [['hit', 3]], hab: { stay: 1 }, flesh: 8 },
  drum: { name: 'Drum', acts: [['daze', 1]], hab: { again: 1 }, flesh: 6 },
  scar: { name: 'Scar', acts: [['hit', 2]], hab: { scar: 4 }, flesh: 16 },
  nurse: { name: 'Nurse', acts: [['mend', 3]], hab: {}, flesh: 8 },
  elder: { name: 'Elder', acts: [['hit', 18]], hab: { proud: 1 }, flesh: 10 },
  womb: { name: 'Womb', acts: [['mend', 1]], hab: { keep: 1 }, flesh: 9 },
  cord: { name: 'Cord', acts: [['hit', 2]], hab: { cord: 2 }, flesh: 4 },
  spore: { name: 'Spore', acts: [['hit', 4]], hab: { burst: 2 }, flesh: 2 },
  crate: { name: 'Crate', acts: [['hit', 16]], hab: { once: 1 }, flesh: 16 },
};

export const DECKS = {
  plain: { name: 'Merchant', cards: ['arm', 'arm', 'arm', 'arm', 'hide', 'hide', 'hide', 'twins', 'bud', 'lung', 'crate'] },
  crowd: { name: 'Crowd', cards: ['arm', 'hide', 'hide', 'shoal', 'shoal', 'wake', 'wake', 'elder', 'elder', 'lung', 'lung', 'cord', 'fronds', 'heart'] },
  struck: { name: 'Struck', cards: ['arm', 'arm', 'hide', 'bell', 'nerve', 'nerve', 'scar', 'scar', 'womb', 'nurse', 'twins', 'hide'] },
  strong: { name: 'Warship', cards: ['arm', 'arm', 'hide', 'hide', 'twins', 'bud', 'lung', 'choir', 'womb', 'nerve', 'bell', 'gland', 'eel', 'elder'] },
};

/** A shot is [aim, number]. big = at the thing with most bodies; burn = the same, and its number is for every body in it;
 *  small = at the thing with least flesh; each = one at every thing. `grows`: added to every shot each time the plan comes round. */
export const FOES = {
  lance: { name: 'Lance', hp: 145, grows: 6, plan: [[['burn', 6]], [['big', 19]], [['each', 5]], [['burn', 10]]] },
  wasp: { name: 'Wasp', hp: 38, grows: 4, plan: [[['small', 4]], [['each', 4]], [['small', 12]]] },
  brood: { name: 'Brood', hp: 58, grows: 4, plan: [[['each', 1]], [['big', 12]], [['each', 5]]] },
  shell: { name: 'Shell', hp: 100, armour: 5, grows: 7, plan: [[['small', 9]], [['burn', 8]], [['big', 17], ['small', 12]]] },
  maw: { name: 'Maw', hp: 90, eats: 3, grows: 2, plan: [[['small', 9]], [['small', 14]], [['small', 11], ['small', 11]]] },
  goad: { name: 'Goad', hp: 48, goads: 2, grows: 2, plan: [[], [['burn', 5]]] },
  dread: { name: 'Dread', hp: 230, tally: 2, grows: 6, plan: [[['each', 3]], [['burn', 7]], [['big', 24], ['small', 10]], [['each', 8]]] },
};
export const FIGHTS = {
  lance: { name: 'Lance', foes: ['lance'] },
  wasps: { name: 'Wasps', foes: ['wasp', 'brood', 'wasp'] },
  shell: { name: 'Shell', foes: ['shell'] },
  maw: { name: 'Maw and Goad', foes: ['maw', 'goad'] },
  dread: { name: 'Dread', foes: ['dread'] },
};
export const LATE = 7; // after this turn every shot is 3 stronger each turn
// `late` foes, for a deck that has grown: 1.6 times the hull and 1.6 times the shots.

// ---- small tools

const roll = (s) => { let a = (s.rng + 0x6d2b79f5) | 0; s.rng = a; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const shuffle = (s, list) => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(roll(s) * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; };
const copyThing = (t) => ({ id: t.id, bodies: t.bodies, acts: t.acts, hab: t.hab, flesh: t.flesh, plus: t.plus });
const copy = (s) => ({ ...s, hand: s.hand.map(copyThing), draw: s.draw.slice(), disc: s.disc.slice(), out: s.out.slice(), rest: s.rest.slice(), torn: s.torn.slice(), foes: s.foes.map((f) => ({ ...f, shots: f.shots.map((x) => ({ ...x })) })) });

export const makeThing = (id, card) => { const c = CARDS[card]; return { id, bodies: [card], acts: c.acts.map((a) => a.slice()), hab: { ...c.hab }, flesh: c.flesh, plus: 0 }; };

/** A dropped on B: B's acts first, like adds to like; every habit of both; B's flesh. */
export function melt(a, b) {
  const acts = b.acts.map((x) => x.slice());
  for (const [v, n] of a.acts) { const had = acts.find((x) => x[0] === v); if (had) had[1] += n; else acts.push([v, n]); }
  const hab = { ...b.hab };
  for (const h in a.hab) hab[h] = (hab[h] ?? 0) + a.hab[h];
  const flesh = hab.keep ? a.flesh + b.flesh : b.flesh;
  delete hab.cord; // spent in the melting: step() draws for it
  return { id: b.id, bodies: [...b.bodies, ...a.bodies], acts, hab, flesh, plus: a.plus + b.plus };
}

/** The numbers a thing has right now, in this hand: [[verb, number]]. */
export function numbers(state, t) {
  const h = t.hab;
  let add = t.plus;
  if (h.chorus) add += h.chorus * t.bodies.length;
  if (h.wake) add += h.wake * state.went;
  if (h.shoal) { const inHand = state.hand.some((x) => x.id === t.id); add += h.shoal * (state.hand.length - (inHand ? 1 : 0)); }
  return t.acts.map(([v, n]) => { let x = n + add; if (h.proud && t.bodies.length > 1) x = Math.ceil(x / 2); return [v, x]; });
}
export const times = (t) => 1 + (t.hab.twin ?? 0);
export const aimed = (t) => t.acts.some(([v]) => v === 'hit' || v === 'daze' || v === 'sour');
export const alive = (s) => s.foes.filter((f) => f.hp > 0);

// ---- a fight

export function start({ seed = 1, fight = 'lance', deck = 'plain', health = HULL, late = false } = {}) {
  const cards = Array.isArray(deck) ? deck : DECKS[deck].cards;
  const s = { rng: seed | 0, fight, force: late ? 1.6 : 1, turn: 0, went: 0, hull: health, hullMax: HULL, next: 1, hand: [], draw: [], disc: [], out: [], rest: [], torn: [], foes: [] };
  s.draw = shuffle(s, cards.map((c) => (Array.isArray(c) ? c.map((x) => makeThing(0, x)).reduce((b, a) => melt(a, b)) : makeThing(0, c))));
  for (const t of s.draw) t.id = s.next++;
  s.foes = FIGHTS[fight].foes.map((k, i) => ({ id: i + 1, kind: k, hp: Math.round(FOES[k].hp * s.force), max: Math.round(FOES[k].hp * s.force), armour: FOES[k].armour ?? 0, sour: 0, step: 0, more: 0, shots: [] }));
  newTurn(s, []);
  return s;
}

function drawOne(s, ev) {
  if (s.draw.length === 0) { if (s.disc.length === 0) return false; s.draw = shuffle(s, s.disc); s.disc = []; }
  const t = copyThing(s.draw.pop());
  s.hand.push(t);
  ev.push({ t: 'draw', id: t.id });
  return true;
}

const size = (t) => t.bodies.length;
function pick(s, aim, taken) {
  let top = null;
  for (const t of s.hand) {
    if (top === null) { top = t; continue; }
    if (aim === 'big' || aim === 'burn') { if (size(t) > size(top) || (size(t) === size(top) && t.flesh > top.flesh)) top = t; }
    else { const a = taken.has(t.id), b = taken.has(top.id); if ((!a && b) || (a === b && t.flesh < top.flesh)) top = t; }
  }
  return top;
}

/** The shots foe f has in its turn number `step` (from 0), with everything that makes them stronger: [[aim, number]]. */
function shotsOf(s, f, step) {
  const d = FOES[f.kind], n = d.plan.length, more = f.more + d.grows * Math.floor(step / n) + Math.max(0, s.turn - LATE) * 3;
  return d.plan[step % n].map(([aim, x]) => [aim, Math.round((x + more) * s.force)]);
}
/** What foe f does in the turn that state s is in. */
export const plansNow = (s, f) => shotsOf(s, f, f.step - 1);

function newTurn(s, ev) {
  s.turn++;
  s.went = 0;
  // What went out last turn is still away; what went out the turn before that is back in the pile.
  s.disc.push(...s.rest);
  s.rest = s.out;
  s.out = [];
  while (s.hand.length < HAND && drawOne(s, ev));
  const taken = new Set();
  for (const f of s.foes) {
    f.shots = [];
    if (f.hp <= 0) continue;
    for (const [aim, m] of shotsOf(s, f, f.step)) {
      if (aim === 'each') for (const t of s.hand) f.shots.push({ aim, n: m, at: t.id });
      else { const t = pick(s, aim, taken); if (t) taken.add(t.id); f.shots.push(aim === 'burn' ? { aim, n: m * (t ? size(t) : 1), at: t ? t.id : 0, per: m } : { aim, n: m, at: t ? t.id : 0 }); }
    }
    f.step++;
  }
  hear(s);
}

/** A shot turns to another thing; a burning one counts the bodies there. */
function turnTo(s, x, t) { const was = s.hand.find((y) => y.id === x.at); if (x.per) x.n = Math.max(0, x.n + x.per * (size(t) - (was ? size(was) : 1))); x.at = t.id; }

/** Every shot still aimed at a thing turns to the loud one. */
function hear(s) {
  const loud = s.hand.find((t) => t.hab.loud);
  if (loud) for (const f of s.foes) for (const x of f.shots) if (x.at !== 0 && x.at !== loud.id) turnTo(s, x, loud);
}

function hurt(s, f, n, ev, by) {
  if (f.hp <= 0) return;
  const d = Math.min(f.hp, Math.max(0, n - f.armour));
  f.hp -= d;
  ev.push({ t: 'hit', to: f.id, n: d, by, stopped: n - d > 0 && f.armour ? Math.min(n, f.armour) : 0 });
  if (f.hp <= 0) { f.shots = []; ev.push({ t: 'dead', to: f.id }); }
}

/** One thing does all its acts at foe f (or the first one alive). */
function act(s, t, f, ev, rounds) {
  for (let r = 0; r < rounds; r++) {
    const nums = numbers(s, t);
    for (let i = 0; i < nums.length; i++) {
      const [v, n] = nums[i];
      const reps = i === 0 ? 1 + (t.hab.again ?? 0) : 1;
      for (let k = 0; k < reps; k++) {
        const at = f && f.hp > 0 ? f : s.foes.find((x) => x.hp > 0);
        if (v === 'hit') { if (at) hurt(s, at, n, ev, t.id); }
        else if (v === 'rake') { for (const x of s.foes) if (x.hp > 0) hurt(s, x, n, ev, t.id); }
        else if (v === 'daze') { if (at) { for (const x of at.shots) x.n = Math.max(0, x.n - n); ev.push({ t: 'daze', to: at.id, n, by: t.id }); } }
        else if (v === 'sour') { if (at) { at.sour += n; ev.push({ t: 'sour', to: at.id, n, by: t.id }); } }
        else if (v === 'draw') { for (let d = 0; d < n && drawOne(s, ev); d++); }
        else if (v === 'mend') { for (const x of s.hand) if (x.id !== t.id) x.flesh += n; ev.push({ t: 'mend', n, by: t.id }); }
      }
    }
    if (t.hab.swell) t.plus += t.hab.swell;
  }
}

export const over = (s) => (s.hull <= 0 ? 'lost' : s.foes.every((f) => f.hp <= 0) ? 'won' : s.hand.length + s.draw.length + s.disc.length + s.out.length + s.rest.length === 0 ? 'lost' : null);

export function legal(s) {
  if (over(s) !== null) return [];
  const list = [], foes = alive(s);
  for (const t of s.hand) {
    if (aimed(t) && foes.length > 1) for (const f of foes) list.push({ key: `go:${t.id}:${f.id}`, kind: 'go', text: `${nameOf(t)} at ${FOES[f.kind].name}` });
    else list.push({ key: `go:${t.id}:${foes[0].id}`, kind: 'go', text: `${nameOf(t)} goes out` });
  }
  for (const a of s.hand) for (const b of s.hand) if (a !== b) list.push({ key: `melt:${a.id}:${b.id}`, kind: 'melt', text: `${nameOf(a)} into ${nameOf(b)}` });
  list.push({ key: 'end', kind: 'end', text: 'End turn' });
  return list;
}

export const nameOf = (t) => t.bodies.map((b) => CARDS[b].name).join('-');

export function step(state, key) {
  const s = copy(state), ev = [];
  if (over(s) !== null) return { state: s, events: ev };
  if (key === 'end') { end(s, ev); return { state: s, events: ev }; }
  const [kind, a, b] = key.split(':');
  const i = s.hand.findIndex((t) => t.id === +a);
  if (i < 0) throw new Error(`no such thing: ${key}`);
  if (kind === 'melt') {
    const j = s.hand.findIndex((t) => t.id === +b);
    if (j < 0 || i === j) throw new Error(`cannot melt: ${key}`);
    const cord = (s.hand[i].hab.cord ?? 0) + (s.hand[j].hab.cord ?? 0);
    const na = size(s.hand[i]), nb = size(s.hand[j]);
    s.hand[j] = melt(s.hand[i], s.hand[j]);
    s.hand.splice(i, 1);
    // What was aimed at either is aimed at both.
    for (const f of s.foes) for (const x of f.shots) if (x.at === +a || x.at === +b) { if (x.per) x.n += x.per * (x.at === +a ? nb : na); x.at = +b; }
    ev.push({ t: 'melt', a: +a, b: +b });
    for (let d = 0; d < cord && drawOne(s, ev); d++);
    hear(s);
  } else if (kind === 'go') {
    const f = s.foes.find((x) => x.id === +b);
    const t = s.hand[i];
    s.hand.splice(i, 1);
    // What was aimed at it finds the gap, and behind the gap the hull.
    for (const x of s.foes) { if (t.hab.slip) x.shots = x.shots.filter((y) => y.at !== t.id); else for (const y of x.shots) if (y.at === t.id) y.at = 0; }
    ev.push({ t: 'go', id: t.id, to: f?.id ?? 0 });
    // The Dread counts what comes out.
    for (const x of s.foes) if (x.hp > 0 && FOES[x.kind].tally) { for (const y of x.shots) y.n += FOES[x.kind].tally; ev.push({ t: 'tally', to: x.id }); }
    act(s, t, f, ev, times(t));
    s.went++;
    if (t.hab.once) { s.torn.push(t); ev.push({ t: 'gone', id: t.id }); }
    else s.out.push(t);
    hear(s);
  } else throw new Error(`unknown key: ${key}`);
  return { state: s, events: ev };
}

function end(s, ev) {
  for (const f of s.foes) if (f.hp > 0 && f.sour > 0) {
    const d = Math.min(f.hp, f.sour);
    f.hp -= d;
    ev.push({ t: 'sours', to: f.id, n: d });
    if (f.hp <= 0) { f.shots = []; ev.push({ t: 'dead', to: f.id }); }
  }
  for (const f of s.foes) {
    const shots = f.shots;
    for (let i = 0; i < shots.length && f.hp > 0 && s.hull > 0; i++) {
      const x = shots[i];
      if (x.n <= 0) continue;
      const t = x.at ? s.hand.find((y) => y.id === x.at) : null;
      if (!t) { const d = Math.min(s.hull, x.n); s.hull -= d; ev.push({ t: 'shot', by: f.id, at: 0, n: x.n, hull: d }); continue; }
      const took = Math.min(t.flesh, x.n), past = x.n - took;
      t.flesh -= took;
      s.hull -= Math.min(s.hull, past);
      ev.push({ t: 'shot', by: f.id, at: t.id, n: x.n, took, hull: past });
      if (t.hab.scar) t.plus += t.hab.scar;
      if (t.flesh <= 0) {
        s.hand.splice(s.hand.indexOf(t), 1);
        s.torn.push(t);
        ev.push({ t: 'torn', id: t.id, by: f.id });
        const kind = FOES[f.kind];
        if (kind.eats) f.more += kind.eats;
        if (t.hab.burst) act(s, t, f, ev, 1 + t.hab.burst);
        // The rest of what was aimed at it comes through.
      }
      if (t.hab.nerve && s.hull > 0) act(s, t, f, ev, times(t));
    }
    if (f.hp > 0 && FOES[f.kind].goads) for (const g of s.foes) if (g !== f && g.hp > 0) { g.more += FOES[f.kind].goads; ev.push({ t: 'goad', by: f.id, to: g.id, n: FOES[f.kind].goads }); }
  }
  if (over(s) !== null) return;
  // What stays comes back first.
  for (const t of s.out) if (t.hab.stay) { s.hand.push(t); ev.push({ t: 'back', id: t.id }); }
  s.out = s.out.filter((t) => !t.hab.stay);
  newTurn(s, ev);
}

/** What 'end' would do now: it is step(), played on a copy. */
export const forecast = (s) => step(s, 'end');
