// Which door leads to a game's fights (fight-door.ts). An engine's door is one file in doors/, which names its games and
// opens one: there is no list to keep, so a new door is a new file and nothing else.

import { readdirSync } from "node:fs";
import type { FightDoor } from "./fight-door.ts";

/** A fight as it opens, and the act it is in. */
export type Opened<S> = { readonly act: number; readonly s: S };

export type Doorway<S> = {
  readonly door: FightDoor<S>;
  /**
   * The fights of a run played by any quick player, in order, each as it opens: the run's own positions, not deals. Another
   * seed is another run. For measures and tests, so a run may be helped through its acts (health given back).
   */
  fights(seed: number): Iterable<Opened<S>>;
};

/** What a file in doors/ exports. */
export type DoorFile = {
  /** The games it leads to, by their ids. */
  readonly GAMES: readonly string[];
  // A door is used by whoever opened it, who does not look into its positions: what they are is the engine's own business.
  readonly openDoor: (game: string) => Promise<Doorway<unknown>>;
};

const DOORS = new URL("./doors/", import.meta.url);

/** The door to a game's fights. A door that does not load (on a tree whose engine is older than it) shuts out its own games alone. */
export async function doorTo(game: string): Promise<Doorway<unknown>> {
  const known: string[] = [], shut: string[] = [];
  for (const file of readdirSync(DOORS).filter((f) => f.endsWith(".ts")).sort()) {
    let door: DoorFile;
    try {
      door = (await import(new URL(file, DOORS).href)) as DoorFile;
    } catch (e) {
      shut.push(`${file} (${e instanceof Error ? e.message : String(e)})`);
      continue;
    }
    if (door.GAMES.includes(game)) return door.openDoor(game);
    known.push(...door.GAMES);
  }
  throw new Error(`no door leads to ${game}: there is one to ${known.join(", ")}${shut.length === 0 ? "" : `; these did not load: ${shut.join("; ")}`}`);
}
