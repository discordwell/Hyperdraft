// How a foe stands who stands up straighter as he is hurt: the Prizefighter (skin/prizefighter.ts draws him by it, and
// the page keeps what is over his head over his head).

/** How far up he is with `share` of his health gone: 0 bent over, 1, and 2 upright. Most of the way at each third, and a little between them. */
export function upAt(share: number): number {
  const thirds = share * 3, n = Math.min(2, Math.floor(thirds + 1e-6));
  return Math.min(2, n + 0.22 * (thirds - n));
}

/** How high the top of him is at 0 (his back), 1 and 2 (his head), as a share of how high it is once he is upright. */
const HEAD = [0.84, 0.92, 1] as const;

/** How high his head is once he is upright, as a share of the height the layout has him drawn at (table.tsx `crestOf`); Lord Alabaster's by his stature (skin/cast.ts), whichever way he fights; 1 for everybody else. */
export const uprightOf = (figure: string): number => (figure === "prizefighter" ? 1.1 : figure === "lord" ? 1.09 : 1);

/** How high a foe holds his head at the health he has, as a share of that: 1 for everybody else. */
export function headAt(e: { readonly enemy: string; readonly hp: number; readonly maxHp: number }): number {
  if (e.enemy !== "prizefighter") return 1;
  const s = upAt(1 - e.hp / Math.max(1, e.maxHp)), n = Math.min(1, Math.floor(s));
  return HEAD[n]! + (HEAD[n + 1]! - HEAD[n]!) * (s - n);
}
