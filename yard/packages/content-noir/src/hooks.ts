// Every lead's board hook, across the acts (act1/hooks.ts, act2/hooks.ts, act3/hooks.ts): one line of at most 12 words.

import type { LeadId } from "@yard/core";
import { leadHooks as act1LeadHooks } from "./act1/hooks.ts";
import { act2LeadHooks } from "./act2/hooks.ts";
import { act3LeadHooks } from "./act3/hooks.ts";

export const leadHooks: Readonly<Record<LeadId, string>> = { ...act1LeadHooks, ...act2LeadHooks, ...act3LeadHooks };
