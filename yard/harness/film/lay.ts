// Where the sound a page made lies in its film. The recorder hears it in blocks of 0.17 s, each with the number of its
// first frame and the time it was made. On a machine that stands still now and then a block is made late, and the ones
// after it all at once: laid by their times they lie on top of each other, and the film says a peak nobody heard
// (2026-12-23: 0.36 s of standstill made +3.6 dB of -2.2). So a block follows the one before it by its frames, and only a
// pause of the page's sound, after which every block is late, moves the line on. A block waits `WAIT_MS` to be told which.
// Where nothing sounds the line follows the clock again: the sound's own clock and the film's part over half an hour.

/** How far a block may be off its line and still be on it: 75 ms. */
const OFF_S = 0.075;
/** How long a late block waits for one on time, in ms. The film writes its sound 3 s behind. */
export const WAIT_MS = 1500;

export type Block = { readonly t: number; readonly at: number; readonly frame: number; readonly n: number; readonly heard: boolean };

/**
 * One page's sound: `block` takes one as it comes (`at`: the film's sample it would start on by its time, `frame`: its
 * own number, `n`: its length, all at the film's `rate`; `t`: when it was made; `heard`: false where all of it is silent),
 * `due` hands out those whose place is certain at `now`, in order, with `pos`, their place.
 */
export function lane<B extends Block>(rate: number): { block(b: B): void; due(now: number): (B & { readonly pos: number })[] } {
  const waiting: B[] = [];
  /** What is added to a block's frame for its place in the film, and the end of the last one heard. */
  let line: number | null = null, end = -Infinity;
  return {
    block: (b) => void waiting.push(b),
    due(now) {
      const out: (B & { readonly pos: number })[] = [];
      while (waiting.length > 0 && waiting[0]!.t <= now - WAIT_MS) {
        const b = waiting.shift()!;
        // The least late of those that follow it closely is the nearest to when the sound was heard.
        let by = b.at - b.frame;
        for (const x of waiting) if (x.t <= b.t + WAIT_MS) by = Math.min(by, x.at - x.frame);
        if (line === null || !b.heard || Math.abs(by - line) > OFF_S * rate) line = Math.max(by, end - b.frame);
        if (b.heard) end = b.frame + line + b.n;
        out.push({ ...b, pos: b.frame + line });
      }
      return out;
    },
  };
}
