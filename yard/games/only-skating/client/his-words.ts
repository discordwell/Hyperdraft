// What a stop of the map that is a daemon's says when it is pointed at: of his own stop who he is, what for, and how one is rid of
// him; of a fight under his god's mark what the mark does there; and of the act's boss who stands beside him.

import { capitalize } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import { MARK_PAYS, MARK_SAYS } from "../mechanics/line/marks.ts";
import { numberWord } from "../mechanics/line/say.ts";
import type { GiftPrice } from "../mechanics/debt/price.ts";
import { comerWords } from "../mechanics/debt/price.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import type { Stood } from "./daemons-seen.ts";
import { godName } from "./gods.ts";
import type { Kind } from "./shape.tsx";

/** The gift he comes for, by its name; where that is not known, his god. */
const forWhat = (x: Stood): string => (x.gift === null ? godName(x.god) : blessingDef(x.gift, debtTuning(game)).name);

/** His own stop's title and words. */
export const himWords = (x: Stood): { readonly title: string; readonly line: string } => ({ title: `${capitalize(x.comer?.name ?? godName(x.god))}, for ${forWhat(x)}`, line: x.comer === null ? "" : comerWords(x.comer) });
/** What a fight says more of under a mark. */
export const markWords = (god: Kind): string => `${capitalize(godName(god))}'s mark hangs there. ${MARK_SAYS[god]} ${MARK_PAYS}`;
/** A gift's price in a sentence or two, for a slip that is pointed at: its road and who stands on it are to be seen. */
export function slipWords(p: GiftPrice): string {
  if (p.gate === null) return `In the last fight somebody collects for it, and has ${p.block} more Block.`;
  if (p.bossNext) return `${capitalize(p.gate.name)} stands beside the boss for it, and the boss is next.`;
  const free = p.signs.findIndex((x) => x !== "free"), nobody = free <= 0 ? "" : `Nobody comes for ${numberWord(free)} ${free === 1 ? "stop" : "stops"}. `;
  return p.him === null ? `${nobody}Then ${p.gate.name} waits beside the act's boss.` : `${nobody}Then ${p.him.n > 1 ? `${numberWord(p.him.n)} ${p.him.name} wait` : `${p.him.name} waits`} on your road. Go round ${p.him.n > 1 ? "them" : "him"}, and ${p.gate.key === p.him.key ? "he" : p.gate.name} stands beside the boss.`;
}

/** What the act's boss says more of with somebody beside him. */
export const gateWords = (all: readonly Stood[]): string => all.flatMap((x, i) => (x.comer === null ? [] : [`${i === 0 ? "Beside him" : "After that one"}, for ${forWhat(x)}: ${comerWords(x.comer)}`])).join(" ");
