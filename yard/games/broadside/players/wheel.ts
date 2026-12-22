// The players at the wheel. Both plan a whole turn: what goes to the wheel, the course, what is loaded where. Neither
// sees the draw pile: they plan on a copy of the fight in which it was dealt again.
//
//   person   looks at eight plans, picked as a hand would, and takes the best by what the page foretells: the hull it
//            ends on, what the drivers have left, where it ends. It never asks what the drivers will do after that.
//   strong   tries every kind of course and every card in every place, makes the best plans better a card at a time,
//            and plays the next turn out from the last few. It is the ceiling.

import { fight } from "../content/index.ts";
import { abeam, ahead, beside, course as way, type Drive, drive, newDrive, RAD, rim, type Side, SIDES, sideOf } from "../fight/geo.ts";
import type { Fight, Foe, Kit } from "../fight/index.ts";
import { bendTo, goal } from "../fight/item.ts";
import { bearing, PARTS, tow } from "../fight/plot.ts";
import type { Die } from "../rules/dice.ts";

const { K } = fight;
type Course = { readonly len: number; readonly turn: number };
export type Plan = { readonly wheel: readonly string[]; readonly course: Course; readonly swing: number; readonly load: readonly (readonly [string, Side])[] };
/** The keys of a turn. Without "end" at its end, it stops at a card that draws: what comes next is planned with those cards in sight. */
export type Turn = readonly string[];
export type Wheel = "person" | "strong";

// ---------------------------------------------------------------------------
// What is painted on the road.

const FOES: readonly Drive[] = Array.from({ length: 12 }, newDrive);
const HEAD = newDrive();
const MINE = newDrive();

/** Each driver's painted course, into FOES, by its place among the drivers. */
function paint(s: Fight): void {
  const chain = s.foes.filter((f) => fight.kindOf(f).chain);
  const [head] = chain;
  if (head) tow(way(HEAD, head, head.plan), chain);
  s.foes.forEach((f, i) => {
    const to = FOES[i];
    if (!to) return;
    const part = chain.indexOf(f);
    if (part < 0) return void way(to, f, f.plan);
    const p = PARTS[part] as Drive;
    [to.n, to.ds] = [p.n, p.ds];
    for (const k of ["x", "y", "h", "c", "s"] as const) to[k].set(p[k].subarray(0, p.n + 1));
  });
}

type Pass = { readonly foe: Foe; readonly gap: number; /** It aims at where the course ends, so it is hit harder. */ readonly aims: boolean; readonly run: number; /** Which way a shove from there sends it, and which way she is driving there. */ readonly dir: number; readonly h: number; /** It cannot honk back from there. */ readonly blind: boolean };
/** A course as an eye takes it in: whom it passes on which side, who stands before the front, who will cross the road behind. */
type Eye = { readonly port: readonly Pass[]; readonly starboard: readonly Pass[]; readonly bow: readonly Pass[]; readonly behind: readonly Foe[]; /** In line behind where it ends. */ readonly aft: readonly Pass[]; /** Who is near where it ends. */ readonly near: readonly Pass[]; readonly crash: boolean; /** What is painted over its end, by the side it comes from. */ readonly threat: Record<Side, number> };

function look(s: Fight, c: Course, back = false): Eye {
  const b = drive(MINE, s.me.x, s.me.y, s.me.h, c.len, c.turn, back);
  const eye = { port: [] as Pass[], starboard: [] as Pass[], bow: [] as Pass[], behind: [] as Foe[], aft: [] as Pass[], near: [] as Pass[], crash: false, threat: { port: 0, starboard: 0, bow: 0, stern: 0 } };
  const [ex, ey, eh] = [b.x[b.n]!, b.y[b.n]!, b.h[b.n]!];
  const aims = fight.aims({ ...s, plan: { ...c, swing: 0 }, helm: { ...s.helm, back: back ? 1 : 0 } });
  s.foes.forEach((f, i) => {
    const k = fight.kindOf(f);
    const { r } = k;
    const at = aims.has(f.id);
    for (let n = 0; n <= b.n && !eye.crash; n++) {
      const [dx, dy] = [f.x - b.x[n]!, f.y - b.y[n]!];
      if (Math.hypot(dx, dy) < r * 0.9 + K.ME && dx * b.c[n]! + dy * b.s[n]! > 0) eye.crash = true;
    }
    const n = abeam(b, f.x, f.y);
    if (n >= 0) eye[beside.side === 0 ? "port" : "starboard"].push({ foe: f, gap: beside.gap - r, aims: at, run: n * b.ds, dir: Math.atan2(f.y - b.y[n]!, f.x - b.x[n]!), h: b.h[n]!, blind: !fight.honksFrom(f, sideOf(f.x, f.y, f.h, b.x[n]!, b.y[n]!)) });
    const front = ahead(ex, ey, eh, f.x, f.y, r, K.FRONT);
    const there: Pass = { foe: f, gap: front, aims: at, run: c.len, dir: Math.atan2(f.y - ey, f.x - ex), h: eh, blind: !fight.honksFrom(f, sideOf(f.x, f.y, f.h, ex, ey)) };
    if (front > 0) eye.bow.push(there);
    if (Math.hypot(f.x - ex, f.y - ey) - r <= K.NEAR) eye.near.push(there);
    const back = ahead(ex, ey, eh + Math.PI, f.x, f.y, r, K.FRONT);
    if (back > 0) eye.aft.push({ ...there, gap: back });
    const p = FOES[i];
    if (!p) return;
    cross: for (let n = 0; n <= p.n; n += 2) for (let j = 0; j <= b.n; j += 2) if (Math.hypot(p.x[n]! - b.x[j]!, p.y[n]! - b.y[j]!) < r + K.WAKE) { eye.behind.push(f); break cross; }
    if (at) eye.threat[sideOf(ex, ey, eh / RAD, p.x[p.n]!, p.y[p.n]!)] += Math.max(0, ...bearing(f, k).map((u) => fight.bite(s, u)));
  });
  for (const q of s.blocks) for (let n = 0; n <= b.n && !eye.crash; n++) {
    const [dx, dy] = [q.x - b.x[n]!, q.y - b.y[n]!];
    if (Math.hypot(dx, dy) < q.r + K.ME && dx * b.c[n]! + dy * b.s[n]! > 0) eye.crash = true;
  }
  eye.port.sort((p, q) => p.run - q.run);
  eye.starboard.sort((p, q) => p.run - q.run);
  return eye;
}

// ---------------------------------------------------------------------------
// Where a card plainly fits.

/** What a shove that way does, in points of hull: so much for each space the ship cannot go, to it and to what stops it. */
function bumped(s: Fight, p: Pass, by: number, crash: number): number {
  const { r, chain } = fight.kindOf(p.foe);
  const stops = (x: number, y: number): Foe | undefined => s.foes.find((o) => o !== p.foe && (o.x - x) * Math.cos(p.dir) + (o.y - y) * Math.sin(p.dir) > 0 && Math.hypot(o.x - x, o.y - y) < r + fight.kindOf(o).r);
  let went = 0;
  let met: Foe | undefined;
  while (!chain && went < by) {
    const [x, y] = [p.foe.x + Math.cos(p.dir) * (went + 0.5), p.foe.y + Math.sin(p.dir) * (went + 0.5)];
    met = stops(x, y);
    if (met || rim(x, y) > 1) break;
    went += 0.5;
  }
  const each = (K.CRASH + s.pile) * Math.round(by - went) * Math.max(1, crash);
  const takes = (f: Foe): number => Math.min(f.hp, each * (fight.kindOf(f).chain ? K.LONG_SHIP : 1));
  return takes(p.foe) + (met ? takes(met) : 0);
}
/** What the bend of the course adds to a shove. */
const slung = (s: Fight, k: Kit): number => Math.round((k.sling * Math.abs(s.plan.turn)) / 90);
/** Cards in hand or in a side that shove. */
const shoves = (s: Fight): number => [...s.hand, ...SIDES.flatMap((side) => s.ports[side].map((l) => l.c))].filter((u) => { const k = fight.kitOf(s, u); return k.push > 0 || k.burst > 0 || k.sling > 0; }).length;
const heavier = (s: Fight): number => SIDES.reduce((n, side) => s.ports[side].reduce((m, l) => m + fight.kitOf(s, l.c).heavy, n), 0);

/** What a card does to one ship it honks at, as its text says it, in points of that ship's hull. */
function harm(s: Fight, k: Kit, waited: number, wheels: number, f: Foe, m: number, count: number, run: number, aims: ReadonlySet<string>): number {
  const once = fight.punch(s, k, waited, f, { count, helm: wheels, run }, aims);
  const burning = s.foes.filter((o) => o.burn > 0).length;
  const burn = k.burn + (k.fuse ? (once + s.drill) * k.times : 0) + k.kindle * burning + (k.bellows > 0 ? f.burn * (k.bellows - 1) : 0);
  const now = (once > 0 ? (once + s.drill) * k.times * m : 0) + k.flash * f.burn * m;
  return Math.min(f.hp + 4, now + (burn * (burn + 1)) / 3) + (k.drill > 0 ? 4 * k.times : 0) + (k.tar > 0 ? 7 : 0) + (k.push + slung(s, k)) * 0.3 + (k.ditch > 0 ? 2 : 0) + (k.parts > 0 && now >= f.hp ? k.parts * 3 : 0) + (k.tow > 0 ? 2 : 0) + (k.spread > 0 ? 1 : 0) + (k.through > 0 ? once * 0.4 : 0) + (k.halt ? 4 : 0) + (k.over > 0 ? Math.max(0, now - f.hp) : 0);
}

/** What a card is good for in a side, on this course; 0 when it does nothing there this turn. */
function fits(s: Fight, eye: Eye, uid: string, side: Side, wheels: number, guard: number, before?: string): number {
  const k = fight.kitOf(s, uid);
  if (k.echo > 0) return before === undefined || fight.kitOf(s, before).stays ? 0 : k.echo * fits(s, eye, before, side, wheels, guard);
  if (k.guard > 0) return Math.min(k.guard, Math.max(0, eye.threat[side] - guard)) + 0.4;
  if (k.answer > 0) return eye.threat[side] > 0 ? 6 * k.answer : 1.5;
  if (k.loader > 0) return side === "port" || side === "starboard" ? 7 : 0;
  if (k.keep > 0) return side === "bow" ? 5 : 0;
  if (k.prow > 0) return eye.crash ? 9 : 3;
  if (k.heavy > 0) return shoves(s) > 0 ? 1 + k.heavy * shoves(s) * 0.8 : 0.5;
  if (k.save > 0) return eye.threat.port + eye.threat.starboard + eye.threat.bow + eye.threat.stern > 0 ? 5 * k.save : 0.8;
  if (k.burst > 0) return eye.near.reduce((n, p) => n + bumped(s, p, k.burst + heavier(s), 1), 0);
  // What stays and only bends the rules: worth a place while there is something for it to work on.
  if (k.haze) return s.foes.some((f) => f.burn > 0) || k.glare > 0 ? 6 : 1;
  if (k.fuel > 0) return s.foes.length > 1 ? 4 : 1;
  if (k.plow > 0) return eye.crash ? 8 : 1;
  if (k.feud > 1) return s.foes.length > 1 ? 5 : 0;
  if (k.sweep > 0) return s.mines.length > 0 ? 6 : 2;
  if (k.seat > 0) return Object.values(eye.threat).some((n) => n > 0) ? 9 : 5;
  if (k.hang > 0) return eye.port.length + eye.starboard.length >= K.HANG ? 8 : 4;
  if (k.stays) return 3;
  // A side that waits a turn hits nobody now, and everybody after.
  if (k.hold > 0) return side !== "stern" && eye[side].length === 0 ? 6 : 1.5;
  const aims = new Set([...eye.port, ...eye.starboard, ...eye.bow].filter((p) => p.aims).map((p) => p.foe.id));
  if (side === "stern" && !k.rear) return eye.behind.reduce((n, f) => n + (k.mines > 0 ? k.mines : harm(s, k, 0, wheels, f, 1, 0, 0, aims) + k.slick * 2), 0) + (k.smoke ? 3 : 0);
  return (side === "stern" ? eye.aft : eye[side]).reduce((n, p, i) => {
    if (side !== "bow" && side !== "stern" && p.gap > K.REACH * k.far) return n;
    const m = (p.aims ? K.AIMS : 1) * (p.foe.tar === s.turn ? (p.foe.tarBy ?? 2) : 1) * (side !== "bow" && p.gap <= fight.close(s) ? k.close : 1) * (p.blind ? k.blind : 1) * (p.foe.hp === p.foe.max ? k.hello : 1);
    const bites = k.mute > 0 || k.spin > 0 ? fight.kindOf(p.foe).guns.reduce((x, u) => Math.max(x, fight.bite(s, u)), 0) * 0.4 : 0;
    const by = k.push + slung(s, k);
    const crash = by > 0 ? bumped(s, k.along ? { ...p, dir: p.h } : p, by + heavier(s), k.crash) : 0;
    return n + harm(s, k, 0, wheels, p.foe, m, i, p.run, aims) + bites + crash + (crash > 0 ? k.pile * 4 : 0);
  }, 0);
}

/** The hand laid into the sides, each time the card and the place that plainly fit best; what is left fills what is free, for next turn. */
function stow(s: Fight, eye: Eye, out: readonly string[]): [string, Side][] {
  const hand = s.hand.filter((u) => !out.includes(u));
  const load: [string, Side][] = [];
  const free: Record<Side, number> = { port: 0, starboard: 0, bow: 0, stern: 0 };
  const guard: Record<Side, number> = { port: s.skin, starboard: s.skin, bow: s.skin, stern: s.skin };
  for (const side of SIDES) {
    free[side] = fight.room(s, side) - fight.used(s, side);
    for (const l of s.ports[side]) guard[side] += l.g ?? 0;
  }
  while (hand.length > 0) {
    let best: [string, Side] | null = null;
    let most = 0;
    for (const uid of hand) {
      const k = fight.kitOf(s, uid);
      for (const side of k.sides) {
        if (free[side] < k.room) continue;
        const v = fits(s, eye, uid, side, out.length, guard[side], load.findLast(([, at]) => at === side)?.[0] ?? s.ports[side].at(-1)?.c) / k.room + (side === "port" || side === "starboard" ? 0.2 : 0);
        if (v > most) [best, most] = [[uid, side], v];
      }
    }
    if (best === null) break;
    const [uid, side] = best;
    const k = fight.kitOf(s, uid);
    hand.splice(hand.indexOf(uid), 1);
    free[side] -= k.room;
    guard[side] += k.guard;
    load.push(best);
  }
  return load;
}

// ---------------------------------------------------------------------------
// Laying a plan on the road.

/** The fight with the plan laid, and the keys that lay it; null when the rules refuse a key. */
function lay(s: Fight, p: Plan): { state: Fight; keys: string[] } | null {
  let at = s;
  const keys: string[] = [];
  const press = (key: string): boolean => {
    const act = fight.read(at, key);
    if (!act) return false;
    at = fight.step(at, act).state;
    keys.push(key);
    return true;
  };
  for (const uid of p.wheel) {
    const side = SIDES.find((x) => at.ports[x].some((l) => l.c === uid));
    if (!press(side === undefined ? `helm:${uid}` : `unload:${side}:${at.ports[side].findIndex((l) => l.c === uid)}`)) return null;
  }
  for (const [uid, side] of p.load) if (!press(`load:${uid}:${side}`)) return null;
  const to = fight.clamp(at, p.course.len, p.course.turn);
  if ((to.len !== at.plan.len || to.turn !== at.plan.turn) && !press(`sail:${to.len}:${to.turn}`)) return null;
  if (p.swing !== 0 && at.helm.skid === 1 && !press(`swing:${p.swing}`)) return null;
  return { state: at, keys };
}

/** What a point of a driver's hull is worth to the person, and a driver that still stands, in points of one's own hull. Dearer than this it trades itself away against the School Bus. */
export const TRADE = { hull: 0.4, ship: 5 };

type Tried = { readonly plan: Plan; readonly keys: readonly string[]; readonly next: Fight; readonly worth: number };
function attempt(s: Fight, plan: Plan, judge: (next: Fight) => number): Tried | null {
  const r = lay(s, plan);
  if (!r) return null;
  const { next } = fight.forecast(r.state);
  return { plan, keys: r.keys, next, worth: judge(next) };
}

/** The fight once these cards are at the wheel, and the fight with this course drawn. */
const after = (s: Fight, wheel: readonly string[]): Fight => (wheel.length === 0 ? s : (lay(s, { wheel, course: s.plan, swing: 0, load: [] })?.state ?? s));
const bent = (s: Fight, c: Course): Fight => ({ ...s, plan: { ...c, swing: 0 } });

const kit = (s: Fight, uid: string): Kit => fight.kitOf(s, uid);
const says = (s: Fight, uid: string, v: string): boolean => kit(s, uid).helm.some((u) => u.v === v);

/** Whether drawing brings anything but more cards that draw: two of those would draw each other for ever. */
const more = (s: Fight): boolean => [...s.draw, ...s.gone].some((u) => !says(s, u, "draw") && !says(s, u, "stare"));
/** The keys of a plan; but with a card that draws for each driver that aims at her, and two that do, the course is drawn first and that card spent on it. */
function keysOf(s: Fight, t: Tried): Turn {
  const u = s.hand.find((c) => says(s, c, "stare"));
  if (u === undefined || !more(s)) return [...t.keys, "end"];
  const at = lay(s, { wheel: [], course: t.plan.course, swing: 0, load: [] });
  return at && fight.aims(at.state).size >= 2 ? [...at.keys, `helm:${u}`] : [...t.keys, "end"];
}
/** Cards nobody thinks twice about: one that draws goes to the wheel first, and with Fuzzy Dice some card always does. */
function opener(s: Fight): string | null {
  const draws = s.hand.find((u) => says(s, u, "draw"));
  if (draws !== undefined && more(s)) return draws;
  if ((s.rules["bell"] ?? 0) === 0 || s.helm.n > 0) return null;
  const spare = s.hand.filter((u) => fight.steers(s, u) && !kit(s, u).once);
  return spare.sort((a, b) => plain(s, a) - plain(s, b))[0] ?? null;
}
/** With both sides full of cards that stay nothing honks any more: the one missed least goes to the wheel, for a card in hand that honks. */
function clogged(s: Fight): string | null {
  const beam = ["port", "starboard"] as const;
  if (s.helm.n > 0 || !beam.every((side) => s.ports[side].length > 0 && s.ports[side].every((l) => l.old && kit(s, l.c).stays) && fight.used(s, side) >= fight.room(s, side))) return null;
  if (!s.hand.some((u) => !kit(s, u).stays && kit(s, u).sides.includes("port"))) return null;
  const [least] = beam.flatMap((side) => s.ports[side].map((l, i) => ({ key: `unload:${side}:${i}`, missed: plain(s, l.c) }))).sort((a, b) => a.missed - b.missed);
  return least?.key ?? null;
}
/** How much a card is missed when it goes to the wheel. */
const plain = (s: Fight, uid: string): number => {
  const k = kit(s, uid);
  return (k.hit * k.times + k.tally + k.wait + k.spill + k.burn * 1.5 + k.guard * 0.7 + k.run * 6 + k.mines + k.loader * 9 + k.keep * 7 + k.answer * 6 + k.tar * 3 + k.mute * 3 + k.drill * 8 + k.prow * 3 + k.push + k.heavy * 2 + k.save * 5 + k.burst * 1.5 + k.pile * 5 + k.spin * 4) / k.room;
};
/** What goes to the wheel whatever the course: more top speed for the whole fight. */
const always = (s: Fight): string[] => s.hand.filter((u) => says(s, u, "top"));

const near = (s: Fight, x: number, y: number): Foe | undefined => [...s.foes].sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
/** The bend that brings the front round to a ship, as far as the wheel goes. */
function towards(s: Fight, f: Foe | undefined, len: number, limit = fight.most(s, len)): number {
  if (!f) return 0;
  const off = Math.atan2(f.y - s.me.y, f.x - s.me.x) / RAD - s.me.h;
  const turn = ((((off + 180) % 360) + 360) % 360) - 180;
  return Math.max(-limit, Math.min(limit, turn));
}

/** The course to the examiner's item, if the wheel goes that far this turn. */
function toItem(at: Fight): Course | null {
  if (at.item.done !== "open" || at.item.kind === "pass") return null;
  const to = goal(at, at.item);
  const way = bendTo(at.me, to.x, to.y);
  const c = fight.clamp(at, way.len, way.turn);
  return Math.abs(c.len - way.len) < 1 && Math.abs(c.turn - way.turn) < 15 ? c : null;
}

// ---------------------------------------------------------------------------
// The person.

/** What the page foretells, as a person reads it: the hulls, the wrecks, the fires, and whether the ship ends near them and facing them. */
function read(next: Fight): number {
  const over = fight.over(next);
  if (over !== null) return over === "won" ? 1000 + next.hp + fight.owed(next) : -1000;
  // Nobody circles for ever: from turn 8 on a person wants it over, more each turn.
  const bored = 1 + Math.min(5, Math.max(0, next.turn - 8) * 0.25);
  let v = next.hp * (next.hp < next.max * 0.35 ? 1.5 : 1) + fight.owed(next) + next.drill * 3;
  for (const side of SIDES) for (const l of next.ports[side]) v += (l.g ?? 0) * 0.4;
  for (const f of [...next.foes, ...next.due]) v -= Math.max(1, f.hp - Math.min(3, f.burn) * 1.5) * TRADE.hull * bored + TRADE.ship;
  const f = near(next, next.me.x, next.me.y);
  if (f) {
    const d = Math.hypot(f.x - next.me.x, f.y - next.me.y);
    const facing = ((f.x - next.me.x) * Math.cos(next.me.h * RAD) + (f.y - next.me.y) * Math.sin(next.me.h * RAD)) / (d || 1);
    v -= (Math.max(0, d - 4) * 0.8 + (1 - facing) * 2) * bored;
  }
  return v;
}

function person(s: Fight, d: Die): Turn {
  const tried: Tried[] = [];
  const free = always(s);
  const at = lay(s, { wheel: free, course: s.plan, swing: 0, load: [] })?.state ?? s;
  const consider = (course: Course, wheel: readonly string[] = free, back = false, bumpers?: Record<Side, number>): void => {
    const eye = look(after(s, wheel), course, back);
    if (bumpers) for (const side of SIDES) eye.threat[side] = Math.max(eye.threat[side], bumpers[side]);
    const t = attempt(s, { wheel, course, swing: 0, load: stow(bent(s, course), eye, wheel) }, read);
    if (t) tried.push(t);
  };
  const best = (): Tried => tried.reduce((a, b) => (b.worth > a.worth ? b : a));

  // 1 to 4: on as she goes, a little either way, round to the nearest driver. The examiner's item, once it can be reached, takes the place of the way that leads off from it.
  const { len } = s.me;
  const some = 0.5 * fight.most(at, len);
  const item = toItem(at);
  consider({ len, turn: 0 });
  if (!item || item.turn >= 0) consider({ len, turn: some });
  if (!item || item.turn < 0) consider({ len, turn: -some });
  if (item) consider(item);
  const { lo, hi } = fight.reach(at);
  const chase = near(s, s.me.x, s.me.y);
  const far = chase && Math.hypot(chase.x - s.me.x, chase.y - s.me.y) > 6 ? hi : len;
  consider({ len: far, turn: towards(at, chase, far) });
  // 5: one close pass, door to door with whoever the fan lets her get closest to.
  let close: Course | null = null;
  let least = 99;
  for (const l of [lo, (lo + hi) / 2, hi]) for (const q of [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1]) {
    const c = fight.clamp(at, l, q * fight.most(at, l));
    const eye = look(s, c);
    if (eye.crash) continue;
    const gap = Math.min(...eye.port.map((p) => p.gap), ...eye.starboard.map((p) => p.gap));
    if (gap < least) [close, least] = [c, gap];
  }
  if (close) consider(close);
  // 6: a card at the wheel, the one missed least, for a sharper turn the way she already leans.
  const lean = best().plan.course;
  const spare = s.hand.filter((u) => fight.steers(s, u) && !free.includes(u) && !kit(s, u).once);
  const back = spare.find((u) => says(s, u, "back"));
  const turner = back ?? spare.filter((u) => kit(s, u).wheel === "turn").sort((a, b) => plain(s, a) - plain(s, b))[0];
  if (back !== undefined) consider(lean, [...free, back], true);
  else if (turner !== undefined) consider({ len: lean.len, turn: (Math.sign(lean.turn) || (d() < 0.5 ? 1 : -1)) * (fight.most(at, lean.len) + K.TURN) }, [...free, turner]);
  // And the two cards that make a drive of their own: right round, when they are behind her; far and straight, for what gains by it or to get there.
  const about = spare.find((u) => says(s, u, "about"));
  if (about !== undefined && chase && Math.abs(towards(at, chase, 4, 180)) > 90) {
    const wheel = [...free, about];
    const on = after(s, wheel);
    const { hi: most } = fight.reach(on);
    consider({ len: most, turn: towards(on, chase, most) }, wheel);
  }
  const floor = spare.find((u) => says(s, u, "straight"));
  if (floor !== undefined && (far === hi || [...s.hand, ...SIDES.flatMap((side) => s.ports[side].map((l) => l.c))].some((u) => { const k = kit(s, u); return k.run > 0 || k.mines > 0 || k.prow > 0; }))) consider({ len: 99, turn: 0 }, [...free, floor]);
  // And a card whose act at the wheel is worth more than its turn: the best course so far, with that.
  const trick = spare.find((u) => ["blare", "zone", "decoy"].some((v) => says(s, u, v)));
  if (trick !== undefined) consider(best().plan.course, [...free, trick]);
  // 7: the best of these again, a touch to one side or a touch longer or shorter: out from under what is painted over its end, if one of those is.
  const now = best().plan;
  const backs = now.wheel.some((u) => says(s, u, "back"));
  const under = (c: Course): number => { const { threat, crash } = look(s, c, backs); return threat.port + threat.starboard + threat.bow + threat.stern + (crash ? 5 : 0); };
  const touches = ([[0, 15], [0, -15], [0, 30], [0, -30], [1, 0], [-1, 0], [1, 15], [-1, -15]] as const)
    .map(([l, t]): Course => ({ len: now.course.len + l, turn: now.course.turn + t }))
    .map((c) => ({ c, under: under(c) + d() }));
  consider(touches.reduce((a, b) => (b.under < a.under ? b : a)).c, now.wheel, backs);
  // 8: the same course, with the bumpers where the page says it will hurt.
  const last = best();
  const hurt: Record<Side, number> = { port: 0, starboard: 0, bow: 0, stern: 0 };
  const r = lay(s, last.plan);
  if (r && s.hand.some((u) => kit(s, u).guard > 0)) {
    for (const e of fight.forecast(r.state).events) if (e.t === "hurt" && e.side !== undefined && e.side in hurt) hurt[e.side as Side] += (e.dmg ?? 0) * 2;
    if (Object.values(hurt).some((n) => n > 0)) consider(last.plan.course, last.plan.wheel, last.plan.wheel.some((u) => says(s, u, "back")), hurt);
  }
  return keysOf(s, best());
}

// ---------------------------------------------------------------------------
// The strong player.

const LINES = 4;
const ROUNDS = 3;
const DEEP = 3;
const GUESSES = 2;

/** The courses of the fan, `l` lengths by `q` bends. */
function fan(at: Fight, l: number, q: number): Course[] {
  const { lo, hi } = fight.reach(at);
  const seen = new Map<string, Course>();
  for (let i = 0; i < l; i++) {
    const len = lo + ((hi - lo) * i) / Math.max(1, l - 1);
    for (let j = 0; j < q; j++) {
      const c = fight.clamp(at, len, ((2 * j) / (q - 1) - 1) * fight.most(at, len));
      seen.set(`${c.len}:${c.turn}`, c);
    }
  }
  const item = toItem(at);
  if (item) seen.set(`${item.len}:${item.turn}`, item);
  return [...seen.values()];
}

/** The best a quick look finds: every free course, loaded as plainly fits. */
function quick(s: Fight): number {
  paint(s);
  let best = -1000;
  for (const course of fan(s, 3, 7)) {
    const t = attempt(s, { wheel: [], course, swing: 0, load: stow(bent(s, course), look(s, course), []) }, fight.value);
    if (t && t.worth > best) best = t.worth;
  }
  return best;
}

function strong(s: Fight): Turn {
  const free = always(s);
  const old = SIDES.flatMap((side) => s.ports[side].filter((l) => l.old).map((l) => l.c));
  const spare = [...s.hand.filter((u) => fight.steers(s, u) && !free.includes(u) && !says(s, u, "back") && !kit(s, u).once).sort((a, b) => plain(s, a) - plain(s, b)), ...old.filter((u) => fight.steers(s, u)).sort((a, b) => plain(s, a) - plain(s, b))];
  const [t1, t2] = spare.filter((u) => kit(s, u).wheel === "turn");
  const [g1] = spare.filter((u) => kit(s, u).wheel === "thrust");
  const back = s.hand.find((u) => says(s, u, "back"));
  const odd = spare.filter((u) => says(s, u, "about") || says(s, u, "straight")).map((u) => [u]);
  const wheels = [[], [t1], [t1, t2], [g1], [g1, t1], ...odd, ...(back === undefined ? [] : [[back], [back, t1]])].filter((w) => w.every((u) => u !== undefined)).map((w) => [...free, ...(w as string[])]);
  const tried = new Map<string, Tried>();
  const consider = (plan: Plan): Tried | null => {
    const t = attempt(s, plan, fight.value);
    if (t) {
      const had = tried.get(t.keys.join(" "));
      if (had) return had;
      tried.set(t.keys.join(" "), t);
    }
    return t;
  };
  const isBack = (wheel: readonly string[]): boolean => wheel.some((u) => says(s, u, "back"));
  for (const wheel of wheels) {
    const at = lay(s, { wheel, course: s.plan, swing: 0, load: [] })?.state;
    if (at) for (const course of fan(at, 4, 11)) consider({ wheel, course, swing: 0, load: stow(bent(s, course), look(at, course, isBack(wheel)), wheel) });
  }
  const top = (n: number): Tried[] => [...tried.values()].sort((a, b) => b.worth - a.worth).slice(0, n);

  // Each of the best made better, one change at a time, until none helps.
  for (const from of top(LINES)) {
    let at = from;
    for (let round = 0; round < ROUNDS; round++) {
      const { plan } = at;
      const more: Plan[] = [];
      for (const [dl, dt] of [[0, 5], [0, -5], [0, 15], [0, -15], [0.5, 0], [-0.5, 0], [1, 0], [-1, 0]] as const) more.push({ ...plan, course: { len: plan.course.len + dl, turn: plan.course.turn + dt } });
      const idle = s.hand.filter((u) => !plan.wheel.includes(u) && !plan.load.some(([c]) => c === u));
      for (const u of idle) {
        for (const side of kit(s, u).sides) more.push({ ...plan, load: [...plan.load, [u, side]] });
        plan.load.forEach(([, side], i) => { if (kit(s, u).sides.includes(side)) more.push({ ...plan, load: plan.load.map((l, j) => (j === i ? [u, side] : l)) }); });
        if (fight.steers(s, u) && !kit(s, u).once) more.push({ ...plan, wheel: [...plan.wheel, u] });
      }
      plan.load.forEach(([u, side], i) => {
        const rest = plan.load.filter((_, j) => j !== i);
        for (const to of kit(s, u).sides) if (to !== side) more.push({ ...plan, load: [...rest, [u, to]] });
        for (const u2 of plan.load.slice(i + 1)) if (u2[1] !== side) more.push({ ...plan, load: plan.load.map((l) => (l[0] === u ? [u, u2[1]] : l[0] === u2[0] ? [u2[0], side] : l)) });
        if (fight.steers(s, u) && !kit(s, u).once) more.push({ ...plan, wheel: [...plan.wheel, u], load: rest });
      });
      if (plan.wheel.some((u) => says(s, u, "skid"))) for (const swing of [-135, -90, -45, 45, 90, 135, 180]) more.push({ ...plan, swing });
      let better = at;
      for (const p of more) { const t = consider(p); if (t && t.worth > better.worth + 0.01) better = t; }
      if (better === at) break;
      at = better;
    }
  }

  const last = top(DEEP);
  const [first] = last as [Tried];
  if (fight.over(first.next) !== null) return [...first.keys, "end"];
  let best = first;
  let most = -1e9;
  for (const t of last) {
    if (fight.over(t.next) !== null) continue;
    let sum = 0;
    for (let g = 0; g < GUESSES; g++) sum += quick(fight.guess(t.next, g + 1));
    if (sum > most) [best, most] = [t, sum];
  }
  return keysOf(s, best);
}

/** The keys of the turn, up to its end or to a card that draws. */
export function turn(f: Fight, wheel: Wheel, d: Die): Turn {
  const s = fight.guess(f, Math.floor(d() * 1e6));
  paint(s);
  const full = clogged(s);
  if (full !== null) return [full];
  const first = opener(s);
  if (first !== null) return [`helm:${first}`];
  return wheel === "person" ? person(s, d) : strong(s);
}
