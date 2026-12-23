// The rules of a fight. You load the sides of a ship that never stops, draw the course it drives, and each loaded side
// honks once at everything it passes; then the drivers drive the courses they had shown, by the same rule. A turn is one
// function, so what the page foretells is what happens.

import { abeam, ahead, beside, bit, course, crosses, type Drive, drive, LOOKS, newDrive, norm, pathOf, r3, RAD, rim, type Side, SIDES, sideOf } from "./geo.ts";
import { begin } from "./begin.ts";
import { K } from "./numbers.ts";
import { bendTo, type Clipboard, doneBy, goal } from "./item.ts";
import { answer, answers, bearing, blind, covers, inWake, PARTS, plot, tow } from "./plot.ts";
import type { Block, Due, Ev, Fight, Foe, Gun, Item, Kind, Load, Mine, Plan, Wake } from "./state.ts";
import { type AtFight, type Count, HELD, type Kit } from "./verbs.ts";
import { pocket } from "../../../packages/run/src/fight-door.ts";
import type { FightSetup } from "../../../packages/run/src/fight-door.ts";
import type { Begin } from "../content/types.ts";
import type { Artifact, CardInDeck, Rank, Use } from "../../../packages/run/src/types.ts";
import type { Tongue } from "../../../packages/run/src/verbs.ts";

/** Where a driver of a group begins, or on which turn it comes in: x, y, heading, turn. A fight may mirror them all. */
export type Place = readonly [number, number, number, number?];
export type LineUp = { readonly rank: Rank; readonly foes: readonly string[]; readonly at: readonly Place[] };

export type FightBook = {
  readonly tongue: Tongue<AtFight>;
  readonly artifacts: Readonly<Record<string, Artifact>>;
  readonly kinds: Readonly<Record<string, Kind>>;
  readonly groups: Readonly<Record<string, LineUp>>;
  kit(id: string, level: number): Kit;
  /** How much tougher drivers are and how much harder they hit, by act, and whether a wreck stays on the road. */
  readonly acts: readonly { readonly hull: number; readonly hits: number; readonly wrecks?: true }[];
  readonly clipboard: Clipboard;
};

/** What fires at what, and from where. */
type Shot = { readonly gap: number; readonly reach: number; readonly close: boolean; readonly run: number; readonly count: number; readonly helm: number; readonly bx: number; readonly by: number; /** The way you were driving there. */ readonly h: number; readonly again?: true };
/** What a card counts by of a shot, and whether the harm a wreck does not need goes on. */
type Aim = Pick<Shot, "count" | "helm" | "run"> & { readonly over?: boolean };
type Stamp = Pick<Ev, "at" | "by" | "act" | "side" | "close" | "aims" | "tar" | "m" | "again" | "answer" | "wake" | "card">;

export type Act =
  | { readonly key: string; readonly kind: "end"; readonly moves: false; readonly text: string }
  | { readonly key: string; readonly kind: "move"; readonly moves: true; readonly text: string; readonly len?: number; readonly turn?: number; readonly swing?: number }
  | { readonly key: string; readonly kind: "card"; readonly moves: false; readonly text: string; readonly card: string; readonly side: Side }
  | { readonly key: string; readonly kind: "helm"; readonly moves: true; readonly text: string; readonly card: string; readonly from?: Side; readonly i?: number };

/** How the turn would end: `events` is all that would happen, `next` the fight after it. */
export type Forecast = {
  readonly health: number;
  readonly over: "won" | "lost" | null;
  readonly foes: readonly { readonly id: string; readonly health: number; readonly yields?: true; readonly x: number; readonly y: number; readonly heading: number }[];
  readonly me: Fight["me"];
  readonly events: readonly Ev[];
  readonly next: Fight;
};

const ROOM: Readonly<Record<Side, number>> = { port: 2, starboard: 2, bow: 1, stern: 1 };
const HAND_MOST = 10;
const MINE = newDrive();
const HERS = newDrive();
const TRY = newDrive();
const ALL = 15;
const steer = (n: number, by: number): number => Math.round(n / by) * by + 0;

export function rulesOf(book: FightBook) {
  const { tongue, kinds } = book;
  const kindOf = (f: { readonly kind: string }): Kind => kinds[f.kind] as Kind;
  const kitOf = (s: Fight, uid: string): Kit => {
    const c = s.cards[uid] as CardInDeck;
    return book.kit(c.id, c.level);
  };
  const rule = (s: Fight, name: string): number => s.rules[name] ?? 0;

  // -------------------------------------------------------------------------
  // Dice, and the piles.

  const rand = (s: Fight): number => {
    s.rng = (s.rng + 0x6d2b79f5) | 0;
    let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const shuffled = (s: Fight, from: readonly string[]): string[] => {
    const a = [...from];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand(s) * (i + 1));
      [a[i], a[j]] = [a[j]!, a[i]!];
    }
    return a;
  };
  function deal(s: Fight, n: number): void {
    for (let i = 0; i < n && s.hand.length < HAND_MOST; i++) {
      if (s.draw.length === 0) [s.draw, s.gone] = [shuffled(s, s.gone), []];
      const uid = s.draw.pop();
      if (uid === undefined) return;
      s.hand.push(uid);
    }
  }

  /** The drivers choose their courses. With a stuck turn signal they all believe in a hard left. */
  function choose(s: Fight): void {
    plot(s, kinds, { reach, most });
    if (rule(s, "signal") === 0) return;
    const e = drive(TRY, s.me.x, s.me.y, s.me.h, s.me.len, -most(s, s.me.len));
    plot(s, kinds, { reach, most }, { x: e.x[e.n]!, y: e.y[e.n]!, h: e.h[e.n]! });
  }
  /** How near is door to door. */
  const close = (s: Fight): number => K.CLOSE + rule(s, "mirror");

  /** What a card at the wheel, a card that honks and a souvenir act with. */
  const hands = (s: Fight): AtFight => ({
    ...pocket(s.earned, {
      health: (n) => void (s.hp = Math.max(0, Math.min(s.max, s.hp + n))),
      healthMax: (n) => void ((s.max += n), (s.hp = Math.min(s.max, s.hp + Math.max(0, n)))),
      mend: (share) => void (s.hp = Math.min(s.max, s.hp + Math.round(share * s.max))),
    }),
    s,
    deal: (n) => deal(s, n),
    aims: () => aims(s).size,
    decoy() {
      const e = drive(TRY, s.me.x, s.me.y, s.me.h, s.plan.len, s.plan.turn, s.helm.back === 1);
      plot(s, kinds, { reach, most }, { x: e.x[e.n]!, y: e.y[e.n]!, h: e.h[e.n]! });
      for (const f of s.foes) f.plan = cut(f.plan, s.helm.zone);
    },
    zone() {
      for (const f of s.foes) f.plan = cut(f.plan, 1);
      s.helm.zone = (s.helm.zone ?? 0) + 1;
    },
    recall(n) {
      const back = s.helm.went.filter((uid) => s.gone.includes(uid) && !kitOf(s, uid).helm.some((u) => u.v === "recall")).slice(-n);
      for (const uid of back.slice(0, HAND_MOST - s.hand.length)) {
        s.gone.splice(s.gone.lastIndexOf(uid), 1);
        s.helm.went = s.helm.went.filter((o) => o !== uid);
        s.hand.push(uid);
      }
    },
    renew() {
      if (s.item.done === "open") return;
      s.item = clip(s, book.groups[s.fight]?.rank ?? "fight", s.turn - 1);
    },
  });
  function moment(s: Fight, on: string): void {
    for (const held of s.artifacts) {
      for (const hook of book.artifacts[held.id]?.when ?? []) {
        if (hook.on !== on) continue;
        if (hook.every !== undefined && (held.counts[on] = ((held.counts[on] ?? 0) + 1) % hook.every) !== 0) continue;
        tongue.run(hands(s), hook.does);
      }
    }
  }

  // -------------------------------------------------------------------------
  // The wheel and the sides, as the hand asks for them.

  const room = (s: Fight, side: Side): number => ROOM[side] + (side === "port" || side === "starboard" ? rule(s, "sides") : side === "stern" ? rule(s, "trunk") : 0);
  const used = (s: Fight, side: Side): number => s.ports[side].reduce((n, l) => n + kitOf(s, l.c).room, 0);
  const fits = (s: Fight, uid: string, side: Side): boolean => {
    const k = kitOf(s, uid);
    return k.sides.includes(side) && used(s, side) + k.room <= room(s, side);
  };
  /** Whether a card can go to the wheel: every card but a ticket. */
  const steers = (s: Fight, uid: string): boolean => {
    const c = s.cards[uid] as CardInDeck;
    return tongue.face(c.id, c.level).cost !== null;
  };
  /** The shortest and the longest she can drive now. */
  const reach = (s: Fight): { lo: number; hi: number } => {
    const l = s.me.len;
    const more = K.THRUST * s.helm.thrust;
    if (s.me.slow === s.turn) return { lo: K.SLOW, hi: K.SLOW + more };
    return { lo: Math.max(K.SLOW, l - (rule(s, "brakes") < 0 ? 0 : K.CHANGE) - more), hi: Math.max(l, Math.min(l + K.CHANGE, s.top)) + more };
  };
  /** The most a drive of that length bends, either way. */
  const most = (s: Fight, len: number): number => s.helm.straight ? 0 : Math.min(270, steer(Math.max(rule(s, "keel") > 0 ? K.KEEL : K.LEAST, K.HELM - 5 * len), 5) + K.TURN * s.helm.turn);
  const clamp = (s: Fight, len: number, turn: number): { len: number; turn: number } => {
    const r = reach(s);
    const to = Math.max(r.lo, Math.min(r.hi, steer(len, 0.5)));
    const m = most(s, to);
    return { len: to, turn: Math.max(-m, Math.min(m, steer(turn, 5))) + 0 };
  };
  /** The course a driver has planned, as places on the road. */
  const wayOf = (f: Foe): [number, number, number][] => {
    course(TRY, f, f.plan);
    return Array.from({ length: TRY.n + 1 }, (_, i) => [TRY.x[i]!, TRY.y[i]!, TRY.h[i]! / RAD]);
  };
  const track = (x: number, y: number, h: number, len: number, turn: number, back = false): [number, number, number][] => {
    drive(TRY, x, y, h, len, turn, back);
    return Array.from({ length: TRY.n + 1 }, (_, i) => [TRY.x[i]!, TRY.y[i]!, TRY.h[i]! / RAD]);
  };
  const endOf = (s: Fight, len: number, turn: number): { x: number; y: number; h: number } => {
    drive(TRY, s.me.x, s.me.y, s.me.h, len, turn);
    return { x: TRY.x[TRY.n]!, y: TRY.y[TRY.n]!, h: TRY.h[TRY.n]! / RAD };
  };
  const drift = (s: Fight): { x: number; y: number; h: number } => endOf(s, s.me.len, 0);

  // -------------------------------------------------------------------------
  // Who aims at you, and what stands between.

  /** The first half of a course, or the half of that. */
  const cut = (p: Plan, times = 0): Plan => (times === 0 ? p : { ...p, len: r3(p.len / 2 ** times), turn: r3(p.turn / 2 ** times) });
  /** The course of a driver when you end at a place. */
  const tail = (s: Fight, f: Foe, x: number, y: number): Plan => (answers(kindOf(f)) ? cut(answer(f, kindOf(f), { x, y }, s.plan), s.helm.zone) : f.plan);

  /** What stands between two places and takes the honks for what is behind it. */
  function between(s: Fight, x1: number, y1: number, x2: number, y2: number, but: Foe | null): Foe | null {
    let found: Foe | null = null;
    let near = 1;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dd = dx * dx + dy * dy;
    for (const o of s.foes) {
      const k = kindOf(o);
      if (!k.cover || o === but || o.hp <= 0 || o.towed || dd === 0) continue;
      const t = ((o.x - x1) * dx + (o.y - y1) * dy) / dd;
      if (t > 0 && t < near && Math.hypot(x1 + dx * t - o.x, y1 + dy * t - o.y) < k.r) [found, near] = [o, t];
    }
    return found;
  }
  /** The drivers whose courses, as they are drawn now, would hit you at a place. */
  function aimsAt(s: Fight, x: number, y: number): Set<string> {
    const at = new Set<string>();
    const chain = s.foes.filter((f) => kindOf(f).chain);
    const [head] = chain;
    if (head) tow(course(HERS, head, head.plan), chain);
    for (const f of s.foes) {
      const k = kindOf(f);
      const guns = bearing(f, k);
      if (guns.length === 0) continue;
      const p = tail(s, f, x, y);
      const b = k.chain ? PARTS[chain.indexOf(f)]! : course(HERS, f, p);
      if (guns.some((u) => covers(b, k.r, u, x, y, K.BODY)) && (guns.some((u) => u.side === "touch") || k.chain || between(s, b.x[b.n]!, b.y[b.n]!, x, y, f) === null)) at.add(f.id);
    }
    return at;
  }
  const girth = (f: Foe): number => kindOf(f).r * 0.9 + K.ME;
  /** Whether something round is in the way of a ship that goes that way: near enough to touch, and not left behind. */
  const inWay = (o: { readonly x: number; readonly y: number }, r: number, x: number, y: number, c: number, n: number): boolean => {
    const dx = o.x - x;
    const dy = o.y - y;
    return dx * dx + dy * dy < r * r && dx * c + dy * n > 0;
  };
  const prowOf = (s: Fight): number => Math.max(rule(s, "bull"), ...s.ports.bow.map((l) => kitOf(s, l.c).prow));
  /** What driving into a ship does to it: so much for each space she came. */
  const rams = (ran: number, prow: number): number => Math.max(1, Math.round(ran)) * Math.max(1, prow);
  /** Whether the sensor stops her before what she would run into. Right before it already, she would never get away again if she could not crash into it. */
  const brakes = (s: Fight, ran: number, prow: number): boolean => rule(s, "sensor") > 0 && prow === 0 && best(s, "plow") === 0 && ran >= 1;
  /** A crash throws her straight back, as far as nothing stands squarely behind her; at the rim, along it. */
  function thrown(s: Fight, x: number, y: number, h: number): { x: number; y: number } {
    const [c, n] = [-Math.cos(h), -Math.sin(h)];
    for (let gone = 0; gone < K.BACK; gone += 0.25) {
      const out = Math.max(1, Math.sqrt(rim(x + c * 0.25, y + n * 0.25)));
      const [nx, ny] = [(x + c * 0.25) / out, (y + n * 0.25) / out];
      if (s.foes.some((f) => f.hp > 0 && !f.towed && inWay(f, girth(f) - K.SCRAPE, nx, ny, c, n)) || s.blocks.some((q) => inWay(q, q.r + K.ME - K.SCRAPE, nx, ny, c, n))) break;
      [x, y] = [nx, ny];
    }
    return { x: r3(x), y: r3(y) };
  }
  /** Where her drive would end now, with everybody where they stand: at the end of the course, or where a crash throws her. `last`: the step of the course she gets to; `hits`: whether she runs into anything. */
  function landing(s: Fight): { x: number; y: number; last: number; hits: boolean } {
    const b = drive(TRY, s.me.x, s.me.y, s.me.h, s.plan.len, s.plan.turn, s.helm.back === 1);
    const prow = prowOf(s);
    const plow = best(s, "plow") > 0;
    const past = new Set<string>();
    for (let k = 0; k <= b.n; k++) {
      const meets = (o: { readonly x: number; readonly y: number }, r: number): boolean => inWay(o, r, b.x[k]!, b.y[k]!, b.c[k]!, b.s[k]!);
      let stops = prow === 0 && s.blocks.some((q) => meets(q, q.r + K.ME));
      for (const f of s.foes) {
        if (f.hp <= 0 || f.towed || past.has(f.id) || !meets(f, girth(f))) continue;
        if (plow || rams(k * b.ds, prow) >= f.hp) past.add(f.id);
        else stops = true;
      }
      const last = Math.max(0, k - 1);
      if (brakes(s, k * b.ds, prow) && (stops || s.foes.some((f) => f.hp > 0 && !f.towed && meets(f, girth(f))))) return { x: b.x[last]!, y: b.y[last]!, last, hits: false };
      if (stops) return { ...thrown(s, b.x[last]!, b.y[last]!, b.h[last]!), last, hits: true };
    }
    return { x: b.x[b.n]!, y: b.y[b.n]!, last: b.n, hits: past.size > 0 };
  }
  /** The drivers that aim at where your drive would end now. You hit each of them double. */
  const aims = (s: Fight): Set<string> => {
    const e = landing(s);
    return aimsAt(s, e.x, e.y);
  };
  /** Those who answer your course are drawn as they would go now. */
  function follow(s: Fight): void {
    const them = s.foes.filter((f) => answers(kindOf(f)));
    if (them.length === 0) return;
    const e = landing(s);
    for (const f of them) f.plan = tail(s, f, e.x, e.y);
  }
  /** Who aims at you in the turn that is being ended. */
  let aimed: ReadonlySet<string> = new Set();

  // -------------------------------------------------------------------------
  // Harm.

  const late = (s: Fight): number => Math.max(0, s.turn - K.LONG + 1);
  /** What a driver's gun does now. */
  const bite = (s: Fight, u: Pick<Gun, "hit">): number => Math.round(u.hit * rule(s, "foeHits") * (book.acts[s.act - 1]?.hits ?? 1)) + late(s);

  function hurtFoe(s: Fight, f: Foe, dmg: number, ev: Ev[], e: Stamp): void {
    if (dmg <= 0 || f.hp <= 0) return;
    f.hp = Math.max(0, f.hp - dmg);
    ev.push({ ...e, t: "hit", to: f.id, dmg, hp: f.hp });
    if (f.hp > 0) return;
    s.wrecks++;
    s.gas += rule(s, "siphon");
    if (kindOf(f).boss) return void ev.push({ ...e, t: "yields", to: f.id });
    ev.push({ t: "dies", to: f.id, x: f.x, y: f.y, ...(e.at === undefined ? {} : { at: e.at }), ...(e.by === undefined ? {} : { by: e.by }), ...(e.act === undefined ? {} : { act: e.act }) });
    if (f.has !== undefined) {
      s.draw.push(f.has);
      ev.push({ ...e, t: "gives", to: f.id, card: f.has });
    }
    // One that was driven into is in pieces; any other wreck stays where it is, on a road where they do.
    if (kindOf(f).blows) lit.push(f);
    else if (book.acts[s.act - 1]?.wrecks && e.card !== "ram" && !f.towed && !kindOf(f).chain) s.blocks.push({ id: f.id, kind: f.kind, r: kindOf(f).r * 0.9, x: f.x, y: f.y, h: f.h });
    if (f.burn > 0 && rule(s, "spark") > 0) {
      const { burn } = f;
      f.burn = 0;
      for (const o of s.foes) if (o !== f && o.hp > 0 && Math.hypot(o.x - f.x, o.y - f.y) <= 4) alight(o, burn, ev, { ...e, card: "spark" });
    }
  }
  /** What was wrecked and will blow up as soon as whoever drives now has stopped. */
  let lit: Foe[] = [];
  function blow(s: Fight, ev: Ev[], act: number): void {
    for (let f = lit.shift(); f; f = lit.shift()) {
      const { reach: far, hit } = kindOf(f).blows!;
      const e: Stamp = { at: 1, act, by: f.id, card: "tank" };
      const { x, y } = f;
      ev.push({ ...e, t: "boom", x, y, n: far });
      if (Math.hypot(x - s.me.x, y - s.me.y) - K.BODY <= far) hurtMe(s, bite(s, { hit }), x, y, ev, e);
      for (const o of s.foes) if (o.hp > 0 && Math.hypot(x - o.x, y - o.y) - kindOf(o).r <= far) hurtFoe(s, o, bite(s, { hit }), ev, e);
    }
  }
  function alight(f: Foe, n: number, ev: Ev[], e: Stamp): void {
    if (n <= 0) return;
    f.burn += n;
    ev.push({ ...e, t: "burn", to: f.id, n, burn: f.burn });
  }
  /** Harm to you, from a place: the bumpers of the side that faces it stop what they can, and an alarm there honks back. */
  function hurtMe(s: Fight, full: number, fx: number, fy: number, ev: Ev[], e: Stamp, foe?: Foe): void {
    const dmg = foe && foe.burn > 0 && has(s, "haze") ? full - foe.burn : full;
    if (full > 0 && dmg <= 0) ev.push({ ...e, t: "smoked" });
    if (dmg <= 0) return;
    const side = sideOf(s.me.x, s.me.y, s.me.h, fx, fy);
    let left = dmg;
    const skin = Math.min(s.skin, left);
    s.skin -= skin;
    left -= skin;
    for (const l of s.ports[side]) {
      if (!l.g || left <= 0) continue;
      const g = Math.min(l.g, left);
      l.g -= g;
      left -= g;
    }
    s.ports[side] = s.ports[side].filter((l) => l.g === undefined || l.g > 0 || (discard(s, l.c), false));
    s.saved += (dmg - left) * loaded(s, "save");
    s.hp = Math.max(0, s.hp - left);
    ev.push({ ...e, t: "hurt", side, dmg: left, stopped: dmg - left, hp: s.hp, ...(foe ? { from: foe.id } : {}) });
    const alarm = foe && foe.hp > 0 ? Math.max(0, ...s.ports[side].map((l) => kitOf(s, l.c).answer)) : 0;
    if (!foe || alarm === 0) return;
    const gap = Math.hypot(foe.x - s.me.x, foe.y - s.me.y) - kindOf(foe).r;
    for (let i = 0; i < alarm && foe.hp > 0; i++) {
      honk(s, side, foe, { gap, reach: 99, close: gap <= close(s), run: 0, count: 0, helm: 0, bx: s.me.x, by: s.me.y, h: s.me.h * RAD }, ev, { ...(e.at === undefined ? {} : { at: e.at }), ...(e.act === undefined ? {} : { act: e.act }), by: "me", answer: 1 });
    }
    unload(s, side);
  }
  /** A card goes from you onto a driver's hook: one that stays in the side it touched, or the last one you were done with, or one in your hand. */
  function take(s: Fight, f: Foe, ev: Ev[], e: Stamp): void {
    const side = s.ports[sideOf(s.me.x, s.me.y, s.me.h, f.x, f.y)];
    const uid = side.length > 0 ? side.shift()!.c : (s.gone.pop() ?? s.hand.pop());
    if (uid === undefined) return;
    f.has = uid;
    ev.push({ ...e, t: "takes", to: f.id, card: uid });
  }
  const discard = (s: Fight, uid: string): void => void (kitOf(s, uid).once ? s.out : s.gone).push(uid);

  // -------------------------------------------------------------------------
  // Honking.

  /** Everything loaded in one side, at one ship: the small horns first, then the loads in the order they were loaded. */
  function honk(s: Fight, side: Side, f: Foe, c: Shot, ev: Ev[], e: Stamp): void {
    const beam = side === "port" || side === "starboard";
    const tar = f.tar === s.turn;
    const at = aimed.has(f.id);
    const held = s.ports[side].map((l) => (l.old === undefined ? kitOf(s, l.c).hold : 0));
    // A side that keeps quiet does not even use its small horns.
    if (held.includes(1)) return;
    const pent = s.ports[side].some((l) => l.old !== undefined && kitOf(s, l.c).hold > 0) ? HELD : 1;
    const m = (at ? K.AIMS : 1) * (tar ? (f.tarBy ?? 2) : 1) * pent;
    const z: Stamp = { ...e, side, close: c.close, ...(at ? { aims: at } : {}), ...(tar ? { tar } : {}), ...(c.again ? { again: 1 } : {}) };
    if (beam && c.gap <= K.REACH && !c.again) hurtFoe(s, f, (K.SMALL + s.drill) * m * (c.close ? 2 : 1), ev, { ...z, m: m * (c.close ? 2 : 1), card: "small" });
    let push = beam && c.gap <= K.REACH && !c.again ? loaded(s, "nudge") : 0;
    let along = false;
    let crash = 1;
    let pile = 0;
    let ditch: Kit["ditch"] = 0;
    const whole = f.hp === f.max;
    const hello = Math.max(1, ...s.ports[side].map((l) => { const n = kitOf(s, l.c); return n.helloSide ? n.hello : 1; }));
    let hooked = false;
    let spun = false;
    const over = s.ports[side].some((l) => kitOf(s, l.c).over === 2);
    const hers = sideOf(f.x, f.y, f.h, c.bx, c.by);
    const open = honksFrom(f, hers);
    for (const [l, k, w] of acts(s, side)) {
      if (k.stays || (side === "stern" && !k.rear) || (k.hold > 0 && l.old === undefined) || (c.again && k.again === 0) || (beam && c.gap > c.reach)) continue;
      if (l.f === undefined && k.then.length > 0) tongue.run(hands(s), k.then);
      l.f = 1;
      const by = m * (c.close ? k.close : 1) * (open ? 1 : k.blind) * (whole ? Math.max(hello, k.hello) : 1);
      const stood = f.hp > 0;
      const behind = k.through > 0 ? lineBehind(s, f, c.bx, c.by).slice(0, k.through === 1 ? 1 : 99) : [];
      shoot(s, k, w, f, { ...c, over }, by, ev, { ...z, m: by, card: l.c });
      if (stood && f.hp <= 0 && k.parts > 0) {
        s.more += k.parts;
        if (k.partsBack) l.keep = 1;
      }
      for (const o of behind) {
        const looks = aimed.has(o.id);
        const mo = (looks ? K.AIMS : 1) * (o.tar === s.turn ? (o.tarBy ?? 2) : 1) * pent;
        shoot(s, k, w, o, { ...c, over }, mo, ev, { ...e, side, m: mo, card: l.c, ...(looks ? { aims: looks } : {}) });
      }
      push += k.push + Math.round((k.sling * Math.abs(s.plan.turn)) / 90);
      along ||= k.along;
      ditch = Math.max(ditch, k.ditch) as Kit["ditch"];
      crash = Math.max(crash, k.crash);
      pile += k.pile;
      if (k.spin > 0 && (l.spin === undefined || k.spin === 2)) { l.spin = 1; spun = !spun; }
      if (k.tow > 0 && (l.tow === undefined || k.tow === 2)) { l.tow = 1; hooked = true; }
      if (k.mute > 0 && f.hp > 0) hush(f, k.mute === 2 ? "all" : hers, ev, { ...z, card: l.c });
    }
    if (push > 0 && f.hp > 0) shove(s, f, along ? c.h : Math.atan2(f.y - c.by, f.x - c.bx), push, { crash, pile, ditch }, ev, z);
    if (spun && f.hp > 0 && !isHeavy(f)) { f.h = norm(f.h + 180); ev.push({ ...z, t: "spin", to: f.id, h: f.h }); }
    if (hooked && f.hp > 0 && !isHeavy(f)) { f.towed = side; ev.push({ ...z, t: "hook", to: f.id }); }
  }
  /** Whether a driver has a gun on that side that can honk now. */
  const honksFrom = (f: Foe, side: Side): boolean => bearing(f, kindOf(f)).some((u) => u.side === side || u.side === "round" || u.side === "touch");
  /** The cards of a side in the order they act, each with what it does and how long that has waited: one that repeats does what the one before it does. */
  function acts(s: Fight, side: Side): [Load, Kit, number][] {
    return s.ports[side].flatMap((l, i): [Load, Kit, number][] => {
      const k = kitOf(s, l.c);
      const first = k.echo === 0 ? undefined : s.ports[side].slice(0, i).reverse().find((o) => kitOf(s, o.c).echo === 0);
      if (first === undefined || kitOf(s, first.c).stays) return [[l, k, l.w ?? 0]];
      return Array.from({ length: k.echo }, () => [l, kitOf(s, first.c), first.w ?? 0]);
    });
  }
  /** What stands behind a ship, seen from a place, the nearest first. */
  function lineBehind(s: Fight, f: Foe, x: number, y: number): Foe[] {
    const d = Math.hypot(f.x - x, f.y - y) || 1;
    const [c, n] = [(f.x - x) / d, (f.y - y) / d];
    return s.foes.flatMap((o): [number, Foe][] => {
      const along = (o.x - x) * c + (o.y - y) * n;
      const off = Math.abs((o.y - y) * c - (o.x - x) * n);
      return o !== f && o.hp > 0 && !o.towed && along > d && along - d <= K.BEHIND && off <= kindOf(o).r + kindOf(f).r ? [[along, o]] : [];
    }).sort((p, q) => p[0] - q[0]).map(([, o]) => o);
  }
  function hush(f: Foe, side: Side | "all", ev: Ev[], e: Stamp): void {
    f.mute |= side === "all" ? ALL : bit(side);
    ev.push({ ...e, t: "mute", to: f.id, quiet: side });
  }
  /** How many there are of what a card counts. */
  function count(s: Fight, of: Count, f: Foe, run: number, at: ReadonlySet<string>): number {
    if (of === "aims") return at.size;
    if (of === "speed") return Math.round(f.plan.len);
    if (of === "driven") return Math.floor(run);
    if (of === "bend") return Math.abs(s.plan.turn) / 90;
    if (of === "met") return f.met ?? 0;
    if (of === "passes") return s.passes;
    if (of === "bite") return worst(s, f);
    if (of === "wrecks") return s.wrecks;
    if (of === "duds") return Object.keys(s.cards).filter((uid) => !steers(s, uid)).length;
    if (of === "bites") return s.foes.reduce((n, o) => n + (at.has(o.id) ? worst(s, o) : 0), 0);
    return SIDES.reduce((n, side) => n + s.ports[side].length, of === "aboard" ? s.helm.n : 0);
  }
  /** What the worst of a driver's guns does now. */
  const worst = (s: Fight, f: Foe): number => Math.max(0, ...kindOf(f).guns.map((u) => bite(s, u)));
  /** What a card hits one ship for, before anything makes it harder. */
  function punch(s: Fight, k: Kit, waited: number, f: Foe, c: Aim, at = aimed): number {
    if (k.run > 0) return Math.floor(c.run);
    if (k.hit === 0 && k.more.length === 0) return 0;
    return Math.max(0, Math.floor(k.more.reduce((n, m) => n + m.n * count(s, m.of, f, c.run, at), k.hit + k.tally * c.count + k.wait * waited + k.spill * c.helm) + 1e-9));
  }
  /** One card, at one ship. */
  function shoot(s: Fight, k: Kit, waited: number, f: Foe, c: Aim, m: number, ev: Ev[], e: Stamp): void {
    if (f.hp <= 0) return;
    const once = punch(s, k, waited, f, c);
    for (let i = 0; i < k.times && once > 0 && f.hp > 0; i++) {
      const [dmg, had] = [(once + s.drill + s.saved) * m, f.hp];
      s.saved = 0;
      hurtFoe(s, f, dmg, ev, { ...e });
      if (k.over > 0 || c.over) carry(s, f, dmg - had, ev, e);
      if (k.drill > 0) { s.drill += k.drill; ev.push({ ...e, t: "drill", n: s.drill }); }
    }
    for (let i = 0; i < k.flash && f.hp > 0; i++) {
      const [dmg, had] = [f.burn * m, f.hp];
      hurtFoe(s, f, dmg, ev, { ...e });
      if (c.over) carry(s, f, dmg - had, ev, e);
    }
    const burn = k.burn + (once > 0 ? rule(s, "hot") : 0) + (k.fuse ? (once + s.drill) * k.times : 0) + (k.kindle > 0 ? k.kindle * s.foes.filter((o) => o.hp > 0 && o.burn > 0).length : 0);
    if (burn > 0 && k.spread > 0) for (const o of s.foes) if (o !== f && o.hp > 0 && Math.hypot(o.x - f.x, o.y - f.y) <= k.spread) alight(o, k.burn, ev, e);
    if (f.hp <= 0) return;
    alight(f, burn, ev, e);
    if (k.bellows > 0) alight(f, f.burn * (k.bellows - 1), ev, e);
    if (k.tar > 0) {
      if (isHeavy(f)) f.plan.len = f.plan.len / 2;
      else f.plan = { len: 1, turn: 0 };
      f.tar = s.turn + 1;
      f.tarBy = k.tar;
      ev.push({ ...e, t: "stop", to: f.id });
    } else if (k.halt && !isHeavy(f)) {
      f.plan = { len: 1, turn: 0 };
      f.halted = s.turn;
      ev.push({ ...e, t: "stop", to: f.id });
    }
  }
  /** What a wreck did not need goes to the ship nearest to it, and on from there. */
  function carry(s: Fight, wreck: Foe, left: number, ev: Ev[], e: Stamp): void {
    if (wreck.hp > 0 || left <= 0) return;
    const gap = (o: Foe): number => Math.hypot(o.x - wreck.x, o.y - wreck.y);
    const next = s.foes.filter((o) => o.hp > 0 && !o.towed).sort((p, q) => gap(p) - gap(q))[0];
    if (!next) return;
    const had = next.hp;
    hurtFoe(s, next, left, ev, { ...e });
    carry(s, next, left - had, ev, e);
  }
  const has = (s: Fight, what: "haze" | "fuelWide" | "litterAll"): boolean => SIDES.some((side) => s.ports[side].some((l) => kitOf(s, l.c)[what]));
  /** What the cards that stay in the sides add up to. */
  const loaded = (s: Fight, what: "save" | "heavy" | "fuel" | "glare" | "litter" | "nudge"): number => SIDES.reduce((n, side) => s.ports[side].reduce((m, l) => m + kitOf(s, l.c)[what], n), 0);

  /** How a shove crashes: how many times as hard, and what each crash adds to every later one. */
  type Force = { readonly crash: number; readonly pile: number; /** Who misses a turn for it. */ readonly ditch?: Kit["ditch"]; /** What each space costs you, when it is you that is shoved. */ readonly me?: number };
  /** What can stand in the way of another, and be shoved on by it. */
  type Body = Foe | Block | "me";
  const placeOf = (s: Fight, o: Body): { x: number; y: number } => (o === "me" ? s.me : o);
  const idOf = (o: Body): string => (o === "me" ? "me" : o.id);
  const isFoe = (o: Body): o is Foe => o !== "me" && "hp" in o;
  const sizeOf = (o: Body): number => (o === "me" ? K.BODY : isFoe(o) ? kindOf(o).r : o.r);
  const isHeavy = (o: Body): boolean => isFoe(o) && (kindOf(o).chain !== undefined || kindOf(o).heavy === true);
  const shove = (s: Fight, f: Foe, dir: number, by: number, how: Force, ev: Ev[], e: Stamp): void => slide(s, f, dir, by + loaded(s, "heavy"), how, ev, e);
  /**
   * A ship slides, and its course with it. When it cannot go on, at another ship or at the rim, it crashes: so much for
   * each space that was left, to both, and what it hit slides on by the rest. A long ship does not slide at all.
   */
  function slide(s: Fight, f: Body, dir: number, by: number, how: Force, ev: Ev[], e: Stamp): void {
    const at = placeOf(s, f);
    const r = sizeOf(f);
    const [c, n] = [Math.cos(dir), Math.sin(dir)];
    const steps = isHeavy(f) ? 0 : Math.ceil(by / 0.25);
    // Only what somebody else shoves can be shoved into you.
    const others: readonly Body[] = [...s.foes.filter((o) => o.hp > 0 && !o.towed), ...s.blocks, ...(e.by === "me" ? [] : ["me" as const])].filter((o) => o !== f);
    let { x, y } = at;
    let gone = 0;
    let met: Body | null = null;
    for (let i = 1; i <= steps; i++) {
      const nx = at.x + (c * by * i) / steps;
      const ny = at.y + (n * by * i) / steps;
      if (rim(nx, ny) > 1) break;
      met = others.find((o) => { const p = placeOf(s, o); return (p.x - nx) * c + (p.y - ny) * n > 0 && Math.hypot(p.x - nx, p.y - ny) < r + sizeOf(o); }) ?? null;
      if (met !== null) break;
      [x, y, gone] = [nx, ny, (by * i) / steps];
    }
    if (steps > 0) {
      at.x = r3(x);
      at.y = r3(y);
      ev.push({ ...e, t: "push", to: idOf(f), x: at.x, y: at.y });
      for (const q of s.mines) {
        if (q.dead || Math.hypot(q.x - at.x, q.y - at.y) >= r + 0.35) continue;
        if (isFoe(f) && f.hp > 0) boom(s, q, f, ev, e);
        else if (f === "me" && !q.mine) { boom(s, q, null, ev, e); hurtMe(s, q.hit, q.x, q.y, ev, { ...e, card: "mine" }); }
      }
    }
    const left = Math.round(by - gone);
    if (left < 1) return;
    const dmg = (K.CRASH + s.pile) * left * how.crash;
    const [cx, cy] = [r3(at.x + c * r), r3(at.y + n * r)];
    const crash = (o: Body): void => {
      if (o === "me") hurtMe(s, (how.me ?? K.CRASH) * left, cx, cy, ev, { ...e, card: "crash" });
      else if (isFoe(o)) hurtFoe(s, o, Math.ceil(dmg * (isHeavy(o) ? K.LONG_SHIP : 1)), ev, { ...e, card: "crash" });
    };
    ev.push({ ...e, t: "crash", to: idOf(f), n: left, x: cx, y: cy, ...(met === null ? {} : { from: idOf(met) }) });
    s.pile += how.pile;
    seen(s, e);
    for (const o of how.ditch === 2 ? [f, met] : how.ditch === 1 && met === null ? [f] : []) {
      if (o === null || !isFoe(o) || isHeavy(o)) continue;
      o.plan = { len: 0, turn: 0 };
      o.halted = s.turn;
      ev.push({ ...e, t: "stop", to: o.id });
      hush(o, "all", ev, e);
    }
    crash(f);
    if (met !== null) crash(met);
    ignite(s, [f, met].filter((o): o is Foe => o !== null && isFoe(o)), ev, e);
    if (met === null) return;
    if ((!isFoe(met) || met.hp > 0) && !isHeavy(met)) slide(s, met, dir, left, how, ev, e);
  }
  /** The most any card in the ship has of something. */
  const best = (s: Fight, what: "plow" | "sweep" | "witness" | "hang" | "seat" | "feud"): number => Math.max(0, ...SIDES.flatMap((side) => s.ports[side].map((l) => kitOf(s, l.c)[what])));
  /** Somebody saw that crash. */
  function seen(s: Fight, e: Stamp): void {
    const eye = best(s, "witness");
    if (eye === 2 || (eye === 1 && (e.act ?? 0) > 0)) s.more++;
  }
  /** With fuel on the road a crash is a fire. */
  function ignite(s: Fight, crashed: readonly Foe[], ev: Ev[], e: Stamp): void {
    const n = loaded(s, "fuel");
    if (n === 0) return;
    const wide = has(s, "fuelWide");
    for (const o of s.foes) if (o.hp > 0 && (crashed.includes(o) || (wide && crashed.some((f) => Math.hypot(o.x - f.x, o.y - f.y) - kindOf(o).r <= K.NEAR)))) alight(o, n, ev, { ...e, card: "fuel" });
  }
  function boom(s: Fight, q: Mine, f: Foe | null, ev: Ev[], e: Stamp): void {
    s.mines[s.mines.indexOf(q)] = { ...q, dead: 1 };
    ev.push({ ...e, t: "boom", x: q.x, y: q.y });
    const at = f !== null && q.mine === 1 && aimed.has(f.id);
    if (f) hurtFoe(s, f, q.hit * (at ? K.AIMS : 1), ev, { ...e, card: "mine", ...(at ? { aims: at } : {}) });
  }
  /** What honked goes to the discarded cards, unless something there loads it again. */
  function unload(s: Fight, side: Side): void {
    const keep = SIDES.some((at) => s.ports[at].some((l) => { const n = kitOf(s, l.c).loader; return n === 2 || (n === 1 && at === side); }));
    s.ports[side] = s.ports[side].flatMap((l): Load[] => {
      if (l.f === undefined) return [l];
      const { f: _f, tow: _t, spin: _s, keep: stays, w, ...rest } = l;
      if ((keep || stays) && !kitOf(s, l.c).once) return [w === undefined ? rest : { ...rest, w: 0 }];
      discard(s, l.c);
      return [];
    });
  }

  // -------------------------------------------------------------------------
  // Your drive.

  function driveMe(s: Fight, ev: Ev[]): void {
    const { me } = s;
    const p = s.plan;
    const back = s.helm.back === 1;
    const b = drive(MINE, me.x, me.y, me.h, p.len, p.turn, back);
    const half = back ? b.n / 2 : b.n;
    const prow = prowOf(s);
    const [plow, sweep] = [best(s, "plow"), best(s, "sweep")];
    const rammed = new Set<string>();
    const far = (side: Side): number => Math.max(1, ...s.ports[side].map((l) => kitOf(s, l.c).far));
    const reachOf = { port: K.REACH * far("port"), starboard: K.REACH * far("starboard") };
    const at = (k: number): Stamp => ({ at: r3(k / b.n), by: "me" });
    const stand = (k: number): void => { me.x = b.x[k]!; me.y = b.y[k]!; me.h = b.h[k]! / RAD; };
    let passed = new Set<string>();
    let count = 0;
    let last = b.n;
    let stopped = false;
    /** The sensor stopped her right before something. */
    let held = false;
    /** Where a crash threw her. */
    let to: { x: number; y: number } | null = null;
    const both: Record<"port" | "starboard", [Foe, Shot, number][]> = { port: [], starboard: [] };
    const own: Ev = { t: "sail", id: "me", at: 0, path: [], of: b.n, swing: 0 };
    ev.push(own);
    if (p.len === me.len && rule(s, "cruise") > 0) {
      s.drill += rule(s, "cruise");
      s.fade += rule(s, "cruise");
      ev.push({ ...at(0), t: "drill", n: s.drill });
    }
    for (let k = 0; k <= last; k++) {
      if (back && k === half + 1) passed = new Set();
      const x = b.x[k]!;
      const y = b.y[k]!;
      const c = b.c[k]!;
      const sn = b.s[k]!;
      // What she runs into.
      for (const f of s.foes) {
        if (f.hp <= 0 || f.towed || rammed.has(f.id)) continue;
        if (!inWay(f, girth(f), x, y, c, sn)) continue;
        if (brakes(s, k * b.ds, prow)) { held = true; break; }
        ev.push({ ...at(k), t: "ram", to: f.id });
        s.more += rule(s, "nod");
        hurtFoe(s, f, rams(k * b.ds, prow), ev, { ...at(k), card: "ram" });
        if (prow === 0) { stand(k); hurtMe(s, K.RECOIL, f.x, f.y, ev, { ...at(k), card: "ram" }); }
        if (plow === 2) s.more++;
        if (f.hp <= 0) continue;
        if (plow > 0) {
          // It goes off to the side it stands on, and she drives on past it.
          rammed.add(f.id);
          shove(s, f, b.h[k]! + ((f.y - y) * c - (f.x - x) * sn < 0 ? -Math.PI / 2 : Math.PI / 2), K.BUMP, { crash: 1, pile: 0 }, ev, at(k));
          continue;
        }
        shove(s, f, b.h[k]!, K.BUMP, { crash: 1, pile: 0 }, ev, at(k));
        stopped = true;
        last = Math.max(0, k - 1);
        break;
      }
      if (!stopped && !held) for (const q of s.blocks) {
        if (!inWay(q, q.r + K.ME, x, y, c, sn)) continue;
        if (brakes(s, k * b.ds, prow)) { held = true; break; }
        ev.push({ ...at(k), t: "ram", to: q.id });
        if (prow > 0) {
          s.blocks = s.blocks.filter((o) => o !== q);
          ev.push({ ...at(k), t: "dies", to: q.id, x: q.x, y: q.y });
          continue;
        }
        stand(k);
        hurtMe(s, K.RECOIL, q.x, q.y, ev, { ...at(k), card: "ram" });
        slide(s, q, b.h[k]!, K.BUMP, { crash: 1, pile: 0 }, ev, at(k));
        stopped = true;
        last = Math.max(0, k - 1);
        break;
      }
      if (held) {
        [stopped, last] = [true, Math.max(0, k - 1)];
        break;
      }
      if (stopped) {
        to = thrown(s, b.x[last]!, b.y[last]!, b.h[last]!);
        ev.push({ ...at(k), t: "push", to: "me", ...to });
        break;
      }
      for (const q of s.mines) {
        if (q.dead || (q.mine && sweep === 0)) continue;
        const dx = q.x - x;
        const dy = q.y - y;
        const along = dx * c + dy * sn;
        const off = Math.abs(dy * c - dx * sn);
        if (sweep > 0 && (dx * dx + dy * dy < 0.72 || (sweep === 2 && Math.abs(along) <= K.HALF && off <= K.CLOSE))) {
          boom(s, q, null, ev, { ...at(k), card: "sweep" });
          s.saved += q.hit;
        } else if (q.mine) continue;
        else if (dx * dx + dy * dy < 0.72) { stand(k); boom(s, q, null, ev, at(k)); hurtMe(s, q.hit, q.x, q.y, ev, { ...at(k), card: "mine" }); }
        else if (along <= 0 && along > -K.HALF && off <= K.REACH) boom(s, q, null, ev, { ...at(k), card: "small" });
      }
      for (const f of s.foes) {
        if (f.hp <= 0 || f.towed || passed.has(f.id)) continue;
        const dx = f.x - x;
        const dy = f.y - y;
        const along = dx * c + dy * sn;
        if (!((along <= 0 && along >= -K.HALF) || (k === last && along > 0 && along <= K.HALF))) continue;
        const across = dy * c - dx * sn;
        const side = across < 0 ? "port" : "starboard";
        const gap = Math.abs(across) - kindOf(f).r;
        if (gap > reachOf[side]) continue;
        passed.add(f.id);
        if (s.item.who === f.id && s.item.side === side && gap <= close(s)) pays(s, ev, at(k));
        const from = { x: f.x, y: f.y };
        const wall = between(s, x, y, f.x, f.y, f);
        const shot: Shot = { gap, reach: reachOf[side], close: gap <= close(s), run: k * b.ds, count, helm: s.helm.n, bx: x, by: y, h: b.h[k]! };
        ev.push({ ...at(k), t: "pass", to: f.id, side, gap: r3(gap) });
        if (wall) ev.push({ ...at(k), t: "cover", to: wall.id, from: f.id });
        honk(s, side, wall ?? f, shot, ev, at(k));
        both[side].push([wall ?? f, shot, k]);
        count++;
        s.passes++;
        f.met = (f.met ?? 0) + 1;
        // Door to door on a side where it has a gun, it honks back at once, unless it is wrecked or silenced; that gun has then fired.
        if (!shot.close || f.hp <= 0 || f.open === 0 || f.towed) continue;
        const hers = sideOf(from.x, from.y, f.h, x, y);
        const gun = bearing(f, kindOf(f)).find((g) => g.side === hers);
        if (!gun) continue;
        f.mute |= bit(hers);
        stand(k);
        hurtMe(s, bite(s, gun), from.x, from.y, ev, { ...at(k), side: hers, by: f.id, answer: 1 }, f);
      }
      if (s.hp <= 0) { last = k; break; }
    }
    const pair = both.port.length > 0 && both.starboard.length > 0;
    for (const side of ["port", "starboard"] as const) {
      const again = s.ports[side].some((l) => { const n = kitOf(s, l.c).again; return l.f === 1 && (n === 2 || (n === 1 && pair)); });
      if (again) for (const [f, shot] of both[side]) if (f.hp > 0) honk(s, side, f, { ...shot, again: true }, ev, at(last));
    }
    me.x = to?.x ?? r3(b.x[last]!);
    me.y = to?.y ?? r3(b.y[last]!);
    me.h = r3(norm(b.h[last]! / RAD + (stopped ? 0 : p.swing)));
    me.len = stopped ? K.SLOW : Math.max(K.SLOW, p.len);
    own.path = pathOf(b, last);
    own.swing = stopped ? 0 : p.swing;
    if (s.hp > 0 && doneBy(s.item, b, last, me)) pays(s, ev, at(last));
    letGo(s, ev, at(b.n));
    burst(s, ev, at(b.n));
    const glare = loaded(s, "glare");
    if (glare > 0) for (const f of s.foes) if (f.hp > 0 && aimed.has(f.id)) alight(f, glare, ev, { ...at(b.n), card: "glare" });
    frontAndBack(s, ev, b, last, count, at(b.n));
    for (const side of SIDES) unload(s, side);
    if (count >= 3) s.more += rule(s, "parade");
    if (rule(s, "cup") > 0 && !stopped && p.len <= K.SLOW) s.holds = 1;
    if (rule(s, "hole") > 0) {
      const half = Math.round(last / 2);
      const cone = { x: r3(b.x[half]!), y: r3(b.y[half]!) };
      s.mines.push({ ...cone, hit: rule(s, "hole") + s.drill, mine: 1 });
      ev.push({ t: "mine", ...cone, by: "me", at: r3(half / b.n) });
    }
    if (s.turn % K.SIGN === 0 && rule(s, "sign") > 0) {
      const n = Math.round(last * b.ds) * rule(s, "sign");
      s.hp = Math.max(0, s.hp - n);
      ev.push({ ...at(b.n), t: "hurt", card: "sign", dmg: n, stopped: 0, hp: s.hp });
    }
    const [hang, seat] = [count >= K.HANG ? best(s, "hang") : 0, best(s, "seat")];
    s.top += Math.min(1, hang);
    const under = s.foes.filter((f) => f.hp > 0 && aimed.has(f.id)).length;
    const louder = (hang === 2 ? 1 : 0) + (seat === 2 ? under : Math.min(seat, under));
    s.drill += louder;
    if (louder > 0) ev.push({ ...at(b.n), t: "drill", n: s.drill });
  }
  /** The examiner's item is done: it pays at once what a fight can hold, and the rest when the fight is won. */
  function pays(s: Fight, ev: Ev[], e: Stamp): void {
    if (s.item.done !== "open") return;
    s.item.done = "yes";
    ev.push({ ...e, t: "test", id: s.item.kind, done: true });
    tongue.run(hands(s), s.item.pay);
    if (rule(s, "star") === 0) return;
    s.drill += rule(s, "star");
    ev.push({ ...e, t: "drill", n: s.drill });
  }
  /** What she towed lies beside her now. */
  function letGo(s: Fight, ev: Ev[], e: Stamp): void {
    const h = s.me.h * RAD;
    for (const f of s.foes) {
      if (!f.towed) continue;
      const q = f.towed === "port" ? -1 : f.towed === "starboard" ? 1 : 0;
      const o = f.towed === "stern" ? -1.2 : f.towed === "bow" ? 1.6 : 0;
      const r = kindOf(f).r + K.ME + 0.5;
      delete f.towed;
      if (f.hp <= 0) continue;
      f.x = r3(s.me.x - Math.sin(h) * q * r + Math.cos(h) * o * r);
      f.y = r3(s.me.y + Math.cos(h) * q * r + Math.sin(h) * o * r);
      f.h = s.me.h;
      ev.push({ ...e, t: "towed", to: f.id, x: f.x, y: f.y, h: f.h });
    }
  }
  /** Whatever is near her when she is there is shoved away, the nearest last, so that there is room for it to go. */
  function burst(s: Fight, ev: Ev[], e: Stamp): void {
    let by = 0;
    let ditch: Kit["ditch"] = 0;
    for (const side of SIDES) for (const [l, k] of acts(s, side)) {
      if (k.burst === 0) continue;
      by += k.burst;
      ditch = Math.max(ditch, k.ditch) as Kit["ditch"];
      l.f = 1;
    }
    if (by === 0) return;
    const gap = (f: Foe): number => Math.hypot(f.x - s.me.x, f.y - s.me.y) - kindOf(f).r;
    for (const f of s.foes.filter((o) => o.hp > 0 && gap(o) <= K.NEAR).sort((p, q) => gap(q) - gap(p))) if (f.hp > 0) shove(s, f, Math.atan2(f.y - s.me.y, f.x - s.me.x), by, { crash: 1, pile: 0, ditch }, ev, e);
  }
  /** The front honks once she is there, at everything in line; what was in the back lies along the way she came. */
  function frontAndBack(s: Fight, ev: Ev[], b: Drive, last: number, passed: number, e: Stamp): void {
    const { me } = s;
    let count = passed;
    const front = s.ports.bow.map((l) => kitOf(s, l.c)).filter((k) => !k.stays);
    if (front.length > 0) {
      const far = K.FRONT * Math.max(...front.map((k) => k.far));
      const line = s.foes.flatMap((f): [number, Foe][] => {
        const a = f.hp > 0 ? ahead(me.x, me.y, me.h * RAD, f.x, f.y, kindOf(f).r, far) : -1;
        return a > 0 ? [[a, f]] : [];
      }).sort((p, q) => p[0] - q[0]);
      ev.push({ ...e, t: "bow", n: line.length });
      for (const [a, f] of line) honk(s, "bow", between(s, me.x, me.y, f.x, f.y, f) ?? f, { gap: a - kindOf(f).r, reach: 99, close: false, run: last * b.ds, count: count++, helm: s.helm.n, bx: me.x, by: me.y, h: me.h * RAD }, ev, e);
    }
    // And the back at everything in line behind.
    if (s.ports.stern.some((l) => kitOf(s, l.c).rear)) {
      const line = s.foes.flatMap((f): [number, Foe][] => {
        const a = f.hp > 0 ? ahead(me.x, me.y, (me.h + 180) * RAD, f.x, f.y, kindOf(f).r, K.FRONT) : -1;
        return a > 0 ? [[a, f]] : [];
      }).sort((p, q) => p[0] - q[0]);
      for (const [a, f] of line) honk(s, "stern", between(s, me.x, me.y, f.x, f.y, f) ?? f, { gap: a - kindOf(f).r, reach: 99, close: false, run: last * b.ds, count: count++, helm: s.helm.n, bx: me.x, by: me.y, h: me.h * RAD }, ev, e);
    }
    // Every card left in the hand flies out behind her.
    const litter = loaded(s, "litter");
    const thrown = litter === 0 ? 0 : s.hand.length + (has(s, "litterAll") ? s.helm.n : 0);
    for (let i = 1; i <= thrown; i++) {
      const j = Math.round((last * i) / (thrown + 1));
      const at = { x: r3(b.x[j]!), y: r3(b.y[j]!) };
      s.mines.push({ ...at, hit: litter + s.drill, mine: 1 });
      ev.push({ t: "mine", ...at, by: "me", at: r3(j / b.n) });
    }
    const laid = s.ports.stern.filter((l) => !kitOf(s, l.c).stays && !kitOf(s, l.c).rear);
    if (laid.length === 0) return;
    const p: number[] = [];
    for (let i = 0; i <= last; i++) p.push(r3(b.x[i]!), r3(b.y[i]!));
    const lay: Wake["lay"][number][] = [];
    for (const l of laid) {
      const k = kitOf(s, l.c);
      l.f = 1;
      if (k.mines > 0) {
        let next = 1;
        for (let i = 1; i <= last; i++) if (i * b.ds >= next - 1e-9) { s.mines.push({ x: r3(b.x[i]!), y: r3(b.y[i]!), hit: k.mines + s.drill, mine: 1 }); next += k.every; }
      } else lay.push({ c: l.c, w: l.w ?? 0, n: s.helm.n, r: Math.round(last * b.ds) });
    }
    const wide = SIDES.some((side) => s.ports[side].some((l) => kitOf(s, l.c).keep === 2));
    if (lay.length > 0) s.wakes.push({ id: s.n++, p, lay, ...(wide ? { wide: 1 } : {}) });
    ev.push({ ...e, t: "wake", cards: laid.map((l) => l.c) });
  }

  // -------------------------------------------------------------------------
  // The drivers' turn.

  /** What a driver ran into. */
  type Met = { end: number; into: Body | null; /** How far it slides on from there. */ slides: number };
  const hidden = (s: Fight, x1: number, y1: number, x2: number, y2: number): boolean => s.wakes.some((w) => w.lay.some((l) => kitOf(s, l.c).smoke) && crosses(w.p, x1, y1, x2, y2));

  /** What a driver meets on the road along its drive: the step at which it stops there or is wrecked, or -1. */
  function meets(s: Fight, f: Foe, b: Drive, ev: Ev[], act: number): Met {
    const kind = kindOf(f);
    const { r } = kind;
    const met = new Set<number>();
    let end = -1;
    let into: Met["into"] = null;
    let slides = 0;
    /** Whether it runs into a thing at this step, and is not leaving it. */
    const bumps = (k: number, x: number, y: number, size: number): boolean => {
      const d = Math.hypot(b.x[k]! - x, b.y[k]! - y);
      return d < r + size && d < Math.hypot(b.x[k - 1]! - x, b.y[k - 1]! - y);
    };
    // What it shoves along may be stopped, and then so is it.
    let far = b.n;
    const carried = new Set<Body>();
    const carry = (k: number, o: Body): void => {
      const { x, y } = placeOf(s, o);
      if (far < b.n || carried.has(o) || !bumps(k, x, y, sizeOf(o))) return;
      carried.add(o);
      slide(s, o, b.h[k]!, (b.n - k) * b.ds, { crash: 1, pile: 0, me: bite(s, { hit: kind.plow! }) }, ev, { at: r3(k / b.n), act, by: f.id });
      const to = placeOf(s, o);
      const went = Math.hypot(to.x - x, to.y - y);
      if (went < (b.n - k) * b.ds - 0.3) far = k + Math.floor(went / b.ds);
    };
    for (let k = 0; k <= far && f.hp > 0 && end < 0; k++) {
      const x = b.x[k]!;
      const y = b.y[k]!;
      const at = r3(k / b.n);
      for (const q of s.mines) if (!q.dead && f.hp > 0 && q.by !== f.id && Math.hypot(q.x - x, q.y - y) < r + 0.35) boom(s, q, f, ev, { at, act, by: q.mine ? "me" : (q.by ?? "") });
      for (const w of s.wakes) {
        if (met.has(w.id) || f.hp <= 0 || !inWake(w.p, x, y, r + K.WAKE * (w.wide ? 2 : 1))) continue;
        met.add(w.id);
        for (const l of w.lay) {
          const kit = kitOf(s, l.c);
          const looks = aimed.has(f.id);
          const m = looks ? K.AIMS : 1;
          const e: Stamp = { at, act, by: "me", card: l.c, wake: 1, ...(looks ? { aims: looks, m } : {}) };
          shoot(s, kit, l.w, f, { count: 0, helm: l.n, run: l.r }, m, ev, e);
          if ((kit.mute > 0 || kit.smoke) && f.hp > 0) hush(f, "all", ev, e);
          if ((kit.tar > 0 || kit.halt || kit.slick > 0) && !isHeavy(f)) end = k;
          slides = Math.max(slides, kit.slick);
        }
      }
      if (f.hp <= 0) end = k;
      if (end >= 0 || k === 0) continue;
      if (kind.plow) {
        for (const o of ["me" as const, ...s.foes.filter((q) => q !== f && q.hp > 0), ...s.blocks]) carry(k, o);
        continue;
      }
      if (kind.crushes) {
        for (const q of s.blocks.filter((o) => bumps(k, o.x, o.y, o.r))) {
          s.blocks = s.blocks.filter((o) => o !== q);
          const e: Stamp = { at, act };
          ev.push({ ...e, t: "crash", to: f.id, from: q.id, x: q.x, y: q.y }, { ...e, t: "dies", to: q.id, x: q.x, y: q.y });
          hurtFoe(s, f, kind.crushes, ev, { ...e, by: q.id, card: "crash" });
        }
        continue;
      }
      into = s.blocks.find((q) => q.id !== f.id && bumps(k, q.x, q.y, q.r)) ?? null;
      if (into !== null) end = k;
      if (!blind(kind) || end >= 0) continue;
      into = s.foes.find((o) => o !== f && o.hp > 0 && bumps(k, o.x, o.y, kindOf(o).r)) ?? (bumps(k, s.me.x, s.me.y, K.BODY) ? "me" : null);
      if (into !== null) end = k;
    }
    return { end: end < 0 && far < b.n ? far : end, into, slides };
  }
  /** How many times as hard drivers hit each other. */
  const feud = (s: Fight): number => Math.max(1, best(s, "feud"));
  /** A driver honks at you from a place, unless smoke or another ship is in between: whether you were hit. */
  function honkedAt(s: Fight, f: Foe, x: number, y: number, hit: number, ev: Ev[], e: Stamp): boolean {
    const wall = between(s, x, y, s.me.x, s.me.y, f);
    if (hidden(s, x, y, s.me.x, s.me.y)) ev.push({ ...e, t: "smoked" });
    else if (wall) {
      ev.push({ ...e, t: "cover", to: wall.id, from: "me" });
      hurtFoe(s, wall, hit * feud(s), ev, e);
    } else {
      hurtMe(s, hit, x, y, ev, e, f);
      return true;
    }
    return false;
  }
  function driveFoe(s: Fight, f: Foe, b: Drive, ev: Ev[], act: number): void {
    const k = kindOf(f);
    const { end, into, slides } = meets(s, f, b, ev, act);
    const last = end < 0 ? b.n : end;
    ev.push({ t: "sail", id: f.id, path: pathOf(b, last), of: b.n, act, at: 0 });
    f.x = r3(b.x[last]!);
    f.y = r3(b.y[last]!);
    f.h = r3(norm(b.h[last]! / RAD));
    if (f.hp <= 0) {
      const wreck = s.blocks.find((q) => q.id === f.id);
      if (wreck) Object.assign(wreck, { x: f.x, y: f.y, h: f.h });
      return;
    }
    if (s.turn % K.SIGN === 0) hurtFoe(s, f, Math.round(last * b.ds) * rule(s, "sign"), ev, { at: r3(last / b.n), act, by: "me", card: "sign" });
    if (f.hp <= 0) return;
    if (slides > 0) shove(s, f, b.h[last]!, slides, { crash: 1, pile: 0 }, ev, { at: r3(last / b.n), act, by: "me", wake: 1 });
    if (f.hp <= 0) return;
    // What is left of its way is what a crash costs it.
    const stops = (e: Stamp): void => {
      hurtFoe(s, f, K.CRASH * Math.floor((b.n - last) * b.ds), ev, { ...e, card: "crash" });
      ignite(s, into !== null && isFoe(into) ? [f, into] : [f], ev, e);
    };
    const blame = feud(s);
    const others = s.foes.filter((o) => o !== f && !(k.chain && kindOf(o).chain));
    if (into === "me" || (into !== null && isFoe(into))) {
      const { x, y } = placeOf(s, into);
      const touch = k.guns.find((u) => u.side === "touch");
      const e: Stamp = { at: r3(last / b.n), by: f.id, act, ...(touch ? { side: "touch" as const } : { card: "crash" }) };
      ev.push({ ...e, t: "crash", to: idOf(into), from: f.id, x: r3((f.x + x) / 2), y: r3((f.y + y) / 2) });
      seen(s, e);
      const hit = touch ? bite(s, touch) : K.CRASH * Math.floor((b.n - last) * b.ds);
      if (into === "me") hurtMe(s, hit, f.x, f.y, ev, e, f);
      else hurtFoe(s, into, hit * blame, ev, e);
      stops({ at: r3(last / b.n), act, by: idOf(into) });
      if (f.hp <= 0) return;
    }
    if (!k.plow) for (const u of bearing(f, k)) {
      const hit = bite(s, u);
      const far = u.reach ?? 0;
      const e = (step: number): Stamp => ({ at: r3(step / b.n), by: f.id, side: u.side as Side, act });
      if (u.side === "touch") {
        if (blind(k)) continue;
        for (let i = 1; i <= last; i++) if (Math.hypot(b.x[i]! - s.me.x, b.y[i]! - s.me.y) < k.r + K.BODY) {
          hurtMe(s, hit, b.x[i - 1]!, b.y[i - 1]!, ev, e(i), f);
          if (k.takes && f.hp > 0) take(s, f, ev, e(i));
          break;
        }
        for (const o of others) for (let i = 1; i <= last && o.hp > 0; i++) if (Math.hypot(b.x[i]! - o.x, b.y[i]! - o.y) < k.r + kindOf(o).r) { hurtFoe(s, o, hit * blame, ev, e(i)); break; }
        continue;
      }
      if (u.side === "round") {
        if (Math.hypot(f.x - s.me.x, f.y - s.me.y) - K.BODY <= far) honkedAt(s, f, f.x, f.y, hit, ev, e(last));
        if (f.hp <= 0) return;
        for (const o of others) if (o.hp > 0 && Math.hypot(f.x - o.x, f.y - o.y) - kindOf(o).r <= far && !hidden(s, f.x, f.y, o.x, o.y)) hurtFoe(s, between(s, f.x, f.y, o.x, o.y, o) ?? o, hit * blame, ev, e(last));
        continue;
      }
      if (u.side === "bow" || u.side === "stern") {
        const h = b.h[last]! + LOOKS[u.side];
        let shot = false;
        if (ahead(f.x, f.y, h, s.me.x, s.me.y, K.BODY, far) > 0) shot = honkedAt(s, f, f.x, f.y, hit, ev, e(b.n));
        if (shot && k.brakes) {
          [s.me.len, s.me.slow] = [K.SLOW, s.turn + 1];
          ev.push({ ...e(b.n), t: "stop", to: "me" });
        }
        if (f.hp <= 0) return;
        for (const o of others) if (o.hp > 0 && ahead(f.x, f.y, h, o.x, o.y, kindOf(o).r, far) > 0 && !hidden(s, f.x, f.y, o.x, o.y)) { hurtFoe(s, between(s, f.x, f.y, o.x, o.y, o) ?? o, hit * blame, ev, e(b.n)); shot = true; }
        if (!shot) ev.push({ ...e(b.n), t: "miss" });
        continue;
      }
      const want = u.side === "port" ? 0 : 1;
      const mine = abeam(b, s.me.x, s.me.y, last);
      if (mine >= 0 && beside.side === want && beside.gap - K.BODY <= far) honkedAt(s, f, b.x[mine]!, b.y[mine]!, hit, ev, e(mine));
      if (f.hp <= 0) return;
      for (const o of others) {
        const i = o.hp > 0 ? abeam(b, o.x, o.y, last) : -1;
        if (i >= 0 && beside.side === want && beside.gap - kindOf(o).r <= far && !hidden(s, b.x[i]!, b.y[i]!, o.x, o.y)) hurtFoe(s, between(s, b.x[i]!, b.y[i]!, o.x, o.y, o) ?? o, hit * blame, ev, e(i));
      }
    }
    if (into !== null && into !== "me" && !isFoe(into)) {
      const e: Stamp = { at: r3(last / b.n), act };
      ev.push({ ...e, t: "crash", to: f.id, from: into.id, x: r3((f.x + into.x) / 2), y: r3((f.y + into.y) / 2) });
      seen(s, e);
      stops({ ...e, by: into.id });
      ignite(s, [f], ev, e);
      if (f.hp <= 0) return;
    }
    if (k.mines && last > 3) for (const share of [0.35, 0.8]) {
      const i = Math.round(share * last);
      const x = r3(b.x[i]!);
      const y = r3(b.y[i]!);
      if (Math.hypot(x - s.me.x, y - s.me.y) <= 1.3) continue;
      s.mines.push({ x, y, hit: bite(s, { hit: k.mines }), by: f.id });
      ev.push({ t: "mine", x, y, by: f.id, at: share, act });
    }
    if (f.has !== undefined && rim(f.x, f.y) > 0.9) {
      s.foes = s.foes.filter((o) => o !== f);
      s.out.push(f.has);
      ev.push({ t: "leaves", to: f.id, at: 1, act, card: f.has, done: true });
      return;
    }
    // What falls off lies behind it, where it can be driven around, shoved, or run over by the next who comes.
    if (k.sheds) for (const back of [k.r + 1.2, k.r + 3.8]) {
      const i = last - Math.ceil(back / b.ds);
      if (i < 0 || s.blocks.length >= 7) continue;
      const [x, y] = [r3(b.x[i]!), r3(b.y[i]!)];
      if (rim(x, y) > 0.9 || Math.hypot(x - s.me.x, y - s.me.y) < 1.6 || s.blocks.some((q) => Math.hypot(x - q.x, y - q.y) < 1.5)) continue;
      const kind = k.sheds[s.n % k.sheds.length]!;
      const q: Block = { id: `b${s.n++}`, kind, r: 0.7, x, y, h: (s.n * 67) % 360 };
      s.blocks.push(q);
      ev.push({ t: "falls", to: q.id, card: kind, x, y, h: q.h, at: r3(Math.min(1, (i + 4) / b.n)), act });
    }
    // Off one end of the road, and in at the other; the last one left has no reason to come back.
    if (k.lanes && last === b.n && rim(f.x, f.y) > 0.99) {
      s.foes = s.foes.filter((o) => o !== f);
      const last = k.away || s.foes.length + s.due.length === 0;
      if (!last) s.due = [...s.due, { ...f, x: r3(-f.x * 0.96), y: r3(f.y * 0.96), turn: s.turn + 1 }];
      ev.push({ t: "leaves", to: f.id, at: 1, act, done: last });
    }
  }

  const over = (s: Fight): "won" | "lost" | null => (s.hp <= 0 ? "lost" : s.foes.length === 0 && s.due.length === 0 ? "won" : null);

  /** The last driver left gives up with a third of its hull: the end of a fight is a pass, not a chase. */
  function settle(s: Fight, ev: Ev[], act: number): boolean {
    s.foes = s.foes.filter((f) => f.hp > 0);
    // What was towed stays behind when the front of it is wrecked.
    if (!s.foes.some((f) => kindOf(f).chain && !kindOf(f).load)) s.foes = s.foes.filter((f) => !kindOf(f).load || (ev.push({ t: "yields", to: f.id, at: 1, by: "me", act }), false));
    s.mines = s.mines.filter((m) => !m.dead);
    const [f, more] = [...s.foes, ...s.due];
    if (s.hp > 0 && f && !more && !kindOf(f).boss && f.hp * 3 <= f.max) {
      ev.push({ t: "yields", to: f.id, at: 1, by: "me", act });
      [s.foes, s.due] = [[], []];
    }
    return over(s) !== null;
  }

  function endTurn(s: Fight, ev: Ev[]): void {
    for (const uid of s.hand) if (!steers(s, uid)) {
      const c = s.cards[uid] as CardInDeck;
      for (const u of tongue.face(c.id, c.level).does) if (u.v === "leak") { s.hp = Math.max(0, s.hp - (u["n"] as number)); ev.push({ t: "hurt", at: 0, by: "me", card: uid, dmg: u["n"] as number, stopped: 0, hp: s.hp }); }
    }
    if (over(s) !== null) return;
    aimed = aims(s);
    lit = [];
    driveMe(s, ev);
    blow(s, ev, 0);
    if (settle(s, ev, 0)) return;
    const chain = s.foes.filter((f) => kindOf(f).chain);
    let act = 0;
    for (const f of [...s.foes]) {
      if (f.hp <= 0 || s.hp <= 0) continue;
      const part = chain.indexOf(f);
      if (part <= 0) act++;
      if (f.burn > 0) {
        const n = f.burn;
        hurtFoe(s, f, n, ev, { at: 0, by: "fire", card: "fire", act });
        f.burn = Math.max(0, f.burn - 1);
        blow(s, ev, act);
      }
      if (part === 0) tow(course(HERS, f, f.plan), chain);
      if (f.hp <= 0) continue;
      // It goes where you are now, unless something stopped it.
      if (f.tar !== s.turn + 1 && f.halted !== s.turn) f.plan = tail(s, f, s.me.x, s.me.y);
      f.len = Math.max(kindOf(f).run[0], f.plan.len);
      driveFoe(s, f, part >= 0 ? PARTS[part]! : course(HERS, f, f.plan), ev, act);
      blow(s, ev, act);
    }
    if (settle(s, ev, act)) return;
    if (s.item.done === "open" && (s.turn >= s.item.last || (s.item.kind === "pass" && ![...s.foes, ...s.due].some((f) => f.id === s.item.who)))) {
      s.item.done = "no";
      ev.push({ t: "test", id: s.item.kind, done: false, at: 1, act });
    }
    turnInto(s, ev, act);
    nextTurn(s);
  }

  /** What is something else when little enough of it is left, is so from the next turn on, so that every course shown holds. */
  function turnInto(s: Fight, ev: Ev[], act: number): void {
    s.due = s.due.map((d) => ({ ...d }));
    for (const f of [...s.foes, ...s.due]) for (let { next } = kindOf(f); next && f.hp <= f.max * next.at; { next } = kindOf(f)) {
      f.kind = next.kind;
      ev.push({ t: "turns", to: f.id, card: next.kind, at: 1, act });
      if (next.with) s.foes.push({ ...driver(s, next.with, f.x, f.y, 0), len: 7 });
    }
  }

  function nextTurn(s: Fight): void {
    if (!SIDES.some((side) => s.ports[side].some((l) => kitOf(s, l.c).keep > 0))) s.wakes = s.wakes.flatMap((w) => { const lay = w.lay.filter((l) => kitOf(s, l.c).lasts); return lay.length > 0 ? [{ ...w, lay }] : []; });
    for (const side of SIDES) for (const l of s.ports[side]) {
      const k = kitOf(s, l.c);
      l.old = 1;
      if (k.wait > 0) l.w = (l.w ?? 0) + 1;
      if (k.grow > 0 && l.g !== undefined) l.g += k.grow;
    }
    s.turn++;
    if (s.foes.length === 0) {
      const soon = Math.min(...s.due.map((d) => d.turn));
      s.due = s.due.map((d) => (d.turn === soon ? { ...d, turn: s.turn } : d));
    }
    for (const f of s.foes) if (kindOf(f).parks) f.open = f.open === 1 ? 0 : 1;
    for (const d of s.due) if (d.turn <= s.turn) enter(s, d);
    s.due = s.due.filter((d) => d.turn > s.turn);
    s.drill -= s.fade;
    s.fade = 0;
    s.helm = { turn: 0, thrust: s.gas, n: 0, skid: 0, back: 0, went: [] };
    s.gas = 0;
    s.plan = { len: s.me.len, turn: 0, swing: 0 };
    if (s.holds === undefined) {
      s.gone.push(...s.hand);
      s.hand = [];
    }
    delete s.holds;
    deal(s, (s.rules["hand"] ?? 5) + s.more);
    s.more = 0;
    moment(s, "turnBegun");
    choose(s);
  }
  /** A late driver takes its place at the rim, or the nearest one that is free. */
  function enter(s: Fight, { turn: _turn, ...late }: Due): void {
    const f: Foe = { ...late, plan: { ...late.plan } };
    const from = Math.atan2(f.y / K.B, f.x / K.A);
    for (let i = 1; i < 24 && [s.me, ...s.foes, ...s.blocks].some((o) => Math.hypot(o.x - f.x, o.y - f.y) < kindOf(f).r + 1.5); i++) {
      const a = from + (i % 2 === 1 ? 1 : -1) * i * 0.08;
      f.x = r3(Math.cos(a) * K.A * 0.96);
      f.y = r3(Math.sin(a) * K.B * 0.96);
    }
    s.foes.push(f);
  }

  // -------------------------------------------------------------------------
  // Beginning, acting, foretelling.

  /** The ship as the worth of things is reckoned for it. */
  const lookOf = (s: Fight) => ({ act: s.act, acts: book.acts.length, health: s.hp, healthMax: s.max, gold: 0, deck: Object.values(s.cards), artifacts: s.arts });
  /** What is on the clipboard, for so many turns after `since`. */
  function clip(s: Fight, rank: Rank, since: number): Item {
    const look = lookOf(s);
    const from = <T>(xs: readonly T[]): T => xs[Math.floor(rand(s) * xs.length)] as T;
    const pay = from(book.clipboard.pays[rank].filter((p) => tongue.worth(p, look) >= 1));
    const rest = { last: since + book.clipboard.last[rank], pay, worth: tongue.worth(pay, look), done: "open" as const };
    // Only a driver with guns on its sides is a price to pass door to door.
    const whom = s.foes.filter((f) => !kindOf(f).chain && kindOf(f).guns.some((u) => u.side === "port"));
    const kind = from(["spot", "cones", "line", ...(whom.length > 0 ? ["pass" as const] : [])] as const);
    const them = from(whom);
    if (kind === "pass" && them) return { kind, x: 0, y: 0, h: 0, who: them.id, driver: them.kind, side: rand(s) < 0.5 ? "port" : "starboard", ...rest };
    const share = ([lo, hi]: readonly [number, number]): number => lo + rand(s) * (hi - lo);
    return { kind, x: r3(share(K.ITEM.x) * K.A), y: r3(share(K.ITEM.y) * K.B), h: Math.floor(rand(s) * 5) * 30 - 60, ...rest };
  }

  function driver(s: Fight, kind: string, x: number, y: number, h: number): Foe {
    const k = kinds[kind] as Kind;
    const hull = Math.round(k.hull * (book.acts[s.act - 1]?.hull ?? 1));
    return { id: `f${s.n++}`, kind, x: r3(x), y: r3(y), h: norm(h), len: k.chain ? 4.5 : k.run[0] + 1, hp: hull, max: hull, burn: 0, plan: { len: 0, turn: 0 }, mute: 0, open: k.parks ? 0 : 1 };
  }

  function start(setup: FightSetup<Begin>): Fight {
    const group = book.groups[setup.group];
    const tough = book.acts[setup.act - 1]?.hull ?? 1;
    const s: Fight = {
      fight: setup.group, act: setup.act, turn: 1, rng: (Math.imul(setup.seed, 2654435761) ^ 0x51ed27) | 0, hp: setup.health, max: setup.healthMax,
      me: { x: -7, y: 0, h: 0, len: 5 }, plan: { len: 5, turn: 0, swing: 0 }, helm: { turn: 0, thrust: 0, n: 0, skid: 0, back: 0, went: [] },
      ports: { port: [], starboard: [], bow: [], stern: [] }, drill: 0, pile: 0, fade: 0, wrecks: 0, passes: 0, saved: 0, top: K.TOP, gas: 0, more: 0, skin: 0,
      cards: Object.fromEntries(setup.deck.map((c) => [c.uid, { ...c }])), draw: [], hand: [], gone: [], out: [],
      arts: setup.artifacts.map((h) => h.id), artifacts: setup.artifacts.map((h) => ({ ...h, counts: { ...h.counts } })), rules: { ...setup.rules },
      foes: [], due: [], wakes: [], mines: [], blocks: [], item: { kind: "spot", x: 0, y: 0, h: 0, last: 0, pay: [], worth: 0, done: "no" }, n: 0, foesMax: 0, earned: [],
    };
    const mirror = rand(s) < 0.5 ? -1 : 1;
    setup.foes.forEach((kind, i) => {
      const k = kinds[kind] as Kind;
      const [x, y, h, turn] = group?.at[i] ?? [3 + (i % 3) * 3, (i % 2 === 0 ? 1 : -1) * (1.5 + i), 180];
      // The parts of a long ship keep their distance; everybody else stands about where they should.
      const [dx, dy] = k.chain || turn ? [0, 0] : [rand(s) - 0.5, rand(s) - 0.5];
      const f = driver(s, kind, x + dx, (y + dy) * mirror, h * mirror);
      if (turn) s.due.push({ ...f, turn });
      else s.foes.push(f);
    });
    s.draw = shuffled(s, setup.deck.map((c) => c.uid));
    s.item = clip(s, group?.rank ?? "fight", 0);
    deal(s, s.rules["hand"] ?? 5);
    moment(s, "fightBegun");
    moment(s, "turnBegun");
    begin(s, setup.begins ?? [], { kind: kindOf, driver: (kind, x, y, h) => driver(s, kind, x, y, h), enter, plot: choose });
    return { ...s, foesMax: [...s.foes, ...s.due].reduce((n, f) => n + f.max, 0) };
  }

  const loads = (a: readonly Load[]): Load[] => a.map((l) => ({ ...l }));
  const copy = (s: Fight): Fight => ({
    ...s, me: { ...s.me }, plan: { ...s.plan }, helm: { ...s.helm, went: [...s.helm.went] },
    ports: { port: loads(s.ports.port), starboard: loads(s.ports.starboard), bow: loads(s.ports.bow), stern: loads(s.ports.stern) },
    draw: [...s.draw], hand: [...s.hand], gone: [...s.gone], out: [...s.out], artifacts: s.artifacts.map((h) => ({ ...h, counts: { ...h.counts } })),
    foes: s.foes.map((f) => ({ ...f, plan: { ...f.plan } })), wakes: [...s.wakes], mines: [...s.mines], blocks: s.blocks.map((q) => ({ ...q })), item: { ...s.item }, earned: [...s.earned],
  });

  const nameOf = (s: Fight, uid: string): string => { const c = s.cards[uid] as CardInDeck; return tongue.name(c.id); };
  const END: Act = { key: "end", kind: "end", moves: false, text: "end" };

  /** The act a key names, any course the wheel allows among them; null when it cannot be done. */
  function read(s: Fight, key: string): Act | null {
    if (over(s) !== null) return null;
    const [what = "", a = "", c = ""] = key.split(":");
    if (key === "end") return END;
    if (what === "sail") {
      const [len, turn] = [Number(a), Number(c)];
      if (a === "" || c === "" || !Number.isFinite(len) || !Number.isFinite(turn)) return null;
      const to = clamp(s, len, turn);
      return to.len === len && to.turn === turn ? { key, kind: "move", moves: true, len, turn, text: key } : null;
    }
    if (what === "swing") {
      const w = Number(a);
      return s.helm.skid === 1 && a !== "" && Math.abs(w) <= 180 && steer(w, 5) === w ? { key, kind: "move", moves: true, swing: w, text: key } : null;
    }
    if (what === "load") return s.hand.includes(a) && (SIDES as readonly string[]).includes(c) && fits(s, a, c as Side) ? { key, kind: "card", moves: false, card: a, side: c as Side, text: nameOf(s, a) } : null;
    if (what === "helm") return s.hand.includes(a) && steers(s, a) ? { key, kind: "helm", moves: true, card: a, text: nameOf(s, a) } : null;
    if (what === "unload" && (SIDES as readonly string[]).includes(a)) {
      const l = /^\d+$/.test(c) ? s.ports[a as Side][Number(c)] : undefined;
      return l?.old ? { key, kind: "helm", moves: true, card: l.c, from: a as Side, i: Number(c), text: nameOf(s, l.c) } : null;
    }
    return null;
  }

  /** Everything the hand can do, and a fair sample of courses. Of cards that are the same, one stands for all. */
  function legal(s: Fight): Act[] {
    if (over(s) !== null) return [];
    const keys = new Set<string>();
    const r = reach(s);
    const wide = r.hi - r.lo;
    const lens = wide > 5 ? [r.lo, r.lo + wide / 3, r.lo + (wide * 2) / 3, r.hi] : wide > 0 ? [r.lo, r.lo + wide / 2, r.hi] : [r.lo];
    for (const l of lens) {
      const m = most(s, l);
      for (const q of m > 75 ? [0, 0.3, -0.3, 0.6, -0.6, 1, -1] : [0, 0.5, -0.5, 1, -1]) {
        const c = clamp(s, l, q * m);
        // No minus nought: a key is written one way.
        if (c.len !== s.plan.len || c.turn !== s.plan.turn) keys.add(`sail:${c.len}:${c.turn + 0}`);
      }
    }
    // The course a hand would draw to the examiner's item.
    if (s.item.done === "open" && s.item.kind !== "pass") {
      const to = goal(s, s.item);
      const way = bendTo(s.me, to.x, to.y);
      const c = clamp(s, way.len, way.turn);
      if (doneBy(s.item, drive(TRY, s.me.x, s.me.y, s.me.h, c.len, c.turn), TRY.n)) keys.add(`sail:${c.len}:${c.turn + 0}`);
    }
    if (s.helm.skid === 1) for (const w of [-135, -90, -45, 0, 45, 90, 135]) if (w !== s.plan.swing) keys.add(`swing:${w}`);
    const same = new Set<string>();
    for (const uid of s.hand) {
      const c = s.cards[uid] as CardInDeck;
      const kind = `${c.id}+${c.level}`;
      if (same.has(kind)) continue;
      same.add(kind);
      for (const side of SIDES) keys.add(`load:${uid}:${side}`);
      keys.add(`helm:${uid}`);
    }
    for (const side of SIDES) s.ports[side].forEach((_, i) => keys.add(`unload:${side}:${i}`));
    return [END, ...[...keys].flatMap((key) => read(s, key) ?? [])];
  }

  function step(from: Fight, act: Act): { state: Fight; events: Ev[]; reveals: boolean } {
    const s = copy(from);
    const events: Ev[] = [];
    if (act.kind === "end") {
      endTurn(s, events);
      return { state: s, events, reveals: true };
    }
    if (act.kind === "move") {
      if (act.swing !== undefined) s.plan.swing = act.swing;
      if (act.len !== undefined && act.turn !== undefined) Object.assign(s.plan, clamp(s, act.len, act.turn));
      follow(s);
      return { state: s, events, reveals: false };
    }
    const kit = kitOf(s, act.card);
    if (act.kind === "helm" && act.from !== undefined) s.ports[act.from].splice(act.i as number, 1);
    else s.hand.splice(s.hand.indexOf(act.card), 1);
    if (act.kind === "card") {
      s.ports[act.side].push(kit.guard > 0 ? { c: act.card, g: kit.guard } : { c: act.card });
      return { state: s, events, reveals: false };
    }
    s.helm[kit.wheel]++;
    s.helm.n++;
    s.helm.went.push(act.card);
    discard(s, act.card);
    const held = s.hand.length;
    if (kit.helm.length > 0) tongue.run(hands(s), kit.helm);
    // The wheel may now go less far than the course that was drawn.
    Object.assign(s.plan, clamp(s, s.plan.len, s.plan.turn));
    follow(s);
    if (s.helm.n === 1 && rule(s, "bell") > 0) deal(s, rule(s, "bell"));
    if (s.hand.length > held) events.push({ t: "draw", n: s.hand.length - held });
    // A die that rolled has shown something, a card that came as well.
    return { state: s, events, reveals: s.hand.length > held || s.rng !== from.rng };
  }

  function forecast(s: Fight): Forecast {
    const { state: next, events } = step(s, END);
    return {
      health: next.hp, over: over(next), events, next, me: { ...next.me },
      foes: s.foes.map((f) => {
        const g = next.foes.find((o) => o.id === f.id);
        if (g) return { id: f.id, health: g.hp, x: g.x, y: g.y, heading: g.h };
        return { id: f.id, health: 0, ...(events.some((e) => e.t === "yields" && e.to === f.id) ? { yields: true as const } : {}), x: f.x, y: f.y, heading: f.h };
      }),
    };
  }

  /** The same fight with everything the player cannot see dealt again. */
  function guess(s: Fight, seed: number): Fight {
    const g = copy(s);
    g.rng = (Math.imul(seed + 1, 2654435761) ^ 0x1234567) | 0;
    g.draw = shuffled(g, [...g.draw].sort());
    return g;
  }
  /** What the player may see: all of it but the order of the draw pile and the dice. */
  const see = (s: Fight): Fight => ({ ...s, rng: 0, draw: [...s.draw].sort() });

  /** What waits to be paid when the fight is won, in points of hull. */
  const owed = (s: Fight): number => (s.earned.length === 0 ? 0 : tongue.worth(s.earned, lookOf(s)));

  return { K, owed, aims, landing, honksFrom, close, punch, room, used, fits, steers, reach, most, clamp, track, wayOf, endOf, drift, sideOf, kitOf, kindOf, bite, start, legal, read, step, forecast, over, guess, see, copy, plot: choose };
}

export type FightRules = ReturnType<typeof rulesOf>;
export type { Use };
