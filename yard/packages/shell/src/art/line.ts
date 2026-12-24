// How fast the line brings the page's files, by what it has brought so far (Resource Timing): a page that has the choice
// of a small copy of a file and a large one asks (the owner's line brings 60 to 90 KB a second, 2026-12-22).

/** One file as the browser timed it: how much came over the line (0: out of its own store), and when it began and ended to come, ms. */
export type Came = Pick<PerformanceResourceTiming, "transferSize" | "responseStart" | "responseEnd">;

/** A file smaller than this says more of the way there and back than of the line, bytes. */
const TELLS = 30_000;
/** Of less than this nothing is said, bytes. */
const ENOUGH = 200_000;
/** Under this a line is slow, KB a second. */
const SLOW = 300;

/** KB a second over the time in which any of these was coming, for they come side by side; null: too little came to say. */
export function rateOf(files: readonly Came[]): number | null {
  let bytes = 0, busy = 0, until = 0;
  for (const f of files.filter((f) => f.transferSize >= TELLS).sort((a, b) => a.responseStart - b.responseStart)) {
    bytes += f.transferSize;
    busy += Math.max(0, f.responseEnd - Math.max(until, f.responseStart));
    until = Math.max(until, f.responseEnd);
  }
  return bytes < ENOUGH ? null : bytes / Math.max(1, busy);
}

/** Whether the line is slow, as far as this page knows; a page that had next to nothing to fetch does not. */
export const slowLine = (files: readonly Came[] = performance.getEntriesByType("resource") as PerformanceResourceTiming[]): boolean => (rateOf(files) ?? SLOW) < SLOW;
