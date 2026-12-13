// Where the train's hits land (unit `foes`; synthesis 3.3): a played Semaphore's foe while it stands (`s.aim`); else,
// while a coupled Semaphore stands, the weakest foe (least health, then board order); else a boarder (the one on the
// car nearest the locomotive), then a foe Ahead, then the first foe Alongside, then any foe Aboard. Null when no foe
// stands. A played card's hit lands on its own target; this is for the train's.

import type { FoeView, TrainCtx, Trouble } from "../types.ts";
import { at } from "../types.ts";

/** The order the places are reached in, after the boarders (3.3). */
const PLACES: readonly Trouble[] = ["ahead", "alongside", "aboard"];

/** The foe a car's hit lands on now, or null. `past`: the foes already felled by this hit, skipped (fork town's `carry`). */
export function aimOf(ctx: TrainCtx, past: readonly number[] = []): number | null {
  const foes = ctx.port.foes().filter((f) => !past.includes(f.uid));
  if (foes.length === 0) return null;
  const { s } = ctx;
  if (s.aim !== null && foes.some((f) => f.uid === s.aim)) return s.aim;
  if (s.weakest) return weakest(foes).uid;
  const boarder = boarderAhead(ctx, foes);
  if (boarder !== null) return boarder;
  for (const place of PLACES) {
    const f = foes.find((x) => x.at === place);
    if (f !== undefined) return f.uid;
  }
  return foes[0]!.uid;
}

/** The standing foe with the least health, the first on the board of those tied. */
function weakest(foes: readonly FoeView[]): FoeView {
  return foes.reduce((best, f) => (f.hp < best.hp ? f : best));
}

/** The boarder on the coupled car nearest the locomotive, or null. A boarder on a free flatcar boards nothing. */
function boarderAhead(ctx: TrainCtx, foes: readonly FoeView[]): number | null {
  const standing = new Set(foes.map((f) => f.uid));
  const { cars, boarders } = ctx.s;
  const flatcar = Object.keys(boarders)
    .map(Number)
    .filter((n) => cars[at(n)] !== undefined && standing.has(boarders[at(n)]!))
    .sort((a, b) => a - b)[0];
  return flatcar === undefined ? null : boarders[at(flatcar)]!;
}
