// The one pace of this page (pace.ts), for hers and every other canvas on it. Whoever draws calls `pace.drew()` for every picture that moves, and reads
// `pace.ratio()` (dots to a point), `pace.reads` and `pace.grain` before the next.
import { Pace, STEPS } from './pace.ts';

/** `?pace=3` holds the page at one step, to look at that step. */
class Watch extends Pace {
  private drawn = false;
  private last = 0;
  private held = false;
  private on = false;
  constructor() { super(() => devicePixelRatio || 1); }
  /** Begins to watch, once. Not when the module loads: the game's modules are also loaded where there is no page. */
  start(): void {
    if (this.on) return;
    this.on = true;
    const q = new URLSearchParams(location.search).get('pace');
    if (q !== null) { this.held = true; this.step = Math.max(0, Math.min(STEPS.length - 1, Math.floor(Number(q)) || 0)); return; }
    document.addEventListener('visibilitychange', () => { this.last = 0; this.rest(); });
    const go = (t: number): void => { requestAnimationFrame(go); if (this.last > 0 && !document.hidden) this.beatOf(t - this.last, this.drawn); this.last = t; this.drawn = false; };
    requestAnimationFrame(go);
  }
  /** Something moved and was drawn in this beat. */
  drew(): void { this.start(); if (!this.held) this.drawn = true; }
}
export const pace = new Watch();
