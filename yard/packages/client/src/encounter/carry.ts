// How a card moves in his fingers: it comes off the table with its middle under the pointer, leans into its speed and is
// upright again when it stops, and slides into whatever takes it as it comes over that, and out again.

import { ease } from "./fx/fx.ts";

/** A card as it is drawn: its middle, and how large it is against its own size. */
export type Place = { readonly x: number; readonly y: number; readonly k: number };

/** How large a card is over the hand it comes from, and `away` from there, where it would cover the places it can go to; how long it takes to come up to that. */
export const CARRIED = { k: 1.06, away: 0.62, ms: 90 } as const;
/** It slides into a place, and back under the pointer. */
export const SETTLE_MS = 100;
/** It leans so many degrees for each px a ms, no further than `most`, and follows its speed within about three times `ms`. */
export const LEAN = { by: 6, most: 8, ms: 40 } as const;

/** Carried by the pointer, over the hand or away from it; any other word is a place it lies in. */
export const AIR = { hand: "air:hand", away: "air:away" } as const;

export class Carry {
  private drawn: Place;
  /** How far it was from where it belongs as it began to slide there, and since when. */
  private off: Place = { x: 0, y: 0, k: 0 };
  private t0 = 0;
  private ms = 0;
  private where: string | null = null;
  private lean = 0;
  private last: { readonly x: number; readonly t: number };

  /** Taken up at `now` from `at`. */
  constructor(at: Place, now: number) {
    this.drawn = at;
    this.last = { x: at.x, t: now };
  }

  /** As it is drawn at `now`, belonging at `to`, which is `where`. `slide`: how long a change of place takes, nothing with motion off. */
  step(to: Place, where: string, now: number, slide: number): Place & { readonly lean: number } {
    if (where !== this.where) {
      this.off = { x: this.drawn.x - to.x, y: this.drawn.y - to.y, k: this.drawn.k - to.k };
      this.t0 = now;
      this.ms = slide;
      this.where = where;
    }
    const left = this.ms <= 0 ? 0 : 1 - ease((now - this.t0) / this.ms);
    this.drawn = { x: to.x + this.off.x * left, y: to.y + this.off.y * left, k: to.k + this.off.k * left };
    const dt = now - this.last.t;
    if (slide <= 0) this.lean = 0;
    else if (dt >= 8) {
      const speed = where === AIR.hand || where === AIR.away ? (to.x - this.last.x) / dt : 0;
      const wants = Math.max(-LEAN.most, Math.min(LEAN.most, speed * LEAN.by));
      this.lean += (wants - this.lean) * (1 - Math.exp(-dt / LEAN.ms));
      this.last = { x: to.x, t: now };
    }
    return { ...this.drawn, lean: Math.abs(this.lean) < 0.05 ? 0 : this.lean };
  }
}
