// The relics of bible part 4 section 8, by job, those with a table of their own laid on it (tables.ts).

import type { RelicDef } from "@yard/core";
import { archetypeRelics as ofArchetypes } from "./archetype.ts";
import { drinkingRelics as ofDrinking } from "./drinking.ts";
import { neutralRelics as ofNobody } from "./neutral.ts";
import { fenceRelics } from "./fence.ts";
import { bossRelics } from "./boss.ts";
import { onItsTable } from "./tables.ts";

export { fenceRelics, bossRelics };
export const archetypeRelics = ofArchetypes.map(onItsTable);
export const drinkingRelics = ofDrinking.map(onItsTable);
export const neutralRelics = ofNobody.map(onItsTable);

export const relics: readonly RelicDef[] = [...archetypeRelics, ...drinkingRelics, ...neutralRelics, ...fenceRelics, ...bossRelics];
