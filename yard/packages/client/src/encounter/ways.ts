// Where the chips of someone or something off the fight line stand: the room's
// hazard (the drain, the water, the fire), a wave's tell at its way in, and an
// enemy a staged spend brings in. Each is placed here, in that order, against
// every enemy's chip column and against the rows placed before it, so no such
// row stands in a fighter's column (it would read as that fighter's move) or
// on another (screen look 3, defect 3, 2026-12-05: the drain's "2 come in" lay
// under the tell's "1"; the coal heap's tell stood over the first rat's bite;
// the Yard Bull's arrival stood over the road kid). A row that stands off what
// it is about runs a dashed tail down to it.

import type { Content, IntentView, Mark, PlanActor, PlanArrival, TellView } from "@yard/core";
import type { ChipSlot } from "../shared/layout/encounter.ts";
import { BAND, CHIP_H, RAIL } from "../shared/layout/encounter.ts";
import { enemyShare } from "../shared/layout/figures.ts";
import type { Rect } from "../shared/layout/screens.ts";
import { overlaps } from "../shared/layout/screens.ts";
import { standAt } from "../shared/layout/stand.ts";
import { stepsOf } from "./beats.ts";
import type { Chip } from "./chips.ts";
import { intentChips, tellChips } from "./chips.ts";
import { chipBox, faceBox } from "./LineBubble.tsx";
import type { EncounterModel, Extra } from "./model.ts";
import type { ScreenPlan } from "./plan.ts";
import { boardActor, plannedIntent } from "./plan.ts";

/** The gap a row keeps over what stands under it, beside an enemy's column, and over another row. */
const GAP = 6;
/** About an enemy's chip row's half width at u = 1: the column no other row stands in. */
const COLUMN_HALF = 48;
/** The smallest share of its width a row is drawn at to fit a stretch beside a column (ChipRow's own floor is 0.6). */
const FIT = 0.62;
/** About a room chip row's width at u = 1 (a glyph and a number). */
export const ROOM_W = 96;
/** About a door chip's width with two faces and a count, at u = 1. */
export const DOOR_W = 120;
/** What each face more adds to a door chip, what its count takes, and what "≤" before that does, at u = 1. */
const FACE_W = 22;
const ONE_W = 16;
const MOST_W = 16;
/**
 * About a door chip's width at u = 1 with that many faces, and its count, drawn as the most that come ("≤3") or not. Placed as two faces, three
 * and "≤3" ran off the picture's right edge behind a fourth fighter. Regression (a new player on a phone, 2026-12-28): one face with no count was
 * placed as two with one, found no room over the man who waits beside the Peacoat, and its line ran back to him across the Peacoat's chin.
 */
const doorW = (faces: number, count: boolean, most: boolean): number => DOOR_W + (faces - 2) * FACE_W - (count ? 0 : ONE_W) + (most ? MOST_W : 0);
/** About an intent chip's width at u = 1 (a glyph and a number, its small print), and the gap between two in a row. */
const CHIP_W = 84;
const CHIP_GAP = 6;
/** The next turn's move against this turn's. */
export const AHEAD = 0.8;
/** The pause a just-in row leads with at u = 1 (ChipRow). */
const PAUSE_W = 42;

/** The arrow between a chip and what comes of it, or of the turn after, at u = 1 (IntentChips.tsx Then). */
export const THEN_W = 18;
/** Chips of the turn after, at u = 1, with the arrow before them. */
const behindW = (chips: number): number => AHEAD * (THEN_W + (chips + 0.5) * (CHIP_W + CHIP_GAP));

/**
 * About how wide an arrival's row is drawn at u = 1: its chips, of one just in small behind his pause, never under a door's.
 * Placed as a door's 120, a Guest from Below's two chips behind the mark (about 190) reached over a fighter's chips.
 */
export const arrivalW = (chips: number, justIn: boolean): number => Math.max(DOOR_W, rowW(chips, justIn));

/** About how wide a row of moves is drawn at u = 1: so many chips, of one just in small behind his pause. */
const rowW = (chips: number, justIn: boolean): number => (justIn ? PAUSE_W + behindW(chips) : chips * CHIP_W + Math.max(0, chips - 1) * CHIP_GAP);

/** A door's row where what he comes in to do is told with it: its smaller chips and what stops them (IntentChips.tsx Ahead). */
export const doorAheadW = (door: number, chips: number): number => door + behindW(chips);

/** A door's row behind the one whose fall opens it, a glyph and a face, with what they do as they come after it. */
export const doorFallW = (chips: number): number => DOOR_W + THEN_W + (chips - 1) * (CHIP_W + CHIP_GAP);
/** The door with NOW on it before any face, and a count before the word, at u = 1. */
const NOW_W = 106, COUNT_W = 24;
/** The door with NOW on it, and what each blow at them takes. Regression (seen on a phone, 2026-12-25): reckoned a chip too wide, it found no room beside the Runner, and its −12 lay under his row. */
export const doorCallW = (chips: readonly Chip[]): number =>
  NOW_W + (chips[0]?.n === "NOW" ? 0 : COUNT_W) + chips.reduce((w, c) => w + c.faces.length * FACE_W, 0) + (chips.length - 1) * (CHIP_W + CHIP_GAP);

/** A row to place: what it is about (its spot), where its foot stands before anything under it raises it, its width. */
export type WaySpec = {
  /** The point it is about, on the picture: the x it stands over when it can, and where its tail ends. */
  readonly spot: { readonly x: number; readonly y: number };
  /** Its foot before anything under it raises it. */
  readonly foot: number;
  /** About its width at u = 1. */
  readonly w: number;
  /** "far": a tail whenever it stands off its spot (the room's hazard, under the row); "aside": only when it stepped aside. */
  readonly tail: "far" | "aside";
  /**
   * Someone coming in: it stands above the Scene's lane where it crosses it (the room's own chips are not in the lane),
   * and may rise into the case band's strip right of its panel, as a big enemy's chips do; the room's chips stand under
   * the strip (Tar Street's fire, high in the picture).
   */
  readonly coming: boolean;
  /** From off the picture's right edge: its tail, when it steps aside, runs level from it to the edge, over every head. */
  readonly edge?: boolean;
  /** The heads of whom it is about: where there is no room over them it stands beside them (`offDrawn`). */
  readonly heads?: readonly Rect[];
};

/** Where a row stands, the spot it is about, whether a tail runs down to it, and about how wide it is drawn. */
export type WaySlot = ChipSlot & { readonly spot: { readonly x: number; readonly y: number }; readonly tail: boolean; readonly rowW: number };

/**
 * The room's hazard at `at`: its foot on the spot, under the row, as wide as the chips it has. Regression (seen on a phone,
 * 2026-12-25): on Sluice Gate Nine's first turn the water's two chips behind their pause lay on the sign of who comes in.
 */
export function roomSpec(m: EncounterModel, at: Mark, chips = roomChips(m), justIn = m.enc.scene.intent === null): WaySpec {
  const spot = standAt(m.layout.picture, at);
  return { spot: { x: spot.x, y: spot.y }, foot: spot.y, w: chips > 1 || justIn ? arrivalW(chips, justIn) : ROOM_W, tail: "far", coming: false };
}

/**
 * A row for someone not on the fight line yet: over the given waiting figures (its spot their heads), else over the
 * heads of who would stand at `at` (as small as the picture's perspective makes them there; its spot their feet), else
 * at the picture's right edge (its spot the edge, where they walk in from).
 */
export function standSpec(m: EncounterModel, waiting: readonly Extra[], at: Mark | null, tallest: number, w = DOOR_W): WaySpec {
  const l = m.layout;
  const gap = GAP * l.u;
  if (waiting.length > 0) {
    const x = waiting.reduce((s, e) => s + e.feet.x, 0) / waiting.length;
    const top = Math.min(...waiting.map((e) => e.box.y));
    // Regression (a newcomer on Hard, 2026-12-25): under the buttons the Peacoat's own sign was his head.
    return { spot: { x, y: top }, foot: top - gap, w, tail: "aside", coming: true, heads: waiting.map((e) => faceBox(e.feet.x, e.box.y, e.box.h)) };
  }
  if (at !== null) {
    const mark = standAt(l.picture, at);
    return { spot: { x: mark.x, y: mark.y }, foot: mark.y - l.figureH * tallest * mark.scale - gap, w, tail: "aside", coming: true };
  }
  // From off the picture's right edge: the row over the heads' line there, its tail (when it steps aside) level to the
  // edge itself, so it ends on no one standing at the right.
  return { spot: { x: l.backdrop.w, y: l.floor - l.figureH }, foot: l.floor - l.figureH - gap, w, tail: "aside", coming: true, edge: true };
}

/** The row of a wave's tell: over the figures that wait for it, else at its way in; with what they do as they come, or one of them comes in to do, wider. */
export function tellSpec(m: EncounterModel, content: Content, tell: TellView): WaySpec {
  const ctx = { actor: null, you: m.pv.statuses, meter: m.enc.meter, steps: stepsOf(m.enc.beats) };
  const chips = tellChips(tell, ctx);
  const door = doorW(chips[0]!.faces.length, chips[0]!.n !== null, tell.upTo !== null) + (chips.length - 1) * (CHIP_W + CHIP_GAP);
  const first = tell.arrivals.find((a) => a.first !== undefined)?.first;
  const waiting = m.extras.filter((e) => e.kind === "waiting" && e.wave === tell.wave);
  const w = first === undefined ? door : doorAheadW(door, m.layout.phone === true ? 0 : intentChips(first, ctx).length);
  return standSpec(m, waiting, tell.at, Math.max(...tell.arrivals.map((a) => enemyShare(content, a.enemy))), w);
}

type Arriving = PlanActor & { readonly arrival: PlanArrival };

/** Whoever the end of the turn brings in. */
export const arriving = (plan: ScreenPlan | null): Arriving[] => plan?.plan.actors.flatMap((a) => (a.arrival === null ? [] : [{ ...a, arrival: a.arrival }])) ?? [];

/**
 * The figure in the picture of each of them: the one that waits there for his wave, else his shadow under the sign at the
 * door (stage/scene.ts `standersOf`), which steps aside for the fighters. Regression (a player, 2026-12-24, Glass Plates):
 * two who came in as the turn ended had their moves over the men at the door while their shadows stood across the room.
 */
export function figuresFor(m: EncounterModel, comes: readonly Arriving[]): readonly (Extra | undefined)[] {
  const waiting = m.extras.filter((e) => e.kind === "waiting"), taken = new Set<Extra>();
  return comes.map(({ arrival: a }) => {
    const figure = a.waiting !== null ? waiting[a.waiting] : waiting.find((e) => a.wave !== null && e.wave === a.wave && e.id === a.enemy && !taken.has(e));
    if (figure !== undefined) taken.add(figure);
    return figure;
  });
}

/** The row of one the end of the turn brings in: over his figure (`figuresFor`), else at the way he comes by. */
export function arrivalSpec(m: EncounterModel, content: Content, a: Arriving, figure: Extra | undefined, chips: number): WaySpec {
  return standSpec(m, figure === undefined ? [] : [figure], a.arrival.from, enemyShare(content, a.arrival.enemy), arrivalW(chips, a.justIn));
}

/** The one door for all of them, where their rows have no room (WayChips.tsx): over their figures, else at the way they come by. */
export function comersSpec(m: EncounterModel, content: Content, comes: readonly Arriving[], figures: readonly (Extra | undefined)[], faces: number): WaySpec {
  return standSpec(m, figures.filter((f) => f !== undefined), comes[0]!.arrival.from, Math.max(...comes.map((a) => enemyShare(content, a.arrival.enemy))), doorW(faces, true, false));
}

/** Whether two of these rows, or one of them and what is drawn already, lie on one another. */
export const crowdedAt = (m: EncounterModel, slots: readonly WaySlot[], drawn: readonly Rect[]): boolean => {
  const at = slots.map((s) => rowRect(s, m.layout.u));
  return at.some((r, i) => [...at.slice(i + 1), ...drawn].some((o) => overlaps(r, o)));
};

/** How many chips the move of one who comes in takes: his face alone where it is not picked yet, none where he shows nothing. */
export function arrivalChips(m: EncounterModel, plan: ScreenPlan, a: PlanActor): number {
  const move: IntentView | null = a.unknown ? null : plannedIntent(plan, a);
  return a.unknown ? 1 : move === null ? 0 : intentChips(move, { actor: a.statuses, you: m.pv.statuses, meter: m.enc.meter, steps: stepsOf(m.enc.beats) }).length;
}

/** Where each fighter's own row stands, as wide as its chips and the just-in mark make it, within its stretch. Regression (2026-12-24): at Dutch Albrecht's Funeral the arrow of the first man's grey chip lay on the last word of the rule's slip.
 *
 * `file`: the case's file as it is drawn. A big head's row that it hangs over goes beside the head (IntentChips.tsx
 * `placeRow`), and that place is given too. Regression (seen on a phone, 2026-12-24): at Box Forty-One the first digger's
 * stood there, on the rule's "Nine".
 */
export function rowsAt(m: EncounterModel, file?: Rect): Rect[] {
  const u = m.layout.u;
  return m.layout.chips.flatMap((slot, i) => {
    const e = m.enc.enemies[i];
    const n = e?.intent === null || e === undefined ? 1 : intentChips(e.intent, { actor: e.statuses, you: m.pv.statuses, meter: m.enc.meter, steps: stepsOf(m.enc.beats) }).length;
    const at = (c: ChipSlot): Rect => {
      const one = chipBox(c, u);
      const w = Math.min(Math.max(c.w, one.w), rowW(n, e?.justIn === true) * u);
      return { x: c.align === "end" ? c.x + c.w - w : c.align === "start" ? c.x : Math.max(c.x, c.over - w / 2), y: one.y, w, h: one.h };
    };
    const over = at(slot);
    return slot.beside !== undefined && file !== undefined && overlaps(file, over) ? [over, at(slot.beside)] : [over];
  });
}

/** How large a phone draws what the case pays, under the run bar, and how wide a letter of its numbers is, a thing's gap and the paper's edge (SpendClip.tsx `clip-rule`). */
const PAY = { thing: 16, letter: 6.6, gap: 4, edge: 8, h: 22 } as const;

/**
 * About where a phone says what the case pays, at the run bar's end, and with it the turn a quick pay goes by; null where
 * it says nothing there. Regression (a first player on a phone, 2026-12-24): at a rush job the plate of who comes in lay on
 * the clock's 1/3, in the turn the three are planned by it.
 */
export function payRect(m: EncounterModel): Rect | null {
  const { runBar, phone } = m.layout;
  const pay = m.enc.paying?.now;
  if (phone !== true || pay === undefined) return null;
  const thing = (letters: number): number => PAY.thing + (letters === 0 ? 0 : PAY.gap + letters * PAY.letter) + PAY.gap;
  const gold = pay.goldRange === undefined ? String(pay.gold) : `${pay.goldRange.min}-${pay.goldRange.max}`;
  const w = (pay.mark === undefined ? 0 : thing(3)) + (gold === "0" ? 0 : thing(gold.length)) + (pay.relic ? thing(0) : 0) + (pay.card ? thing(pay.picks === undefined ? 0 : 1) : 0) + (pay.owes === undefined ? 0 : thing(0)) + 2 * PAY.edge;
  return { x: runBar.x + runBar.w - 4 - w, y: runBar.y + runBar.h, w, h: PAY.h };
}

/**
 * Where every row stands that is no fighter's own as his turn begins: the room's at its place, or in the Scene's lane where
 * it has none (SceneChips.tsx), who the door tells, and who comes in as the turn ends; for whatever finds a place beside
 * them (the rule's slip, Says.tsx). Regression (seen on a phone, 2026-12-24): in the Ragman's Vault the clock, in the lane,
 * lay on the slip's first words.
 */
export function waysAt(m: EncounterModel, content: Content, plan: ScreenPlan | null, file: readonly Rect[]): Rect[] {
  const { at, tell } = m.enc.scene, intent = roomShows(m);
  const comes = arriving(plan), figures = figuresFor(m, comes);
  const rows = comes.flatMap((a, i) => ((chips) => (chips === 0 ? [] : [arrivalSpec(m, content, a, figures[i], chips)]))(arrivalChips(m, plan!, a)));
  const specs = [...(at === null || intent === null ? [] : [roomSpec(m, at)]), ...(tell === null || comes.some((a) => a.arrival.wave === tell.wave) ? [] : [tellSpec(m, content, tell)]), ...rows];
  const u = m.layout.u;
  const lane = m.layout.scene, laneW = Math.min(lane.w, ROOM_W * u);
  const inLane = at !== null || intent === null ? [] : [{ x: lane.x + (lane.w - laneW) / 2, y: lane.y + lane.h - CHIP_H * u, w: laneW, h: CHIP_H * u }];
  return [...inLane, ...placeWays(m, specs, file, bareOf(m, plan)).map((s) => rowRect(s, u))];
}

/** The box of a row where it is placed. */
const rowRect = (s: WaySlot, u: number): Rect => ({ x: s.over - s.rowW / 2, y: s.foot - CHIP_H * u, w: s.rowW, h: CHIP_H * u });

/** What the room's sign shows: its move, or on your first turn, which a room that hurts you sits out, the one after. */
const roomShows = (m: EncounterModel): IntentView | null => m.enc.scene.intent ?? m.enc.scene.next ?? null;

/** How many chips that is. */
function roomChips(m: EncounterModel): number {
  const move = roomShows(m);
  return move === null ? 0 : intentChips(move, { actor: null, you: m.pv.statuses, meter: m.enc.meter, steps: stepsOf(m.enc.beats) }).length;
}

/** The room's own sign, at what it acts by; null where it has none, or no such place. */
export function roomSign(m: EncounterModel): Rect | null {
  const { at } = m.enc.scene, intent = roomShows(m);
  return at === null || intent === null ? null : rowRect(placeWays(m, [roomSpec(m, at)])[0]!, m.layout.u);
}

/**
 * Places each row in order: clear of every enemy's chip column, above whatever stands under it, and above every row
 * before it that it overlaps; where there is no room above that row under the run bar, beside it instead. `file`: the
 * case's file as the page draws it, with the tabs that hang from it: no row lies on them, whose circles one plans by.
 * Regression (a reader with a phone, 2026-12-24): at Down Number Nine the grey 18 of the man in the cage lay over "Talk the miner out".
 * `drawn`: the men's rows and the rule's sign as the page draws them. A man's row in two lines is higher than it is
 * reckoned here, and under the buttons there is no room over it: whatever would lie on one stands beside it.
 */
export function placeWays(m: EncounterModel, specs: readonly WaySpec[], file: readonly Rect[] = m.layout.phone === true ? [m.layout.band] : [], bare: readonly boolean[] = [], drawn: readonly Rect[] = []): WaySlot[] {
  const placed: WaySlot[] = [];
  const pay = payRect(m), men = pay === null ? [] : rowsAt(m);
  const lies = (s: WaySlot): Rect => rowRect(s, m.layout.u);
  for (const s of specs) {
    const place = (file: readonly Rect[]): WaySlot => {
      const over = placeOne(m, s, placed, [], file, bare);
      return over.crowded ? placeOne(m, s, [], placed, file, bare).slot : over.slot;
    };
    let slot = place(file);
    // Under what the case pays where there is room over the men; else beside it, over whoever stands there.
    if (pay !== null && overlaps(lies(slot), pay)) {
      const under = place([...file, pay]);
      const w = slot.rowW, over = pay.x - GAP * m.layout.u - w / 2;
      slot = [...men, ...placed.map(lies)].some((r) => overlaps(lies(under), r)) ? { ...slot, x: over - w / 2, w, over, tail: true } : under;
    }
    slot = offDrawn(m, slot, [...drawn, ...(s.heads ?? [])], [...file, ...(pay === null ? [] : [pay]), ...placed.map(lies), ...(s.heads === undefined ? [] : rowsAt(m))]);
    // Stacked over a row about the same spot (the drain's arrivals and the tell at the drain), it shares that row's tail.
    const shared = placed.some((p) => p.tail && Math.abs(p.over - slot.over) < 2 && Math.hypot(p.spot.x - slot.spot.x, p.spot.y - slot.spot.y) < 4);
    placed.push(shared || onAMan(m, slot.spot) || (s.coming && throughAMan(m, slot)) ? { ...slot, tail: false } : slot);
  }
  return placed;
}

/**
 * Whether one of the men stands where a line back to `to` would end: it would point at him. Regression (somebody new by
 * thumb, 2026-12-25): in the rats' cellar the chain from the chute's sign ended at Al's shoes.
 */
const onAMan = (m: EncounterModel, to: { readonly x: number; readonly y: number }): boolean =>
  m.layout.enemyFeet.some((f, i) => {
    const h = m.layout.enemyDrawn[i] ?? 0;
    return Math.abs(to.x - f.x) <= 0.3 * h && to.y >= f.y - h && to.y <= f.y + GAP * m.layout.u;
  });

/**
 * Whether a line from a row to its spot would run through one of the men, or through what he is about to do: then it tells of nobody, and the face
 * on the sign says who. Regression (a new player on a phone, 2026-12-28): the line to the man at the door ran over the Peacoat and behind his 2x 7.
 */
function throughAMan(m: EncounterModel, slot: WaySlot): boolean {
  const { enemyFeet, enemyDrawn } = m.layout;
  const men = enemyFeet.map((f, i): Rect => { const h = enemyDrawn[i] ?? 0; return { x: f.x - 0.18 * h, y: f.y - h, w: 0.36 * h, h }; });
  const at = (t: number) => ({ x: slot.over + (slot.spot.x - slot.over) * t, y: slot.foot + (slot.spot.y - slot.foot) * t });
  return [...men, ...rowsAt(m)].some((r) => Array.from({ length: 41 }, (_, k) => at(k / 40)).some((p) => p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h));
}

/**
 * The row where it lies on none of `drawn`: at its own height, the nearest place beside them that is clear of everything
 * else there too, with a line back to its spot; where there is none, it stays.
 */
function offDrawn(m: EncounterModel, slot: WaySlot, drawn: readonly Rect[], others: readonly Rect[]): WaySlot {
  const l = m.layout, u = l.u, gap = GAP * u, w = slot.rowW;
  const at = (over: number): Rect => rowRect({ ...slot, over }, u);
  if (!drawn.some((r) => overlaps(at(slot.over), r))) return slot;
  const men = l.enemySlots.map((s, i): Rect => ({ x: s.x, y: l.enemyFeet[i]!.y - (l.enemyDrawn[i] ?? 0), w: s.w, h: l.enemyDrawn[i] ?? 0 }));
  const augie: Rect = { x: l.augie.feet.x - l.augie.height * 0.2, y: l.augie.feet.y - l.augie.height, w: l.augie.height * 0.4, h: l.augie.height };
  const all = [...drawn, ...others, ...men, augie, l.runBar, ...l.favors, ...(l.phone !== true ? habitsAt(m) : l.health !== undefined ? [l.health] : [])];
  const places = all.flatMap((r) => [r.x - gap - w / 2, r.x + r.w + gap + w / 2]).filter((x) => x - w / 2 >= 4 && x + w / 2 <= l.backdrop.w - 4);
  const over = places.filter((x) => !all.some((r) => overlaps(at(x), r))).sort((a, b) => Math.abs(a - slot.over) - Math.abs(b - slot.over))[0];
  return over === undefined ? slot : { ...slot, x: over - w / 2, w, over, tail: true };
}

/** Where the names of the Habits in play stand on a desk: at most four and the "+N", in columns of as many as the rail is high (InPlayRail.tsx). Regression (a reader, 2026-12-24): the lamp's Exposed 2 lay on a Habit's name. */
export function habitsAt(m: EncounterModel): Rect[] {
  const l = m.layout.inPlay, n = Math.min(5, m.pv.habits.length);
  if (n === 0) return [];
  const rows = Math.max(1, Math.floor(l.h / RAIL.row));
  return [{ x: l.x, y: l.y, w: l.w * Math.ceil(n / rows), h: Math.min(n, rows) * RAIL.row }];
}

/**
 * Over which of the men nothing stands: every move is hidden, and what he spends leaves this one doing nothing (IntentChips.tsx
 * draws him no row), so whoever comes in may be told there. Regression (seen on a phone, 2026-12-24): in the Midnight
 * Incline five who come in kept off the places of two such, and lay on one another.
 */
export function bareOf(m: EncounterModel, plan: ScreenPlan | null): boolean[] {
  return m.layout.chips.map((_, i) => {
    const e = m.enc.enemies[i];
    return e !== undefined && m.enc.intentsHidden && plan?.staged === true && boardActor(plan.plan, e.uid)?.acts === false;
  });
}

type Span = { readonly from: number; readonly to: number };

/**
 * One row: `before`, rows it stands above where it overlaps them; `beside`, rows it steps aside from as it does from an
 * enemy's column. `crowded`: standing above `before` would put it under the run bar, where it is pushed back down.
 */
function placeOne(m: EncounterModel, s: WaySpec, before: readonly WaySlot[], beside: readonly WaySlot[], file: readonly Rect[], bare: readonly boolean[]): { readonly slot: WaySlot; readonly crowded: boolean } {
  const l = m.layout;
  const u = l.u;
  const half = (s.w * u) / 2;
  const spot = s.spot;
  // A man's column is as wide as his row, and no narrower than one chip.
  const wide = rowsAt(m);
  const enemies: (Span & { readonly top: number })[] = l.chips.flatMap((c, i) => bare[i] === true ? [] : [{ from: Math.min(wide[i]!.x, c.over - COLUMN_HALF * u), to: Math.max(wide[i]!.x + wide[i]!.w, c.over + COLUMN_HALF * u), top: wide[i]!.y }]);
  // On a phone the IN PLAY rail stands from the stage's top beside the left column: a row keeps off it as off a column
  // (unit hermark-phone, mend r1: a wave's clock lay over the rail's MORE).
  const rail: Span[] = l.phone === true && m.pv.habits.length > 0 ? [{ from: l.inPlay.x, to: l.inPlay.x + l.inPlay.w }] : [];
  // His health hangs under the file there, over the heads of who waits at the left: who comes in, and what the room does, is told beside it.
  const slip: Span[] = l.phone === true && l.health !== undefined ? [{ from: l.health.x, to: l.health.x + l.health.w }] : [];
  const columns = [...enemies, ...rail, ...slip, ...beside.map((p) => ({ from: p.over - p.rowW / 2, to: p.over + p.rowW / 2 }))].sort((a, b) => a.from - b.from);
  // The free stretches along the chips' line, between the columns and the screen's edges.
  const gaps: { from: number; to: number }[] = [];
  // On a phone the left column (the piles under the left thumb) stands from the foot up: a row keeps right of it, so it
  // never lies over the draw pile (unit hermark-phone, verify r1: the Coal Chute's "Boarded up" over the draw pile).
  const left = l.phone === true ? l.leftColumn.x + l.leftColumn.w + 4 : 4;
  let edge = left;
  for (const c of columns) {
    if (c.from - GAP * u > edge) gaps.push({ from: edge, to: c.from - GAP * u });
    edge = Math.max(edge, c.to + GAP * u);
  }
  gaps.push({ from: edge, to: l.backdrop.w - 4 });
  const x0 = Math.max(left + half, Math.min(l.backdrop.w - 4 - half, spot.x));
  const near = (g: { from: number; to: number }) => Math.abs(x0 - Math.max(g.from, Math.min(g.to, x0)));
  // Over its spot when no column stands there; else the nearest stretch the row fits in (drawn smaller to fit,
  // ChipRow) within a column's reach; else, in a row too crowded for that, over the chips' line astride the two columns
  // nearest the spot, its middle in the gap between them, so it is neither's: a stretch at the row's far end would run
  // its tail across every enemy (six rats in skin A at 1440).
  const reach = 2 * COLUMN_HALF * u + half + GAP * u + beside.reduce((n, p) => n + p.rowW + GAP * u, 0);
  const gap = gaps.filter((g) => g.to - g.from >= FIT * s.w * u && near(g) <= reach).sort((a, b) => near(a) - near(b))[0];
  const free = gap !== undefined && near(gap) === 0 && x0 - half >= gap.from && x0 + half <= gap.to;
  const between = columns.slice(1).map((c, i) => (columns[i]!.to + c.from) / 2).sort((a, b) => Math.abs(a - x0) - Math.abs(b - x0))[0];
  const astride = !free && gap === undefined && between !== undefined;
  const span = free || (gap === undefined && !astride) ? { from: Math.max(left, x0 - 2 * half), to: Math.min(l.backdrop.w - 4, x0 + 2 * half) } : astride ? { from: Math.max(left, between! - half), to: Math.min(l.backdrop.w - 4, between! + half) } : gap!;
  const room = Math.min(half, (span.to - span.from) / 2);
  const x = astride ? between! : Math.max(span.from + room, Math.min(span.to - room, x0));
  const under = (a: number, w: number) => a < x + half && a + w > x - half;
  let foot = s.foot;
  // Above every enemy's head under it, and above the chips of any column it stands in.
  l.enemySlots.forEach((sl, i) => {
    if (!under(sl.x, sl.w)) return;
    const chips = l.chips[i];
    const inColumn = chips !== undefined && bare[i] !== true && chips.over + COLUMN_HALF * u > x - half && chips.over - COLUMN_HALF * u < x + half;
    foot = Math.min(foot, l.enemyFeet[i]!.y - (l.enemyDrawn[i] ?? 0) - GAP * u, inColumn ? wide[i]!.y - GAP * u : Infinity);
  });
  // Stepped aside, it stands over the chips' line beside it too, so it never reads as one more chip of that row.
  if (!free) for (const c of enemies) if (c.from < x + 2 * half && c.to > x - 2 * half) foot = Math.min(foot, c.top - GAP * u);
  if (under(l.augie.feet.x - l.augie.height * 0.2, l.augie.height * 0.4)) foot = Math.min(foot, l.augie.feet.y - l.augie.height - GAP * u);
  if (s.coming && under(l.scene.x, l.scene.w)) foot = Math.min(foot, l.scene.y - GAP * u);
  // Above the calling cards of whoever owes him one, where its foot would stand among them. Regression (2026-12-24, on a desk): what
  // Rosa's counter does lay on Kid Donnelly's card, and in the rats' cellar who comes in on Mrs. Abernathy's.
  const cards = l.favors.filter((r) => under(r.x, r.w) && foot - CHIP_H * u < r.y + r.h && foot > r.y);
  if (cards.length > 0) foot = Math.min(foot, ...l.favors.map((r) => r.y - GAP * u), (l.favorsHead?.y ?? Infinity) - GAP * u);
  // Above every row placed before it that it would overlap (the drain's arrivals and the wave's tell, both at the drain).
  for (const p of before) if (p.over - p.rowW / 2 < x + half && p.over + p.rowW / 2 > x - half) foot = Math.min(foot, p.foot - CHIP_H * u - GAP * u);
  // Under the buttons of the run bar and the case's file, and on a desk under the names of the Habits in play; the room's chips under the
  // whole of the band's strip, and under the tags that hang from the steps, wherever the file is still being drawn.
  // Regression (a player, 2026-12-24): on the Mayor's Special the clock lay over what the speech does as it is filled.
  const tags = m.enc.beats.some((b) => b.steps.some((x) => !x.filled && (x.onFillParts.length > 0 || x.life !== undefined))) ? (BAND.tab - BAND.pad) * u : 0;
  // On a phone the file is mostly less tall than its strip, and over the detective's head there is just the room for them.
  // Regression (seen on a phone, 2026-12-24): in the rats' cellar the sign of the chute lay on his head for the whole fight.
  const strip = l.phone === true && file[0] !== undefined ? { ...l.band, h: file[0].y + file[0].h - l.band.y } : l.band;
  const lids = [0, ...[l.runBar, ...file, ...(l.phone === true ? [] : habitsAt(m)), ...(s.coming ? [] : [{ ...strip, h: strip.h + tags }])].filter((r) => under(r.x, r.w)).map((r) => r.y + r.h)];
  const top = Math.max(...lids) + CHIP_H * u + 4;
  const crowded = foot < top && before.some((p) => p.over - p.rowW / 2 < x + half && p.over + p.rowW / 2 > x - half && p.foot - CHIP_H * u < top + GAP * u);
  foot = Math.max(top, foot);
  const to = s.edge === true ? { x: spot.x, y: foot - (CHIP_H * u) / 2 } : spot;
  // Pushed down under the names of the Habits, straight below its place, it needs no line back to it through them.
  const below = foot > to.y && Math.abs(to.x - x) <= 2;
  const off = !below && Math.hypot(to.x - x, to.y - foot) >= 12 * u;
  const tail = s.tail === "far" ? off : off && Math.abs(x - x0) > 2;
  return { slot: { x: span.from, w: span.to - span.from, foot, over: x, align: "centre", spot: to, tail, rowW: 2 * half }, crowded };
}
