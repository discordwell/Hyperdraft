// The dark gods wherever a page names one: their ink, their names, and what is owed them.

import { gods } from "../bible/story.ts";
import type { Gods, Kind } from "./shape.tsx";

/** The gods' own ink (packet 1: ultraviolet is theirs alone), from the look's skin where it gives one: marks and edges. */
export const GODS_INK = "var(--game-gods, var(--focus))";
/** Their words' ink: the look's violet for words, where it gives one that reads on the page; else the page's own. */
export const GODS_SAY_INK = "var(--game-gods-say, currentColor)";

/** Each god's name as the story gives it (story 3.2; LN624). */
export const godName = (k: Kind): string => gods[k].name;

/** What a debt means while she owes it: when its Bailiff comes, and what sends him off. */
export const DEBT_MEANS = "One of its god's daemons walks into every fight until it is paid. Then nobody comes for it any more. Knock it out, and it's back in the next fight.";

/** Each debt she owes with what pays it now, by its god: "The Kick: land 4 flips in one line, or a flip and two other kinds." */
export const owedWords = (g: Pick<Gods, "owed">): string => g.owed.map((d) => `${capital(godName(d.god))}: ${lower(d.asks)}`).join(" ");

export const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);
