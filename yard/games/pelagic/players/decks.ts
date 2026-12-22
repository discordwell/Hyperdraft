// Decks worth playing again and again: what a run holds at a point of it, by name. The test players' measures and the
// value's own tests play them. A deck's plain sources are the ones a run would give it (mechanics/fall/button.ts).

import type { CardInstance, Game } from "../../../packages/core/src/index.ts";
import { cardId } from "../../../packages/core/src/index.ts";
import { BASIC, STARTER } from "../content/keys.ts";
import { plainSources } from "../mechanics/fall/button.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { COLOURS } from "../mechanics/types.ts";

/** The cards beside its sources by key, "+" after one that is practised; the keepsakes held; the act it is a deck of. */
export type Deck = { readonly cards: readonly string[]; readonly keepsakes: readonly string[]; readonly act: 1 | 2 | 3 };

const words = (s: string): readonly string[] => s.split(" ").filter((w) => w !== "");
const BASICS: ReadonlySet<string> = new Set(Object.values(BASIC));
/** The starter's cards beside its sources. */
export const STARTER_CARDS: readonly string[] = STARTER.filter((k) => !BASICS.has(k));

/** Six commons of each build that Act 1 can start, in the order a player who wants the build would take them. */
const COMMONS = {
  shoal: "krill bristlemouth little-fry krill spawning-run bristlemouth",
  rise: "lanternfish glass-shrimp snipe-eel undertow moray lanternfish",
  bones: "sea-spider swimming-cucumber grenadier old-bones kitefin-shark swimming-cucumber",
  vent: "vent-shrimp boil-up settle eelpout giant-larvacean vent-shrimp",
  gulp: "sea-cucumber settle grenadier glass-shrimp sea-spider settle",
} as const;

const starterWith = (more: readonly string[]): Deck => ({ cards: [...STARTER_CARDS, ...more], keepsakes: [], act: 1 });

export const DECKS: Readonly<Record<string, Deck>> = {
  starter: starterWith([]),
  ...Object.fromEntries(Object.entries(COMMONS).flatMap(([build, six]) => [3, 6].map((n) => [`${build}-${n}`, starterWith(words(six).slice(0, n))]))),
  // A drafted deck of each of the two builds that are whole, as Act 2 begins: three keepsakes, three cards practised.
  bones: {
    cards: words("sea-spider king-crab+ swimming-cucumber swimming-cucumber grenadier+ vent-shrimp barrel-shrimp settle cannonball down-they-go the-bones-rise coelacanth kitefin-shark+"),
    keepsakes: words("rusty_bell picked_bones bit_of_amber"), act: 2,
  },
  rise: {
    cards: words("lanternfish+ lanternfish glass-shrimp+ snipe-eel nautilus+ moray undertow comb-jelly false-bottom pyrosome krill follow-the-light grouper"),
    keepsakes: words("egg_case barnacles cork"), act: 2,
  },
};

/** The whole deck as a run holds it: its cards, then the sources that follow them. */
export function deckOf(game: Game, d: Deck): readonly { readonly card: string; readonly tier: 0 | 1 }[] {
  const cards = d.cards.map((k) => ({ card: idOf(k.replace("+", "")), tier: k.endsWith("+") ? (1 as const) : (0 as const) }));
  const n = plainSources(game, cards.map((c) => ({ card: cardId(c.card), tier: c.tier }) satisfies Pick<CardInstance, "card" | "tier">));
  return [...cards, ...COLOURS.flatMap((c) => Array.from({ length: n[c] }, () => ({ card: idOf(BASIC[c]), tier: 0 as const })))];
}
