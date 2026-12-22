// The toy: the ink by hand. Maren holds up a card's empty place for each card her ink takes. A card looked at or picked up
// is answered there: the arm leans to it, and its place shows what that card's colour would do. Over her, an arm takes it
// and the water shows it done; the last arm full, the cloud goes out and it happens. Then her arms sleep until her next
// turn, one more of them, and she holds off what is brought to her. The rule is rule.ts's, the drawings are arms.ts's,
// place.ts's and cloud.ts's; here is only what is where, and when.

import { depthOf } from "../../skin/places.ts";
import { shelter } from "../../client/board/stand.ts";
import { livePins } from "../../client/board/pins.ts";
import { dazzle } from "../../client/board/skin-paint.ts";
import type { Measure, Pt } from "../../client/board/measure.ts";
import { clamp, lerp, smooth } from "../../client/board/measure.ts";
import type { Actor, Scene } from "../../client/board/scene.ts";
import type { Colour } from "../base/cards.ts";
import { COLOURS, cardDef } from "../base/cards.ts";
import type { Held } from "../base/fight.ts";
import { HERO, Run, figOf, powerOf } from "../base/fight.ts";
import { heldSize } from "../base/hand.tsx";
import { mount } from "../base/page.tsx";
import type { G, Pose, Table, Toy, Way } from "../base/table.ts";
import type { Slot } from "./arms.ts";
import { FRONT, limb, near, placeOf, reach, refusedAt, slotsAt } from "./arms.ts";
import { IN_INK, blinded, eyeOn, faint, flash, ghost, out, pooled, scald, sum, veil } from "./cloud.ts";
import { start } from "./fight.ts";
import { choice, inPlace, place } from "./place.ts";
import { Gain, Read, reads } from "./read.tsx";
import type { Ink, InkFight } from "./rule.ts";
import { back, closing, fills, free, give, gives, isGhost, need, opening } from "./rule.ts";

const backdrop = "bg.sparks.fight";
const act = depthOf(backdrop);

/** From the last card let go: the arms draw the cards in, the cloud leaves her, and it has reached everyone. In seconds. */
const DRAWN = 0.26;
const LEFT = 0.2;
const REACHED = 0.6;
/** When her arms are back behind her, and the next ink's stand there. */
const AFTER = 1.15;

type InHand = { readonly uid: number; readonly slot: number; readonly as: readonly Colour[] };
type ArmNow = {
  up: number; upV: number; /** Closed on its card or its place. */ grip: number; low: number; dusk: number; /** Until it first shows. */ late: number; fill: number; cols: readonly string[]; lean: { x: number; y: number }; pts: Pt[];
  /** Whether a card is in it. */ full: boolean;
  /** How its place answers the card that is looked at: a card may go here; it is the one it would go to; what it would do. */
  lit: number; told: number; deeds: readonly Colour[];
};
const arm = (late = 0): ArmNow => ({ up: 0, upV: 0, grip: 1, low: 1, dusk: 0, late, fill: 0, cols: [], lean: { x: 0, y: 0 }, pts: [], full: false, lit: 0, told: 0, deeds: [] });

/** What is on the water now: it follows what is meant to be there, a frame at a time. */
const now = {
  arms: [arm()] as ArmNow[],
  /** Who has which card, the one in the hand too where it would go. */
  cards: [] as readonly InHand[],
  /** The ink that is going out. */
  pour: null as { readonly at: number; readonly cards: readonly InHand[]; readonly n: number; /** Whom she had already. */ readonly had: ReadonlySet<number> } | null,
  /** How plainly each colour shows what it will do. */
  show: { glow: 0, drift: 0, heat: 0 } as Record<Colour, number>,
  count: { glow: 0, drift: 0, heat: 0 } as Record<Colour, number>,
  full: 0,
  veil: 0,
  cut: 0,
  /** A card of no colour: the three it may do are shown; they have come out to it; the one it is held to. */
  wild: 0,
  orbs: 0,
  orb: { glow: 0, drift: 0, heat: 0 } as Record<Colour, number>,
  /** She holds a card off, and since when. */
  no: 0,
  noAt: -9,
  /** Her arms go with her. */
  here: 1,
  born: new Map<string, number>(),
  did: null as Table<Ink>["did"],
};

/** Her own shape, a little over a follower's size: it is mostly arms. */
const GHOST = { w: 128, h: 112 } as const;

const ease = (x: number, to: number, w: number, dt: number): number => x + (to - x) * (1 - Math.exp(-w * dt));
const colourless = (c: Held): boolean => cardDef(c.key).colours.length === 0;
const inking = (key: string | undefined): boolean => key !== undefined && /^(ink|pour|stay):/.test(key);

/** The arm a card of no colour goes to: always the nearest her head, so that where it is held is only which of the three. */
const wildSlot = (f: InkFight, uid: number): number => f.x.arms.find((a) => a.card.uid === uid)?.slot ?? free(f, uid).at(-1)!;
/** The three things a card of no colour is held to, in a row at the head of its place. */
const orbsAt = (slot: Slot, m: Measure, n: number): readonly (Pt & { readonly c: Colour; readonly r: number })[] => {
  const r = m.phone ? 21 / m.k : 27;
  // With other arms beside it they stand closer, and the card goes only part of the way to each.
  const step = n > 1 ? r * 2.24 : m.phone ? slot.w * 1.08 : 94;
  const first = Math.max(r + 12, slot.x + (n > 1 ? 0 : m.phone ? -36 : 16) - step);
  return COLOURS.map((c, i) => ({ c, r, x: first + i * step, y: Math.max(r * 1.2, slot.y - slot.h / 2 - r * 0.35) }));
};

/** The way a card has over her: into an arm, or, into the last, the ink. */
function over(t: Table<Ink>, card: Held, at: Pt): Way<Ink> | null | undefined {
  const { fight: f, measure: m } = t;
  if (m === null) return undefined;
  // Once a turn: her body takes nothing more, for ink or for mana.
  if (f.x.inked) return refusedAt(at, m, now.no > 0.3 ? 26 : 0) ? null : undefined;
  const n = need(f);
  const was = inking(t.held?.way?.key) ? now.cards.find((c) => c.uid === card.uid) : undefined;
  const wild = colourless(card);
  if (!near(at, m, n, was === undefined ? 0 : 34, wild ? 70 : 0)) return undefined;
  const all = slotsAt(n, m);
  const mine = f.x.arms.find((a) => a.card.uid === card.uid);
  const far = (i: number): number => Math.abs(all[i]!.x - at.x) - (i === (was?.slot ?? mine?.slot) ? 26 : 0);
  const slot = wild ? wildSlot(f, card.uid) : [...free(f, card.uid)].sort((a, b) => far(a) - far(b))[0]!;
  const marks = orbsAt(all[slot]!, m, n);
  const off = (c: Colour): number => Math.abs(marks.find((x) => x.c === c)!.x - at.x) - (c === was?.as[0] ? 16 : 0);
  const as = gives(card, [...COLOURS].sort((a, b) => off(a) - off(b))[0]!);
  if (mine !== undefined && mine.slot === slot && mine.as.join() === as.join()) return { key: `stay:${card.uid}`, word: "", stays: true, run: () => new Run(f) };
  const last = fills(f, card.uid);
  return {
    key: `${last ? "pour" : "ink"}:${card.uid}:${slot}:${as.join("+")}`, word: last ? "Ink" : cardDef(card.key).name, run: () => give(f, card, slot, as),
    from: { x: m.maren.x + 10, y: m.maren.y + 10 }, ...(last ? { lead: REACHED } : { hint: true }),
  };
}

/** The arms' cards now, with the one in the hand where it would go. */
function cardsNow(t: Table<Ink>): readonly InHand[] {
  const h = t.held;
  const set = t.fight.x.arms.filter((a) => a.card.uid !== h?.card.uid || h.way?.stays === true).map((a) => ({ uid: a.card.uid, slot: a.slot, as: a.as }));
  if (h?.way == null || h.way.stays === true || !inking(h.way.key)) return set;
  const [, , slot, as] = h.way.key.split(":");
  return [...set, { uid: h.card.uid, slot: Number(slot), as: as!.split("+") as Colour[] }];
}

function tick(t: Table<Ink>, s: Scene, dt: number): void {
  const { clock } = t;
  // While the turn plays out she is as she was: her arms wake with her next turn.
  const f = t.playing?.key === "end" ? t.playing.from : t.fight;
  const { m } = s;
  if (t.did !== now.did) {
    if (t.did === null) Object.assign(now, { arms: [arm()], born: new Map(), no: 0 });
    if (t.did?.key.startsWith("pour:") === true) now.pour = { at: t.did.at, cards: now.cards, n: now.arms.length, had: new Set(t.playing?.from.fish.map((x) => x.id)) };
    else if (t.did?.key === "undo" || t.did === null) now.pour = null;
    // A follower that a play has made stronger says so.
    if (t.did?.key.startsWith("play:") === true) for (const x of t.fight.fish) {
      const was = t.past.at(-1)?.f.fish.find((y) => y.id === x.id);
      const a = s.actor(figOf(x));
      if (was !== undefined && a !== undefined && powerOf(x) > powerOf(was)) s.drops.push({ x: a.x, y: a.y - a.h * 0.4, s: `+${powerOf(x) - powerOf(was)}`, good: true, age: 0 });
    }
    now.did = t.did;
  }
  const since = now.pour === null ? Infinity : clock - now.pour.at;
  if (since > 2.4) now.pour = null;
  const going = since < AFTER;
  now.cards = going ? now.pour!.cards : cardsNow(t);
  const cards = now.cards;

  // ---- what is on her mind: the card in the hand, or the one that is only looked at
  const h = t.held;
  const awake = !f.x.inked && !going && f.over === null;
  const mind = !awake || t.playing !== null ? null : (h ?? t.looked);
  const wild = mind !== null && colourless(mind.card);

  // ---- the arms
  const n = going ? now.pour!.n : need(f);
  // The one more that the next ink takes comes up after the others, to be seen.
  while (now.arms.length < n) now.arms.push(arm(now.did === null ? 0 : 0.5));
  if (!going) now.arms.length = n;
  const slots = slotsAt(n, m);
  const spare = mind === null ? [] : free(f, mind.card.uid);
  const meant = mind === null ? -1 : (cards.find((c) => c.uid === mind.card.uid)?.slot ?? (wild ? wildSlot(f, mind.card.uid) : (spare.at(-1) ?? -1)));
  now.arms.forEach((a, i) => {
    const has = cards.find((c) => c.slot === i);
    const up = going || f.x.inked ? 0 : 1;
    // It overshoots a little, as an arm thrown up does.
    a.upV += (68 * (up - a.up) - 12.5 * a.upV) * dt;
    a.up += a.late > 0 ? 0 : a.upV * dt;
    // It takes its card in with it.
    if (since < DRAWN) Object.assign(a, { up: 1 - 0.82 * (since / DRAWN) ** 2, upV: 0 });
    a.late = Math.max(0, a.late - dt);
    a.full = has !== undefined && !(going && since > DRAWN);
    a.dusk = ease(a.dusk, f.x.inked && !going ? 1 : 0, 5, dt);
    // Empty, it opens to a card that is held; to one that is looked at, a little.
    a.grip = ease(a.grip, a.full || mind === null || i !== meant ? 1 : h !== null ? 0.12 : 0.6, a.full ? 17 : 9, dt);
    a.low = ease(a.low, going || a.late > 0 ? 1 : f.x.inked ? 0.3 - 0.3 * now.no : 0, going ? 14 : 4.2, dt);
    a.fill = ease(a.fill, a.full ? 1 : 0, a.full ? 5.5 : 14, dt);
    if (has !== undefined) a.cols = has.as.map((c) => IN_INK[c]);
    a.lit = ease(a.lit, a.full || mind === null ? 0 : i === meant ? (h !== null ? 1 : 0.7) : h !== null ? 0.3 : 0, 12, dt);
    a.told = ease(a.told, mind !== null && i === meant && !a.full ? 1 : 0, 12, dt);
    if (mind !== null && i === meant) a.deeds = wild ? COLOURS : gives(mind.card, "glow");
    const to = { x: 0, y: 0 };
    if (mind !== null) {
      const slot = slots[i]!;
      if (has?.uid === mind.card.uid && h !== null) Object.assign(to, pulled(t, slot, n));
      else if (has === undefined) {
        const d = { x: mind.at.x - slot.x, y: mind.at.y - slot.y };
        const k = Math.min(1, (h === null ? 20 : i === meant ? 46 : 12) / Math.max(1, Math.hypot(d.x, d.y)));
        Object.assign(to, { x: d.x * k, y: d.y * k });
      }
    }
    a.lean.x = ease(a.lean.x, to.x, 13, dt);
    a.lean.y = ease(a.lean.y, to.y, 13, dt);
    a.pts = reach(i, n, m, slots[i]!, doing(a, clock));
  });

  // ---- she takes no more
  const off = h !== null && f.x.inked && t.playing === null && refusedAt(h.at, m, now.no > 0.3 ? 26 : 0);
  if (off && now.no < 0.05) now.noAt = clock;
  now.no = ease(now.no, off ? 1 : 0, 14, dt);

  // ---- what it will do
  const promised = going || (t.held?.way != null && t.held.way.key.startsWith("pour:"));
  const strong = promised ? 1 : cards.length > 0 ? 0.45 : 0;
  for (const c of COLOURS) {
    const k = cards.reduce((q, x) => q + x.as.filter((y) => y === c).length, 0);
    if (k > 0) now.count[c] = k;
    now.show[c] = ease(now.show[c], k > 0 && since > REACHED ? strong : 0, k > 0 ? 11 : 13, dt);
    if (going && since < REACHED && k > 0) now.show[c] = 1;
  }
  now.full = ease(now.full, going ? (since < LEFT ? 1.12 : 0) : cards.length / n, going && since > LEFT ? 16 : 7, dt);
  now.veil = ease(now.veil, going ? (since < REACHED ? 1 : 0) : promised ? 0.8 : cards.length > 0 ? 0.3 : 0, 8, dt);

  // ---- a card of no colour
  now.wild = ease(now.wild, wild ? 1 : 0, 13, dt);
  now.orbs = ease(now.orbs, wild && h !== null && near(h.at, m, n, 70, 70) ? 1 : 0, 13, dt);
  for (const c of COLOURS) now.orb[c] = ease(now.orb[c], wild && cards.some((x) => x.uid === mind!.card.uid && x.as[0] === c) ? 1 : 0, 16, dt);

  // ---- the board
  // Half a strike is half as wide to the eye; the water's own rule, which keeps a small strike in sight, hardly narrows it.
  const l = s.lanes.get("h");
  now.cut = ease(now.cut, l !== undefined && l.way.lane.lands > 0 && l.way.lane.lands < l.way.lane.amount ? 1 : 0, 10, dt);
  if (l !== undefined) l.way = { ...l.way, wide: l.way.wide * lerp(1, 0.56, now.cut) };
  const { board } = s;
  for (const x of board.fish) {
    if (x.view.kind !== "ghost") continue;
    const a = s.actor(x.fig);
    if (a === undefined) continue;
    a.fresh = 0;
    a.size = GHOST;
    const here = f.fish.some((y) => y.id === x.id) && !going;
    now.born.set(x.fig, ease(now.born.get(x.fig) ?? 0, here ? 1 : since < REACHED ? 0.62 : since < Infinity ? 1 : 0.62, 6, dt));
    stir(t, s, a, x.id);
  }
  for (const id of now.born.keys()) if (s.actor(id as Actor["id"]) === undefined) now.born.delete(id);
  const maren = s.actor(HERO);
  now.here = maren === undefined || maren.gone || (f.over === "dies" && t.playing === null) ? 0 : clamp(1 - 1.6 * maren.dead);
  if (maren !== undefined && going) {
    if (since < LEFT) maren.play = { coil: 1 };
    else if (since < 0.5) maren.play = { coil: 0, strike: 0.9 };
    else if (maren.play !== null && since < 0.6) maren.play = null;
  } else if (maren !== undefined && now.here === 1) {
    // She draws back from it.
    if (off) maren.play = { coil: 0.7, hit: 0.3 };
    else if (maren.play?.coil === 0.7) maren.play = null;
  }
  reads(t, s, dt);
}
const doing = (a: ArmNow, clock: number) => ({ up: a.up, grip: a.grip, low: a.low, lean: a.lean, clock, nod: now.no * 0.13 * Math.sin((clock - now.noAt) * 19) * Math.exp(-(clock - now.noAt) * 2.2) });

/** A new ghost strains toward the heaviest strike that nothing stands in, until it has been taken hold of: what it is for. */
function stir(t: Table<Ink>, s: Scene, a: Actor, id: number): void {
  if (s.board.playing || a.gone) return;
  const f = t.fight.fish.find((x) => x.id === id);
  const idle = f === undefined || !f.fresh || f.order.kind !== "w" || t.held !== null || s.hand !== null || t.past.at(-1)?.word !== "Ink";
  const l = [...s.lanes.values()].filter((x) => x.live && !x.guarded).sort((x, y) => y.way.lane.lands - x.way.lane.lands)[0];
  if (idle || l === undefined) {
    if (a.play !== null) a.play = null;
    return;
  }
  const u = (t.clock - (t.did?.at ?? 0) - 2.1) % 3.4;
  const k = u < 0 ? 0 : Math.sin(Math.PI * smooth(0, 2, u)) ** 1.3;
  s.touched = s.clock;
  // Only a little way: any further, and its numbers lie on Maren's life or on another's.
  const d = { x: l.way.gx - a.goal.x, y: l.way.way.pts[l.way.way.pts.length - 1]!.y - a.goal.y };
  const far = (15 * k) / Math.max(1, Math.hypot(d.x, d.y));
  a.play = { x: a.goal.x + d.x * far, y: a.goal.y + d.y * far, s: lerp(0.88, 0.97, k) };
}

/** How far the card that an arm has taken still follows the hand; a card of no colour goes to the mark it is held to. */
function pulled(t: Table<Ink>, slot: Slot, n: number): Pt {
  const h = t.held!;
  const mine = now.cards.find((c) => c.uid === h.card.uid);
  if (colourless(h.card) && mine !== undefined) {
    const o = orbsAt(slot, t.measure!, n).find((x) => x.c === mine.as[0])!;
    return { x: (o.x - slot.x) * (n > 1 ? 0.36 : 1), y: Math.max(0, (h.at.y - slot.y) * 0.08) };
  }
  const side = n === 1 ? 24 : 7;
  return { x: clamp((h.at.x - slot.x) * 0.16, -side, side), y: clamp((h.at.y - slot.y) * 0.12, -10, 30) };
}

function poseOf(t: Table<Ink>, uid: number): Pose | null {
  const c = now.cards.find((x) => x.uid === uid);
  const m = t.measure;
  const h = t.held;
  if (m !== null && h?.card.uid === uid && now.no > 0.02) {
    // Held off: out from her, and shaken away.
    const d = { x: h.at.x - m.maren.x, y: h.at.y - m.maren.y - 20 };
    const far = Math.max(1, Math.hypot(d.x, d.y));
    const push = now.no * Math.max(0, 215 - far);
    const since = t.clock - now.noAt;
    return { x: h.at.x + (d.x / far) * push + 13 * now.no * Math.sin(since * 26) * Math.exp(-since * 5), y: h.at.y + (d.y / far) * push, s: heldSize(m.phone) * (1 - 0.08 * now.no), rot: 0.1 * now.no * Math.sign(d.x || 1), alpha: 1 - 0.34 * now.no };
  }
  if (c === undefined || m === null) return null;
  const n = now.arms.length;
  const slot = slotsAt(n, m)[c.slot];
  const a = now.arms[c.slot];
  if (slot === undefined || a === undefined) return null;
  if (now.pour !== null) {
    // Drawn in, with the end of its arm, and into her.
    const u = clamp((t.clock - now.pour.at) / DRAWN);
    const q = a.pts[FRONT] ?? slot;
    const k = u * u;
    return { x: lerp(slot.x, lerp(q.x, m.maren.x, k), smooth(0, 0.6, u)), y: lerp(slot.y, lerp(q.y, m.maren.y, k), smooth(0, 0.6, u)), s: slot.s * lerp(1, 0.18, k), rot: slot.rot + slot.side * u * 0.5, alpha: 1 - smooth(0.5, 0.85, u) };
  }
  return { x: slot.x + a.lean.x, y: slot.y + a.lean.y, s: slot.s, rot: slot.rot };
}

// ---- the painting

const tintOf = (a: ArmNow) => (a.fill > 0.02 ? { cols: a.cols, fill: a.fill } : null);

function under(g: G, s: Scene, t: Table<Ink>): void {
  const { m, clock } = s;
  veil(g, m, 0.34 * now.veil);
  pooled(g, m, clock, now.full, [...new Set(now.cards.flatMap((c) => c.as))].map((c) => IN_INK[c]));
  const n = now.arms.length;
  const slots = slotsAt(n, m);
  if (now.here > 0.02) now.arms.forEach((a, i) => {
    const slot = slots[i];
    if (slot === undefined || a.pts.length === 0) return;
    const o = { up: clamp(a.up), clock, side: slot.side, dusk: a.dusk, tint: tintOf(a), alpha: now.here };
    // The part of it that is round its card is painted over the card (`front`).
    limb(g, a.pts, a.full ? { ...o, to: FRONT + 1 } : o);
    if (a.full || (now.pour !== null && a.low > 0.5)) return;
    const box = placeOf(i, n, m, slot, doing(a, clock));
    place(g, act, box, { show: now.here * clamp(1.4 * (1 - a.low)) * lerp(0.9, 1, clamp(a.up)), lit: a.lit, sleep: a.dusk, deeds: a.deeds, told: a.told, clock });
    if (a.deeds.length === 3 && a.told > 0.02 && t.held === null) COLOURS.forEach((c, j) => { const q = inPlace(box, j); choice(g, act, c, q, q.r, 0, 0, a.told * now.here, clock); });
    limb(g, a.pts, { ...o, from: FRONT });
  });
  for (const x of s.board.fish) if (x.view.kind === "ghost" && x.order.kind === "w" && s.hand?.id !== x.id) shade(g, s, x.fig);
  // One that is only meant yet: where it would stand.
  const k = now.show.drift * (now.pour === null ? 1 : 0);
  const formed = s.board.fish.some((x) => x.view.kind === "ghost" && !t.fight.fish.some((y) => y.id === x.id));
  if (k > 0.03 && !formed) {
    const waits = s.board.fish.filter((x) => x.order.kind === "w").length;
    for (let i = 0; i < now.count.drift; i++) {
      const q = shelter(waits + i, waits + now.count.drift, m);
      ghost(g, act, { ...q, w: GHOST.w * 0.88, h: GHOST.h * 0.88, rot: 0, f: 1 }, clock, 0.8 * k, 0.55 + 0.12 * Math.sin(clock * 2), 0);
    }
  }
}

function shade(g: G, s: Scene, fig: Actor["id"]): void {
  const a = s.actor(fig);
  if (a === undefined || a.fade < 0.03) return;
  const k = a.gone ? 0 : 1;
  ghost(g, act, { x: a.x, y: a.y, w: a.w * (1 + a.swell), h: a.h * (1 + a.swell), rot: a.rot * 0.4, f: a.f }, s.clock, a.fade * k * (1 - 0.25 * clamp(a.dead)), now.born.get(fig) ?? 1, clamp(a.dead));
}

function over_(g: G, s: Scene, t: Table<Ink>): void {
  const { m, clock, board } = s;
  for (const x of board.fish) if (x.view.kind === "ghost" && (x.order.kind !== "w" || s.hand?.id === x.id)) shade(g, s, x.fig);
  // A strike that is more than the power on its plate says what it is made of, where it runs.
  const more = board.playing ? [] : board.fish.filter((x) => x.dies === null && x.parts.length > 1);
  const runs = more.length === 0 ? null : livePins(s);
  for (const x of more) {
    const q = runs!.get(`run:${x.id}`);
    if (q !== undefined) sum(g, x.parts.map((y) => y.n), q, Math.max(20, 13 / m.k));
  }
  for (const d of s.drops) faint(g, d.s, { x: d.x, y: d.y - 46 * (1 - (1 - Math.min(1, d.age)) ** 2) }, Math.max(27, 15 / m.k), smooth(0, 0.08, d.age) * smooth(1.1, 0.7, d.age));
  const foes = [...board.kin.map((k) => ({ fig: k.fig, dazzled: k.dazzled, big: false })), ...(board.hunter === null ? [] : [{ fig: board.hunter.fig, dazzled: (board.lanes.find((l) => l.ref === "h")?.lands ?? 0) < (board.lanes.find((l) => l.ref === "h")?.amount ?? 0), big: true }])];
  const pins = now.show.heat > 0.02 ? livePins(s) : null;
  for (const x of foes) {
    const a = s.actor(x.fig);
    if (a === undefined || a.gone || a.fade < 0.1) continue;
    blinded(g, eyeOn(a), x.big ? 118 : 60, clock, now.show.glow);
    if (x.big && (x.dazzled || now.show.glow > 0.1)) dazzle(g, a.x + a.f * a.w * 0.2, a.y - a.h * 0.42, 58, clock, x.dazzled ? 1 : now.show.glow);
    else if (!x.dazzled && now.show.glow > 0.1) dazzle(g, a.x + a.f * a.w * 0.2, a.y - a.h * 0.42, 34, clock, now.show.glow);
    scald(g, a, a.w * (x.big ? 0.6 : 0.92), a.h * (x.big ? 0.7 : 1), clock, now.show.heat * (x.big ? 0.62 : 1));
    // Only meant yet, so its number is a faint one; promised, the page's own tag says it (base/numbers.tsx).
    const p = pins?.get(x.big ? "" : `plate:${x.fig}`) ?? (x.big ? { x: m.hunterBar.x + 60, y: m.hunterBar.y - 8 } : undefined);
    if (p !== undefined && now.show.heat < 0.7 && t.held?.way?.key.startsWith("pour:") !== true && now.pour === null) faint(g, `−${(x.big ? 1 : 3) * now.count.heat}`, m.phone && !x.big ? { x: p.x - 82, y: p.y } : { x: p.x, y: p.y - (m.phone ? 48 : 32) }, m.phone ? 34 : 23, now.show.heat * 1.9);
  }
  if (now.pour !== null) {
    const cols = [...new Set(now.pour.cards.flatMap((c) => c.as))];
    const since = t.clock - now.pour.at;
    const ghosts = board.fish.filter((x) => x.view.kind === "ghost" && !now.pour!.had.has(x.id)).flatMap((x) => s.actor(x.fig) ?? []);
    out(g, m, since - LEFT, cols.map((c) => IN_INK[c]), ghosts);
    if (cols.includes("glow")) flash(g, m, since - REACHED);
  }
}

function front(g: G, s: Scene, t: Table<Ink>): void {
  const { m, clock } = s;
  const n = now.arms.length;
  const slots = slotsAt(n, m);
  const going = now.pour !== null && t.clock - now.pour.at > DRAWN * 0.5;
  if (now.here < 0.02 || going) return;
  now.arms.forEach((a, i) => {
    const slot = slots[i];
    if (slot === undefined || !a.full || a.grip <= 0.5 || a.pts.length === 0) return;
    limb(g, a.pts, { up: clamp(a.up), clock, side: slot.side, tint: tintOf(a), from: FRONT, alpha: now.here });
  });
  // What each card that waits in an arm will do, on its corner: a small phone writes too small to read it there.
  for (const c of now.cards) {
    const a = now.arms[c.slot];
    const slot = slots[c.slot];
    if (a === undefined || slot === undefined || t.held?.card.uid === c.uid || now.pour !== null) continue;
    const r = m.phone ? 12 / m.k : 17;
    c.as.forEach((x, i) => choice(g, act, x, { x: slot.x + a.lean.x - slot.side * (slot.w * 0.45 - i * r * 1.9), y: slot.y + a.lean.y - slot.h * 0.47 }, r, 0.2, 1, a.fill, clock));
  }
  const h = t.held;
  if (now.wild > 0.02 && h !== null && colourless(h.card)) {
    const i = wildSlot(t.fight, h.card.uid);
    const slot = slots[i];
    const a = now.arms[i];
    if (slot === undefined || a === undefined) return;
    const box = placeOf(i, n, m, slot, doing(a, clock));
    orbsAt(slot, m, n).forEach((o, j) => {
      const q = inPlace(box, j);
      const k = smooth(0, 1, now.orbs);
      choice(g, act, o.c, { x: lerp(q.x, o.x, k), y: lerp(q.y, o.y, k) - 5 * k * Math.sin(clock * 2 + o.x) }, lerp(q.r, o.r, k), now.orb[o.c], k, now.wild, clock);
    });
  }
}

const toy: Toy<Ink> = {
  name: "ink", backdrop, start, over, tick, poseOf, under, over_, front, closing, opening, back,
  out: (f: InkFight) => f.x.arms.map((a) => a.card),
  figure: (a, fig, s) => (s.board.fish.some((x) => x.fig === a.id && x.view.kind === "ghost") ? null : fig),
  may: (f, id, o) => !(o.kind === "e" && f.fish.some((x) => x.id === id && isGhost(f, figOf(x)))),
  tail: (t, fig, v) => {
    // What the card in the hand would add to a follower's power.
    const [is, will] = [t.fight, t.held?.way?.hint === true ? undefined : t.held?.run?.f].map((f) => f?.fish.find((x) => figOf(x) === fig));
    const more = is === undefined || will === undefined ? 0 : powerOf(will) - powerOf(is);
    return more <= 0 || v.board.playing ? null : <Gain n={more} m={t.measure!} />;
  },
  page: ({ table, water, measure }) => <Read table={table} water={water} m={measure} />,
};
mount(toy);
