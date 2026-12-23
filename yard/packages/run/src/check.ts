// What a Book speaks of and does not hold, in words for whoever writes it. A game hears of it as it starts, and not when
// a player first comes to such a stop.

import type { Book } from "./book.ts";
import type { Rank } from "./types.ts";

export function missing(book: Book): string[] {
  const out = new Set<string>();
  const no = (bad: boolean, what: string): void => void (bad && out.add(what));
  const acts = Array.from({ length: book.numbers.acts }, (_, i) => i + 1);
  const group = (act: number, rank: Rank): boolean => Object.values(book.groups).some((g) => g.act === act && g.rank === rank);
  const stops = (book.stops ?? {}) as Readonly<Record<string, unknown>>;

  for (const act of acts) no(!group(act, "boss"), `act ${act} has no boss: a group of the rank "boss"`);
  const kinds: readonly string[] = [...book.map.kinds, ...Object.keys(book.unknown ?? {})];
  for (const kind of kinds) {
    if (kind === "fight" || kind === "hard") for (const act of acts) no(!group(act, kind), `act ${act} has stops of the kind "${kind}" and no group of that rank`);
    else if (kind === "shop") no(!book.shop, "the map has shops and the Book no `shop`");
    else if (kind === "rest") no(!book.rest, "the map has rests and the Book no `rest`");
    else if (kind === "find") no(!book.artifacts, "the map has finds and the Book no `artifacts`");
    else if (kind === "unknown") no(!book.unknown, "the map has unknown stops and the Book does not say what they can be: `unknown`");
    else if (kind === "event") no(!book.events, "an unknown stop can be an event and the Book has no `events`");
    else no(stops[kind] === undefined, `the map has stops of the kind "${kind}" and \`stops\` has no rules for them`);
  }
  no(!!book.shop && !book.gold, "a shop takes gold and the Book has no `gold`");
  no(!!book.prizes && !book.artifacts, "`prizes` are artifacts and the Book has no `artifacts`");
  no(!!book.offers && !((book.numbers.rules["offer"] ?? 0) > 0), "cards are offered after a fight, and `numbers.rules.offer` does not say how many");
  for (const id of book.starter) no(!book.cards[id], `the starter deck holds "${id}", which is no card`);
  return [...out];
}
