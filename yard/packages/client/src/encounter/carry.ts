// How a card moves in his fingers: it comes off the table to the size it is carried at, stays under the pointer by the
// spot it was taken by, leans into its speed and is upright again when it stops, and slides where it changes place (an
// aimed card goes to stand over its slot, and comes back under the pointer).

import { ease } from "./fx/fx.ts";

/** A card as it is drawn: where its top left corner would be at its own size, and how large it is, from the spot it was taken by. */
export type Place = { readonly x: number; readonly y: number; readonly k: number };

/** How large a card is in the air, and how long it takes to come up to that. */
export const CARRIED = { k: 1.06, ms: 90 } as const;
/** An aimed card slides to its place over its slot, and back under the pointer. */
export const PARK_MS = 100;
/** It leans so many degrees for each px a ms, no further than `most`, and follows its speed within about three times `ms`. */
export const LEAN = { by: 6, most: 8, ms: 40 } as const;

export class Carry {
  private drawn: Place;
  /** How far it was from where it belongs as it began to slide there, and since when. */
  private off: Place;
  private t0: number;
  private ms: number;
  private parked = false;
  private lean = 0;
  private last: { readonly x: number; readonly t: number };

  /** Taken up at `now` from `at`, reaching its carried size in `ms`. */
  constructor(at: Place, now: number, ms: number) {
    this.drawn = at;
    this.off = { x: 0, y: 0, k: at.k - CARRIED.k };
    this.t0 = now;
    this.ms = ms;
    this.last = { x: at.x, t: now };
  }

  /** As it is drawn at `now`, belonging at `to`. `slide`: how long a change between the two kinds of place takes. */
  step(to: Place, parked: boolean, now: number, slide: number): Place & { readonly lean: number } {
    if (parked !== this.parked) {
      this.parked = parked;
      this.off = { x: this.drawn.x - to.x, y: this.drawn.y - to.y, k: this.drawn.k - to.k };
      this.t0 = now;
      this.ms = slide;
    }
    const left = this.ms <= 0 ? 0 : 1 - ease((now - this.t0) / this.ms);
    this.drawn = { x: to.x + this.off.x * left, y: to.y + this.off.y * left, k: to.k + this.off.k * left };
    const dt = now - this.last.t;
    if (slide <= 0) this.lean = 0;
    else if (dt >= 8) {
      const speed = parked ? 0 : (to.x - this.last.x) / dt;
      const wants = Math.max(-LEAN.most, Math.min(LEAN.most, speed * LEAN.by));
      this.lean += (wants - this.lean) * (1 - Math.exp(-dt / LEAN.ms));
      this.last = { x: to.x, t: now };
    }
    return { ...this.drawn, lean: Math.abs(this.lean) < 0.05 ? 0 : this.lean };
  }
}
