// Every lead's board hook, across the acts (act1/hooks.ts, act2/hooks.ts, act3/hooks.ts): one line of at most 12 words.

import type { LeadId } from "@yard/core";
import { leadBringers as act1LeadBringers, leadHooks as act1LeadHooks } from "./act1/hooks.ts";
import { act2LeadBringers, act2LeadHooks } from "./act2/hooks.ts";
import { act3LeadBringers, act3LeadHooks } from "./act3/hooks.ts";
import type { Speaker } from "./story/types.ts";

export const leadHooks: Readonly<Record<LeadId, string>> = { ...act1LeadHooks, ...act2LeadHooks, ...act3LeadHooks };
/** Who says each lead's line, the face in its card's corner (BUILD-WORDS W2): every lead with a line has one. */
export const leadBringers: Readonly<Record<LeadId, Speaker>> = { ...act1LeadBringers, ...act2LeadBringers, ...act3LeadBringers };
