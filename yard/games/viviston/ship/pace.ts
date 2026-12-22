// How finely the page is drawn, for all its canvases together: hers, her arms', the hulls'. The time between pictures is measured while something
// moves, and when they come too slowly everything is drawn one step less finely, never finer again on this page: a picture that goes to and fro is
// worse than a plain one. This is the rule alone; watch.ts feeds it the page's own pictures.

/** From the finest down. `reads`: how often the shadow is looked up for one point. `grain`: the finest marks in her skin and on metal. */
export const STEPS = [
  { ratio: 2, reads: 10, grain: true }, { ratio: 1.5, reads: 10, grain: true }, { ratio: 1.25, reads: 10, grain: true }, { ratio: 1, reads: 10, grain: true },
  { ratio: 1, reads: 4, grain: true }, { ratio: 1, reads: 4, grain: false },
] as const;
/** Slower than this from picture to picture is too slow (ms), unless the screen itself is slower. */
const SLOW = 12;
/** What is not looked at (ms): the first second, and the second after each step. */
const SETTLE = 1000;
const middle = (l: readonly number[], at = 0.5): number => [...l].sort((a, b) => a - b)[Math.floor(l.length * at)] ?? 0;

export class Pace {
  step = 0;
  private wait = SETTLE;
  private long: number[] = [];
  private idle: number[] = [];
  /** The screen's own beat: 8 ms or 17, seen while nothing is drawn. */
  private beat = 0;
  /** How many dots the screen has to a point. */
  private readonly dots: () => number;
  constructor(dots: () => number) { this.dots = dots; }
  get reads(): number { return STEPS[this.step]!.reads; }
  get grain(): boolean { return STEPS[this.step]!.grain; }
  ratio(): number { return Math.min(this.dots(), STEPS[this.step]!.ratio); }
  /** One beat of the page has passed: how long it was, and whether something was drawn in it. */
  beatOf(ms: number, drawn: boolean): void {
    if (!drawn) { this.idle.push(ms); if (this.idle.length === 20) { const b = middle(this.idle, 0.25); this.beat = this.beat === 0 ? b : Math.min(this.beat, b); this.idle = []; } return; }
    if (this.wait > 0) { this.wait -= ms; return; }
    this.long.push(ms); if (this.long.length > 60) this.long.shift();
    // a page that shows three pictures a second does not wait for sixty of them
    if (this.long.length < 60 && (this.long.length < 8 || this.long.reduce((a, b) => a + b, 0) < 3000)) return;
    // no screen shows more pictures than it has beats: on one of 60 a second, 17 ms is as fast as can be
    if (middle(this.long) <= Math.max(SLOW, this.beat * 1.4)) return;
    const was = this.ratio(), now = STEPS[this.step]!;
    // a step that would change nothing on this screen is passed over
    do { if (this.step === STEPS.length - 1) return; this.step++; } while (this.ratio() === was && this.reads === now.reads && this.grain === now.grain);
    this.rest();
  }
  /** What was measured no longer counts: the page was away, or has just changed. */
  rest(): void { this.long = []; this.wait = SETTLE; }
}
