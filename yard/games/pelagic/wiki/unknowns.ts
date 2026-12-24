// The Unknowns a run can meet, act by act, each with every way it may offer: what the wiki lists (events.ts), what RULES
// draws (client/lore/unknown.tsx) and the pages of both (content/terms.ts). Which they are, their prices and what they give
// are the module's (mechanics/fall/gang.ts) and their names the story's, so none of it is written here.
//
// The owner, 2026-12-24, of another game: "it would be nice, if I had the cow who reveals unknown events, to actually be
// able to look up what those are in the wiki!" The map goes on hiding which one waits.

import { game } from "../content/index.ts";
import { story } from "../bible/story.ts";
import type { OwnPage } from "../../../packages/wiki/src/registry.ts";
import type { WayTold } from "../mechanics/fall/gang.ts";
import { unknownPool, unknownTold, waySaid } from "../mechanics/fall/gang.ts";
import { numberWord } from "../mechanics/fall/words.ts";

export type Unknown = ReturnType<typeof unknownTold> & {
  /** Its piece in the story: the id of its page and of its picture. */
  readonly id: string;
  readonly act: 1 | 2 | 3;
  readonly name: string;
};

export const UNKNOWNS: readonly Unknown[] = ([1, 2, 3] as const).flatMap((act) =>
  unknownPool(act).map((id): Unknown => ({ id, act, name: story.scenes.find((s) => s.key === id)!.title, ...unknownTold(game, id) })),
);

/** What holds for all of them, said once. */
export const UNPAID = "A way you cannot pay for is not offered.";
/** Whether a price of this Unknown may be more than she has. Health never is: it leaves her 1. */
export const mayLack = (u: Unknown): boolean => u.ways.some((w) => w.sign !== null && w.sign.pays.what !== "nothing" && w.sign.pays.what !== "health");

/** What comes of it whichever way she takes, or null. */
export const bringsSaid = ({ brings }: Unknown): string | null => (brings === null ? null : `Whichever way you take: ${brings.gives}`);

/** Its ways by name: "Two ways: Cut them free / Take what's in it". */
export function waysSaid({ ways }: Unknown): string {
  const n = numberWord(ways.length);
  return `${n[0]!.toUpperCase()}${n.slice(1)} ways: ${ways.map((w) => w.name).join(" / ")}`;
}

const lineOf = (w: WayTold): string => `${w.name}: ${waySaid(w.price, w.gives)}`;

/** Each as a page of the wiki in the game, found by its name. */
export const UNKNOWN_PAGES: readonly OwnPage[] = UNKNOWNS.map((u) => ({
  id: u.id,
  title: u.name,
  text: [`An Unknown of Act ${u.act}. ${waysSaid(u)}`, ...u.ways.map(lineOf), bringsSaid(u), mayLack(u) ? UNPAID : null].filter((x) => x !== null).join("\n"),
  asks: [],
}));
