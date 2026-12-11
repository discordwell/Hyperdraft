// Every lead's board hook, across the acts (act1/hooks.ts, act2/hooks.ts, act3/hooks.ts): one line of at most 12 words.

import type { LeadId } from "@yard/core";
import { leadBringers as act1LeadBringers, leadCorners as act1LeadCorners, leadHooks as act1LeadHooks, leadPictures as act1LeadPictures } from "./act1/hooks.ts";
import { act2LeadBringers, act2LeadCorners, act2LeadHooks, act2LeadPictures } from "./act2/hooks.ts";
import { act3LeadBringers, act3LeadHooks, act3LeadPictures } from "./act3/hooks.ts";
import type { ArtKey } from "./city/types.ts";
import type { Speaker } from "./story/types.ts";

export const leadHooks: Readonly<Record<LeadId, string>> = { ...act1LeadHooks, ...act2LeadHooks, ...act3LeadHooks };
/** Who says each lead's line, the face in its card's corner (BUILD-WORDS W2): every lead with a line has one. */
export const leadBringers: Readonly<Record<LeadId, Speaker>> = { ...act1LeadBringers, ...act2LeadBringers, ...act3LeadBringers };
/** A lead card's own picture, where one was painted for it, in place of its case's place (BUILD-WORDS W5). */
export const leadPictures: Readonly<Record<LeadId, ArtKey>> = { ...act1LeadPictures, ...act2LeadPictures, ...act3LeadPictures };
/** What a lead card holds in its corner where no person brought it (W5): Big Sal's calling card, Pour Night's note. */
export const leadCorners: Readonly<Record<LeadId, ArtKey>> = { ...act1LeadCorners, ...act2LeadCorners };
