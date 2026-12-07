// The 56 relics of bible part 4 section 8, by job.

import type { RelicDef } from "@yard/core";
import { archetypeRelics } from "./archetype.ts";
import { drinkingRelics } from "./drinking.ts";
import { neutralRelics } from "./neutral.ts";
import { fenceRelics } from "./fence.ts";
import { bossRelics } from "./boss.ts";

export { archetypeRelics, drinkingRelics, neutralRelics, fenceRelics, bossRelics };

export const relics: readonly RelicDef[] = [...archetypeRelics, ...drinkingRelics, ...neutralRelics, ...fenceRelics, ...bossRelics];
