// Where a run stands, in words, for the button that goes back to it (going-on.ts) and for its save, off which the title that
// stands before the script says the same (early.ts).

import type { GameClient, GameShape, ObsOf } from "../game.ts";
import { chassisOf } from "../ui/sort.ts";

/** What a run's observation has of the chassis that says where it stands. */
type Stands = { readonly run?: { readonly act?: number; readonly hp?: number; readonly map?: { readonly at: string | null; readonly stops: readonly { readonly id: string; readonly row: number }[] } | null } };

/**
 * Where a run stands, as CONTINUE says it: in the game's own words (`goesOn`), or by the place it gives its past runs
 * (`runSaid`), or by act and stop, the last two with his health. An open run was offered by a word alone, and a player who
 * came back could not tell which it was (the films of every game, 2026-12-23).
 */
export function standsAt<G extends GameShape>(game: Pick<GameClient<G>, "goesOn" | "runSaid" | "sort">, obs: ObsOf<G>): string | null {
  if (game.goesOn !== undefined) return game.goesOn(obs);
  const { act, hp, map } = (chassisOf(game, obs) as Stands | null)?.run ?? {};
  const row = map?.stops.find((s) => s.id === map.at)?.row;
  const place = game.runSaid?.(obs, null).where ?? (act === undefined ? null : row === undefined ? `act ${act}` : `act ${act}, stop ${row + 1}`);
  const said = [...(place === null ? [] : [place]), ...(hp === undefined ? [] : [`${hp} health`])].join(", ");
  return said === "" ? null : said[0]!.toUpperCase() + said.slice(1);
}
