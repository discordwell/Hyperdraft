// What she does most. The Mocker and Talok go by it (content/foes/hard.ts, talok.ts; asked for so, 2026-12-26).

import type { Habit } from "../rules/fight-door.ts";
import type { Did } from "./types.ts";

export const NO_HABIT: Habit = { threw: 0, held: 0, kept: 0 };
/** How often each was done, on top of `before`. Swarmers are none of them. */
export function habitOf(did: readonly Did[], before: Habit = NO_HABIT): Habit {
  let { threw, held, kept } = before;
  for (const d of did) if (d.verb === "throw" || d.verb === "strike") threw++; else if (d.verb === "grab" || d.verb === "pass") { if (d.on.charCodeAt(0) === 102) held++; else kept++; }
  return { threw, held, kept };
}
/** What was done most, and how often; "": nothing was. */
export function mostOf({ threw, held, kept }: Habit): { readonly what: keyof Habit | ""; readonly times: number } {
  const times = Math.max(threw, held, kept);
  return { what: times === 0 ? "" : threw === times ? "threw" : held === times ? "held" : "kept", times };
}
