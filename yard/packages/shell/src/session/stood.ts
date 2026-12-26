// Where a moment of the way back stood, in the player's words: a turn of a fight, or a stop between fights. UNDO names by it
// where one press leads (ui/UndoButton.tsx), and the way back lists it (lines.ts, ui/WayBack.tsx).

import type { GameClient, GameShape, ObsOf } from "../game.ts";
import { chassisOf } from "../ui/sort.ts";

/**
 * A turn of a fight, by its number and the fight's name, or a stop by the name the game gives it, as it goes into a
 * sentence ("the shop", "The Bum Steer"). `before`: what the player had yet to do as he came there ("you bought anything");
 * "you chose" where absent. `chart`: it is the act's map, between two stops. `on`: it goes on from what was before it, as what a
 * fight paid does, and is no stop of its own. `sign`: a glyph of the game's (`GameClient.glyphs`).
 * `line`: all that the way back's list says of it, where the game has better words than the shell's "The shop: before you chose" and "The Bum Steer: from its start".
 */
export type Stood = ({ readonly turn: number; readonly fight: string } | { readonly stop: string; readonly before?: string; readonly chart?: true; readonly on?: true }) & { readonly sign?: string; readonly line?: string };

/** Where one press of UNDO leads: the place, where the game can say it, and what the player did from there ("you played Brace"). */
export type Leads = { readonly to: Stood | null; readonly before: string };

/** The part of the chassis's observation this reads (packages/core `Observation`), whatever a game adds to it. */
type Chassis = {
  readonly run?: { readonly map?: { readonly at: string | null; readonly stops: readonly { readonly id: string; readonly kind: string; readonly name?: string }[]; readonly kinds: Readonly<Record<string, string>> } };
  readonly screen?: { readonly view: string; readonly turn?: number; readonly case?: { readonly name: string } };
  readonly legal?: readonly { readonly action: { readonly t: string } }[];
};

/** The pages between fights that are one place in every game of the chassis, as a player calls them. */
const PAGES: Readonly<Record<string, { readonly stop: string; readonly before?: string; readonly on?: true }>> = { reward: { stop: "the reward", on: true }, fence: { stop: "the shop", before: "you bought anything" } };

/** A moment as the game names it (`GameClient.stood`), else as the chassis's observation says it; null in a game that has neither, and for a run that is over. */
export function stoodAt<G extends GameShape>(game: Pick<GameClient<G>, "sort" | "stood" | "stopGlyphs">, obs: ObsOf<G>): Stood | null {
  if (game.stood !== undefined) return game.stood(obs);
  const o = chassisOf(game, obs) as Chassis | null | undefined;
  const screen = o?.screen;
  if (screen === undefined || screen.view === "over") return null;
  const map = o?.run?.map, here = map?.stops.find((s) => s.id === map.at), sign = here === undefined ? {} : { sign: game.stopGlyphs?.()[here.kind] ?? here.kind };
  if (screen.view === "encounter" && screen.turn !== undefined) return { turn: screen.turn, fight: screen.case?.name ?? "", ...sign };
  const page = PAGES[screen.view];
  if (page !== undefined) return { ...page, ...(screen.view === "reward" ? {} : sign) };
  if (o?.legal !== undefined && o.legal.length > 0 && o.legal.every((l) => l.action.t === "travel")) return { stop: "the map", chart: true };
  if (here === undefined) return { stop: "the start" };
  return { stop: here.name ?? `the ${(map!.kinds[here.kind] ?? "stop").toLowerCase()}`, ...sign };
}

/**
 * Which of the run's stops a moment stands at, by a name that is another's in the next one: a stop of the map by its own, which
 * its fight, what that paid and the map after it have with it (a game off the chassis tells its map in `kept.look`); in a run on no map the place by the name the game gives it. Null
 * before the first, and where nothing says it, as in a fight (a fight begins by `Engine.marks`), on a page that goes on from
 * one (`Stood.on`), and on the way between two.
 */
export function stopOf<G extends GameShape>(game: Parameters<typeof stoodAt<G>>[0] & Pick<GameClient<G>, "kept">, obs: ObsOf<G>): string | null {
  const map = (chassisOf(game, obs) as Chassis | null | undefined)?.run?.map ?? game.kept?.look?.(obs)?.map;
  if (map !== undefined) return map.at;
  const s = stoodAt(game, obs);
  return s === null || "turn" in s || s.chart === true || s.on === true ? null : s.stop;
}
