// Every noir case. Unit: noir content (U6).

import type { CaseDef } from "@yard/core";
import { wineCellar } from "./wine-cellar.ts";
import { act1Cases } from "./act1.ts";
import { provisionalCases } from "./provisional.ts";

export const cases: readonly CaseDef[] = [wineCellar, ...act1Cases, ...provisionalCases];
