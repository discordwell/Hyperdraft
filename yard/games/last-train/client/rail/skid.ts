// How who fell last gets from where the blow took him to where he lies beside her as she brakes. In the air he has only the
// throw. As he comes down he still has the train's way on him, and the ground, which goes by under her slower and slower,
// takes it off him: it runs on under him, he goes with more and more of it, and with all of it at the end, so he and the
// ground stand together. How much of it ran under him is the furrow he ploughs (down.ts).

/** How much of the ground still to go by as he lands runs under him, at least and at most. */
const PLOUGHS = [0.3, 0.5] as const;

export type Falling = { readonly at: number; readonly lands: number };

export class Skid {
  /** How far he is still from where he lies, px to its left. */
  off: number;
  /** How far the ground has run under him since he came down, and how much farther it will. */
  ploughed = 0;
  yet = 0;
  private readonly way: number;
  /** How far off he comes down. */
  private to: number | null = null;
  private lain = false;
  /** As he came down: how far the ground had yet to go, and he. */
  private landed: { readonly left: number; readonly off: number } | null = null;

  /** `way`: how far from where he will lie the blow took him. */
  constructor(way: number) {
    this.off = this.way = way;
  }

  get down(): boolean {
    return this.lain || this.landed !== null;
  }

  /** Who watches has had enough of it: he lies on the ground, and goes with it. */
  snap(): void {
    this.to = this.yet = this.ploughed = 0;
    this.landed = null;
    this.lain = true;
  }

  /** At the stage's time `t` the ground at his row has `left` px to go until she stands, and will have `then(ms)` so many ms on. */
  step(t: number, falls: Falling, left: number, then: (ms: number) => number): void {
    if (this.lain) return void (this.off = left);
    if (t < falls.at) return;
    if (this.to === null) {
      const at = then(Math.max(0, falls.lands - t));
      this.yet = Math.max(PLOUGHS[0] * at, Math.min(PLOUGHS[1] * at, at - this.way));
      this.to = at - this.yet;
    }
    if (t < falls.lands) {
      this.off = this.way + ((this.to - this.way) * (t - falls.at)) / (falls.lands - falls.at);
      return;
    }
    this.landed ??= { left, off: falls.lands > falls.at ? this.to : this.off };
    const { left: l0, off: o0 } = this.landed;
    const v = l0 <= 0 ? 0 : left / l0;
    this.off = o0 * (1 - (1 - v) ** Math.max(1, l0 / Math.max(1, o0)));
    this.ploughed = Math.max(0, l0 - left - (o0 - this.off));
    this.yet = Math.max(0, left - this.off);
  }
}
