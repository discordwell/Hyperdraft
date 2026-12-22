// Every lead's card on the board, across the acts (each act's hooks.ts): one line of at most 12 words, and its pictures.

import type { LeadId } from "@yard/core";
import { packs } from "./acts.ts";
import type { ArtKey } from "./city/types.ts";
import type { Speaker } from "./story/types.ts";

export const leadHooks: Readonly<Record<LeadId, string>> = Object.assign({}, ...packs.map((p) => p.hooks.says));
/** Who says each lead's line, the face in its card's corner (BUILD-WORDS W2): every lead with a line has one. */
export const leadBringers: Readonly<Record<LeadId, Speaker>> = Object.assign({}, ...packs.map((p) => p.hooks.by));
/** A lead card's own picture, where one was painted for it, in place of its case's place (BUILD-WORDS W5). */
export const leadPictures: Readonly<Record<LeadId, ArtKey>> = Object.assign({}, ...packs.map((p) => p.hooks.pictures));
/** What a lead card holds in its corner where no person brought it (W5): Big Sal's calling card, Pour Night's note. */
export const leadCorners: Readonly<Record<LeadId, ArtKey>> = Object.assign({}, ...packs.map((p) => p.hooks.corners));
