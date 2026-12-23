// A card of the game at either tier, in a fight that a build's test sets up by its cards' keys: "mail_car" as printed,
// "mail_car+" upgraded. The starter's two kinds stand on the train as dead weight, so what a carriage beside them does is
// its own. What a test does here, it holds to the page: `playsAsSaid` and `endsAsSaid` (ahead.ts).

import type { GameState } from "../../../../packages/core/src/index.ts";
import type { CardKey } from "../../content/keys.ts";
import type { Stands, Stood } from "./own-cards.ts";
import { fightWith, gameWith } from "./own-cards.ts";
import { act, edit, read, trainIn } from "./train-fixture.ts";

/** A card by its key, `+` for its upgraded side; `cinder` is a Cinder. */
export type Named = CardKey | `${CardKey}+` | "cinder";
export type Set = Omit<Stands, "hand" | "cars" | "draw"> & { readonly hand?: readonly Named[]; readonly cars?: readonly Named[]; readonly draw?: readonly Named[]; readonly flatcars?: number };

/** The game with the starter's Couple sides doing nothing. */
export const still = gameWith({ headbutt: { coupled: [] }, brace: { coupled: [] } });

const kind = (k: Named): CardKey | "cinder" => k.replace(/\+$/, "") as CardKey | "cinder";

/** A fight as `fightWith` sets it up, each card at the tier it is named at. `flatcars`: how long the train is. */
export function stand({ hand = [], cars = [], draw = [], flatcars, ...rest }: Set): Stood {
  const stood = fightWith(still, { ...rest, hand: hand.map(kind), cars: cars.map(kind) as CardKey[], draw: draw.map(kind) });
  const named = [...hand.map((k, i) => [k, stood.hand[i]!] as const), ...cars.map((k, i) => [k, stood.cars[i]!] as const), ...draw.map((k, i) => [k, stood.draw[i]!] as const)];
  const s = edit(
    stood.s,
    (es, t) => {
      for (const [k, uid] of named) if (k.endsWith("+")) es.run.deck[uid] = { ...es.run.deck[uid]!, tier: 1 };
      if (flatcars !== undefined) t.flatcars = flatcars;
    },
    still,
  );
  return { ...stood, s };
}

const enc = (s: GameState) => read(s, still).enc;
/** What a test reads of the fight: the health of the foe in a place, Daisy's Block, energy and Heat, and the cards in her hand. */
export const foe = (s: GameState, i = 0) => enc(s).enemies[i]!;
export const block = (s: GameState): number => enc(s).player.block;
export const energy = (s: GameState): number => enc(s).player.energy;
export const heat = (s: GameState): number => trainIn(s, still).heat;
export const held = (s: GameState): readonly number[] => enc(s).piles.hand.map((h) => h.uid as number);
/** The cards on the train, from the front. */
export const riding = (s: GameState): readonly number[] => Object.values(trainIn(s, still).cars) as number[];

/** A card as printed and upgraded, each with what the test expects of it. */
export const tiers = <T extends number | readonly [number, number]>(k: CardKey, base: T, plus: T): readonly (readonly [Named, T])[] => [
  [k, base],
  [`${k}+`, plus],
];

/** A card laid on a carriage. */
export const lay = (s: GameState, uid: number, on: number): GameState => act(s, `mech:train:lay:${uid}@${on}`, still).state;
/** The key that plays a card, at a foe where it is aimed. */
export const at = (uid: number, target?: { readonly uid: unknown }): string => (target === undefined ? `play:${uid}` : `play:${uid}:e${target.uid}`);
