// The Adder's bite (2026-12-24, as asked: its neck shoots out to her and its jaws close on her at the hit). Until then its
// head drew back on its place, half the stage from her, and she was hurt by nothing. It takes no time of its own: the neck is
// out in the last of the wind-up, and on its way home as the blow's own after goes by.

import { HEAD, outBy } from "./adder.ts";
import { both, corner, part, type Body } from "./boss.ts";
import { tallOf } from "./cast.ts";

/** How long (ms) its neck is on its way out to her, how long its jaws are shut on her, and how long it is on its way home. */
export const BITES = { out: 130, holds: 70, home: 260 } as const;
/** Its snout is so many cells before its throat, and it bites her so far in and so far up, of her height. */
const SNOUT = 10, BITTEN = { in: .1, up: .5 } as const;

export type Bites = { readonly lands: readonly number[]; readonly far: number; readonly up: number };

/** Its blows that land at `lands`, from where it stands to her at `her`, both on the same ground: how far its head goes for them, in cells of its own. */
export function bitesOf(lands: readonly number[], { art, x, y, height }: Body, her: { readonly x: number; readonly y: number; readonly tall: number }, unit: number): Bites {
  const k = Math.max(1, Math.round(height / unit)) / tallOf(art), foot = corner(art, k), cell = k * unit;
  const far = (x + foot.x * unit - her.x - BITTEN.in * her.tall) / cell + HEAD[0] - SNOUT;
  // What goes to the left on the lattice goes up in the picture, a cell for every four (voxels.ts `standing`).
  return { lands, far, up: (her.tall * BITTEN.up + y - foot.up * unit - her.y) / cell - HEAD[1] + (HEAD[0] - far) / 4 };
}

/** How much of the way out to her its head is by now: all of it as each blow lands. */
export function outAt({ lands }: Bites, now: number): number {
  const i = lands.findIndex((at) => now < at), next = lands[i], last = i === 0 ? undefined : lands[(i === -1 ? lands.length : i) - 1];
  const home = last === undefined ? 0 : 1 - both(part(now, last + BITES.holds, last + BITES.holds + BITES.home));
  if (next === undefined) return home;
  const goes = last === undefined ? BITES.out : Math.min(BITES.out, (next - last - BITES.holds) / 2);
  return Math.max(home, part(now, next - goes, next) ** 2);
}
export const bitten = (b: Bites, now: number): boolean => now >= (b.lands.at(-1) ?? now) + BITES.holds + BITES.home;

/** Its picture with its head so far out to her by now. */
export function bitesNow(art: string, b: Bites, now: number): string {
  const u = outAt(b, now);
  return u * b.far < 1 ? art : `${art}+${outBy(u * b.far, u * b.up)}`;
}
