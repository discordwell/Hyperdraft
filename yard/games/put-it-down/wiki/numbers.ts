// The numbers the wiki's sentences say, read from where the rules read them. One that is no longer there stops the wiki's build, and never
// reads "undefined" on a page. Nothing here is worked out as the file loads: ../content/index.ts hands out the wiki's pages (ask.ts), and
// the page of the game would carry it all along.

import { ARTIFACTS } from "../content/artifacts.ts";
import { EVENTS } from "../content/events.ts";
import { HITS } from "../content/house.ts";
import { book } from "../content/index.ts";
import { TO_AN_ACT } from "../content/says.ts";
import { words } from "../content/words.ts";
import { PLAYS } from "../fight/beam.ts";
import { wants } from "../fight/door.ts";
import { CORNER, KINDS, NOON } from "../fight/foes.ts";

const there = (n: unknown, what: string): number => {
  if (typeof n !== "number") throw new Error(`the wiki speaks of ${what}, and the rules have it no more (wiki/numbers.ts)`);
  return n;
};

/** A number in a key's words: of the verb that does it, by its name there. */
export const num = (id: string, v: string, of = "n", level = 0): number => there((words.face(id, level).does as readonly { readonly v: string; readonly [k: string]: unknown }[]).find((u) => u.v === v)?.[of], `${of} of ${v} on ${id}`);
/** The number of a thing on the lid. */
export const lidNum = (id: keyof typeof ARTIFACTS): number => there((ARTIFACTS[id] as { readonly always?: readonly { readonly n?: number }[] }).always?.[0]?.n, `the number of ${id}`);
/** What an offer on the stairs takes. */
export const takes = (event: string, choice: string): number => Math.abs(there((EVENTS[event]!.choices.find((c) => c.id === choice)?.price[0] as { readonly n?: number } | undefined)?.n, `what ${choice} takes at ${event}`));
/** How many minutes a key takes to be tuned where nobody is home. */
export const tuning = (): number => there(book.rest?.find((r) => r.id === "tune")?.does.find((u) => u.v === "pay")?.["n"], "what tuning takes");
/** What he and she can carry, every turn. */
export const strengths = (): readonly [his: number, hers: number] => [there(book.numbers.rules?.["his"], "his strength"), there(book.numbers.rules?.["hers"], "her strength")];

export type Difficulty = "regular" | "hard";
/** How much somebody wants it on a floor, counted from 1. */
export const wanted = (who: string, floor: number, on: Difficulty): number => Math.round(KINDS[who]!.want * HITS[on] * wants(floor - 1, on === "hard"));
/** How much more the widow's playing makes them want it on a floor of the afternoon, counted from 1, on Regular as on Hard (`loud` in ../fight/door.ts). */
const loud = (floor: number, by = 1): number => Math.round(PLAYS * HITS.hard * wants(floor - 1, true) * by);
export const loudest = (): readonly [least: number, most: number] => [loud(NOON + 1), loud(2 * TO_AN_ACT, CORNER.want)];
