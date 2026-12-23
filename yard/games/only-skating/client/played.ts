// How many cards he has ever played, kept by this browser under the game's own key and never sent: how a card is played is
// told until he has done it a few times (fight.tsx `PlayButton`), and not once more in any run after.

const KEY = "yard.only-skating.plays";
/** So many and he knows it. */
export const LEARNT = 3;

function read(): number {
  try {
    const n = Number(localStorage.getItem(KEY) ?? 0);
    return Number.isFinite(n) ? n : 0;
  } catch {
    return 0;
  }
}
let plays: number | null = null;
export const knowsPlaying = (): boolean => (plays ??= read()) >= LEARNT;
/** A card has been played. */
export function played(): void {
  plays ??= read();
  if (plays >= LEARNT) return;
  plays += 1;
  try {
    localStorage.setItem(KEY, String(plays));
  } catch {
    // No storage: he is told again next time.
  }
}
