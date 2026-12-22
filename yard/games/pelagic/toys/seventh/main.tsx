// The toy: a seventh by hand. Her six stand in the order they would go. A card held over the water shows its animal pale
// in the place it will have, everyone behind it moved on by one, and the last of them off the end, at the edge of the heap
// with its food about to fall; let go, it swims in, does what it does, and the other sinks. The rule is rule.ts's, the
// times score.ts's, the drawings paint.ts's; here is only what is where.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { p as C } from "../../skin/palette.ts";
import { depthOf } from "../../skin/places.ts";
import type { Figure } from "../../client/board/cast.ts";
import { drawFlat } from "../../client/board/cast.ts";
import type { Measure, Pt } from "../../client/board/measure.ts";
import { along, clamp, lerp, smooth } from "../../client/board/measure.ts";
import { livePins } from "../../client/board/pins.ts";
import type { StrikeRef } from "../../client/shape.tsx";
import { DOOM, LOSS, crossed } from "../../client/board/skin-paint.ts";
import { eyeAt } from "../../client/board/size.ts";
import type { Actor, Scene } from "../../client/board/scene.ts";
import { fishSize } from "../../client/board/stand.ts";
import type { View } from "../base/board.ts";
import { viewOf } from "../base/board.ts";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { cardDef, faceOf } from "../base/cards.ts";
import type { Fight, Held, Run } from "../base/fight.ts";
import { canPlay, figOf } from "../base/fight.ts";
import { CARD } from "../base/hand.tsx";
import { Tag } from "../base/numbers.tsx";
import { mount } from "../base/page.tsx";
import type { Cue, G, Pose, Table, Toy, Way } from "../base/table.ts";
import { withOrder } from "../base/table.ts";
import { Read, reads } from "../ink/read.tsx";
import { opening, start } from "./fight.ts";
import { beads, cardBack, cardPlace, nest, ready, shape, snap, strikes, strikesW, track, words, wouldFall, wouldLie } from "./paint.ts";
import { OFF, arc, edgeAt, hangAt, lays, passAt, placeAt, wayOut } from "./places.ts";
import type { Flood, Flow, Seventh, Step } from "./rule.ts";
import { canRise, comes, ending, lineOf, overOf, play, riseOf } from "./rule.ts";
import { PASS, SWIM, goers, newcomers, passing, scoreOf } from "./score.ts";

type T = Table<Seventh>;
const backdrop = "bg.sparks.fight";
const act = depthOf(backdrop);
const FRY = fishSize({ art: "fry" });

/** A fry on its way through: in the table's own time. */
type Passer = { readonly n: number; readonly by: FigureId | null; readonly born: number; readonly edge: number };
type Snap = { readonly from: FigureId | null; readonly at: number; readonly secs: number };
/** What one of hers has dropped so far, and when it last did. */
type Fed = { n: number; at: number };
/** Whoever is on the way in from where it was let go, or from who brought it. */
type Entry = { readonly from: Pt; readonly at: number };

/** What is on the water now, beside the fight. */
const now = {
  /** The play that plays out, the fight before it, and the last of its steps that has happened. */
  run: null as Flood | null,
  before: null as Flow | null,
  step: -1,
  passers: [] as Passer[],
  snaps: [] as Snap[],
  fed: new Map<FigureId, Fed>(),
  hits: 0,
  sunk: 0,
  /** Where the card was let go, or is held. */
  at: { x: 760, y: 330 } as Pt,
  /** Whom the page has still to set at the start of its way in. */
  enters: new Map<number, FigureId | null>(),
  entries: new Map<FigureId, Entry>(),
  /** Who was there the last time. */
  seen: new Map<FigureId, Pt>(),
  did: null as T["did"],
  /** How plainly the held card's doings show. */
  show: 0,
  held: null as Flood | null,
  /** How plainly the place in her hand of one that can rise shows itself: it is there; it is meant; she is over it. */
  rise: { here: 0, lit: 0, on: 0 },
  /** Where that place was last. */
  riseAt: null as (Pt & { readonly s: number }) | null,
  /** Puts its card there, while it is shown. */
  comes: null as (() => void) | null,
  /** Who went back to her hand as the turn ended, by its card. */
  rose: new Set<number>(),
};

/** A play under way of the toy's own. */
const own = (t: T): boolean => t.playing?.own === true && now.run !== null;
/** What is being shown or played: its run, and the fight it starts from. */
const doing = (t: T): { readonly run: Flood; readonly before: Flow } | null => {
  if (own(t)) return { run: now.run!, before: now.before! };
  const run = t.held?.run as Flood | null | undefined;
  return run == null ? null : { run, before: t.fight };
};

// ---- the rule on the page --------------------------------------------------------------------------------------------

function over(t: T, card: Held, at: Pt): Way<Seventh> | null {
  now.at = t.measure === null ? at : clear(at, t.measure);
  if (!canPlay(t.fight as Fight, card)) return null;
  return { key: `play:${card.uid}`, word: cardDef(card.key).name, run: () => play(t.fight, card.uid) as unknown as Run<Seventh> };
}

/** How big a card is that she holds over the water, and where: never on the heap, whose numbers it would hide. */
const small = (m: Measure): number => (m.phone ? 0.6 : 0.64);
function clear(at: Pt, m: Measure): Pt {
  const [w, h] = [(CARD.w * small(m)) / 2 / m.k, (CARD.h * small(m)) / 2 / m.k];
  const c = { x: m.food.x, y: m.food.y - 40 };
  const [rx, ry] = [w + 96, h + 92];
  const d = Math.hypot((at.x - c.x) / rx, (at.y - c.y) / ry);
  const u = d < 1 ? 1 / Math.max(0.05, d) : 1;
  const y = d < 0.05 ? c.y - ry : c.y + (at.y - c.y) * u;
  return { x: clamp(c.x + (at.x - c.x) * u, w + 8, m.W - w - 8), y: Math.max(h + 8, Math.min(y, d < 1 && at.y > c.y ? c.y : Infinity)) };
}

/** Whom the fight has now, a play under way as its last step left it; those only passing left out. */
function standing(t: T): Flow {
  const d = doing(t);
  if (d === null) return t.playing?.key === "end" ? t.playing.from : t.fight;
  const by = passing(d.run);
  const f = own(t) ? (now.step < 0 ? d.before : d.run.steps[now.step]!.f) : d.run.f;
  return by.size === 0 ? f : { ...f, fish: f.fish.filter((x) => !by.has(x.id)) };
}
/** Hers in their line, by id: those on their way to her hand are out of it. */
const inLine = (f: Flow): readonly number[] => lineOf(f.fish.filter((x) => !f.x.rises.includes(x.id))).map((x) => x.id);

/** Asked for each place and each frame while one of hers is held, and answered once. */
const known = new WeakMap<Flow, Map<string, boolean>>();
/** A follower guards only where a strike will come, with it there. */
function may(f: Flow, id: number, o: { readonly kind: string; readonly guards?: StrikeRef }): boolean {
  if (o.kind !== "g") return true;
  const key = `${id}|${o.guards}`;
  const of = known.get(f) ?? new Map<string, boolean>();
  known.set(f, of);
  if (!of.has(key)) of.set(key, comes(withOrder(f, id, { kind: "g", guards: o.guards! }), o.guards!));
  return of.get(key)!;
}

/** The board of a moment: those only passing are drawn by hand, and a play under way is shown as its last step left it. */
function view(t: T, v: View, _f: Flow): View {
  const d = doing(t);
  if (t.homing !== null) v = viewOf(riseOf(t.fight, t.homing) as Fight, { end: ending as never });
  v = { ...v, board: { ...v.board, fish: v.board.fish.map((x) => (x.order.kind === "g" && !v.board.playing && v.board.lanes.find((l) => l.ref === x.order.guards)?.comes !== true ? { ...x, order: { kind: "w" } } : x)) } };
  if (d === null) return v;
  const by = passing(d.run);
  if (own(t)) {
    const f = now.step < 0 ? d.before : d.run.steps[now.step]!.f;
    const there = new Set(f.fish.map((x) => x.id));
    const gone = d.run.steps.slice(0, now.step + 1).flatMap((s) => (s.t === "sink" && !by.has(s.id) && !there.has(s.id) ? [...d.before.fish, ...d.run.passed].filter((x) => x.id === s.id) : []));
    v = viewOf(f as Fight, { playing: true, planning: true, passed: gone, lives: { maren: f.maren.hp, hunter: f.hunter.hp, food: f.food }, end: ending as never });
  }
  return { ...v, board: { ...v.board, fish: v.board.fish.filter((x) => !by.has(x.id)) } };
}

// ---- let go ----------------------------------------------------------------------------------------------------------

function playOut(t: T, _way: Way<Seventh>, from: Flow, run: Run<Seventh>): { readonly cues: Cue[]; readonly end: number } {
  const r = run as unknown as Flood;
  const { at, end: last, fast } = scoreOf(r.steps);
  const by = passing(r);
  const t0 = t.clock;
  Object.assign(now, { run: r, before: from, step: -1, passers: [], snaps: [], hits: 0, sunk: 0 });
  now.fed.clear();
  const cues: Cue[] = [];
  let n = 0;
  r.steps.forEach((s, i) => {
    const when = at[i]!;
    if (s.t === "join" && by.has(s.id)) {
      const edge = at[r.steps.findIndex((q) => q.t === "sink" && q.id === s.id)]!;
      now.passers.push({ n: n++, by: s.by === null ? null : figOf({ id: s.by }), born: t0 + Math.max(0, Math.min(when, edge - PASS.swim)), edge: t0 + edge });
    }
    if (s.t === "hit") {
      const secs = Math.min(0.28, 0.2 + when * 0.1);
      now.snaps.push({ from: s.by === null ? null : figOf({ id: s.by }), at: t0 + when - secs, secs });
      if (s.by !== null) cues.push({ at: Math.max(0, when - secs - 0.04), run: (q) => snaps(q, figOf({ id: s.by! }), s.turn < fast) });
    }
    cues.push({
      at: when,
      run: (q) => {
        now.step = i;
        t.playing!.lives = { maren: s.f.maren.hp, hunter: s.f.hunter.hp, food: s.f.food };
        happens(t, q, s, by);
        t.tell();
      },
    });
    if (s.t === "sink" && by.has(s.id)) cues.push({ at: when + PASS.fall * 0.8, run: (q) => q.shed(q.m.food.x - 40, q.m.food.y - 40, s.food) });
  });
  return { cues: cues.map((c, i) => ({ c, i })).sort((a, b) => a.c.at - b.c.at || a.i - b.i).map((x) => x.c), end: last + (r.f.over === null ? 0 : 0.9) };
}

function snaps(s: Scene, crab: FigureId, whole: boolean): void {
  const a = s.actor(crab);
  if (a === undefined || a.gone) return;
  if (whole) s.play({ beat: "attack", who: crab, at: [], hits: 1, swing: "bite", weight: "small" }, 0.12);
  else a.swell = 0.13;
}

function happens(t: T, s: Scene, d: Step, by: ReadonlySet<number>): void {
  const beat = (move: string, id: number, n = 0): void => s.play({ beat: "own", move, who: figOf({ id }), ms: 0, n }, 0.09);
  switch (d.t) {
    case "join": {
      if (by.has(d.id)) return;
      now.enters.set(d.id, d.by === null ? null : figOf({ id: d.by }));
      s.enterFrom = d.by === null ? now.at : (s.actor(figOf({ id: d.by })) ?? now.at);
      return;
    }
    case "food": {
      const a = s.actor(figOf({ id: d.by }));
      if (a === undefined) return;
      a.swell = -0.13;
      for (let i = 0; i < d.n; i += 3) s.shed(a.x + ((i / 3) % 2) * 14, a.y - a.h * 0.3 - i * 4, Math.min(3, d.n - i));
      now.fed.set(a.id, { n: (now.fed.get(a.id)?.n ?? 0) + d.n, at: t.clock });
      return;
    }
    case "sink":
      now.sunk++;
      if (by.has(d.id)) return;
      beat("die", d.id);
      beat("shed", d.id, d.food);
      return;
    case "hit":
      now.hits += d.n;
      s.play({ beat: "hit", who: s.board.hunter!.fig, amount: d.n, blocked: false, by: null }, 0.2);
      return;
    case "grow":
      beat("grow", d.id);
      return;
    case "draw":
      if (d.by !== null) beat("grow", d.by);
      return;
    case "done": {
      if (d.f.over === "wins") s.play({ beat: "own", move: "fell", who: s.board.hunter!.fig, ms: 700 }, 0.7);
      const was = now.run!.steps.at(-2)?.f ?? now.before!;
      for (const x of d.f.fish) if (x.pump > (was.fish.find((q) => q.id === x.id)?.pump ?? 0)) beat("grow", x.id);
      return;
    }
  }
}

// ---- every frame -----------------------------------------------------------------------------------------------------

/** What the scene itself has an animal do, under what is asked of it here. */
const asked = new WeakMap<object, Actor["play"]>();
function ask(a: Actor, more: NonNullable<Actor["play"]> | null): void {
  const own = a.play !== null && asked.has(a.play) ? asked.get(a.play)! : a.play;
  if (more === null) return void (a.play = own);
  a.play = { ...own, ...more };
  asked.set(a.play, own);
}

function tick(t: T, s: Scene, dt: number): void {
  const { m } = s;
  s.touched = s.clock;
  if (!own(t) && now.run !== null) {
    Object.assign(now, { run: null, before: null, passers: [], snaps: [], hits: 0, sunk: 0 });
    now.enters.clear();
  }
  const undone = t.did !== now.did && t.did?.key === "undo";
  now.did = t.did;
  const d = doing(t);
  now.held = own(t) ? null : (d?.run ?? null);
  now.show += ((now.held === null ? 0 : 1) - now.show) * (1 - Math.exp(-16 * dt));
  for (const [id, x] of now.fed) if (!own(t) && t.clock - x.at > 0.9) now.fed.delete(id);
  if (t.playing?.key === "end") now.rose = new Set(t.playing.from.fish.flatMap((q) => (t.playing!.from.x.rises.includes(q.id) ? [q.card!.uid] : [])));
  const going = d === null ? [] : goers(d.run);
  const news = d === null ? new Set<number>() : newcomers(d.run, d.before);
  const f0 = standing(t);
  const line = inLine(f0);
  const seen = new Map<FigureId, Pt>();
  for (const f of s.board.fish) {
    const a = s.actor(f.fig);
    if (a === undefined) continue;
    const isNew = !now.seen.has(f.fig);
    seen.set(f.fig, { x: a.x, y: a.y });
    // Off the end of the six: who makes room, once whoever joins has pushed it there; or one that is the least only until
    // it has done its thing, as a Ball that grows by the fry it brings.
    const i = line.indexOf(f.id);
    const off = i < 0 ? going.includes(f.id) : i >= OFF;
    const goes = off && going.includes(f.id);
    // Who goes has done with the bubble it came in.
    if (goes) a.fresh = 0;
    if (a.gone || s.past.dead.has(f.fig)) continue;
    if (s.hand?.id === f.id || (f.order.kind !== "w" && !off)) {
      ask(a, null);
      continue;
    }
    const rises = f0.x.rises.includes(f.id);
    const to = off ? edgeAt(m, own(t) ? 0 : Math.max(0, going.indexOf(f.id))) : rises ? hangAt(t.room.at(-1)?.x ?? m.food.x + 250, m) : i < 0 ? null : placeAt(i, m);
    if (to === null) {
      ask(a, null);
      continue;
    }
    const pale = news.has(f.id) && !own(t);
    if (pale) {
      if (isNew) Object.assign(a, { x: to.x, y: to.y, fade: 0, dead: 0, roll: 0 });
      a.fresh = 0;
    } else if (now.enters.has(f.id)) {
      const by = now.enters.get(f.id)!;
      now.enters.delete(f.id);
      const from = (by === null ? null : s.actor(by)) ?? now.at;
      Object.assign(a, { x: from.x, y: from.y, v: {}, fresh: 0, dead: 0, roll: 0, rot: 0, fade: 1, s: 0.62, f: to.x < from.x ? -1 : 1 });
      now.entries.set(f.fig, { from: { x: from.x, y: from.y }, at: s.clock });
    } else if (isNew && undone) Object.assign(a, { x: edgeAt(m).x + 60, y: m.food.y - 40, dead: 1, roll: 1, fade: 1 });
    const leaving = rises && t.playing?.key === "end";
    // On its way from further off, it goes before her, or its numbers would swim over her alone.
    const far = Math.hypot(a.x - to.x, a.y - to.y) > 150;
    // It comes in over whoever is there, and over her numbers.
    const entry = now.entries.get(f.fig);
    const u = entry === undefined ? 1 : clamp((s.clock - entry.at) / SWIM);
    if (entry !== undefined) {
      const q = arc(entry.from, to, goes ? -30 : 70, 1 - (1 - u) ** 2.2);
      Object.assign(a, { x: q.x, y: q.y });
      Object.assign(a.v, { x: 0, y: 0 });
      a.fresh = 0;
      if (u >= 1) now.entries.delete(f.fig);
    }
    const away = entry !== undefined && u < 0.7 && to.x < entry.from.x;
    a.goal.z = goes || rises || far || u < 0.8 ? 7 : 1;
    ask(a, {
      x: to.x, y: leaving ? m.H + 170 : to.y, w: goes ? 8.5 : 9, rot: goes && !pale ? 0.1 * Math.sin(s.clock * 1.6) : 0,
      ...(leaving ? { s: 0.45, fade: 0 } : {}), ...(away ? { f: -1 } : {}), ...(goes && !(own(t) && news.has(f.id)) ? { dead: 1 } : {}),
    });
  }
  // Taken back, whoever had joined goes off in bubbles.
  if (undone) for (const [fig, at] of now.seen) if (!seen.has(fig)) for (let i = 0; i < 9; i++) s.bits.push({ kind: "bubble", x: at.x + ((i * 37) % 60) - 30, y: at.y + ((i * 23) % 40) - 20, vx: 0, vy: -70 - ((i * 31) % 60), r: 3 + (i % 4) * 1.6, life: 0.8, age: 0 });
  now.seen = seen;
  for (const id of now.entries.keys()) if (!seen.has(id)) now.entries.delete(id);
  heaped(s);
  reads(t as never, s, dt);
}

/** As much of the food as is drawn: past this the heap is only counted, and what falls on it goes into it. */
const HEAP = 36;
function heaped(s: Scene): void {
  const { food } = s.m;
  const lies = s.pearls.filter((p) => !p.gone);
  for (const p of lies.slice(HEAP)) {
    if (Math.abs(p.x - food.x) > 100 || p.y < food.y - 220) continue;
    if (p.r < 6) s.pearls.splice(s.pearls.indexOf(p), 1);
    else p.gone = true;
  }
}

/** The fry that are on their way through, as the stage draws any animal. */
function through(t: T, s: Scene): readonly Figure[] {
  const E = edgeAt(s.m);
  return now.passers.flatMap((p): Figure[] => {
    const c = t.clock;
    if (c < p.born || c > p.edge + PASS.fall) return [];
    const by = p.by === null ? undefined : s.actor(p.by);
    const from = by ?? now.at;
    const u = clamp((c - p.born) / Math.max(0.05, p.edge - p.born));
    const d = clamp((c - p.edge) / PASS.fall);
    const to = { x: E.x + 58 + (p.n % 3) * 9, y: E.y - 12 - (p.n % 2) * 14 };
    // Out of the Ball, beside her numbers, it goes low; from a card, down from there.
    const q = arc(from, to, from.x < to.x - 80 ? -30 : 46 + (p.n % 3) * 34, u * (2 - u) * 0.5 + u * 0.5);
    const left = q.dx < 0;
    return [{
      id: `pass${p.n}`, art: "fry", x: lerp(q.x, s.m.food.x - 14, d * d), y: lerp(q.y, s.m.food.y - 34, d * d), h: FRY.h * 0.84 * smooth(0, 0.25, u) * (1 - 0.5 * smooth(0.7, 1, d)),
      rot: d > 0 ? 0.3 * d : clamp(Math.atan2(q.dy, Math.abs(q.dx)), -0.7, 0.7) * (left ? -1 : 1), f: left && d < 0.1 ? -1 : 1, sy: Math.cos(Math.PI * clamp(d * 2)),
      motion: { t: s.clock * 2.4 + p.n * 1.7, breath: Math.sin(s.clock * 5 + p.n), strike: 0, coil: 0, recoil: 0, sink: 0, leave: 0 }, light: 1, pale: 0.86 * clamp(d * 2),
    }];
  });
}

// ---- drawn by hand ---------------------------------------------------------------------------------------------------

function under(g: G, s: Scene, t: T): void {
  const { m, clock } = s;
  const d = doing(t);
  const f = standing(t);
  const news = d === null ? null : newcomers(d.run, d.before);
  const line = inLine(f);
  const pushed = now.held !== null ? now.show * Math.min(1, sum(now.held).sinks.length) : own(t) && now.run!.steps.some((x) => x.t === "sink") ? 1 : 0;
  track(g, wayOut(m), clock, line.length >= OFF ? 1 : 0, pushed);
  for (let n = 0; n < OFF; n++) {
    const id = line[n];
    const b = id === undefined ? undefined : s.fish(id);
    const a = b === undefined ? undefined : s.actor(b.fig);
    const at = placeAt(n, m);
    // One that is out in the water still has its place: its shape is in it.
    const away = b === undefined || a === undefined || a.gone ? 0 : b.order.kind === "w" && s.hand?.id !== b.id ? 0 : smooth(60, 160, Math.hypot(a.x - at.x, a.y - at.y));
    nest(g, at, id === undefined ? 1 : 0, id !== undefined && news?.has(id) === true ? 1 : 0, clock);
    if (away > 0.02 && a !== undefined) drawFlat(g, { art: a.art, x: at.x, y: at.y, h: a.size.h * 0.84, rot: 0, f: 1, sy: 1 }, act, 0.36 * away, C.ink);
  }
}

/** Of a held card: who sinks and what each leaves, what is dropped, what the hunter takes and from whom, and how many cards are drawn. */
const sum = (r: Flood) => ({
  food: r.steps.filter((x) => x.t === "food"),
  sinks: r.steps.filter((x) => x.t === "sink"),
  hits: r.steps.filter((x) => x.t === "hit"),
  draws: r.steps.filter((x) => x.t === "draw").length,
});

/** Where what one of hers drops is counted. */
const tally = (a: Actor, m: Measure): Pt => (a.y > m.marenBar.y + 20 ? { x: m.food.x + (m.phone ? 150 : 124), y: m.food.y - 8 } : { x: a.x + a.w * 0.5 + (m.phone ? 30 : 14), y: a.y - a.h * 0.5 + 4 });

function over_(g: G, s: Scene, t: T): void {
  const { m, clock } = s;
  const { held, show } = now;
  if (held !== null) {
    const by = passing(held);
    const { food, sinks, hits } = sum(held);
    const heap = { x: m.food.x, y: m.food.y };
    const going = goers(held);
    // Who would be there, or would only come to go.
    for (const id of newcomers(held, t.fight)) {
      const a = by.has(id) ? undefined : s.actor(figOf({ id }));
      if (a === undefined) continue;
      const goes = going.includes(id);
      shape(g, { art: a.art, x: a.x, y: a.y + 3 * Math.sin(clock * 2), h: a.h, rot: goes ? a.rot : 0, f: 1, sy: goes ? Math.cos(Math.PI * clamp(a.roll, 0, 1.12)) : 1 }, act, (goes ? 0.86 : 0.8) * show, goes ? 0.5 : 0.24);
    }
    const n = by.size;
    const row = [...by].map((_, i) => passAt(i, n, going.length > 0, m));
    // Those that only pass are as doomed as any: over on their backs, and their eyes crossed.
    const eye = eyeAt("fry")!;
    [...row].reverse().forEach((q, i) => {
      const x = { art: "fry", x: q.x, y: q.y + 3 * Math.sin(clock * 2.2 + i), h: FRY.h * 0.7, rot: 0.08 * Math.sin(clock * 1.4 + i), f: 1, sy: -1 };
      shape(g, x, act, 0.9 * show, 0.62);
      crossed(g, x.x + eye.x * FRY.w * 0.7, x.y - eye.y * x.h, Math.max(8.5, eye.r * x.h * 1.1), show);
    });
    // What each leaves, as it would fall.
    let i = 0;
    for (const x of sinks) {
      const a = by.has(x.id) ? row[i++] : s.actor(figOf({ id: x.id }));
      if (a !== undefined) wouldFall(g, a, heap, x.food, clock, show, i);
    }
    for (const id of new Set(food.map((x) => x.by))) {
      const a = s.actor(figOf({ id }));
      if (a === undefined) continue;
      const all = food.reduce((k, x) => k + (x.by === id ? x.n : 0), 0);
      wouldFall(g, { x: a.x + 20, y: a.y - a.h * 0.2 }, heap, all, clock * 0.8, show, 0.5);
      words(g, `+${all}`, tally(a, m), m.phone ? 40 : 26, show);
    }
    wouldLie(g, heap, Math.min(HEAP, t.fight.food), Math.min(HEAP, held.f.food), show);
    // Who snaps at the hunter for it.
    const H = s.board.hunter === null ? undefined : s.actor(s.board.hunter.fig);
    if (H !== undefined) for (const from of new Set(hits.map((x) => x.by))) {
      const c = from === null ? (row[0] ?? now.at) : s.actor(figOf({ id: from }));
      if (c !== undefined) beads(g, { x: c.x + 30, y: c.y - 16 }, { x: H.x - H.w * 0.4, y: H.y + H.h * 0.2 }, from === null ? 40 : 120, clock, 0.85 * show);
    }
  }
  struck(g, s);
  const H = s.board.hunter === null ? undefined : s.actor(s.board.hunter.fig);
  if (H !== undefined) for (const x of now.snaps) {
    const u = (t.clock - x.at) / x.secs;
    if (u <= 0 || u >= 1) continue;
    const c = x.from === null ? edgeAt(m) : s.actor(x.from);
    if (c !== undefined) snap(g, { x: c.x + 24, y: c.y - 14 }, { x: H.x - H.w * 0.34, y: H.y + H.h * 0.1 }, u);
  }
  for (const [id, x] of now.fed) {
    const a = s.actor(id);
    const u = t.clock - x.at;
    if (a !== undefined && !a.gone) words(g, `+${x.n}`, tally(a, m), (m.phone ? 40 : 26) * (1 + 0.35 * (1 - smooth(0, 0.16, u))), own(t) ? 1 : 1 - smooth(0.5, 0.9, u));
  }
}

/** How far along its strike each of hers has its number, and how far it is on the way there. */
const reach = new Map<number, { to: number; is: number }>();
/** What each strike of hers lands, by where it sets out, as the hunter's own has its number: her follower's power, and what its shoal puts to it. Clear of each plate and of each other. */
function struck(g: G, s: Scene): void {
  const { m } = s;
  const size = Math.max(20, 13 / m.k);
  const hers = s.board.fish.filter((f) => f.strike !== null && f.strike.n > 0 && !s.past.dead.has(f.fig));
  for (const id of reach.keys()) if (!hers.some((f) => f.id === id)) reach.delete(id);
  if (hers.length === 0) return;
  const pins = livePins(s);
  const taken = s.board.fish.flatMap((f) => {
    const q = pins.get(`plate:${f.fig}`);
    return q === undefined ? [] : [{ x: q.x, y: q.y, w: size * (1.2 + 0.6 * `${f.plate.power}/${f.plate.toughness}`.length), h: size * 1.6 }];
  });
  for (const f of hers) {
    const r = s.runs.get(f.id);
    const parts = f.parts.map((x) => x.n);
    if (r !== undefined && r.way !== null && r.free) {
      const [w, h] = [strikesW(parts, size), size * 1.5];
      const { way } = r;
      const meets = (d: number, room: number): boolean => {
        const q = along(way, d);
        return taken.some((o) => Math.abs(o.x - q.x) < (o.w + w) / 2 + room && Math.abs(o.y - q.y) < (o.h + h) / 2 + room);
      };
      let d = 58;
      while (d < way.len - 120 && meets(d, 8)) d += 12;
      // They bob: a number stays where it is until something covers it, or there is room nearer.
      const p = reach.get(f.id) ?? { to: d, is: d };
      if (d < p.to || meets(p.to, 0)) p.to = d;
      p.is += (p.to - p.is) * 0.25;
      reach.set(f.id, p);
      taken.push({ ...along(way, p.to), w, h });
      const q = along(way, p.is);
      strikes(g, parts, q, size, clamp(r.open * 1.6 - 0.6));
    } else if (parts.length > 1 && !s.past.attack && s.board.kin.some((k) => k.holds?.fish === f.id)) {
      const q = pins.get(`run:${f.id}`);
      if (q !== undefined && r === undefined) strikes(g, parts, q, size, 1);
    }
  }
}

/** The page's own things in the stage's units: its cards are the page's, not the water's. */
function onStage(q: string, m: Measure): readonly { readonly x: number; readonly y: number; readonly w: number; readonly h: number }[] {
  const w = document.querySelector("[data-region=water]")?.getBoundingClientRect();
  if (w === undefined) return [];
  const k = m.W / w.width;
  return [...document.querySelectorAll<HTMLElement>(q)].filter((e) => e.style.visibility !== "hidden").map((e) => e.getBoundingClientRect()).map((r) => ({ x: (r.x - w.x) * k, y: (r.y - w.y) * k, w: r.width * k, h: r.height * k })).sort((a, b) => a.x + a.w - b.x - b.w);
}
/** The one of hers that can rise, in the fight as the page has it. */
const riser = (t: T): Flow["fish"][number] | undefined => (t.playing?.key === "end" ? t.playing.from : t.fight).fish.find((x) => canRise(t.playing?.key === "end" ? t.playing.from : t.fight, x.id));
const drawn = (): number => (now.held === null ? 0 : sum(now.held).draws);

/** At her hand's end, in places the cards leave open: a card face down for each that would be drawn, and the place of the one of hers that can come back. */
function front(g: G, s: Scene, t: T): void {
  const { m, clock } = s;
  const x = riser(t);
  const to = { here: x === undefined || t.fight.over !== null ? 0 : 1, lit: x === undefined ? 0 : s.hand?.id === x.id ? 1 : s.hover === x.id ? 0.5 : 0, on: x !== undefined && (t.homing === x.id || standing(t).x.rises.includes(x.id)) ? 1 : 0 };
  for (const k of ["here", "lit", "on"] as const) now.rise[k] += (to[k] - now.rise[k]) * 0.2;
  const n = drawn();
  t.room.slice(0, n).forEach((q, i) => cardBack(g, q.x, q.y + 4 * Math.sin(clock * 2.6 + i), (CARD.h * q.s) / m.k, 0, 0.96 * now.show));
  const q = x === undefined ? undefined : t.room[n];
  if (q !== undefined) {
    // As the cards beside it do, it goes to where it belongs.
    const p = now.rise.here < 0.05 ? null : now.riseAt;
    now.riseAt = p === null ? q : { x: lerp(p.x, q.x, 0.24), y: lerp(p.y, q.y, 0.24), s: q.s };
    now.comes?.();
  }
  if (q !== undefined && now.rise.here > 0.02) cardPlace(g, { ...now.riseAt!, h: (CARD.h * q.s) / m.k }, now.rise, clock, m.phone, (at, h, k) => shape(g, { art: "nautilus", ...at, h, rot: 0, f: 1, sy: 1 }, act, k, 0.3));
}

/** Over the water a held card is small, for what it covers is what she looks at; drawn, one waits for its moment. */
function poseOf(t: T, uid: number): Pose | null {
  if (t.held?.card.uid === uid && t.held.way !== null && t.measure !== null) return { ...clear(t.held.at, t.measure), s: small(t.measure), rot: 0, close: true };
  if (!own(t)) return null;
  const i = now.run!.steps.findIndex((s) => s.t === "draw" && s.uid === uid);
  if (i < 0 || i <= now.step || t.measure === null) return null;
  const d = onStage("[data-pile=deck]", t.measure)[0];
  return { x: d === undefined ? 0 : d.x + d.w / 2, y: d === undefined ? t.measure.H + 80 : d.y + d.h / 2, s: 0.35, rot: -0.3, alpha: 0 };
}

/** What adds up while it plays, and before: what the hunter has taken, where the held card said it, and how many have gone by. */
function Sums(p: { readonly t: T; readonly water: { readonly x: number; readonly y: number }; readonly m: Measure }) {
  const { t, water, m } = p;
  const size = Math.max(20 * m.k, 13);
  const at = (q: Pt) => ({ position: "absolute", left: water.x + q.x * m.k, top: water.y + q.y * m.k, transform: "translate(-50%, -50%)", pointerEvents: "none" }) as const;
  const d = own(t) ? null : doing(t);
  const sunk = d === null ? now.sunk : sum(d.run).sinks.length;
  return (
    <>
      {own(t) && now.hits > 0 && <span key={`h${now.hits}`} style={at({ x: m.hunterBar.x + 60, y: m.hunterBar.y - 40 })}><Tag size={size * 1.1} tone="hunt">−{now.hits}</Tag></span>}
      {sunk > 2 && <span data-count={sunk} style={at({ x: 262, y: m.y(620) })}><Tag size={size * 1.2} tone="plain" style={{ background: DOOM, borderColor: LOSS }}>×{sunk}</Tag></span>}
    </>
  );
}

/** Its card in her hand already, as it will be there: once she is over its place, and until the turn has ended. */
function Comes(p: { readonly t: T; readonly water: { readonly x: number; readonly y: number }; readonly m: Measure }) {
  const { t, water, m } = p;
  const x = riser(t);
  if (x === undefined || !(t.homing === x.id || standing(t).x.rises.includes(x.id))) return null;
  // It goes with its place, as the cards beside it make room.
  const put = (el: HTMLElement | null): void => {
    now.comes = el === null ? null : () => {
      const q = now.riseAt;
      if (q !== null) el.style.transform = `translate(${(water.x + q.x * m.k - CARD.w / 2).toFixed(1)}px, ${(water.y + q.y * m.k - CARD.h / 2).toFixed(1)}px) scale(${q.s})`;
    };
    now.comes?.();
  };
  return (
    <div ref={put} data-rises="" inert style={{ position: "absolute", left: 0, top: 0, width: CARD.w, height: CARD.h, opacity: 0.86, pointerEvents: "none" }}>
      <Card face={faceOf(x.card!)} w={CARD.w} h={CARD.h} zone="hand" kindWord={false} tips={false} />
    </div>
  );
}

const toy: Toy<Seventh> = {
  name: "seventh", backdrop, start, over, view, tick, poseOf, under, over_, front, opening, lays, may, end: ending,
  play: playOut,
  figure: (a, fig, s) => {
    if (a.id === "hero") return [fig, ...through(table, s)];
    return now.held !== null && newcomers(now.held, table.fight).has(Number(a.id.slice(1))) ? null : fig;
  },
  page: ({ table: t, water, measure }) => (
    <>
      <Sums t={t} water={water} m={measure} />
      <Comes t={t} water={water} m={measure} />
      <Read table={t as never} water={water} m={measure} />
    </>
  ),
  home: riseOf,
  room: (t) => drawn() + (riser(t) === undefined ? 0 : 1),
  leaves: (t, uid) => overOf(standing(t)).some((c) => c.uid === uid),
  // One that rose is where its place was.
  bornAt: (t, uid) => (t.playing === null && now.rose.has(uid) && now.riseAt !== null ? { ...now.riseAt, rot: 0 } : null),
  // Told to rise and then given anything else to do, it stays.
  order: (f, id, o) => (f.x.rises.includes(id) ? { ...withOrder(f, id, o), x: { ...f.x, rises: f.x.rises.filter((x) => x !== id) } } : undefined),
};
const table: T = mount(toy);

// Round again: this turn from its start, and from there the fight.
const anew = table.again.bind(table);
table.again = () => {
  const first = table.past[0];
  table.finish();
  if (table.fight.over !== null || first === undefined || table.playing !== null) return anew();
  Object.assign(table, { held: null, raised: null, past: [], fight: first.f, did: { key: "undo", at: table.clock } });
  table.tell();
};

// The flat shapes are pictures, and a picture takes a moment to load the first time.
const pen = document.createElement("canvas").getContext("2d")!;
for (const key of ["fry", "krill", "sea-lily", "king-crab", "herring-ball", "nautilus", "orange-roughy", "hatchetfish", "rockfish", "brittle-star"]) ready(pen, cardDef(key).figure ?? cardDef(key).art, act);
