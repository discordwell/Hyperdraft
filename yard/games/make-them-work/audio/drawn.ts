// What is drawn away from the page, for it takes too long to be drawn under a hand: a noise is 0.3 to 1 s of reckoning on
// a fast machine and up to 0.3 s of it at a stretch, a far train 0.2 s (measured 2026-12-27; letter 701: "Nothing may stutter while
// a card is dragged"). A worker draws it (drawer.ts), one thing after another, and the page lays what comes back into buffers.

import { BIRD_RATE, type BirdName, perched } from "./birds.ts";
import { FAR, FAR_RATE, type FarName } from "./faraway.ts";
import { BUS_RATE, bus } from "./journey.ts";
import { AIR_RATE, air } from "./morning.ts";
import { NOISES, type NoiseName } from "./noises/index.ts";
import type { Stroke } from "./tape.ts";
import { NOTE_RATE, type Note, noted } from "./theme.ts";

export type Ask =
  | { readonly what: "noise"; readonly id: NoiseName } | { readonly what: "bus" } | { readonly what: "air"; readonly city: number }
  | { readonly what: "bird"; readonly id: BirdName; readonly take: number } | { readonly what: "far"; readonly id: FarName; readonly take: number }
  | { readonly what: "note"; readonly note: Note };
/** Its channels, and how many of its values make a second. */
export type Sheet = { readonly rate: number; readonly sides: readonly Stroke[] };

/** What is far off has nothing left above 2 kHz: it is kept at a quarter of the rate, for a phone has little room. */
const THIN = 4;
function thin(x: Stroke): Stroke { const y = new Float32Array(Math.floor(x.length / THIN)); for (let i = 0; i < y.length; i++) y[i] = (x[i * THIN]! + x[i * THIN + 1]! + x[i * THIN + 2]! + x[i * THIN + 3]!) / THIN; return y; }

/** A noise is its three loops, far, body and close, then how it stops, then every take of what happens in it; everything else is one sheet. */
export function* draws(a: Ask): Generator<void, readonly Sheet[]> {
  switch (a.what) {
    case "noise": {
      const n = NOISES[a.id], { rate } = n, l = yield* n.draw(), stops = yield* n.stops(), happens: Sheet[] = [];
      for (const h of "happens" in n ? n.happens : []) for (let i = 0; i < h.takes; i++) { happens.push({ rate, sides: [h.draw(i)] }); yield; }
      return [{ rate: rate / THIN, sides: l.far.map(thin) }, { rate, sides: l.body }, { rate, sides: l.close }, { rate, sides: stops }, ...happens];
    }
    case "bus": return [{ rate: BUS_RATE, sides: yield* bus() }];
    case "air": return [{ rate: AIR_RATE, sides: yield* air(a.city) }];
    case "bird": return [{ rate: BIRD_RATE, sides: perched(a.id, a.take) }];
    case "far": return [{ rate: FAR_RATE, sides: yield* FAR[a.id].draw(a.take) }];
    case "note": return [{ rate: NOTE_RATE, sides: [noted(a.note)] }];
  }
}

type Job = { readonly n: number; readonly ask: Ask; readonly done: (sheets: readonly Sheet[]) => void; readonly fails: (why: unknown) => void };
let count = 0;

/** How long the page is kept from drawing at most where it has no worker, ms: as long as the longest step takes. */
const SLICE_MS = 5;
async function slowly<T>(g: Generator<void, T>): Promise<T> {
  let since = performance.now(), s = g.next();
  while (s.done !== true) {
    if (performance.now() - since > SLICE_MS) { await new Promise<void>((go) => setTimeout(go, 0)); since = performance.now(); }
    s = g.next();
  }
  return s.value;
}

/** One who draws, and what waits for them: one thing after another. */
class Desk {
  private readonly waits: Job[] = [];
  private worker: Worker | null | undefined;
  private hand: Job | null = null;

  private hire(): Worker | null {
    if (typeof Worker === "undefined") return null;
    const w = new Worker(new URL("./drawer.ts", import.meta.url), { type: "module" });
    w.onmessage = ({ data }: MessageEvent<{ readonly n: number; readonly sheets: readonly Sheet[] }>) => { if (this.hand?.n !== data.n) return; this.hand.done(data.sheets); this.hand = null; this.next(); };
    // One that cannot start, or cannot draw this, leaves it to the page.
    w.onerror = () => { w.terminate(); this.worker = null; if (this.hand !== null) this.waits.unshift(this.hand); this.hand = null; this.next(); };
    return w;
  }
  private next(): void {
    if (this.hand !== null) return;
    const job = this.waits.shift();
    if (job === undefined) return;
    this.hand = job;
    if (this.worker === undefined) this.worker = this.hire();
    if (this.worker !== null) return this.worker.postMessage({ n: job.n, ask: job.ask });
    void slowly(draws(job.ask)).then(job.done, job.fails).finally(() => { this.hand = null; this.next(); });
  }
  /** What was asked for beforehand is wanted now: if it still waits, it is the next. */
  hurry({ what, id }: Extract<Ask, { readonly what: "noise" }>): void {
    const i = this.waits.findIndex(({ ask }) => ask.what === what && ask.id === id);
    if (i > 0) this.waits.unshift(...this.waits.splice(i, 1));
  }
  put(job: Job, soon: boolean): void { if (soon) this.waits.unshift(job); else this.waits.push(job); this.next(); }
}
/** The notes of the tune have a desk of their own: they can't wait a second for a noise, which is drawn while it plays. */
const large = new Desk(), notes = new Desk();

export const hurry = (ask: Extract<Ask, { readonly what: "noise" }>): void => large.hurry(ask);
/** Has it drawn. `soon`: before whatever else waits, for it is wanted now and the others will be. */
export function drawn(ask: Ask, soon = false): Promise<readonly Sheet[]> {
  return new Promise((done, fails) => (ask.what === "note" ? notes : large).put({ n: ++count, ask, done, fails }, soon));
}
