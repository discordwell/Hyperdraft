// Every card kind of the game by its key, gathered from one file for each build. A card is data (mechanics/language.ts) and
// has no code of its own: a new card is a row in its build's file and nothing more. Its key is its id and names its art.

import type { CardRow } from "../../mechanics/train/cards.ts";
import { ASH_CARDS } from "./ash.ts";
import { BULL_BAR_CARDS } from "./bullbar.ts";
import { DINING_CARDS } from "./dining.ts";
import { FIREBOX_CARDS } from "./firebox.ts";
import { HERD_CARDS } from "./herd.ts";
import { STARTER_CARDS } from "./starter.ts";
import { TOOLS_CARDS } from "./tools.ts";
import { WORKS_CARDS } from "./works.ts";
import { WRECKERS_CARDS } from "./wreckers.ts";

/** The cards of each build, and the starter's. A key in two of them is caught by the pack's test. */
export const BUILDS = {
  starter: STARTER_CARDS,
  firebox: FIREBOX_CARDS,
  works: WORKS_CARDS,
  dining: DINING_CARDS,
  ash: ASH_CARDS,
  bullbar: BULL_BAR_CARDS,
  wreckers: WRECKERS_CARDS,
  herd: HERD_CARDS,
  tools: TOOLS_CARDS,
} as const;
export type Build = keyof typeof BUILDS;

type KeysOf<B extends Build> = B extends Build ? keyof (typeof BUILDS)[B] : never;
export type CardKey = KeysOf<Build>;

export const CARDS: Readonly<Record<CardKey, CardRow>> = Object.assign({}, ...Object.values(BUILDS));
export const CARD_KEYS = Object.keys(CARDS) as readonly CardKey[];

/** The build a card is of. */
export const buildOf = (key: CardKey): Build => (Object.keys(BUILDS) as Build[]).find((b) => Object.hasOwn(BUILDS[b], key))!;
