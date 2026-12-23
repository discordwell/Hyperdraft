// The ink by hand, as it is drawn (the contract's 3.4): Maren holds up a card's empty place for each card her next ink
// takes. A card that is held is answered there: an arm leans to it, and its place shows what that card's colour would do;
// a card of no colour is offered the three. The last arm full, the arms draw the cards in, and what comes of it is told by
// the scene (draw.ts `ink`); then they sleep until her next turn. It is told what is held (ink.tsx) and decides nothing:
// what an ink would do is the engine's answer, on the board already (live.ts `hold`). Drawn by the stage, a frame at a time.

import type { Colour } from "../../../mechanics/types.ts";
import type { Act } from "../../../skin/palette.ts";
import { IN_INK, pooled, veil } from "../skin-cloud.ts";
import type { Measure, Pt } from "../measure.ts";
import { clamp, lerp, smooth } from "../measure.ts";
import { darkOf } from "../end.ts";
import type { Scene } from "../scene.ts";
import type { Slot } from "./skin-arms.ts";
import { FRONT, limb, placeOf, reach, slotsAt } from "./skin-arms.ts";
import { choice, inPlace, place } from "./skin-place.ts";

type G = CanvasRenderingContext2D;
export const COLOURS: readonly Colour[] = ["glow", "drift", "heat"];

/** From the last card let go: the arms have drawn the cards in, and they are back behind her. In seconds. */
const DRAWN = 0.2;
const AFTER = 0.7;
const LONGEST = 4;

/** A card in an arm, or over her, and the colours it goes in as. */
export type InArm = { readonly card: number; readonly as: readonly Colour[] };
/** What the page knows: how many cards the next ink takes, whether she takes none now, the cards in her arms, and the card held. */
export type Told = {
  readonly takes: number;
  /** She takes none now: inked already, or too few cards in the hand. */
  readonly asleep: boolean;
  readonly arms: readonly InArm[];
  /** The card held: its colours (none: she picks one), and whether it is over her and as what. */
  readonly held: { readonly card: number; readonly clouds: readonly Colour[]; readonly over: boolean; readonly as: readonly Colour[] } | null;
};

type ArmNow = { up: number; upV: number; grip: number; low: number; dusk: number; fill: number; cols: readonly string[]; lean: { x: number; y: number }; pts: Pt[]; full: boolean; lit: number; told: number; deeds: readonly Colour[] };
const arm = (): ArmNow => ({ up: 0, upV: 0, grip: 1, low: 1, dusk: 0, fill: 0, cols: [], lean: { x: 0, y: 0 }, pts: [], full: false, lit: 0, told: 0, deeds: [] });
const ease = (x: number, to: number, w: number, dt: number): number => x + (to - x) * (1 - Math.exp(-w * dt));

/** The arm a held card goes to: of those with none, the nearest her head. */
const freeArm = (t: Told): number => Math.min(t.arms.length, t.takes - 1);

/** The three things a card of no colour is held to, in a row at the head of its place. */
export function orbsAt(slot: Slot, m: Measure): readonly (Pt & { readonly c: Colour; readonly r: number })[] {
  const r = m.phone ? 21 / m.k : 23;
  const step = r * 2.36;
  // From the edge of the water behind her, so that whoever attacks from the first place there is not under one.
  const first = Math.min(m.zone.l + r + 5, slot.x);
  return COLOURS.map((c, i) => ({ c, r, x: first + i * step, y: Math.max(r * 1.2, slot.y - slot.h / 2 - r * 0.35) }));
}

/** Her arms' places, the last of them the nearest her head and the first to be filled. */
export const armSlot = (n: number, m: Measure, i: number): Slot => slotsAt(n, m)[n - 1 - i]!;

export class InkPainter {
  told: Told = { takes: 1, asleep: true, arms: [], held: null };
  /** Where the held card is, in the stage's units. */
  at: Pt | null = null;
  private arms: ArmNow[] = [arm()];
  private pour: { readonly at: number; readonly cards: readonly InArm[]; readonly n: number } | null = null;
  private clock = -1;
  private full = 0;
  private no = 0;
  private noAt = -9;
  private wild = 0;
  private cards: readonly InArm[] = [];
  private wan = 0;
  private act: Act = "blue";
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
    const inArms: readonly InArm[] = going ? this.pour!.cards : [...told.arms, ...(held?.over === true && !told.asleep ? [held] : [])];
    const slots = slotsAt(n, m);
    const meant = held === null || told.asleep ? -1 : freeArm(told);
    this.arms.forEach((a, i) => {
      const has = inArms[i];
      const up = going || told.asleep || comes ? 0 : 1;
      a.upV += (68 * (up - a.up) - 12.5 * a.upV) * dt;
      a.up += a.upV * dt;
      if (since < DRAWN) Object.assign(a, { up: 1 - 0.82 * (since / DRAWN) ** 2, upV: 0 });
      if (s.calm) Object.assign(a, { up, upV: 0 });
      a.full = has !== undefined && !(going && since > DRAWN);
      a.dusk = ease(a.dusk, told.asleep && !going ? 1 : 0, 5, dt);
      a.grip = ease(a.grip, a.full || i !== meant ? 1 : 0.12, a.full ? 17 : 9, dt);
      a.low = comes ? 1 : ease(a.low, going ? 1 : told.asleep ? 0.3 - 0.3 * this.no : 0, going ? 14 : 4.2, dt);
      a.fill = ease(a.fill, a.full ? 1 : 0, a.full ? (going ? 17 : 5.5) : 14, dt);
      if (has !== undefined) a.cols = has.as.map((c) => IN_INK[c]);
      a.lit = ease(a.lit, a.full || held === null || told.asleep ? 0 : i === meant ? 1 : 0.3, 12, dt);
      a.told = ease(a.told, i === meant && !a.full ? 1 : 0, 12, dt);
      if (i === meant && held !== null) a.deeds = held.clouds.length === 0 ? COLOURS : held.clouds;
      const slot = slots[n - 1 - i]!;
      const to = { x: 0, y: 0 };
      if (held !== null && this.at !== null && !told.asleep && told.arms[i] === undefined) {
        const d = { x: this.at.x - slot.x, y: this.at.y - slot.y };
        const k = Math.min(1, (i === meant ? 46 : 12) / Math.max(1, Math.hypot(d.x, d.y)));
        Object.assign(to, { x: d.x * k, y: d.y * k });
      }
      a.lean.x = ease(a.lean.x, to.x, 13, dt);
      a.lean.y = ease(a.lean.y, to.y, 13, dt);
      a.pts = reach(n - 1 - i, n, m, slot, this.doing(a));
    });
    // She takes no more, and says so with what is left of her arms.
    const off = held !== null && told.asleep && held.over;
    if (off && this.no < 0.05) this.noAt = this.clock;
    this.no = ease(this.no, off ? 1 : 0, 14, dt);
    for (const c of COLOURS) this.orb[c] = ease(this.orb[c], held?.over === true && held.clouds.length === 0 && held.as[0] === c ? 1 : 0, 16, dt);
    // The scene gathers it from here on (scene.ts `ink`).
    this.full = ease(this.full, going ? 0 : inArms.length / n, 7, dt);
    this.wild = ease(this.wild, held !== null && held.clouds.length === 0 && !told.asleep ? 1 : 0, 13, dt);
    this.cards = inArms;
  }

  /** How much of her is there: her arms go with her, and let go of all they hold up as she is struck down. */
  private here(s: Scene): number {
    const maren = s.actor("hero");
    return maren === undefined || maren.gone || s.clock < s.arrives ? 0 : clamp(1 - 1.6 * maren.dead) * (1 - clamp(6 * darkOf(maren.end, s.clock)));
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
      if (a.deeds.length === 3 && a.told > 0.02 && this.wild < 0.1) COLOURS.forEach((c, j) => { const q = inPlace(box, j); choice(g, act, c, q, q.r, 0, 0, a.told * here, clock); });
      limb(g, act, a.pts, { ...o, from: FRONT });
    });
  }

  /** Over the animals: the three choices of a card of no colour. */
  over(g: G, s: Scene, act: Act): void {
    const { m, clock } = s;
    const i = freeArm(this.told);
    const a = this.arms[i];
    if (this.wild <= 0.02 || a === undefined) return;
    const n = this.arms.length;
    const slot = armSlot(n, m, i);
    const box = placeOf(n - 1 - i, n, m, slot, this.doing(a));
    orbsAt(slot, m).forEach((o, j) => {
      const q = inPlace(box, j);
      const k = smooth(0, 1, this.wild);
      choice(g, act, o.c, { x: lerp(q.x, o.x, k), y: lerp(q.y, o.y, k) - 5 * k * Math.sin(clock * 2 + o.x) }, lerp(q.r, o.r, k), this.orb[o.c], k, this.wild, clock);
    });
  }

  /** Over the cards that stand in her arms: each arm's end round its card's corner, and what that card will do. */
  front(g: G, m: Measure): void {
    const { act } = this;
    if (this.pour !== null) return;
    const n = this.arms.length;
    this.told.arms.forEach((c, i) => {
      const a = this.arms[i];
      if (a === undefined || !a.full || a.pts.length === 0) return;
      const slot = armSlot(n, m, i);
      limb(g, act, a.pts, { up: clamp(a.up), clock: this.clock, side: slot.side, tint: a.fill > 0.02 ? { cols: a.cols, fill: a.fill } : null, from: FRONT, wan: this.wan });
      const r = m.phone ? 12 / m.k : 17;
      c.as.forEach((x, j) => choice(g, act, x, { x: slot.x - slot.side * (slot.w * 0.45 - j * r * 1.9), y: slot.y - slot.h * 0.47 }, r, 0.2, 1, a.fill, this.clock));
    });
  }
}
