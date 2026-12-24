// The run's three acts (run-whole.md), each its own folder's pack (pack.ts); the run is won by closing the last act's
// boss case (rule 102).

import type { ActDef } from "@yard/core";
import { act1 } from "./act1/index.ts";
import { act2 } from "./act2/index.ts";
import { act3 } from "./act3/index.ts";
import type { ActPack } from "./pack.ts";

export const packs: readonly [ActPack, ActPack, ActPack] = [act1, act2, act3];

export const acts: readonly [ActDef, ...ActDef[]] = [act1.act, act2.act, act3.act];
