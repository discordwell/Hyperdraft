// Her roofs and side doors in ink, painted at four moments from shut to open. As a fight begins they go one bay after another from her bow to her stern: a roof runs back over itself and stands up, and the doors under it fall open.
// Each bay steps from one drawing to the next, as a drawn film does, and is never seen between two. Nothing is imported here, as in `doors.ts`.

/** In seconds: from one bay to the next, how long each of the moments between is seen, and how much slower it all is the first time she does it. */
const EACH = 0.13, HOLDS = 0.13, FIRST = 1.6;
export const BAYS_OF = 5;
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
/** Draws them. `drawings`: shut to open; `ribs`: the middles of the joints behind each bay, from her bow on; `next`: from one to the next; `w`, `h`: how large the drawings lie, in dots of hers. */
export function rolls(g: CanvasRenderingContext2D, drawings: readonly CanvasImageSource[], ribs: readonly Box[], next: number, at: (i: number) => 0 | 1 | 2 | 3, w: number, h: number): void {
  // A roof that stands leans over the joint behind it: so far a bay begins before that.
  const over = next * 0.14; ribs.slice(0, BAYS_OF).forEach(({ x }, i) => { const from = x - over; g.save(); g.beginPath(); g.rect(from, -h, i === 0 ? next * 1.2 : next, 3 * h); g.clip(); g.drawImage(drawings[at(i)]!, 0, 0, w, h); g.restore(); });
}
