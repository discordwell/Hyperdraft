// What a Book speaks of and does not hold, in words for whoever writes it. A game hears of it as it starts, and not when
// a player first comes to such a stop or takes such a card.

import type { Book } from "./book.ts";
import { loose } from "./dice.ts";
import { onlyEvents } from "./parts/events.ts";
import { isSold } from "./parts/offers.ts";
import type { Chart, Rank, Use } from "./types.ts";

const holds = (book: Book, act: number, rank: Rank): boolean => Object.values(book.groups).some((g) => g.act === act && g.rank === rank);

/** What a chart lays that the Book does not know. */
export function strays(book: Book, { stops }: Chart, act: number): string[] {
  const kinds: readonly string[] = [...book.map.kinds, "boss"];
  return stops.flatMap(({ kind, group }) => [
    ...(kinds.includes(kind) ? [] : [`the map lays stops of the kind "${kind}", and its \`kinds\` does not name them`]),
    ...(group === undefined || book.groups[group] ? [] : [`the map puts "${group}" at a stop, which is no group`]),
    ...(kind === "boss" && group === undefined && !holds(book, act, "boss") ? [`act ${act} has a boss's stop and no boss: a group of the rank "boss"`] : []),
  ]);
}

export function missing(book: Book): string[] {
  const out = new Set<string>();
  const no = (bad: boolean, what: string): void => void (bad && out.add(what));
  /** Tries something that throws in plain words where a thing is not there. */
  const hear = (where: string, tried: () => void): void => {
    try {
      tried();
    } catch (e) {
      out.add(`${where}: ${(e as Error).message}`);
    }
  };
  const acts = Array.from({ length: book.numbers.acts }, (_, i) => i + 1);
  const { tongue, prizes } = book;

  // The way: one chart of each act stands for all of them, and every other is looked at as it is drawn.
  for (const act of acts) hear(`act ${act} has no chart`, () => strays(book, book.map.draw(loose(act), act), act).forEach((x) => out.add(x)));
  const stops = (book.stops ?? {}) as Readonly<Record<string, unknown>>;
  const kinds: readonly string[] = [...book.map.kinds, ...Object.keys(book.unknown ?? {})];
  for (const kind of kinds) {
    if (kind === "boss") continue;
    else if (kind === "fight" || kind === "hard") for (const act of acts) no(!holds(book, act, kind), `act ${act} has stops of the kind "${kind}" and no group of that rank`);
    else if (kind === "shop") no(!book.shop, "the map has shops and the Book no `shop`");
    else if (kind === "rest") no(!book.rest, "the map has rests and the Book no `rest`");
    else if (kind === "find") no(!((prizes?.find ?? 0) > 0), "the map has finds, and `prizes.find` does not say how many artifacts lie at one");
    else if (kind === "unknown") no(!book.unknown, "the map has unknown stops and the Book does not say what they can be: `unknown`");
    else if (kind === "event") no(!book.events, "an unknown stop can be an event and the Book has no `events`");
    else no(stops[kind] === undefined, `the map has stops of the kind "${kind}" and \`stops\` has no rules for them`);
  }
  if (book.unknown && book.events && onlyEvents(book))
    for (const act of acts) no(!Object.values(book.events).some((e) => e.after === undefined && (e.acts ?? [act]).includes(act)), `unknown stops can only be events, and act ${act} has none`);

  // The parts, by each other.
  no(!!book.shop && !book.gold, "a shop takes gold and the Book has no `gold`");
  no(!!prizes && !book.artifacts, "`prizes` are artifacts and the Book has no `artifacts`");
  for (const tier of ["opening", "boss"] as const) no(!!book.artifacts && (prizes?.[tier] ?? 0) > 0 && !Object.values(book.artifacts).some((a) => a.tier === tier), `\`prizes.${tier}\` lays out artifacts, and none is of the tier "${tier}"`);
  no(!!book.offers && !((book.numbers.rules?.["offer"] ?? 0) > 0), "cards are offered after a fight, and `numbers.rules.offer` does not say how many");
  for (const id of book.offers?.first ?? []) no(!isSold(book.cards[id]?.rarity), `the first offer is dealt from "${id}", which is no card that is offered`);
  no(!!book.offers && !Object.values(book.cards).some((c) => isSold(c.rarity)), "cards are offered after a fight, and none is common, uncommon or rare");

  // What is said, and what it needs.
  for (const id of book.starter) no(!book.cards[id], `the starter deck holds "${id}", which is no card`);
  const says = (where: string, uses: readonly Use[], when: readonly number[] = acts): void => {
    for (const use of uses)
      hear(where, () => {
        for (const need of tongue.needs([use])) {
          if ("rank" in need) for (const act of when) no(!holds(book, act, need.rank), `${where} starts a fight of the rank "${need.rank}", and act ${act} has none`);
          // Where a game has hands of its own, its gold may go into another purse.
          else if (!book[need.part]) no(need.part !== "gold" || !book.hands, `${where} says "${use.v}", and the Book has no \`${need.part}\``);
          else no(need.id !== undefined && !Object.hasOwn(book[need.part] as object, need.id), `${where} says "${use.v}" of "${need.id}", and \`${need.part}\` has none of that name`);
        }
      });
  };
  for (const [id, card] of Object.entries(book.cards)) {
    hear(`the card "${id}"`, () => [card, ...card.up].forEach((_, level) => tongue.card(id, level)));
    for (const { does } of [card, ...card.up]) says(`the card "${id}"`, does ?? []);
  }
  for (const [id, a] of Object.entries(book.artifacts ?? {})) {
    hear(`the artifact "${id}"`, () => tongue.artifactWords(id));
    says(`the artifact "${id}"`, [...(a.always ?? []), ...(a.when ?? []).flatMap((h) => h.does), ...(a.rest ?? []).flatMap((r) => r.does)]);
  }
  for (const { id, does } of book.rest ?? []) says(`the rest "${id}"`, does);
  for (const [id, { does }] of Object.entries(book.shop?.odd ?? {})) says(`the shop's "${id}"`, does);
  says("`prizes.instead`", prizes?.instead ?? []);
  for (const [id, e] of Object.entries(book.events ?? {})) {
    no(e.after !== undefined && !book.events?.[e.after], `the event "${id}" comes after "${e.after}", which is no event`);
    for (const c of e.choices) says(`the event "${id}"`, [...c.price, ...c.gain], e.acts);
  }
  return [...out];
}
