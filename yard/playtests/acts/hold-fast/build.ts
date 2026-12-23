// A build of the game laid in a folder of its own (its `yard/`), as this tool uses it: the rules of its fight, its content and
// its own players, by import. Nothing of it is copied, and nothing in it is changed.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, renameSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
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
const NEEDS = ["yard/package.json", "yard/tsconfig.base.json", ...["content", "rules", "fight", "players", "story", "game.json"].map((x) => `yard/games/viviston/${x}`), "yard/packages/shell/node", "yard/packages/protocol"];
/** The folder of a build: the one named, or the rules and players of the commit named, laid under `under` once. They need no package. */
export function lay(what: string, under = join(homedir(), ".yard", "hf")): string {
  if (existsSync(join(what, "games", "viviston"))) return what;
  const git = (...args: string[]): Buffer => execFileSync("git", ["-C", import.meta.dirname, "-c", "gc.auto=0", ...args], { maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "pipe"] });
  const top = git("rev-parse", "--show-toplevel").toString().trim(), commit = git("rev-parse", "--verify", `${what}^{commit}`).toString().trim(), to = join(under, commit.slice(0, 9));
  if (existsSync(join(to, "yard", "games", "viviston"))) return join(to, "yard");
  mkdirSync(under, { recursive: true });
  const has = NEEDS.filter((p) => execFileSync("git", ["-C", top, "ls-tree", "--name-only", commit, p]).length > 0);
  // Laid aside first, so that nobody finds half a build.
  const aside = mkdtempSync(join(under, "laying-"));
  execFileSync("tar", ["-x", "-C", aside], { input: execFileSync("git", ["-C", top, "archive", commit, ...has], { maxBuffer: 1 << 30 }) });
  try { renameSync(aside, to); } catch (x) {
    // Another command has laid it in the meantime.
    rmSync(aside, { recursive: true });
    if (!existsSync(join(to, "yard", "games", "viviston"))) throw x;
  }
  return join(to, "yard");
}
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
