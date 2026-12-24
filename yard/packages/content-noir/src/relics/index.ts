// The relics of bible part 4 section 8, by job, each met when later.ts says.
// 2026-12-24, the owner's rule for every game: name and picture point at what the thing does, for somebody who knows
// nothing of its world. So a name may differ from its id: the ids stay, and old saves load.

import type { RelicDef } from "@yard/core";
import { archetypeRelics as ofArchetypes } from "./archetype.ts";
import { drinkingRelics as ofDrinking } from "./drinking.ts";
import { neutralRelics as ofNobody } from "./neutral.ts";
import { fenceRelics } from "./fence.ts";
import { bossRelics } from "./boss.ts";
import { metInTime } from "./later.ts";

export { fenceRelics, bossRelics };
export const archetypeRelics = ofArchetypes.map(metInTime);
export const drinkingRelics = ofDrinking.map(metInTime);
export const neutralRelics = ofNobody.map(metInTime);

export const relics: readonly RelicDef[] = [...archetypeRelics, ...drinkingRelics, ...neutralRelics, ...fenceRelics, ...bossRelics];
