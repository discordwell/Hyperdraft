// The one clock a page owns: every replay, tween and test frame reads it, so a skip lands on the exact folded state and
// a test can freeze time. The browser clock runs on requestAnimationFrame and is the page's TestClock (the test hooks
// freeze and step it); the manual clock moves only when told, for unit tests.

import type { Clock, TestClock } from "../game.ts";

/** How long each of the last two frames took, in ms; 0 where none came before it, as on a page that stood still. */
let took: readonly [before: number, last: number] = [0, 0];
/** How long the page takes to draw a frame now, in ms: the shorter of the last two, so that one long one is no slow page. */
export const frameMs = (): number => Math.min(...took);
/**
 * Whether what moves for `ms` is not seen to move on this page, which draws no two frames in that time: then it is where it
 * goes at once. Regression (2026-12-23, two strangers on a slow machine): a number is drawn as it was and counts from the
 * next frame on, so where a frame took most of a second the sum of a line landed long since stood there with the new hand,
 * and one of them reckoned with it.
 */
export const tooSlowFor = (ms: number): boolean => 2 * frameMs() > ms;

/** The browser's clock, which the test hooks freeze and step. */
export class BrowserClock implements TestClock {
  private offset = 0;
  private frozenAt: number | null = null;
  private stood: { readonly at: number; by: number } | null = null;
  private readonly loops = new Set<() => boolean>();
  private scheduled = false;
  /** When the last frame began, while one follows another. */
  private drew: number | null = null;

  now(): number {
    return this.frozenAt ?? this.stood?.at ?? performance.now() + this.offset;
  }

  loop(frame: () => boolean): void {
    this.loops.add(frame);
    this.schedule();
  }

  freeze(): void {
    if (this.frozenAt === null) this.frozenAt = this.now();
    this.stood = null;
  }

  /**
   * Time stands until what this returns is called, while the page draws what nobody sees yet (app/turn.ts). It is no frozen
   * clock: its frame loops go on, and nothing takes the page for a photograph.
   */
  stand(): () => void {
    if (this.frozenAt !== null) return () => {};
    const mine = (this.stood ??= { at: this.now(), by: 0 });
    mine.by++;
    let held = true;
    return () => {
      if (!held) return;
      held = false;
      if (--mine.by > 0 || this.stood !== mine) return;
      this.stood = null;
      this.offset = mine.at - performance.now();
    };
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
      const at = performance.now();
      took = [took[1], this.drew === null ? 0 : at - this.drew];
      this.drew = null;
      if (this.frozenAt !== null) return;
      this.runLoops();
      this.schedule();
      if (this.scheduled) this.drew = at;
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
