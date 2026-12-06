// The one clock the client owns (SPEC §1 #18): every replay, tween and test
// frame reads it, so a skip lands on the exact folded state and a test can
// freeze time. The browser clock runs on requestAnimationFrame; the manual
// clock is for tests and for `__yard.clock`.

export type Clock = {
  /** Milliseconds. Never goes backwards. */
  now(): number;
  /** Calls `frame` on every animation frame until it returns false. */
  loop(frame: () => boolean): void;
  /** Whether time is held, so the loops run only when a test moves it. */
  frozen(): boolean;
};

/** The browser's clock, which tests can freeze and step (SPEC §14.2 `clock`). */
export class BrowserClock implements Clock {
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

  /** Whether time is held (a test's `freeze`): the loops run only when `advance` moves it. */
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

  pending(): number {
    return this.loops.size;
  }

  /** It moves only when told. */
  frozen(): boolean {
    return true;
  }
}
