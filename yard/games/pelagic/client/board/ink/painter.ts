// The ink by hand, as it is drawn (the contract's 3.4): Maren holds up a card's empty place for each card her next ink
// takes. A card that is held is answered there: an arm leans to it, and its place shows what that card's colour would do;
// a card of no colour is offered the three. The last arm full, the arms draw the cards in, and what comes of it is told by
// the scene (draw.ts `ink`); then they sleep until her next turn. It is told what is held (ink.tsx) and decides nothing:
// what an ink would do is the engine's answer, on the board already (live.ts `hold`). Drawn by the stage, a frame at a time.

import type { Rect } from "../../../../../packages/shell/src/game.ts";
import type { FallView } from "../../../mechanics/fall/observe.ts";
import type { Colour } from "../../../mechanics/types.ts";
import type { Coat } from "../../../skin/cuttle.ts";
import type { Act } from "../../../skin/palette.ts";
import { over } from "../clear.ts";
import { IN_INK, pooled, veil } from "../skin-cloud.ts";
import type { Measure, Pt } from "../measure.ts";
import { TAU, clamp, lerp, smooth } from "../measure.ts";
import type { Scene } from "../scene.ts";
import type { Slot } from "./skin-arms.ts";
import { FRONT, limb, placeOf, reach, slotsAt, slotsBox } from "./skin-arms.ts";
import { cuttlefish } from "./skin-cuttle.ts";
import { choice, inPlace, place, tag } from "./skin-place.ts";

type G = CanvasRenderingContext2D;
export const COLOURS: readonly Colour[] = ["glow", "drift", "heat"];

/** From the last card let go: the arms have drawn the cards in, and they are back behind her. In seconds. */
const DRAWN = 0.2;
const AFTER = 0.7;
const LONGEST = 4;
/** An ink made, the arm the next one wants more goes up beside the sleeping ones: all the way at first, its place lit, for this long in seconds; then it stays half up. */
const SHOWN = 1.3;
const HALF_UP = 0.56;
/** An ink begun beckons for the card it still wants: its empty place goes up over the others, nods twice and is back, once in so many seconds. */
const BECKON = { every: 2.5, up: 24, curl: 12 } as const;

/** A card in an arm, or over her, and the colours it goes in as. */
export type InArm = { readonly card: number; readonly as: readonly Colour[] };
/** One of hers in an arm. `wild`: it has no colour of its own, so what it does is picked, and can be picked again until the ink is made (`picked`, null: not yet). */
export type Given = InArm & { readonly wild: boolean; readonly picked: Colour | null };
/** What the page knows: how many cards the next ink takes, whether she takes none now, the cards in her arms, and the card held. */
export type Told = {
  readonly takes: number;
  /** She takes none now: inked already, or too few cards in the hand. */
  readonly asleep: boolean;
  /** She has inked this turn, and `takes` is what the next one wants. */
  readonly done: boolean;
  readonly arms: readonly Given[];
  /** The arm whose card is asked what it does: the first with nothing picked, or one whose sign was pressed. */
  readonly open: number | null;
  /** The number of what each colour does (`FallView.ink.gives`). */
  readonly gives: Readonly<Record<Colour, string>>;
  /** And of what it does to the small ones and to the hunter, where they get it differently (`FallView.ink.parts`). */
  readonly parts: FallView["ink"]["parts"];
  /** Of a card of no colour that is asked for one: those that would do nothing now. */
  readonly idle: readonly Colour[];
  /** The choice of the card in an arm that the pointer is on. */
  readonly look: { readonly arm: number; readonly colour: Colour } | null;
  /** The card held: its colours (none: she picks one), whether it is over her and as what: one of no colour that is on no choice, as all three; and whether it goes to every arm that is empty, all in one colour (1) or each in its own (2), or to one (0). */
  readonly held: { readonly card: number; readonly clouds: readonly Colour[]; readonly over: boolean; /** The three stand open. */ readonly opens: boolean; readonly as: readonly Colour[]; readonly fills: 0 | 1 | 2 } | null;
};

/** `stands`: how much of a cuttlefish there is in its place; the coat it wears, the one before it, and since when. */
type ArmNow = { up: number; upV: number; grip: number; low: number; dusk: number; fill: number; cols: readonly string[]; lean: { x: number; y: number }; pts: Pt[]; full: boolean; lit: number; told: number; deeds: readonly Colour[]; stands: number; wears: Coat; was: Coat; wore: number };
const arm = (): ArmNow => ({ up: 0, upV: 0, grip: 1, low: 1, dusk: 0, fill: 0, cols: [], lean: { x: 0, y: 0 }, pts: [], full: false, lit: 0, told: 0, deeds: [], stands: 0, wears: "plain", was: "plain", wore: -9 });
const ease = (x: number, to: number, w: number, dt: number): number => x + (to - x) * (1 - Math.exp(-w * dt));

/** The arm a held card goes to: of those with none, the nearest her head. */
const freeArm = (t: Told): number => Math.min(t.arms.length, t.takes - 1);
/** One that fills every arm runs through the three colours, each for so long, in seconds: all of it at once, or in each arm another. */
const WEARS = 0.9;

/**
 * The three things a card of no colour may do, out in the open water past her arms, each a drop of her ink with what it does
 * and its number: large enough to be seen for what they are, and to be hit by a finger. The lead, 2026-12-24, of a stranger
 * who found three small signs over the card: "Ink's three are large and out in the water". `row`: how high (`orbRow`).
 */
export function orbsAt(n: number, m: Measure, row: number | null): readonly (Pt & { readonly c: Colour; readonly r: number })[] {
  const r = Math.max(56, m.phone ? 31 / m.k : 0);
  const first = slotsBox(n, m).r + r + 26;
  return COLOURS.map((c, i) => ({ c, r, x: first + i * r * 2.3, y: Math.max(r * 1.16, row ?? orbRows(m)[0]!) + (i === 1 ? 10 : 0) }));
}

/** How high the three may stand: where hers strike from, and with somebody there further down. */
const orbRows = (m: Measure): readonly number[] => [m.zone.cy - 16, ...Array.from({ length: 21 }, (_, i) => m.y(300 + i * 10))];

/**
 * How high they stand so that they hide as little as can be of each in the water and of its numbers (`taken`, in the
 * stage's units). Regression (a player, 2026-12-28): they lay on the followers sent to strike, and what they would do is
 * told by those numbers.
 */
export function orbRow(n: number, m: Measure, taken: readonly Rect[]): number {
  const lies = (row: number): number => orbsAt(n, m, row).reduce((sum, o) => sum + taken.reduce((s, t) => s + over({ x: o.x - o.r, y: o.y - o.r, w: 2 * o.r, h: 2 * o.r }, t) / (t.w * t.h), 0), 0);
  return orbRows(m).reduce((best, row) => (lies(row) < lies(best) ? row : best));
}

/**
 * What the card in arm `i` gives, on its own face: its colours' signs, each with its number. Where the cards lie over one
 * another they stand in two rows, by turns. Regression (a stranger's run, 2026-12-23): each card of two showed all three colours in a
 * row over it, five signs in a heap, and nobody could see that each gives its own. `bare`: where the cards themselves lie over one
 * another, the sign alone, without its number and on its own card's upper edge: with it, each lay across two cards (two players by finger, 2026-12-28).
 */
export function signsAt(n: number, m: Measure, i: number, as: readonly Colour[]): readonly (Pt & { readonly c: Colour; readonly r: number; readonly bare: boolean })[] {
  const slot = armSlot(n, m, i);
  const size = (part: number): number => Math.max(slot.w * part, m.phone ? 11.5 / m.k : 0);
  const close = n > 1 && Math.abs(armSlot(n, m, 0).x - armSlot(n, m, 1).x) < slot.w * 1.2;
  const r = size(close || as.length > 1 ? 0.23 : 0.26);
  const bare = overlaid(n, m);
  if (bare) return as.map((c, j) => ({ c, r, bare, x: slot.x, y: Math.max(slot.y - slot.h / 2 - 0.2 * r + j * 2.1 * r, 1.2 * r) }));
  const row = Math.max(close ? 3.4 * r : 1.8 * r, m.phone ? 36 / m.k : 0);
  // On the lowest phones the first of the rows would stand over the water's edge.
  const y = Math.max(close ? armSlot(n, m, n >> 1).y : slot.y, m.phone ? 1.5 * row + 1.1 * r : 0);
  const mid = close ? (i % 2 === 1 ? y : y - row) : y - 0.12 * slot.h;
  return as.map((c, j) => ({ c, r, bare, x: slot.x, y: mid + (j - (as.length - 1) / 2) * 1.8 * r }));
}

/** Her arms' places, the last of them the nearest her head and the first to be filled. */
export const armSlot = (n: number, m: Measure, i: number): Slot => slotsAt(n, m)[n - 1 - i]!;

/** Whether the cards of an ink of `n` lie over one another in her arms: there only their pictures are drawn, for their names cut each other off. */
export const overlaid = (n: number, m: Measure): boolean => n > 1 && Math.abs(armSlot(n, m, 0).x - armSlot(n, m, 1).x) < armSlot(n, m, 0).w * 0.96;

export class InkPainter {
  told: Told = { takes: 1, asleep: true, done: false, arms: [], open: null, gives: { glow: "", drift: "", heat: "" }, parts: {}, idle: [], look: null, held: null };
  /** Where the held card is, in the stage's units. */
  at: Pt | null = null;
  /** How high the three stand (`orbRow`): the page says it, for the places they take there. */
  row: number | null = null;
  private arms: ArmNow[] = [arm()];
  private pour: { readonly at: number; readonly cards: readonly InArm[]; readonly n: number } | null = null;
  /** When the arm the next ink wants more went up: null while the ink is made, long ago where it was made before this page. */
  private moreAt: number | null = -9;
  /** Since when an ink begun has wanted a card more. */
  private wantsAt: number | null = null;
  private clock = -1;
  private full = 0;
  private no = 0;
  private noAt = -9;
  /** How far the three choices of a card of no colour are out in the water, and the arm they come out of. */
  private wild = 0;
  private from = 0;
  private cards: readonly InArm[] = [];
  private wan = 0;
  private act: Act = "blue";
  private calm = false;
  private readonly orb: Record<Colour, number> = { glow: 0, drift: 0, heat: 0 };

  /** The last card is let go: the arms draw in what they hold and what is over her. */
  go(): void {
    this.pour = { at: this.clock, cards: this.cards, n: this.told.takes };
  }
  private doing(a: ArmNow) {
    const t = this.clock - this.noAt;
    return { up: a.up, grip: a.grip, low: a.low, lean: a.lean, clock: this.clock, nod: this.no * 0.13 * Math.sin(t * 19) * Math.exp(-t * 2.2) };
  }

  private tick(s: Scene): void {
    const dt = this.clock < 0 ? 0 : clamp(s.clock - this.clock, 0, 0.1);
    this.clock = s.clock;
    this.calm = s.calm;
    const { m } = s;
    const { told } = this;
    const since = this.pour === null ? Infinity : this.clock - this.pour.at;
    // The page says she has inked once it has shown it all: until then her arms stay down.
    if (since > AFTER && (told.asleep || since > LONGEST)) this.pour = null;
    const going = this.pour !== null;
    // While she comes down into the hunt she swims with all eight; they go up where she stays.
    const comes = s.clock < s.arrives;
    const held = going ? null : told.held;
    const n = going ? this.pour!.n : told.takes;
    while (this.arms.length < n) this.arms.push(arm());
    if (!going) this.arms.length = n;
    const inArms: readonly InArm[] = going ? this.pour!.cards : [...told.arms, ...(held?.over === true && !told.asleep ? Array<InArm>(held.fills > 0 ? n - told.arms.length : 1).fill(held) : [])];
    const slots = slotsAt(n, m);
    const meant = held === null || told.asleep ? -1 : freeArm(told);
    const isMeant = (i: number): boolean => i === meant || (meant >= 0 && held!.fills > 0 && i > meant);
    // An ink begun wants one card more: the arm with none asks for it, raised over the others (a stranger's run, 2026-12-23: with one card of two in her arms "nothing happened and nothing said why"). It came down to the hand, and so went under the card beside it (the lead, the same day).
    const wants = held === null && !told.asleep && !going && told.arms.length > 0 && told.arms.length < n ? told.arms.length : -1;
    // What the next ink wants is seen as this one is made: one arm more, with its empty place (a stranger, 2026-12-23: "I was not told that the second ink wants two cards").
    const more = told.done && !going && !comes ? n - 1 : -1;
    if (going) this.moreAt = null;
    else if (!told.asleep) this.moreAt = -9;
    else if (more >= 0) this.moreAt ??= s.clock;
    const shown = more >= 0 && s.clock - (this.moreAt ?? s.clock) < SHOWN;
    if (wants < 0) this.wantsAt = null;
    else this.wantsAt ??= s.clock;
    const t = this.wantsAt === null ? 0 : (s.clock - this.wantsAt) % BECKON.every;
    const raised = smooth(0, 0.4, t) * (1 - smooth(1.75, 2.2, t));
    const curl = t > 0.4 && t < 1.75 ? 0.5 - 0.5 * Math.cos(((t - 0.4) / 1.35) * 2 * TAU) : 0;
    const asks = s.calm ? 0.6 : raised;
    this.arms.forEach((a, i) => {
      const has = inArms[i];
      const up = i === more ? (shown && !s.calm ? 1 : HALF_UP) : going || told.asleep || comes ? 0 : 1;
      a.upV += (68 * (up - a.up) - 12.5 * a.upV) * dt;
      a.up += a.upV * dt;
      if (since < DRAWN) Object.assign(a, { up: 1 - 0.82 * (since / DRAWN) ** 2, upV: 0 });
      if (s.calm) Object.assign(a, { up, upV: 0 });
      a.full = has !== undefined && !(going && since > DRAWN);
      a.dusk = ease(a.dusk, i === more && shown ? 0 : told.asleep && !going ? 1 : 0, 5, dt);
      a.grip = ease(a.grip, a.full || !isMeant(i) ? 1 : 0.12, a.full ? 17 : 9, dt);
      a.low = comes ? 1 : ease(a.low, going ? 1 : i === more ? 0 : told.asleep ? 0.3 - 0.3 * this.no : 0, going ? 14 : 4.2, dt);
      a.fill = ease(a.fill, a.full ? 1 : 0, a.full ? (going ? 17 : 5.5) : 14, dt);
      if (has !== undefined) a.cols = has.as.map((c) => IN_INK[c]);
      const free = isMeant(i) && told.arms[i] === undefined;
      a.lit = ease(a.lit, i === more ? (shown ? 0.8 : 0) : i === wants ? 0.45 + 0.55 * asks : free ? 1 : a.full || held === null || told.asleep ? 0 : 0.3, 12, dt);
      // Also with the card right over it: it went dashed there, as if it would not take it (the lead, 2026-12-24).
      a.told = ease(a.told, free ? 1 : 0, 12, dt);
      if (isMeant(i)) a.deeds = held!.clouds.length === 0 ? COLOURS : held!.clouds;
      const fills = free && held!.fills > 0;
      a.stands = ease(a.stands, fills ? 1 : 0, 14, dt);
      if (fills) {
        const now = held!.as.length === 1 ? held!.as[0]! : s.calm && held!.fills === 1 ? "plain" : COLOURS[((s.calm ? 0 : Math.floor(s.clock / WEARS)) + (held!.fills === 2 ? i : 0)) % COLOURS.length]!;
        if (now !== a.wears) Object.assign(a, { was: a.stands < 0.1 ? now : a.wears, wears: now, wore: s.clock });
      }
      const slot = slots[n - 1 - i]!;
      const to = { x: 0, y: 0 };
      if (held !== null && this.at !== null && !told.asleep && told.arms[i] === undefined) {
        const d = { x: this.at.x - slot.x, y: this.at.y - slot.y };
        const k = Math.min(1, (isMeant(i) ? 46 : 12) / Math.max(1, Math.hypot(d.x, d.y)));
        Object.assign(to, { x: d.x * k, y: d.y * k });
      } else if (i === wants && !s.calm) to.y = -Math.min(BECKON.up * raised + BECKON.curl * curl, Math.max(0, slot.y - slot.h / 2 - 8));
      a.lean.x = ease(a.lean.x, to.x, 13, dt);
      a.lean.y = ease(a.lean.y, to.y, 13, dt);
      a.pts = reach(n - 1 - i, n, m, slot, this.doing(a));
    });
    // She takes no more, and says so with what is left of her arms.
    const off = held !== null && told.asleep && held.over;
    if (off && this.no < 0.05) this.noAt = this.clock;
    this.no = ease(this.no, off ? 1 : 0, 14, dt);
    // A card of no colour that stands in an arm and is asked what it does, or is held over her: carried anywhere else it is
    // no ink, and what it would do as one stands small in the place her arm holds out (played, 2026-12-24: they stood open while it was on its way to the floor).
    const open = held === null && !going && !told.asleep ? (told.open ?? -1) : -1;
    const offers = open >= 0 || (held !== null && held.opens && !told.asleep);
    if (offers) this.from = open >= 0 ? open : freeArm(told);
    const on = (c: Colour): number => {
      if (open >= 0) return told.look?.arm === open && told.look.colour === c ? 1 : told.arms[open]!.picked === c ? 0.7 : 0;
      return held?.over === true && held.as.length === 1 && held.as[0] === c ? 1 : 0;
    };
    for (const c of COLOURS) this.orb[c] = ease(this.orb[c], offers ? on(c) : 0, 16, dt);
    // The scene gathers it from here on (scene.ts `ink`).
    this.full = ease(this.full, going ? 0 : inArms.length / n, 7, dt);
    this.wild = s.calm ? (offers ? 1 : 0) : ease(this.wild, offers ? 1 : 0, 13, dt);
    this.cards = inArms;
  }

  /** How much of her is there: her arms go with her, and let go of all they hold up as she is struck down. */
  private here(s: Scene): number {
    const maren = s.actor("hero");
    return maren === undefined || maren.gone || s.clock < s.arrives ? 0 : clamp(1 - 1.6 * maren.dead) * (1 - clamp(6 * s.down));
  }

  /** Under the animals: the ink pooled round her, and her arms behind her head with what they hold up. */
  under(g: G, s: Scene, act: Act): void {
    this.act = act;
    this.tick(s);
    // The last of her eight to go (../arms.ts).
    this.wan = clamp(s.arms.all[7]!.tip);
    const { m, clock } = s;
    const here = this.here(s);
    veil(g, m, 0.12 * this.full);
    pooled(g, m, clock, this.full, [...new Set(this.cards.flatMap((c) => c.as))].map((c) => IN_INK[c]));
    const n = this.arms.length;
    if (here > 0.02) this.arms.forEach((a, i) => {
      const slot = armSlot(n, m, i);
      if (a.pts.length === 0) return;
      const o = { up: clamp(a.up), clock, side: slot.side, dusk: a.dusk, tint: a.fill > 0.02 ? { cols: a.cols, fill: a.fill } : null, alpha: here, wan: this.wan };
      const inHand = a.full && this.told.arms[i] === undefined;
      limb(g, act, a.pts, a.full && !inHand ? { ...o, to: FRONT + 1 } : o);
      if ((a.full && !inHand) || (this.pour !== null && a.low > 0.5)) return;
      const box = placeOf(n - 1 - i, n, m, slot, this.doing(a));
      place(g, act, box, { show: here * clamp(1.4 * (1 - a.low)) * lerp(0.9, 1, clamp(a.up)), lit: a.lit, sleep: a.dusk, deeds: a.deeds, told: a.told, clock });
      // It stands in every place it would fill, so that is seen before it is let go (the order for Cuttlefish, 2026-12-24: "While it is held, a small cuttlefish stands in every arm it would fill").
      cuttlefish(g, { ...box, y: box.y - 0.12 * box.h }, box.h * 0.7 * lerp(0.7, 1, a.stands), { wears: a.wears, was: a.was, turned: this.calm ? 1 : (clock - a.wore) / 0.35, alpha: here * a.stands, clock: this.calm ? 0 : clock });
      if (a.stands < 0.1 && a.deeds.length === 3 && a.told > 0.02 && this.wild < 0.1) COLOURS.forEach((c, j) => { const q = inPlace(box, j); choice(g, act, c, q, q.r, 0, 0, a.told * here, clock); });
      limb(g, act, a.pts, { ...o, from: FRONT });
    });
  }

  /** Over all that is in the water: the three choices of a card of no colour, come out of its place. */
  private three(g: G, m: Measure): void {
    const { act, clock } = this;
    const a = this.arms[this.from];
    if (this.wild <= 0.02 || a === undefined) return;
    const n = this.arms.length;
    const box = placeOf(n - 1 - this.from, n, m, armSlot(n, m, this.from), this.doing(a));
    const k = smooth(0, 1, this.wild);
    orbsAt(n, m, this.row).forEach((o, j) => {
      const q = inPlace(box, j);
      const at = { x: lerp(q.x, o.x, k), y: lerp(q.y, o.y, k) + (this.calm ? 0 : 5 * k * Math.sin(clock * 2 + o.x)) };
      choice(g, act, o.c, at, lerp(q.r, o.r, k), this.orb[o.c], k, this.wild, clock, this.told.parts[o.c] ?? this.told.gives[o.c], this.told.idle.includes(o.c));
    });
  }

  /** What a card goes into the ink as, on a drop of it. */
  bead(g: G, c: Colour, at: Pt, r: number): void {
    choice(g, this.act, c, at, r, 0, 1, 1, this.calm ? 0.6 : this.clock);
  }

  /** Over the cards that stand in her arms: each arm's end round its card's corner, and what that card gives, with its number; and the three that one of no colour may do. */
  front(g: G, m: Measure): void {
    const { act, clock } = this;
    if (this.pour !== null) return;
    const n = this.arms.length;
    const { gives, held } = this.told;
    const open = held === null ? this.told.open : null;
    // Of an ink that waits for more cards only so much of what it would do is there as it has of them, the rest a shade of it (the lead, 2026-12-23: "stands there half, faint, and becomes whole with the second").
    const done = clamp(this.full);
    this.told.arms.forEach((c, i) => {
      const a = this.arms[i];
      if (a === undefined || !a.full || a.pts.length === 0) return;
      limb(g, act, a.pts, { up: clamp(a.up), clock, side: armSlot(n, m, i).side, tint: a.fill > 0.02 ? { cols: a.cols, fill: a.fill } : null, from: FRONT, wan: this.wan });
      // Asked once the card that is held is let go; and over all the others.
      if (i === open || (c.wild && c.picked === null)) return;
      for (const q of signsAt(n, m, i, c.as)) tag(g, act, q.c, q, q.r, q.bare ? "" : gives[q.c], { on: 0.2, done }, a.fill, clock);
    });
    this.three(g, m);
  }
}
