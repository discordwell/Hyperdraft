// What somebody gives for a reset, in a few words, wherever it is said before one decides.

import { gameForRun, giftWords } from "../../../packages/core/src/index.ts";
import type { Developer } from "../content/developers.ts";
import { game } from "../content/index.ts";

const plain = gameForRun(game, {});
/** Without a run at hand: what the gift is, not what it is worth here. */
export const givesOf = (d: Developer): string => d.gives.map((g) => giftWords(plain, null as never, g)).join(" and ");
