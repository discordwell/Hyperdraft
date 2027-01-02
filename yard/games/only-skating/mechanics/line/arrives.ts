// Who steps in next, in words: the sign of who is next in (client/next-in.tsx), the spoken line and the players read it from here. Nobody does anything to
// her on the turn he comes in (docs/yard/only-skating/level.md), so all there is to say is who, when, and what they hit for on their first turn.

import type { LineView, Lot } from "../types.ts";

/** Those who come together, by name: "Crusher, Crawler ×3". */
export const lotNames = (lot: Lot): string => lot.map((x) => (x.n === 1 ? x.name : `${x.name} ×${x.n}`)).join(", ");
/** What is said of who steps in next: when, that nothing of a landing carries on to them, what they do the turn after, and who comes after them. `cleared`: that it is as the room is cleared is said too. */
export function nextSaid({ next, nextThen, nextHits, nextComes }: Pick<LineView, "next" | "nextThen" | "nextHits" | "nextComes">, cleared = true): string {
  const all = next.length > 1 || (next[0]?.n ?? 0) > 1 ? " between them" : "", when = nextComes ?? (cleared ? "Clear the room and they step in." : "");
  return `${when === "" ? "" : `${when} `}Nothing of a landing carries on to them, and they do nothing the turn they come.${nextHits === null || nextHits === 0 ? "" : ` Then they hit for ${nextHits}${all}.`}${nextThen.length === 0 ? "" : ` After them: ${nextThen.map(lotNames).join("; then ")}.`}`;
}
