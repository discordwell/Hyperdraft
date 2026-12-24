// How a foe stands whose place says how far up he is: the Prizefighter, by the blow he is about to hit her with
// (skin/prizefighter.ts draws him by it, and the page keeps what is over his head over his head).

/** The things of his place (mechanics/line/spots-bosses.ts) that he is drawn by, as shares: how much of the most he can hit her for his blow is now, and how much of his health is gone. */
export const HIS = { blow: "fists", hurt: "hurt" } as const;

/** How far up he is with `share` of his blow there: 0 loose, 1 in his guard, and 2 with both fists up. Most of the way at each third, and a little between them. */
export function upAt(share: number): number {
  const thirds = share * 3, n = Math.min(2, Math.floor(thirds + 1e-6));
  return Math.min(2, n + 0.22 * (thirds - n));
}

/** How high the top of him is at 0 (his back), 1 and 2 (his head), as a share of how high it is once he is upright. */
const HEAD = [0.842, 0.974, 1] as const;

/** How high the head of one who is drawn in code is once he is upright, in the height a figure is built in (table.tsx `crestOf`): the Prizefighter's is at the top of it. Null for everybody else. */
export const uprightOf = (figure: string): number | null => (figure === "prizefighter" ? 1 : null);

/** How high a foe holds his head as the things of the place are, as a share of that: 1 for everybody else. */
export function headAt(enemy: string, things: Readonly<Record<string, number>>): number {
  if (enemy !== "prizefighter") return 1;
  const s = upAt(things[HIS.blow] ?? 0), n = Math.min(1, Math.floor(s));
  return HEAD[n]! + (HEAD[n + 1]! - HEAD[n]!) * (s - n);
}
