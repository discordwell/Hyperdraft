// Where each number and each thing that can be pressed stands on the page, as the animals move (live.ts puts them there
// every frame) or at rest (the page's first frame, and a page with no stage). All in the stage's units.

import type { FigureId, Rect } from "../../../../packages/shell/src/game.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import type { GlyphName } from "../shape.tsx";
import { FIG } from "../shape.tsx";
import type { Board, Fish } from "./board.ts";
import type { Measure, Pt, Way } from "./measure.ts";
import { along, clamp, lerp, letter, lifeBox, lifeLeft, plateH, plateWide, rowFoot, smooth, stagesAt } from "./measure.ts";
import type { Rest } from "./stand.ts";
import { placeOn, small } from "./saddle.ts";
import type { Tip } from "./cast.ts";
import { jawsOf } from "./boss.ts";
import type { RingAt } from "./holdfast.ts";
import { MIDDLE, ringAt } from "./holdfast.ts";
import { bellyOf, tipOf } from "./skin-own.ts";
import type { LaneWay } from "./stand.ts";
import { swiftPins, swiftWays } from "./swift.ts";
import { TIRED, atItsSide, byHunter, den, fishScale, fishSize, hunterSize, hunterTag, isUnder, kinSize, clearOn, roomy, saysAt, seenOf, struckAt } from "./stand.ts";
import type { LaneNow, Scene } from "./scene.ts";

export type Pin = Pt & { readonly rot?: number; readonly fade?: number; readonly z?: number };
/** A figure as its number needs to know it. */
type Body = Pt & { readonly w: number; readonly h: number; readonly beside: number; readonly fade: number; readonly up: number; /** It is a guest still on a back: its numbers are its host's. */ readonly rides?: boolean };

/** The number of a squeeze stands on the front of the ring that makes it. */
const numberAt = (at: RingAt): Pt => ({ x: at.x, y: at.y + at.r * at.deep + 4 });
/** Where Auntie Glim's lamp hangs, before she is first drawn. */
const lampAt = (h: Body): Pt => ({ x: h.x - h.w * 0.36, y: h.y - h.h * 0.36 });

/**
 * Whether the numbers of one of hers that guards at `at` would lie over Maren's face, beside it: they stand under it then. So
 * wide as they are with what this turn makes of them, or they would change places as the turn is played (a stranger's play,
 * 2026-12-23: "2/5 → 14/6" and the sword lay over her eyes).
 */
export function overHer(b: Pick<Board, "hunter">, m: Measure, f: Fish, at: Pt): boolean {
  const px = letter(m, 20, 13);
  const gets = b.hunter?.fate?.word === "sword" && b.hunter.fate.gives?.who === f.fig ? 7 + px * 2.6 : 0;
  const half = (plateWide(px, f.plate, f.then ?? f.plate) + gets) / 2 / m.k;
  const size = fishSize(f);
  const p = plateOf({ ...at, w: size.w * fishScale(f), h: size.h * fishScale(f), beside: 1, fade: 1, up: 0 }, true, m);
  return p.x - half < m.maren.x + 84 && p.x + half > m.maren.x - 20 && Math.abs(p.y - (m.maren.y - 55)) < 34 + plateH(m) / 2;
}

/** The numbers under a creature; beside it where bodies stand close; never out of the water. */
function plateOf(c: Body, hers: boolean, m: Measure): Pin {
  const size = letter(m, 20, 13) / m.k;
  const under = c.h * 0.5 + size * 0.42;
  const side = c.x + (hers ? -1 : 1) * (c.w * 0.5 + size * 1.15);
  const b = clamp(c.beside);
  return { x: lerp(c.x + (hers ? 0 : 6), side, b), y: Math.min(lerp(c.y + under, c.y, b), m.H - size * 0.73 - 3), fade: c.fade, z: c.up > 0.5 ? 1 : 0 };
}

/** Her fish's numbers over those of the food, where they would lie on them: a fish held low over the middle of it (a player by finger, 2026-12-28: "→ 4/4" lay on "2 → 0"). */
function overFood(p: Pin, m: Measure): Pin {
  const size = letter(m, 20, 13) / m.k, top = m.food.y + 19 - size * 1.5;
  return Math.abs(p.x - m.food.x) < size * 4.6 && p.y > top && p.y < m.food.y + 19 + size * 1.5 ? { ...p, y: top } : p;
}

function pins(b: Board, m: Measure, body: (id: FigureId) => Body | null, seat: (host: Fish, i: number) => Pt | null, run: (id: number, plates: readonly Pt[]) => Pt | null, tip: (h: Body) => Pt, belly: (h: Body) => Tip, lamp: (h: Body) => Pt, coil: (M: Body) => Pin): ReadonlyMap<string, Pin> {
  const out = new Map<string, Pin>();
  const each = (fig: FigureId, hers: boolean): void => {
    const c = body(fig);
    if (c === null) return;
    out.set(`fig:${fig}`, { x: c.x, y: c.y, fade: c.fade });
    const plate = hers ? overFood(plateOf(c, hers, m), m) : plateOf(c, hers, m);
    out.set(`plate:${fig}`, c.rides === true ? { ...plate, fade: 0 } : plate);
  };
  for (const f of b.fish) each(f.fig, true);
  for (const f of b.fish) f.riders.forEach((g, i) => {
    const p = seat(f, i);
    if (p !== null) out.set(`fig:${g.fig}`, p);
  });
  for (const k of b.kin) each(k.fig, false);
  if (b.hunter !== null) {
    const c = body(b.hunter.fig);
    if (c !== null) out.set(`fig:${b.hunter.fig}`, { x: c.x, y: c.y, fade: c.fade });
    // Of several bodies its own has its numbers on it, as each of the others has.
    // On a phone that is where its turns are counted, and it stands over them.
    if (c !== null && b.hunter.body !== null) {
      const turns = stagesAt(m);
      // As far right as its middle may stand for all of it to be on the page.
      const right = m.W * m.k - 5 - plateWide(letter(m, 20, 13), b.hunter.body.plate, b.hunter.body.then) / 2;
      out.set(`plate:${b.hunter.fig}`, { ...(m.phone ? { x: Math.min(turns.r - 52, right) / m.k, y: (turns.t - 12) / m.k } : { x: Math.min(c.x + c.w * 0.44, right / m.k), y: c.y + c.h * 0.36 }), fade: c.fade });
    }
    // On the lower wall of its belly, and over what is written of its life however full that hangs.
    if (c !== null && b.hunter.own?.count?.what === "toughness") {
      const q = belly(c);
      const life = lifeBox(m, { moves: true, doubt: false, marks: 0 });
      const over = (m.hunterBar.y * m.k - life.h / 2 - letter(m, 20, 13) * 0.7) / m.k;
      const wall = q.y + q.r * 0.92;
      // Swum out to strike, it takes its count along (played, 2026-12-28: that hung in the open water where its life ends).
      const away = clamp((Math.abs(q.x - m.hunterBar.x) - life.w / 2 / m.k) / 60);
      out.set("belly", { x: q.x, y: lerp(Math.min(wall, over), wall, away), fade: c.fade });
    }
    // By her lamp: how much more health puts it out.
    if (c !== null && b.hunter.own?.count?.what === "health to go") {
      const q = lamp(c);
      // On a phone her rule is written along the top of the water (stand.ts `folds`), and this under it.
      out.set("lamp", { x: q.x - 34, y: Math.max(m.phone ? (rowFoot(m) + 12) / m.k : 22, q.y + 2), fade: c.fade });
    }
    // Before whom he will eat, on the way his arm takes to it: what it puts on his strikes. Of his own, whose numbers stand
    // close by on that way, before its head instead, where its strike would have gone.
    if (c !== null && b.hunter.fate?.word === "smallest") for (const x of b.hunter.fate.meals) {
      const a = body(x.who);
      if (a === null) continue;
      if (!x.hers) {
        out.set(`meal:${x.who}`, { x: a.x - a.w * 0.5 - 28 / m.k, y: a.y + (m.phone ? 13 : 8) / m.k, fade: a.fade });
        continue;
      }
      const to = jawsOf({ ...c, f: -1 });
      const d = Math.hypot(to.x - a.x, to.y - a.y) || 1;
      const off = Math.min(d * 0.6, Math.max(a.w, a.h) * 0.62 + 40);
      out.set(`meal:${x.who}`, { ...overLife(b, m, { x: a.x + ((to.x - a.x) / d) * off, y: a.y + ((to.y - a.y) / d) * off }), fade: a.fade });
    }
    // On the way his arms take up from the whale: what the pieces in them put on his strikes for good.
    if (c !== null && b.hunter.fate?.word === "whale" && (b.hunter.eats?.gives ?? 0) > 0) {
      const to = jawsOf({ ...c, f: -1 });
      out.set("whale", { x: lerp(m.food.x, to.x, 0.42), y: lerp(m.food.y - 46, to.y, 0.42), fade: c.fade });
    }
    // Over the end of its tail, clear of the lines that leave it.
    if (c !== null && b.hunter.tail?.by === "tail") {
      const q = tip(c);
      out.set("tip", { x: q.x + 34, y: Math.max(20, q.y - 6), fade: c.fade });
    }
  }
  // Over the sleeve of each of hers that strikes, what it adds, clear of a plate that a phone writes beside it; and the squeeze on the ring round Maren's middle, before her.
  if (b.hunter?.fate?.word === "clasp") {
    for (const f of b.fish) {
      const a = f.strike === null || f.order.kind !== "s" ? null : body(f.fig);
      if (a !== null) out.set(`sleeve:${f.fig}`, { x: a.x + a.w * (m.phone ? 0.12 : -0.24), y: Math.max(15 / m.k, a.y - a.h * 0.5 - 12 / m.k), fade: a.fade });
    }
    const M = body("hero");
    if (M !== null) {
      const at = coil(M);
      out.set("squeeze", { ...at, fade: M.fade * (at.fade ?? 1) });
    }
  }
  // What he has taken goes with him where he goes for her, and is still while he only breathes.
  if (b.hunter?.fate?.word === "steals") {
    const c = body(b.hunter.fig);
    const home = den(b, m);
    if (c !== null) {
      const [x, y] = [c.x - home.x, c.y - home.y];
      const far = Math.max(0, 1 - 14 / (Math.hypot(x, y) || 1));
      out.set("loot", { x: x * far, y: y * far, fade: c.fade });
    }
  }
  const blocking = b.kin.flatMap((k) => (k.holds === null ? [] : (out.get(`plate:${k.fig}`) ?? [])));
  const sums = b.fish.flatMap((f) => {
    const p = f.strike === null ? null : run(f.id, blocking);
    return p === null ? [] : [{ f, p }];
  });
  for (const [id, p] of stacked(sums, m)) out.set(`run:${id}`, p);
  return out;
}

/**
 * The workings of her strikes, each under the one above it where they would lie on one another: they come together before the
 * hunter (a player, 2026-12-28: "2. 11 = 3 + 8 SHOAL" covered the upper half of the third).
 */
function stacked(sums: readonly { readonly f: Fish; readonly p: Pt }[], m: Measure): ReadonlyMap<number, Pt> {
  const px = letter(m, 16, 12) / m.k, high = px * 1.72;
  const half = (f: Fish): number => px * (1.9 + 2.3 * Math.max(0, f.parts.filter((x) => x.n !== 0).length - 1));
  // Two that breathe past one another keep their places.
  const down = sums.map((x, i) => ({ ...x, i })).sort((a, b) => (Math.abs(a.p.y - b.p.y) > px / 2 ? a.p.y - b.p.y : a.i - b.i));
  const set: { readonly f: Fish; readonly p: Pt }[] = [];
  for (const { f, p } of down) {
    const y = set.reduce((low, o) => (Math.abs(o.p.x - p.x) < half(o.f) + half(f) && low < o.p.y + high && low > o.p.y - high ? o.p.y + high : low), p.y);
    set.push({ f, p: { x: p.x, y } });
  }
  return new Map(set.map((x) => [x.f.id, x.p]));
}

/** Where the number of a strike stands on its way: at whoever throws it; and as it comes, before the head of it, until it meets one and is what it took. */
export function tagOf(b: Pick<Board, "hunter" | "lanes"> & Partial<Pick<Board, "kin">>, m: Measure, w: LaneWay, now: Pick<LaneNow, "came" | "stop" | "done"> | null = null): Pin {
  const base = byHunter(w.lane.ref) ? saysAt(b, m, w) : 34;
  const at = along(w.way, now === null ? base : Math.max(base, Math.min(now.came + 64, now.stop - 10)));
  return { x: at.x, y: at.y, fade: now !== null && (now.done || now.came >= now.stop) ? 0 : 1 };
}

/**
 * The numbers of the next turn's strikes. One of the kin that is not here yet comes in from the edge behind the hunter's
 * life and its words: its number stands in the hunter's own column, before them. Regression (the lead, 2026-12-24): a "2"
 * stood on "HIS PACK BITES WHOEVER BLED".
 * One that is here says it with its own numbers, as in this turn's strikes: a second 2 lay on each crab, and touched its "2/5" (a player, 2026-12-28).
 */
export function nextTags(b: Pick<Board, "hunter" | "next" | "kin">, here: ReadonlySet<number>, m: Measure, all: readonly LaneWay[]): ReadonlyMap<LaneWay, Pin> {
  const from = { hunter: b.hunter, lanes: b.next };
  const ways = all.filter((w) => !here.has(w.lane.foe) || tagged(b, w.lane));
  // His own stand where they will: before those of the kin that are here, whatever they do now.
  const tag = (w: LaneWay): Pin => ({ ...along(w.way, clearOn(from, m, w, hunterTag(from, m, w.lane), b.kin)), fade: 1 });
  const own = ways.filter((w) => byHunter(w.lane.ref)).map((w) => tag(w).x);
  const before = Math.min(m.hunterBar.x - 200, ...own);
  return new Map(ways.map((w) => {
    if (byHunter(w.lane.ref)) return [w, tag(w)];
    const pin = tagOf(from, m, w);
    if (here.has(w.lane.foe)) return [w, pin];
    let s = 0;
    while (s < w.way.len && along(w.way, s).x > before) s += 8;
    return [w, { ...pin, ...along(w.way, clearOn(from, m, w, s, b.kin)) }];
  }));
}

/** What the marks beside a strike's number are, the Dazzle that lies on it first. */
const FLAG: Readonly<Record<string, GlyphName>> = { through: "through", beckon: "beckon", gape: "gape", sword: "sword" };
export const marksOf = (lane: LaneWay["lane"]): readonly GlyphName[] => [...(lane.lit ? ["dazzled" as const] : []), ...lane.flags.flatMap((f) => FLAG[f.split(":")[0]!] ?? [])];
/** Whether a strike says its number on its way: the hunter's own, and what its kin's numbers do not say. */
export const tagged = (b: Pick<Board, "kin">, lane: LaneWay["lane"]): boolean => {
  const kin = b.kin.find((x) => x.uid === lane.foe);
  return byHunter(lane.ref) || lane.hidden || marksOf(lane).length > 0 || (kin !== undefined && kin.view.now.power !== lane.amount);
};

export function livePins(s: Scene): ReadonlyMap<string, Pin> {
  const lanes = [...s.lanes].map(([ref, l]) => [`lane:${ref}`, tagOf(s.board, s.m, l.way, l)] as const);
  const shields = [...s.shields].map(([id, x]) => [`shield:${id}`, { x: x.x, y: x.y, fade: x.lit }] as const);
  return new Map([...lanes, ...figurePins(s), ...swifts(s.swiftWays()), ...shields]);
}

const swifts = (ways: readonly (Way | null)[]): readonly (readonly [string, Pin])[] =>
  ways.flatMap((w, i) => {
    if (w === null) return [];
    const { n, back } = swiftPins(w);
    return [[`swift:${i}`, { x: n.x, y: n.y }] as const, [`back:${i}`, { x: back.x, y: back.y }] as const];
  });

function figurePins(s: Scene): ReadonlyMap<string, Pin> {
  return pins(
    s.board,
    s.m,
    (id) => {
      const a = s.actor(id);
      // Its numbers stand under it as big as it is drawn: on a phone one that waits is drawn bigger (stand.ts `roomy`).
      const wide = a !== undefined && s.m.phone && id.startsWith("f") ? Math.max(1, a.s) : 1;
      return a === undefined ? null : { x: a.x, y: a.y, w: a.w * wide, h: a.h * wide, beside: a.beside, // What is written by a hunter's body goes out as it falls.
        fade: a.gone || s.boss.pack.fed.has(a.id) || (a.end !== null && a.end.hers !== true) ? 0 : clamp(a.fade) * (1 - s.behind(a)), up: a.up, rides: a.on !== null || a.hangs !== null };
    },
    (f, i) => {
      const g = f.riders[i]!;
      const host = s.actor(f.fig);
      if (g.pale) return host === undefined ? null : placeOn(host, fishSize(g), i, f.riders.length, s.m);
      const a = s.actor(g.fig);
      return a === undefined ? null : { x: a.x, y: a.y, fade: a.gone ? 0 : clamp(a.fade) };
    },
    (id, plates) => {
      const r = s.runs.get(id);
      if (r !== undefined && r.way !== null && r.free) {
        // Of one that loses some of itself on its way, before the first that takes from it.
        const at = r.steps.length > 0 ? r.steps[0]!.s - 74 : r.way.len - 62;
        const q = along(r.way, at);
        // And before the numbers of whoever blocks close over that way, as on a phone.
        const h = plateH(s.m);
        const back = plates.reduce((most, p) => (Math.abs(q.x - p.x) >= h * 2.3 ? most : Math.max(most, (q.x - p.x + h * 2.3) * (1 - smooth(h, h * 1.4, Math.abs(q.y - p.y))))), 0);
        return back === 0 ? { x: q.x, y: q.y } : along(r.way, at - back);
      }
      const rope = [...s.ropes.values()].find((x) => x.fish === id && x.on);
      const k = rope === undefined ? undefined : s.actor(`e${rope.kin}`);
      const f = s.actor(`f${id}`);
      return k === undefined || f === undefined || rope === undefined ? null : { x: lerp(f.x + f.w * 0.5, k.x - k.w * 0.5, 0.5), y: lerp(f.y, k.y, 0.5) };
    },
    (h) => tipOf(s, h),
    (h) => bellyOf(s, h),
    (h) => s.tip ?? lampAt(h),
    // Once she has squeezed, what it took is over Maren: the number is gone, as a strike's is from its lane.
    (M) => ({ ...numberAt(ringAt(s, M, MIDDLE)), fade: s.board.lanes.some((l) => l.flags.includes("squeeze") && s.past.struck.has(l.ref)) ? 0 : 1 }),
  );
}

export function restPins(b: Board, m: Measure, rest: Rest, comes: ReadonlyMap<number, Pt> = new Map()): ReadonlyMap<string, Pin> {
  const beside = (id: FigureId): number => {
    const f = b.fish.find((x) => x.fig === id);
    if (f !== undefined) return (f.order.kind === "g" || f.pulled !== null) && b.lanes.length > 1 && !overHer(b, m, f, rest.figures.get(id) ?? m.maren) ? 1 : 0;
    const k = b.kin.find((x) => x.fig === id);
    return k !== undefined && k.holds === null && atItsSide(b, k) ? 1 : 0;
  };
  const swift = swifts(swiftWays(b, m, (fig) => rest.figures.get(fig) ?? null, comes));
  return new Map([...pins(
    b,
    m,
    (id) => {
      const p = rest.figures.get(id);
      return p === undefined ? null : { ...p, beside: beside(id), fade: 1, up: 0 };
    },
    (f, i) => {
      const p = rest.figures.get(f.fig);
      return p === undefined ? null : placeOn({ x: p.x, y: p.y, art: f.art, size: fishSize(f), s: p.w / fishSize(f).w, rot: f.tapped ? TIRED.nose : 0, f: 1 }, fishSize(f.riders[i]!), i, f.riders.length, m);
    },
    (id) => {
      const f = b.fish.find((x) => x.id === id);
      const c = f === undefined ? undefined : rest.figures.get(f.fig);
      const by = b.kin.find((k) => k.holds?.fish === id);
      const k = by === undefined ? undefined : rest.figures.get(by.fig);
      if (c === undefined) return null;
      const at = struckAt(b, m, 190);
      return k === undefined ? { x: at.x, y: lerp(c.y, at.y, 0.8) } : { x: lerp(c.x + c.w * 0.5, k.x - k.w * 0.5, 0.5), y: lerp(c.y, k.y, 0.5) };
    },
    (h) => tipOf({ tip: null }, h),
    (h) => bellyOf({ tip: null }, h),
    lampAt,
    (M) => ({ x: M.x + M.w * 0.02, y: M.y + M.h * 0.2 }),
  ), ...swift]);
}

/**
 * A number that would stand on Maren's life stands on its edge instead. Played, 2026-12-24: "+1 → 77" was read, for what
 * Carmine gains by the one at the bottom right lay on her 80.
 */
function overLife(b: Board, m: Measure, p: Pt): Pt {
  const box = lifeBox(m, { moves: true, doubt: b.doubt, marks: 0 });
  const left = lifeLeft(m, m.marenBar.x, box, true) / m.k;
  const tag = letter(m, 16, 11.5) / m.k;
  const [off, up] = [Math.abs(p.y - m.marenBar.y), box.h / 2 / m.k + tag * 0.9];
  return off >= up || p.x + tag * 1.7 < left || p.x - tag * 1.7 > left + box.w / m.k ? p : { x: p.x, y: m.marenBar.y - up };
}

/** What a finger or a pointer takes hold of each creature by, at rest, in px from the water's corner. */
export function boxesOf(b: Board, m: Measure, rest: Rest): ReadonlyMap<FigureId, Rect> {
  const at = restPins(b, m, rest);
  const out = new Map<FigureId, Rect>();
  const put = (fig: FigureId, size: { readonly w: number; readonly h: number }, least: { readonly w: number; readonly h: number }): void => {
    const p = at.get(`fig:${fig}`);
    const [w, h] = [Math.max(least.w, size.w * m.k), Math.max(least.h, size.h * m.k)];
    if (p !== undefined) out.set(fig, { x: p.x * m.k - w / 2, y: p.y * m.k - h / 2, w, h });
  };
  const tap = (px: number) => ({ w: px, h: px });
  if (b.hunter !== null) put(b.hunter.fig, { w: hunterSize(b).w * 0.9, h: hunterSize(b).h * 0.9 }, tap(0));
  // Of one that has dived what is still seen. Regression (the lead's film, 2026-12-23): a card held over the water lit the empty place 110 px over its back.
  if (b.hunter !== null && isUnder(b.hunter)) {
    const { x, y, w, h } = seenOf(b, m);
    const high = Math.max(h * m.k, m.phone ? PHONE.tap : 0);
    out.set(b.hunter.fig, { x: (x - w / 2) * m.k, y: (y + h / 2) * m.k - high, w: w * m.k, h: high });
  }
  // One that lies turned is as wide as it was high: what lights it round a held card, and takes the press, stands as it
  // does (Pelagic's screen, 2026-12-22: the rings lay flat across upright squid, over one another).
  for (const x of b.kin) put(x.fig, kinSize(x), tap(m.phone ? PHONE.tap : 34));
  for (const f of b.fish) {
    const wide = roomy(f, m);
    // A little more than a tap on a phone: a fish set to guard is small, and is picked up again (2026-12-22).
    put(f.fig, { w: fishSize(f).w * wide, h: fishSize(f).h * wide }, tap(m.phone ? PHONE.tap + 8 : 34));
    for (const g of f.riders) put(g.fig, { w: fishSize(g).w * small(m) * wide, h: fishSize(g).h * small(m) * wide }, { w: 26, h: 22 });
  }
  return out;
}

/** Where Maren, each of hers and of his kin is seen at rest, body and numbers, in px from the water's corner: what words said over the water keep clear of. */
export function seenAt(b: Board, m: Measure, rest: Rest): readonly Rect[] {
  const at = restPins(b, m, rest);
  const px = letter(m, 20, 13);
  const bodyOf = (fig: FigureId): Rect[] => {
    const c = rest.figures.get(fig);
    return c === undefined ? [] : [{ x: (c.x - c.w / 2) * m.k, y: (c.y - c.h / 2) * m.k, w: c.w * m.k, h: c.h * m.k }];
  };
  const hers = bodyOf(FIG.hero);
  return [...b.fish, ...b.kin].flatMap((c) => {
    const plate = at.get(`plate:${c.fig}`);
    const boxes = bodyOf(c.fig);
    if (plate !== undefined) {
      const [w, h] = [plateWide(px, c.plate, c.then ?? null), plateH(m) * m.k];
      boxes.push({ x: plate.x * m.k - w / 2, y: plate.y * m.k - h / 2, w, h });
    }
    return boxes;
  }).concat(hers);
}
