// Whoever aboard could do something at a stop or on a page, where that is worth something now: four new players had Doctor Weight for half a run, and none ever used
// him, for nothing said that it is in the drift that he works (2026-12-27).
import { book, tongue } from "../content/game.ts";
import type { Observation } from "../rules/observe.ts";
import type { CardInDeck } from "../rules/types.ts";

/** A part that somebody could make better a second time: it has been made better in one way, and not in both. */
export const goesBoth = (c: Pick<CardInDeck, "id" | "level" | "both">): boolean => c.level === 1 && c.both !== true && tongue.more(c.id);
/** Who has her keep the old one of every part that gets better. */
export const twins = ({ people }: Pick<Observation, "people">): string | null => people.find(({ id }) => (book.people[id]?.run?.when ?? []).some((w) => w.on === "furthered" && w.does.some((v) => v.v === "twin")))?.id ?? null;
/** Who makes a part better the other way too, how many of hers wait for that, and the days it takes beyond the one: in the drift. Null: nobody is aboard who can, or nothing of hers waits. */
export function otherWay({ people, deck, rules }: Pick<Observation, "people" | "deck" | "rules">): { readonly who: string; readonly many: number; readonly days: number } | null {
  const who = people.find(({ id }) => (book.people[id]?.run?.always ?? []).some((v) => v.v === "bothWays"))?.id, many = deck.filter(goesBoth).length;
  return who === undefined || many === 0 || rules.bothWays <= 0 ? null : { who, many, days: rules.bothWays };
}
