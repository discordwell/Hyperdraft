import { gameForRun } from "../packages/core/src/index.ts";
import { game } from "../games/only-skating/content/index.ts";
export const gameOnDeal = (id: string): typeof game => gameForRun(game, { tuning: `deal-${id}` });
