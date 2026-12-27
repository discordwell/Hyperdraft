// Which shells hang for her before a run (pages/shells.tsx lays them out): her own, and that of every boss of the first act she has
// broken, on Regular or Hard, whether the run was won, lost or left. The kit's own rule for deals (one win on Hard, three at a time)
// is not asked: this is the whole table. What a shell does is ../deals and ../mechanics/shells.ts.

import type { Game, GameState, Observation, Profile } from "../../../packages/core/src/index.ts";
import { dealNamed, dealsOf, gameForRun } from "../../../packages/core/src/index.ts";
import type { Deal, DealTable } from "../../../packages/shell/src/engine.ts";
import { game } from "../content/index.ts";
import { brokeFlag } from "../content/story.ts";
import type { ShellId } from "../mechanics/shells.ts";
import { BOSSES } from "../mechanics/shells.ts";
import type { Shape } from "./engine.tsx";

/** Whether they hang for whoever has broken a boss. Off, nobody meets the page but at the address `?shells=all`, where every shell hangs at once. 2026-12-27: off. */
const HANGS: boolean = false;
const ALL = new URLSearchParams(globalThis.location?.search ?? "").get("shells") === "all";

/** What a browser keeps between runs: the chassis's own, the shells she has won, and which of them the last run brought. */
export type Kept = Profile & { readonly shells?: readonly ShellId[]; readonly fresh?: readonly ShellId[] };

const IDS = Object.keys(BOSSES) as readonly ShellId[], isShell = (x: unknown): x is ShellId => (IDS as readonly unknown[]).includes(x);
const read = (raw: unknown): readonly ShellId[] => (Array.isArray(raw) ? raw.filter(isShell) : []);
/** The shells of a stored profile; none in one from before there were any. */
export const shellsKept = (raw: { readonly shells?: unknown; readonly fresh?: unknown }): Pick<Kept, "shells" | "fresh"> => ({ shells: read(raw.shells), fresh: read(raw.fresh) });

/** Whose bosses a run has broken. */
const brokenIn = (state: GameState): readonly ShellId[] => IDS.filter((id) => state.run.flags.includes(brokeFlag(BOSSES[id])));
/** The profile with what a run that is over, won, lost or left, has brought. */
export function withShells<P extends Kept>(profile: P, state: GameState): P & Kept {
  const had = profile.shells ?? [], fresh = brokenIn(state).filter((id) => !had.includes(id));
  return { ...profile, shells: [...had, ...fresh], fresh };
}

const list: readonly Deal[] = dealsOf(game);
const hung = (profile: Kept): readonly Deal[] => (ALL ? list : HANGS ? list.filter((d) => (profile.shells as readonly string[] | undefined)?.includes(d.id)) : []);
export const shells: DealTable<Shape> = {
  list,
  offered: hung,
  /** Of what the last run brought, the first: its ending says that it hangs there now. */
  fresh: (profile) => hung(profile).find((d) => profile.fresh?.[0] === d.id) ?? null,
  wall: (profile) => list.map((deal) => ({ deal, won: 0, tried: false, seen: hung(profile).includes(deal) })),
  opened: (profile) => profile,
};

/** The game as it is in the shell of a run: its numbers on a page of that run. */
export const gameIn = (run: Observation["run"]): Game => gameForRun(game, run.tuning === null ? {} : { tuning: run.tuning.name });
/** The shell a run is in, or null for her own. */
export const shellOf = (run: Observation["run"] | undefined): Deal | null => dealNamed(game, run?.tuning?.name);
