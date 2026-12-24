// Decks worth playing again and again: what a run holds at a point of it, by name. The test players' measures and the
// value's own tests play them. A deck's plain sources are the ones a run would give it (mechanics/fall/button.ts).

import type { CardInstance, Game } from "../../../packages/core/src/index.ts";
import { cardId } from "../../../packages/core/src/index.ts";
import type { KitPiece } from "../content/keys.ts";
import { BASIC, STARTER } from "../content/keys.ts";
import { plainSources } from "../mechanics/fall/button.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { COLOURS } from "../mechanics/types.ts";
import RUNS from "./run-decks.json" with { type: "json" };

/** The cards beside its sources by key, "+" after one that is practised; the keepsakes held; the act it is a deck of; who stands with her against Carmine. */
export type Deck = { readonly cards: readonly string[]; readonly keepsakes: readonly string[]; readonly act: 1 | 2 | 3; readonly kit?: readonly KitPiece[] };

const words = (s: string): readonly string[] => s.split(" ").filter((w) => w !== "");
const BASICS: ReadonlySet<string> = new Set(Object.values(BASIC));
/** The starter's cards beside its sources. */
export const STARTER_CARDS: readonly string[] = STARTER.filter((k) => !BASICS.has(k));

/** Six commons of each build that Act 1 can start, in the order a player who wants the build would take them. */
const COMMONS = {
  shoal: "krill bristlemouth little-fry krill spawning-run bristlemouth",
  rise: "lanternfish glass-shrimp snipe-eel undertow moray lanternfish",
  bones: "sea-spider swimming-cucumber grenadier old-bones giant-larvacean swimming-cucumber",
  vent: "vent-shrimp boil-up spout eelpout giant-larvacean vent-shrimp",
  gulp: "sea-cucumber stir-the-silt grenadier glass-shrimp sea-spider stir-the-silt",
} as const;

/** A drafted deck of each build as Act 2 begins, three keepsakes and three cards practised; and what Act 2 adds to it. */
const DRAFTED = {
  shoal: {
    cards: "krill+ krill bristlemouth+ bristlemouth bristlemouth little-fry spawning-run+ herring-ball lantern-shark comb-jelly salp moray cleaner-shrimp",
    keepsakes: "bright_pebble mermaids_purse sea_glass", late: "spawn-and-die krill octopus-squid", more: "cork torn_sail",
  },
  rise: {
    cards: "lanternfish+ lanternfish glass-shrimp+ snipe-eel nautilus+ moray undertow comb-jelly false-bottom pyrosome krill follow-the-light grouper",
    keepsakes: "egg_case barnacles cork", late: "salp octopus-squid moray", more: "brass_pulley bill_chip",
  },
  bones: {
    cards: "sea-spider king-crab+ swimming-cucumber swimming-cucumber grenadier+ vent-shrimp barrel-shrimp giant-larvacean cannonball down-they-go the-bones-rise coelacanth eelpout+",
    keepsakes: "rusty_bell picked_bones bit_of_amber", late: "immortal-jelly humboldt-squid bone-worm", more: "rib_cage torn_sail",
  },
  vent: {
    cards: "vent-shrimp+ vent-shrimp boil-up+ boil-up eelpout eelpout spout ventworm+ vent-skate giant-larvacean down-they-go wreckfish wreckfish",
    keepsakes: "kettle pumice lunch_tin", late: "barrel-shrimp king-crab spout", more: "ash_tray bill_chip",
  },
  gulp: {
    cards: "sea-cucumber+ sea-cucumber grenadier splitting-star squat-lobster+ sea-spider sea-spider stir-the-silt stir-the-silt+ humboldt-squid wreckfish sea-pigs handsaw-fish",
    keepsakes: "jawbone gizzard_stone lunch_tin", late: "immortal-jelly squat-lobster humboldt-squid", more: "sunken_log bill_chip",
  },
} as const;

/** Who comes to the whale with most runs: the piece each has, and those of two fights of Act 3. */
const KIT_OF_MOST: readonly KitPiece[] = ["kit-first", "kit-deserter-late", "kit-unfed"];

/** Two decks built on the twelve new cards of 2026-12-24, for Act 3 and without keepsakes, each beside the same deck with the old cards that do nearest the same (`-old`). They were bought by no run: they are held beside `hand-3.1` and `hand-3.3`. */
const TWELVE = {
  pays: "grouper wreckfish chum chum stargazer stargazer remora tongue-louse sea-cucumber feather-star punch it-grows-back what-falls ocean-sunfish",
  "pays-old": "grouper wreckfish marine-snow marine-snow elephant-seal elephant-seal remora tongue-louse sea-cucumber feather-star punch sixgill-shark what-falls ocean-sunfish",
  few: "goatfish loneliest-whale loneliest-whale pilotfish cloak-anemone deep-mantis-shrimp grab punch cannonball trade-teeth says-who no-vacancy feel-around nine-brains",
  "few-old": "goatfish coelacanth coelacanth pilotfish cloak-anemone deep-mantis-shrimp grab punch cannonball numb little-fry jet-away feel-around nine-brains",
} as const;

/** What a stranger had made in Act 3 of a first run on Hard (2026-12-24): one follower, a practised Mirrorbelly, decided five of its last seven fights. */
const NEWCOMER: Deck = {
  cards: words("grouper goatfish wreckfish wreckfish silt nip squat-lobster strawberry-squid vampire-squid+ elephant-seal coelacanth king-tide ocean-sunfish tongue-louse mirrorbelly+ whale-ribs black-water the-feast"),
  keepsakes: words("egg_case barnacles silkys_tooth ships_bell torn_ring"), act: 3,
};

const starterWith = (more: readonly string[]): Deck => ({ cards: [...STARTER_CARDS, ...more], keepsakes: [], act: 1 });

/** What the bold player held in whole runs on Hard (made from the runs' logs): six decks from the middle of each act, `mid-1.1` to `mid-3.6`, and six as its boss's fight opens, `end-1.1` to `end-3.6`.
 * `hand-2.1` to `hand-2.4` and `hand-3.1` to `hand-3.4`: what four careful players who won on Hard by hand (2026-12-23) held
 * before Auntie Glim and before Carmine. They are the strongest decks here: a hunt is measured against these first. (The
 * Greenland Shark of the third had grown 13 and 34 by then, which a deck does not say.) */
const OF_RUNS: Readonly<Record<string, Deck>> = Object.fromEntries(
  Object.entries(RUNS as Readonly<Record<string, readonly { readonly cards: string; readonly keepsakes: string; readonly kit?: string }[]>>).flatMap(([group, decks]) =>
    decks.map((d, i) => [`${group}.${i + 1}`, { cards: words(d.cards), keepsakes: words(d.keepsakes), act: Number(group.at(-1)) as Deck["act"], ...(d.kit === undefined ? {} : { kit: words(d.kit) as readonly KitPiece[] }) }] as const),
  ),
);

export const DECKS: Readonly<Record<string, Deck>> = {
  starter: starterWith([]),
  ...Object.fromEntries(Object.entries(TWELVE).map(([name, cards]) => [name, { cards: words(cards), keepsakes: [], act: 3 }])),
  newcomer: NEWCOMER,
  ...OF_RUNS,
  ...Object.fromEntries(Object.entries(COMMONS).flatMap(([build, six]) => [3, 6].map((n) => [`${build}-${n}`, starterWith(words(six).slice(0, n))]))),
  ...Object.fromEntries(Object.entries(DRAFTED).flatMap(([build, d]) => [
    [build, { cards: words(d.cards), keepsakes: words(d.keepsakes), act: 2 }],
    [`${build}-late`, { cards: words(`${d.cards} ${d.late}`), keepsakes: words(`${d.keepsakes} ${d.more}`), act: 3, kit: KIT_OF_MOST }],
  ])),
};

/** Names for several decks at once, as the measures take them: a deck of each build, for the act it is a deck of. */
export const DECK_GROUPS: Readonly<Record<string, readonly string[]>> = {
  first: ["starter", ...Object.keys(COMMONS).map((b) => `${b}-6`)],
  drafted: Object.keys(DRAFTED),
  late: Object.keys(DRAFTED).map((b) => `${b}-late`),
  ...Object.fromEntries(Object.keys(RUNS).map((g) => [g, Object.keys(OF_RUNS).filter((k) => k.startsWith(`${g}.`))])),
};

/**
 * A deck by its name, or one a step away from it: `bones-6+hollow_stone` holds one keepsake more and `mid-2.1~cork` one
 * less, `starter@krill` has one card more, and `starter:rockfish>krill` a Krill for each of its Rockfish.
 */
export function deckNamed(name: string): Deck | null {
  const s = stepOf(name);
  const deck = DECKS[s?.from ?? name];
  if (deck === undefined || s === null) return deck ?? null;
  const what = s.step.slice(1);
  switch (s.step[0]) {
    case "+": return { ...deck, keepsakes: [...deck.keepsakes.filter((k) => k !== what), what] };
    case "~": return { ...deck, keepsakes: deck.keepsakes.filter((k) => k !== what) };
    case "@": return { ...deck, cards: [...deck.cards, what] };
    default: {
      const [old, by] = what.split(">") as [string, string];
      return { ...deck, cards: deck.cards.map((c) => (c === old ? by : c)) };
    }
  }
}
/** The deck this one is a step away from, and the step; null for a deck as it is. */
export function stepOf(name: string): { readonly from: string; readonly step: string } | null {
  const at = name.search(/[:+~@]/);
  return at < 0 ? null : { from: name.slice(0, at), step: name.slice(at) };
}

/** The whole deck as a run holds it: its cards, then the sources that follow them. */
export function deckOf(game: Game, d: Deck): readonly { readonly card: string; readonly tier: 0 | 1 }[] {
  const cards = d.cards.map((k) => ({ card: idOf(k.replace("+", "")), tier: k.endsWith("+") ? (1 as const) : (0 as const) }));
  const n = plainSources(game, cards.map((c) => ({ card: cardId(c.card), tier: c.tier }) satisfies Pick<CardInstance, "card" | "tier">));
  return [...cards, ...COLOURS.flatMap((c) => Array.from({ length: n[c] }, () => ({ card: idOf(BASIC[c]), tier: 0 as const })))];
}
