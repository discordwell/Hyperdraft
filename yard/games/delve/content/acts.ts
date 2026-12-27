// The pack's three acts, Down After the Miners, Where the Houses Go and The King's Country: each act's own (A4, the acts rough,
// 2026-12-18), its ActDef and leads written beside its fights (act1/index.ts, act2/index.ts, act3/act.ts). An act's
// title is its place's name (fights.ts `PLACE_NAMES`). The run travels each act on its map (map.ts, A1): one of the act's
// cold opens first, its middle fight on the middle row, its boss at the bottom.
//
// The chassis still asks every act for the lead board's parts (a cold open, a midpoint, an elite, a pool, a street),
// so each act states them; on a map run nothing reads its leads.

import type { ActDef, LeadDef } from "../../../packages/core/src/index.ts";
import { ACT_ONE } from "./act1/index.ts";
import { ACT_TWO } from "./act2/index.ts";
import { ACT_THREE } from "./act3/act.ts";

/** The three acts, in order. */
export const ACTS: [ActDef, ActDef, ActDef] = [ACT_ONE.act, ACT_TWO.act, ACT_THREE.act];

/** Every act's leads. */
export const LEADS: readonly LeadDef[] = [...ACT_ONE.leads, ...ACT_TWO.leads, ...ACT_THREE.leads];
