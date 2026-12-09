// The one clock a page owns: every replay, tween and test frame reads it, so a skip lands on the exact folded state and
// a test can freeze time. The browser clock runs on requestAnimationFrame and is the page's TestClock (the test hooks
// freeze and step it); the manual clock moves only when told, for unit tests.

import type { Clock, TestClock } from "../game.ts";

/** The browser's clock, which the test hooks freeze and step. */
export class BrowserClock implements TestClock {
  private offset = 0;
  private frozenAt: number | null = null;
  private readonly loops = new Set<() => boolean>();
  private scheduled = false;

  now(): number {
    return this.frozenAt ?? performance.now() + this.offset;
  }

  loop(frame: () => boolean): void {
    this.loops.add(frame);
    this.schedule();
  }

  freeze(): void {
    if (this.frozenAt === null) this.frozenAt = this.now();
  }

  /** Moves frozen time forward and runs the frame loops once. */
  advance(ms: number): void {
    if (this.frozenAt === null) this.freeze();
    this.frozenAt = (this.frozenAt ?? 0) + ms;
    this.runLoops();
  }

  release(): void {
    if (this.frozenAt === null) return;
    this.offset = this.frozenAt - performance.now();
    this.frozenAt = null;
    this.schedule();
  }

  frozen(): boolean {
    return this.frozenAt !== null;
  }

  // A frozen clock asks for no animation frames: its loops run only from `advance`, and `release` starts them again.
  private schedule(): void {
    if (this.scheduled || this.loops.size === 0 || this.frozenAt !== null) return;
    this.scheduled = true;
    requestAnimationFrame(() => {
      this.scheduled = false;
      if (this.frozenAt !== null) return;
      this.runLoops();
      this.schedule();
    });
  }

  private runLoops(): void {
    for (const f of [...this.loops]) if (!f()) this.loops.delete(f);
  }
}

/** A clock that moves only when told to. */
export class ManualClock implements Clock {
  private t = 0;
  private readonly loops = new Set<() => boolean>();

  now(): number {
    return this.t;
  }

  loop(frame: () => boolean): void {
    this.loops.add(frame);
  }

  advance(ms: number): void {
    this.t += ms;
    for (const f of [...this.loops]) if (!f()) this.loops.delete(f);
  }

  /** How many frame loops are waiting. */
  pending(): number {
    return this.loops.size;
  }

  /** It moves only when told. */
  frozen(): boolean {
    return true;
  }
}
