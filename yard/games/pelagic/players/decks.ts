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

/** A drafted deck of each build as Act 2 begins, three keepsakes and three cards practised; and what Act 2 adds to it. */
const DRAFTED = {
  shoal: {
    cards: "krill+ krill bristlemouth+ bristlemouth bristlemouth little-fry spawning-run+ herring-ball lantern-shark comb-jelly salp humboldt-squid grouper",
    keepsakes: "bright_pebble mermaids_purse sea_glass", late: "spawn-and-die cleaner-shrimp octopus-squid", more: "cork torn_sail",
  },
  rise: {
    cards: "lanternfish+ lanternfish glass-shrimp+ snipe-eel nautilus+ moray undertow comb-jelly false-bottom pyrosome krill follow-the-light grouper",
    keepsakes: "egg_case barnacles cork", late: "salp octopus-squid moray", more: "brass_pulley bill_chip",
  },
  bones: {
    cards: "sea-spider king-crab+ swimming-cucumber swimming-cucumber grenadier+ vent-shrimp barrel-shrimp settle cannonball down-they-go the-bones-rise coelacanth kitefin-shark+",
    keepsakes: "rusty_bell picked_bones bit_of_amber", late: "immortal-jelly humboldt-squid bone-worm", more: "rib_cage torn_sail",
  },
  vent: {
    cards: "vent-shrimp+ vent-shrimp boil-up+ boil-up eelpout eelpout settle ventworm+ vent-skate giant-larvacean down-they-go wreckfish wreckfish",
    keepsakes: "kettle pumice lunch_tin", late: "barrel-shrimp king-crab settle", more: "ash_tray bill_chip",
  },
  gulp: {
    cards: "sea-cucumber+ sea-cucumber grenadier splitting-star squat-lobster+ sea-spider glass-shrimp settle settle+ humboldt-squid moray sea-pigs handsaw-fish",
    keepsakes: "jawbone gizzard_stone lunch_tin", late: "immortal-jelly squat-lobster humboldt-squid", more: "sunken_log bill_chip",
  },
} as const;

const starterWith = (more: readonly string[]): Deck => ({ cards: [...STARTER_CARDS, ...more], keepsakes: [], act: 1 });

export const DECKS: Readonly<Record<string, Deck>> = {
  starter: starterWith([]),
  ...Object.fromEntries(Object.entries(COMMONS).flatMap(([build, six]) => [3, 6].map((n) => [`${build}-${n}`, starterWith(words(six).slice(0, n))]))),
  ...Object.fromEntries(Object.entries(DRAFTED).flatMap(([build, d]) => [
    [build, { cards: words(d.cards), keepsakes: words(d.keepsakes), act: 2 }],
    [`${build}-late`, { cards: words(`${d.cards} ${d.late}`), keepsakes: words(`${d.keepsakes} ${d.more}`), act: 3 }],
  ])),
};

/** Names for several decks at once, as the measures take them: a deck of each build, for the act it is a deck of. */
export const DECK_GROUPS: Readonly<Record<string, readonly string[]>> = {
  first: ["starter", ...Object.keys(COMMONS).map((b) => `${b}-6`)],
  drafted: Object.keys(DRAFTED),
  late: Object.keys(DRAFTED).map((b) => `${b}-late`),
};

/**
 * A deck by its name, or one a step away from it: `bones-6+hollow_stone` holds one keepsake more, and
 * `starter:rockfish>krill` has a Krill for each of its Rockfish.
 */
export function deckNamed(name: string): Deck | null {
  const [, base = "", swap, keepsake] = /^([^:+]+)(?::([^+]+))?(?:\+(.+))?$/.exec(name) ?? [];
  const deck = DECKS[base];
  if (deck === undefined) return null;
  const [old, by] = swap?.split(">") ?? [];
  return { ...deck, cards: deck.cards.map((c) => (c === old && by !== undefined ? by : c)), keepsakes: keepsake === undefined ? deck.keepsakes : [...deck.keepsakes.filter((k) => k !== keepsake), keepsake] };
}
/** The deck this one is a step away from, and the step; null for a deck as it is. */
export function stepOf(name: string): { readonly from: string; readonly step: string } | null {
  const at = name.search(/[:+]/);
  return at < 0 ? null : { from: name.slice(0, at), step: name.slice(at) };
}

/** The whole deck as a run holds it: its cards, then the sources that follow them. */
export function deckOf(game: Game, d: Deck): readonly { readonly card: string; readonly tier: 0 | 1 }[] {
  const cards = d.cards.map((k) => ({ card: idOf(k.replace("+", "")), tier: k.endsWith("+") ? (1 as const) : (0 as const) }));
  const n = plainSources(game, cards.map((c) => ({ card: cardId(c.card), tier: c.tier }) satisfies Pick<CardInstance, "card" | "tier">));
  return [...cards, ...COLOURS.flatMap((c) => Array.from({ length: n[c] }, () => ({ card: idOf(BASIC[c]), tier: 0 as const })))];
}
