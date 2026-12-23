// The way to her, gone once for the whole page and by nobody twice: what makes her is long, and a page that changed on the way, or a pointer that moved over it, once began it
// anew each time and could keep her away for good (2026-12-23). Whoever wants her says what is to be done when she is here; only the newest wish still counts then.

type Wish = readonly (() => void)[];
export class Arrival {
  private wish: Wish | null = null;
  private way: Promise<void> | null = null;
  private readonly steps: readonly (() => Promise<void> | void)[];
  private readonly between: () => Promise<void>;
  /** `steps`: what makes her, in order. One that fails does not keep the next from its turn. `between`: waited for before each part of a wish. */
  constructor(steps: Arrival["steps"], between: Arrival["between"]) { this.steps = steps; this.between = between; }
  /** Goes the way, if nobody has, and then does this. What comes back takes the wish away again. */
  want(wish: Wish): () => void {
    this.wish = wish;
    void (this.way ??= this.go()).then(() => this.grant(wish));
    return () => { if (this.wish === wish) this.wish = null; };
  }
  private async go(): Promise<void> {
    for (const step of this.steps) try { await step(); } catch (e) { console.warn("on her way", e); }
  }
  private async grant(wish: Wish): Promise<void> {
    for (const part of wish) { await this.between(); if (this.wish !== wish) return; part(); }
  }
}
