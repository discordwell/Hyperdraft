// What the people aboard take of what a fight pays, as far as it is known before the fight: the chart says it at each stop.

import type { Book } from "../rules/book.ts";
import type { CardInDeck } from "../rules/types.ts";

/** Whoever keeps the smallest wreck of every fight. */
const KEEPS: readonly string[] = ["fatoumata"];
/** With these, one ship can leave her two wrecks, so that one of them pays: it leaves two, a piece is torn off it, its wreck is cut in half, or a wreck of the last fight is still in a hand. */
const TWO: { readonly people: readonly string[]; readonly parts: readonly string[] } = { people: ["wiebke"], parts: ["tinOpener", "fishSlice", "neverLetGo"] };
/** With this one somebody aboard may not get what they ask. */
const excuses = (c: CardInDeck): boolean => c.id === "lap" && (c.way === "metal" || c.both === true);

export const keeps: Book["keeps"] = (people, deck) => {
  const by = KEEPS.find((id) => people.includes(id));
  return by === undefined ? null : { by, two: TWO.people.some((id) => people.includes(id)) || deck.some((c) => TWO.parts.includes(c.id) || excuses(c)) };
};
