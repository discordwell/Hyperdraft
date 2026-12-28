// The numbers of the Court's two walls in the ink dress, in pixels of a page 1728 wide, x from the middle of the page. Absolute is seen by somebody who stands close before it: its middle
// is level before us, and from two ruled corners on it goes away to both sides until it is nothing (asked for so by the owner, 2026-12-26). The same numbers are in look/comic3d/fleet/last.py, from which it is painted.

type P = readonly [number, number];
/** From one lid to the next; its foot, over the foot of the page's own wall; where its corners stand and where its ends are, in lids; how fast it gets smaller; how high it goes up. */
export const STEP = 192, FOOT = 348;
const CORNER = 1.5, END = 4.72, GOES = 0.23, HIGH = 3.4, LID = { wide: 0.46, low: 0.5, high: 1.14 }, SLIT = { low: 0.325, high: 0.362 };
/** Its picture goes from there to there, and so high. */
export const PICTURE = { from: -END * STEP, w: 2 * END * STEP, h: FOOT + 0.02 * STEP } as const;
/** How large the wall is there, against its middle: 1 to 0. */
export const largeAt = (lid: number): number => 1 / (1 + GOES * Math.max(0, Math.abs(lid) - CORNER));
/** A place on it, so many lids along it from its middle and so many up. */
export const put = (lid: number, up: number): P => { const q = Math.abs(lid) - CORNER, k = largeAt(lid), x = q <= 0 ? lid : Math.sign(lid) * (END - (END - CORNER) * k); return [x * STEP, FOOT - up * k * STEP]; };
/** The lid that stands at this x of the page, and back: for whoever runs along behind it. */
export const lidAt = (x: number): number => { const u = Math.abs(x) / STEP; return u <= CORNER ? x / STEP : Math.sign(x) * (CORNER + ((END - CORNER) / Math.max(0.02, END - u) - 1) / GOES); };
/** The five that open: the outline of each, its middle, half as wide and half as high as it is, and how large it is. */
export const SEATS = [-2, -1, 0, 1, 2].map((i) => {
  const a = i - LID.wide / 2, b = i + LID.wide / 2, line = [put(a, LID.high), put(b, LID.high), put(b, LID.low), put(a, LID.low)] as const, xs = line.map(([x]) => x), ys = line.map(([, y]) => y), left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), foot = Math.max(...ys);
  return { lid: i, line, x: (left + right) / 2, y: (top + foot) / 2, wide: (right - left) / 2, high: (foot - top) / 2, k: largeAt(i) };
});
/** The gap behind which somebody runs: from where to where it goes up there. */
export const slitAt = (lid: number): { readonly low: P; readonly high: P } => ({ low: put(lid, SLIT.low), high: put(lid, SLIT.high) });
/** How far up its edge is at this x. */
export const edgeAt = (x: number): number => put(lidAt(x), HIGH)[1];
