// A build of the game laid in a folder of its own (its `yard/`), as this tool uses it: the rules of its fight, its content and
// its own players, by import. Nothing of it is copied, and nothing in it is changed.

import { pathToFileURL } from "node:url";
import { watching } from "./ledger.ts";

export type Build = {
  readonly yard: string;
  readonly engine: any;
  readonly players: any;
  readonly content: any;
  readonly captain: any;
  readonly runs: any;
  readonly fighter: any;
  readonly known: any;
  readonly Watched: any;
};
export async function load(yard: string): Promise<Build> {
  const get = (file: string): Promise<any> => import(pathToFileURL(`${yard}/games/viviston/${file}`).href);
  const [engine, players, content, captain, runs, fighter] = await Promise.all(["fight/engine.ts", "fight/players.ts", "content/index.ts", "players/captain.ts", "players/run.ts", "players/fighter.ts"].map(get));
  return { yard, engine, players, content, captain, runs, fighter, known: content.book.door.known, Watched: watching(engine) };
}

/** Whoever fights and chooses. `FAIR` is the game's own "ordinary, attentive player", by whom its chart says what a fight costs. */
export type Who = "STRONG" | "TWO" | "QUICK" | "PLAIN" | "FAIR";
export type Taste = "looks" | "known";

/** The game's own player for a whole run. FAIR fights in no run of the game's own, so it is put in here. */
export function pilotOf(b: Build, who: Who, taste: Taste, seed: number): (s: any) => string {
  const habits = { ...b.captain.HABITS, taste };
  if (who !== "FAIR") return b.runs.pilot(habits, who, seed);
  const rest = b.runs.pilot(habits, "QUICK", seed), fair = b.players.player(b.known, b.players.fair, seed);
  return (s) => (s.asks.length === 0 && s.place.at === "fight" ? `f:${fair(s.place.fight)}` : rest(s));
}

export const flag = (name: string, or: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? or : (process.argv[i + 1] ?? or);
};
export const nameOf = (b: Build, id: string): string => {
  const [card = "", way] = id.split("/");
  const p = b.known.book.parts[card];
  if (p) return way === "own" || way === "metal" ? `${p[way].name} (${p.name})` : way === "both" ? `${p.name}, both ways` : p.name;
  return b.content.tongue.name(card);
};
