// Where a moment of the way back stood, in the player's words: a turn of a fight, or a stop between fights. UNDO names by it
// where one press leads (ui/UndoButton.tsx), and the way back lists it.

import type { GameClient, GameShape, ObsOf } from "../game.ts";
import { chassisOf } from "../ui/sort.ts";

/** A turn of a fight, with the fight's name, or a stop by the name the game gives it. */
export type Stood = { readonly turn: number; readonly fight: string } | { readonly stop: string };

/** Where one press of UNDO leads: the place, where the game can say it, and the name of the step it stands before. */
export type Leads = { readonly to: Stood | null; readonly before: string };

/** The part of the chassis's observation this reads (packages/core `Observation`), whatever a game adds to it. */
type Chassis = {
  readonly run?: { readonly map?: { readonly at: string | null; readonly stops: readonly { readonly id: string; readonly kind: string; readonly name?: string }[]; readonly kinds: Readonly<Record<string, string>> } };
  readonly screen?: { readonly view: string; readonly turn?: number; readonly case?: { readonly name: string } };
};

/** The pages between fights that are one place in every game of the chassis, as a player calls them. */
const PAGES: Readonly<Record<string, string>> = { reward: "the reward", fence: "the shop" };

/** A moment as the game names it (`GameClient.stood`), else as the chassis's observation says it; null in a game that has neither. */
export function stoodAt<G extends GameShape>(game: Pick<GameClient<G>, "sort" | "stood">, obs: ObsOf<G>): Stood | null {
  if (game.stood !== undefined) return game.stood(obs);
  const o = chassisOf(game, obs) as Chassis | null | undefined;
  const screen = o?.screen;
  if (screen === undefined) return null;
  if (screen.view === "encounter" && screen.turn !== undefined) return { turn: screen.turn, fight: screen.case?.name ?? "" };
  const page = PAGES[screen.view];
  if (page !== undefined) return { stop: page };
  const map = o?.run?.map, here = map?.stops.find((s) => s.id === map.at);
  return here === undefined ? { stop: "the map" } : { stop: here.name ?? map!.kinds[here.kind] ?? "the map" };
}
