// Where a run stands, in words, for the button that goes back to it (going-on.ts) and for its save, off which the title that
// stands before the script says the same (early.ts).

import type { GameClient, GameShape, ObsOf } from "../game.ts";
import { onRun } from "../session/stood.ts";
import { chassisOf } from "../ui/sort.ts";

/** What of a run's observation says where it stands. `hp`: its health, on the chassis; a game on packages/run may call it otherwise, and says it by `goesOn`. */
type Stands = { readonly act?: number; readonly hp?: number; readonly map?: { readonly at: string | null; readonly stops: readonly { readonly id: string; readonly row: number }[] } | null };

function read<G extends GameShape>(game: Pick<GameClient<G>, "sort">, obs: ObsOf<G>): Stands {
  const run = onRun(obs);
  return run !== null ? { act: run.act, map: run.chart } : ((chassisOf(game, obs) as { readonly run?: Stands } | null)?.run ?? {});
}

/** "act 2, stop 4", or without the stop where that is not asked for; null where the observation says no act. */
function actOf({ act, map }: Stands, stop = true): string | null {
  const row = !stop ? undefined : map?.stops.find((s) => s.id === map.at)?.row;
  return act === undefined ? null : row === undefined ? `act ${act}` : `act ${act}, stop ${row + 1}`;
}

/**
 * Where a run stands as a sentence takes it ("in act 2, stop 4"), for a game that says no place of its own (`runSaid`);
 * `stop` false: "in act 2", as the question before a run is given up has it (the owner's words, 2026-12-24).
 * Regression (players of a new game by hand, 2026-12-27): its title knew nothing of a run that was lost, nor of the one that waited.
 */
export function inPlace<G extends GameShape>(game: Pick<GameClient<G>, "sort">, obs: ObsOf<G>, stop = true): string | null {
  const at = actOf(read(game, obs), stop);
  return at === null ? null : `in ${at}`;
}

/**
 * Where a run stands, as CONTINUE says it: in the game's own words (`goesOn`), or by the place it gives its past runs
 * (`runSaid`), or by act and stop, the last two with his health. An open run was offered by a word alone, and a player who
 * came back could not tell which it was (the films of every game, 2026-12-23).
 */
export function standsAt<G extends GameShape>(game: Pick<GameClient<G>, "goesOn" | "runSaid" | "sort">, obs: ObsOf<G>): string | null {
  if (game.goesOn !== undefined) return game.goesOn(obs);
  const run = read(game, obs), place = game.runSaid?.(obs, null).where ?? actOf(run);
  const said = [...(place === null ? [] : [place]), ...(run.hp === undefined ? [] : [`${run.hp} health`])].join(", ");
  return said === "" ? null : said[0]!.toUpperCase() + said.slice(1);
}
