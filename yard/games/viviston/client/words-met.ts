// The word of a people's weapons (content/parts/peoples.ts) is explained on the card itself, right after it, until a hand with it has been through a turn of a fight:
// it is met first at a wreck, where nobody has a reason to point at it yet (decided 2026-12-26).

import type { Trait } from "../fight/types.ts";
import { ownKey } from "./keys.ts";

/** Where the board keeps what it has explained (`client/fight/teach.ts`). */
const KEY = ownKey("fight.seen");
export const metAs = (word: string): string => `word ${word}`;
export function isMet(word: Trait): boolean { try { return (JSON.parse(localStorage.getItem(KEY) ?? "[]") as readonly string[]).includes(metAs(word.name)); } catch { return false; } }
