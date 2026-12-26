// Her roofs and side doors in ink, painted at four moments from shut to open. As a fight begins they go one bay after another from her bow to her stern: a roof runs back over itself and stands up, and the doors under it fall open.
// Each bay steps from one drawing to the next, as a drawn film does, and is never seen between two. Nothing is imported here, as in `doors.ts`.

/** In seconds: from one bay to the next, how long each of the moments between is seen, and how much slower it all is the first time she does it. */
const EACH = 0.13, HOLDS = 0.13, FIRST = 1.6;
export const BAYS_OF = 5;
/** The bays, from her bow on, whose roofs are shut under a sleeping arm on the title. */
export const NAPS: readonly number[] = [1, 2, 4];
let once = true;
/** How long all of it takes, from the first to the last. */
export const rolling = (slow: number): number => slow * ((BAYS_OF - 1) * EACH + 3 * HOLDS);
/** The first time she does it one is to see it. */
export const pace = (): number => { const slow = once ? FIRST : 1; once = false; return slow; };
/** Which of the four drawings bay `i` is at, from her bow on, `t` seconds after they began: 0 shut, 3 open. */
export function momentAt(opens: boolean, i: number, t: number, slow: number): 0 | 1 | 2 | 3 {
  const n = Math.max(0, Math.min(3, Math.ceil((t / slow - i * EACH) / HOLDS))) as 0 | 1 | 2 | 3; return (opens ? n : 3 - n) as 0 | 1 | 2 | 3;
}
type Box = { readonly x: number; readonly wide: number };
/** Draws them. `drawings`: shut to open; `ribs`: the middles of the joints behind each bay, from her bow on; `next`: from one to the next; `at`: which of them a bay is at, its roof and what is over her band, or what is under it; `band`: how far down her band is, and `deck`: how far down her deck is at each of those joints; `w`, `h`: how large the drawings lie, in dots of hers. */
export function rolls(g: CanvasRenderingContext2D, drawings: readonly CanvasImageSource[], ribs: readonly Box[], next: number, at: (i: number, low: boolean) => 0 | 1 | 2 | 3, band: number, deck: readonly number[], w: number, h: number): void {
  // A roof that stands leans over the joint behind it: there it is this bay's over her deck, and under that it is the next one's.
  const over = next * 0.14; ribs.slice(0, BAYS_OF).forEach(({ x }, i) => { for (const low of [false, true]) { g.save(); g.beginPath(); const whole = low || i === BAYS_OF - 1, from = whole ? x - over : x; g.rect(from, low ? band : -h, x + (i === 0 ? 1.1 * next : low ? next - over : next + 0.5) - from, low ? 2 * h : h + band); if (!whole && at(i, low) > 0) g.rect(x - over, -h, over, h + deck[i]!); g.clip(); g.drawImage(drawings[at(i, low)]!, 0, 0, w, h); g.restore(); } });
}
