// The land goes with the train to a new page's place: the rail and everything drawn at the train's scale are as far on their
// way as her engine is on hers, which the shell moves (stage/director.ts). They keep no time of their own. Regression (a
// film on a slow machine, 2026-12-23): the land went by a clock that a frame longer than 100 ms holds back, and the train
// hung in the sky over its rails until it caught up. Pure.

/** Where an engine stands: its wheels' line, and how tall it is drawn. */
export type Stands = { readonly y: number; readonly height: number };
/** What goes with it. */
export type Goes = { readonly rail: number; readonly scale: number };

export class Trip {
  private from: Goes | null = null;
  private to: Goes | null = null;
  private set: Stands | null = null;
  private end: Stands | null = null;

  /** Her engine sets out from `at` to `end`, and what goes with it to `to`; `now`: it is there at once. */
  aim(to: Goes, at: Stands | null, end: Stands | null, now: boolean): void {
    if (this.to !== null && to.rail === this.to.rail && to.scale === this.to.scale) return;
    const from = now || at === null || end === null ? to : this.value(at);
    [this.from, this.to, this.set, this.end] = [from, to, at, end];
  }

  /** There now. */
  land(): void {
    this.from = this.to;
  }

  /** What goes with an engine that stands at `at` now, or is not drawn. Once she is there, what else moves her moves nothing. */
  value(at: Stands | null): Goes {
    const { from, to, set, end } = this;
    if (from === null || to === null) throw new Error("the land has no place to go to yet");
    if (at === null || set === null || end === null) return to;
    const [rises, grows] = [end.y - set.y, end.height - set.height];
    const u = Math.max(Math.abs(rises), Math.abs(grows)) < 0.5 ? 1 : Math.abs(rises) >= Math.abs(grows) ? (at.y - set.y) / rises : (at.height - set.height) / grows;
    const k = Math.min(1, Math.max(0, u));
    if (k === 1) this.set = null;
    return { rail: from.rail + (to.rail - from.rail) * k, scale: from.scale + (to.scale - from.scale) * k };
  }
}
