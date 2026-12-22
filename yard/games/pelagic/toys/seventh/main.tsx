// The toy: a seventh by hand. A card held over the water shows its animal pale in the place it will have, and who makes
// room for it, already at the edge of the heap with its food about to fall; let go, it swims in, does what it does, and
// the other sinks. The rule is rule.ts's, the times score.ts's, the drawings paint.ts's; here is only what is where.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { depthOf } from "../../skin/places.ts";
import type { Figure } from "../../client/board/cast.ts";
import type { Measure, Pt } from "../../client/board/measure.ts";
import { clamp, lerp, smooth } from "../../client/board/measure.ts";
import type { Actor, Scene } from "../../client/board/scene.ts";
import { fishSize } from "../../client/board/stand.ts";
import type { View } from "../base/board.ts";
import { viewOf } from "../base/board.ts";
import { cardDef } from "../base/cards.ts";
import type { Ended, Fight, Held, Run } from "../base/fight.ts";
import { canPlay, endTurn, figOf } from "../base/fight.ts";
import { Tag } from "../base/numbers.tsx";
import { mount } from "../base/page.tsx";
import type { Cue, G, Pose, Table, Toy, Way } from "../base/table.ts";
import { withOrder } from "../base/table.ts";
import { opening, start } from "./fight.ts";
import { beads, cardBack, nest, ready, shape, snap, words, wouldFall, wouldLie } from "./paint.ts";
import { arc, edgeAt, hangAt, nestAt, passAt } from "./places.ts";
import type { Flood, Flow, Seventh, Step } from "./rule.ts";
import { canRise, play, riseOf, risen } from "./rule.ts";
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
  hang: 0,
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
  now.at = at;
  if (!canPlay(t.fight as Fight, card)) return null;
  return { key: `play:${card.uid}`, word: cardDef(card.key).name, run: () => play(t.fight, card.uid) as unknown as Run<Seventh> };
}

const end = (f: Flow): Ended<Seventh> => endTurn(risen(f));

/** The board of a moment: those only passing are drawn by hand, and a play under way is shown as its last step left it. */
function view(t: T, v: View, _f: Flow): View {
  const d = doing(t);
  if (d === null) return v;
  const by = passing(d.run);
  if (own(t)) {
    const f = now.step < 0 ? d.before : d.run.steps[now.step]!.f;
    const there = new Set(f.fish.map((x) => x.id));
    const gone = d.run.steps.slice(0, now.step + 1).flatMap((s) => (s.t === "sink" && !by.has(s.id) && !there.has(s.id) ? [...d.before.fish, ...d.run.passed].filter((x) => x.id === s.id) : []));
    v = viewOf(f as Fight, { playing: true, planning: true, passed: gone, lives: { maren: f.maren.hp, hunter: f.hunter.hp, food: f.food }, end: end as unknown as (f: Fight) => Ended<unknown> });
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
  const going = d === null ? [] : goers(d.run);
  const news = d === null ? new Set<number>() : newcomers(d.run, d.before);
  const x = d?.run.f.x ?? (t.playing?.key === "end" ? t.playing.from : t.fight).x;
  const seen = new Map<FigureId, Pt>();
  for (const f of s.board.fish) {
    const a = s.actor(f.fig);
    if (a === undefined) continue;
    const isNew = !now.seen.has(f.fig);
    seen.set(f.fig, { x: a.x, y: a.y });
    const goes = going.includes(f.id);
    // Who goes has done with the bubble it came in.
    if (goes) a.fresh = 0;
    if (a.gone || s.past.dead.has(f.fig)) continue;
    const nestN = x.nests[f.id];
    if (s.hand?.id === f.id || (f.order.kind !== "w" && !goes)) {
      ask(a, null);
      continue;
    }
    const rises = x.rises.indexOf(f.id);
    const to = goes ? edgeAt(m) : rises >= 0 ? hangAt(rises, m) : nestN === undefined ? null : nestAt(nestN, m);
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
    const leaving = rises >= 0 && t.playing?.key === "end";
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
    ask(a, {
      x: to.x, y: leaving ? m.H + 170 : to.y, w: goes ? 8.5 : 7, z: rises >= 0 || u < 0.8 ? 7 : 1, rot: goes && !pale ? 0.1 * Math.sin(s.clock * 1.6) : 0,
      ...(leaving ? { s: 0.45, fade: 0 } : {}), ...(away ? { f: -1 } : {}), ...(goes && !(own(t) && news.has(f.id)) ? { dead: 1 } : {}),
    });
  }
  // Taken back, whoever had joined goes off in bubbles.
  if (undone) for (const [fig, at] of now.seen) if (!seen.has(fig)) for (let i = 0; i < 9; i++) s.bits.push({ kind: "bubble", x: at.x + ((i * 37) % 60) - 30, y: at.y + ((i * 23) % 40) - 20, vx: 0, vy: -70 - ((i * 31) % 60), r: 3 + (i % 4) * 1.6, life: 0.8, age: 0 });
  now.seen = seen;
  for (const id of now.entries.keys()) if (!seen.has(id)) now.entries.delete(id);
  heaped(s);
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
  const f = d?.run.f ?? (t.playing?.key === "end" ? t.playing.from : t.fight);
  const news = d === null ? null : newcomers(d.run, d.before);
  for (let n = 0; n < 6; n++) {
    const who = f.fish.find((x) => f.x.nests[x.id] === n);
    const a = who === undefined ? undefined : s.actor(figOf(who));
    const at = nestAt(n, m);
    const here = a !== undefined && Math.hypot(a.x - at.x, a.y - at.y) < 50;
    nest(g, at, here ? 0 : 1, who !== undefined && news?.has(who.id) === true ? 1 : 0, clock);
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
const tally = (a: Actor, m: Measure): Pt => ({ x: a.x + a.w * 0.5 + (m.phone ? 44 : 24), y: a.y + 2 });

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
    [...row].reverse().forEach((q, i) => shape(g, { art: "fry", x: q.x, y: q.y + 3 * Math.sin(clock * 2.2 + i), h: FRY.h * 0.62, rot: 0.08 * Math.sin(clock * 1.4 + i), f: 1, sy: -1 }, act, 0.72 * show, 0.62));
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

/** The page's own things in the stage's units: its cards are the page's, not the water's. */
function onStage(q: string, m: Measure): readonly { readonly x: number; readonly y: number; readonly w: number; readonly h: number }[] {
  const w = document.querySelector("[data-region=water]")?.getBoundingClientRect();
  if (w === undefined) return [];
  const k = m.W / w.width;
  return [...document.querySelectorAll<HTMLElement>(q)].filter((e) => e.style.visibility !== "hidden").map((e) => e.getBoundingClientRect()).map((r) => ({ x: (r.x - w.x) * k, y: (r.y - w.y) * k, w: r.width * k, h: r.height * k })).sort((a, b) => a.x + a.w - b.x - b.w);
}
/** The middle of the place at her hand's end, for a card `w` across : short of whatever stands beside it. */
function handEnd(t: T, m: Measure, w: number): Pt | null {
  const cards = t.fight.hand.filter((c) => c.uid !== t.held?.card.uid).map((c) => `[data-uid="${c.uid}"]`);
  const last = onStage(cards.join() || "[data-pile=deck]", m).at(-1);
  if (last === undefined) return null;
  const end = last.x + last.w;
  const wall = Math.min(m.W, ...onStage("[data-mana], [data-control=undo]", m).map((r) => r.x).filter((x) => x > last.x + last.w * 0.5));
  return { x: Math.min(end + w * 0.4, wall - w * 0.56), y: last.y };
}

function front(g: G, s: Scene, t: T): void {
  const { m, clock } = s;
  const draws = now.held === null ? 0 : sum(now.held).draws;
  const fish = s.hand === null ? undefined : s.fish(s.hand.id);
  const may = fish !== undefined && canRise(t.fight, fish.id);
  const rises = t.playing === null && t.fight.x.rises.length > 0;
  now.hang += ((may ? (t.homing !== null ? 1 : 0.6) : rises ? 0.8 : 0) - now.hang) * 0.2;
  if (draws === 0 && now.hang < 0.02) return;
  const h = ((m.phone ? 104 * 1.417 : 170) / m.k) * 0.8;
  const at = handEnd(t, m, h * 0.706);
  if (at === null) return;
  const y = at.y + h * 0.42;
  for (let i = 0; i < draws; i++) cardBack(g, at.x + h * 0.1 * (i - draws + 1), y + 5 * Math.sin(clock * 2.6 + i), h, 0.05 * (i + 1), 0.96 * now.show);
  if (now.hang < 0.02) return;
  // The place a Nautilus would have in her hand, with its shape on it.
  const x = at.x - (draws > 0 ? h * 0.1 * draws : 0);
  cardBack(g, x, y + h * 0.08 * (1 - now.hang), h, -0.04, now.hang);
  shape(g, { art: "nautilus", x, y: y + h * 0.08 * (1 - now.hang) - h * 0.14, h: h * 0.36, rot: 0, f: 1, sy: 1 }, act, now.hang, 0.35);
}

/** Drawn, a card waits for its moment. */
function poseOf(t: T, uid: number): Pose | null {
  if (!own(t)) return null;
  const i = now.run!.steps.findIndex((s) => s.t === "draw" && s.uid === uid);
  if (i < 0 || i <= now.step || t.measure === null) return null;
  const d = onStage("[data-pile=deck]", t.measure)[0];
  return { x: d === undefined ? 0 : d.x + d.w / 2, y: d === undefined ? t.measure.H + 80 : d.y + d.h / 2, s: 0.35, rot: -0.3, alpha: 0 };
}

/** What adds up while it plays: what the hunter has taken, where the held card said it, and how many have gone by. */
function page(p: Parameters<NonNullable<Toy<Seventh>["page"]>>[0]) {
  const { measure: m, water } = p;
  const t = p.table;
  if (!own(t)) return null;
  const size = Math.max(20 * m.k, 13);
  const at = (q: Pt) => ({ position: "absolute", left: water.x + q.x * m.k, top: water.y + q.y * m.k, transform: "translate(-50%, -50%)", pointerEvents: "none" }) as const;
  const E = edgeAt(m);
  return (
    <>
      {now.hits > 0 && <span key={`h${now.hits}`} style={at({ x: m.hunterBar.x + 60, y: m.hunterBar.y - 40 })}><Tag size={size * 1.1} tone="hunt">−{now.hits}</Tag></span>}
      {now.sunk > 2 && <span data-count={now.sunk} style={at({ x: E.x - 70, y: E.y + 30 })}><Tag size={size * 1.25} tone="plain">×{now.sunk}</Tag></span>}
    </>
  );
}

const toy: Toy<Seventh> = {
  name: "seventh", backdrop, start, over, view, tick, poseOf, under, over_, front, opening, page, end,
  play: playOut,
  figure: (a, fig, s) => {
    if (a.id === "hero") return [fig, ...through(table, s)];
    return now.held !== null && newcomers(now.held, table.fight).has(Number(a.id.slice(1))) ? null : fig;
  },
  home: riseOf,
  bornAt: (t, uid) => (t.playing === null && now.seen.size > 0 && t.fight.x.times[uid] !== undefined && t.measure !== null ? { ...hangAt(0, t.measure), s: 0.45, rot: 0 } : null),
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
