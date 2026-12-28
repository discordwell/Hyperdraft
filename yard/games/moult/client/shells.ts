// Which shells hang for her before a run (pages/shells.tsx lays them out): her own, and that of every boss of the first act she has
// broken, on Regular or Hard, whether the run was won, lost or left. The kit's own rule for deals (one win on Hard, three at a time)
// is not asked: this is the whole table. What a shell does is ../deals and ../mechanics/shells.ts.

import type { Game, GameState, Observation, Profile } from "../../../packages/core/src/index.ts";
import { dealNamed, dealsOf, gameForRun } from "../../../packages/core/src/index.ts";
import type { Deal, DealTable } from "../../../packages/shell/src/engine.ts";
import type { ShellState } from "../../../packages/shell/src/game.ts";
import { namespaceOf, storageKey } from "../../../packages/shell/src/game.ts";
import type { KeyValueStore } from "../../../packages/shell/src/session/save.ts";
import { readReached, readStood } from "../../../packages/shell/src/wiki/reached.ts";
import { game } from "../content/index.ts";
import { brokeFlag } from "../content/story.ts";
import type { ShellId } from "../mechanics/shells.ts";
import { BOSSES } from "../mechanics/shells.ts";
import type { Shape } from "./engine.tsx";

/** At the address `?shells=all` every one of them hangs, whoever has broken what. */
const ALL = new URLSearchParams(globalThis.location?.search ?? "").get("shells") === "all";

/** What a browser keeps between runs: the chassis's own, the shells she has won, and which of them the last run brought. */
export type Kept = Profile & { readonly shells?: readonly ShellId[]; readonly fresh?: readonly ShellId[] };

const IDS = Object.keys(BOSSES) as readonly ShellId[], isShell = (x: unknown): x is ShellId => (IDS as readonly unknown[]).includes(x);
const read = (raw: unknown): readonly ShellId[] => (Array.isArray(raw) ? raw.filter(isShell) : []);
/** The shells of a stored profile; none in one from before there were any. */
export const shellsKept = (raw: { readonly shells?: unknown; readonly fresh?: unknown }): Pick<Kept, "shells" | "fresh"> => ({ shells: read(raw.shells), fresh: read(raw.fresh) });

/**
 * What hangs for whoever played before there were shells to win (28 December 2026): a browser that has come to the second act
 * has broken a boss of the first, and of those it has met nobody wrote down which. All of them hang. Asked once, when this build
 * is first opened, and kept: whoever comes to a boss after that wins its shell or does not.
 */
export function brokeBefore(store: KeyValueStore | null): readonly ShellId[] {
  const ns = namespaceOf("moult"), key = storageKey(ns, "hooks");
  try {
    const kept = store?.getItem(key);
    if (typeof kept === "string") return read(JSON.parse(kept));
    const met = readReached(store, ns) > 1 ? readStood(store, ns) : [], hang = IDS.filter((id) => met.includes(BOSSES[id]));
    store?.setItem(key, JSON.stringify(hang));
    return hang;
  } catch {
    return [];
  }
}
let before: readonly ShellId[] | null = null;
const storeNow = (): KeyValueStore | null => { try { return globalThis.localStorage ?? null; } catch { return null; } };
/** Whose shells she has, the last she has won last. */
const won = (profile: Kept): readonly ShellId[] => { before ??= brokeBefore(storeNow()); return [...new Set([...before, ...(profile.shells ?? [])])]; };

/** Whose bosses a run has broken. */
const brokenIn = (state: GameState): readonly ShellId[] => IDS.filter((id) => state.run.flags.includes(brokeFlag(BOSSES[id])));
/** The profile with what a run that is over, won, lost or left, has brought. */
export function withShells<P extends Kept>(profile: P, state: GameState): P & Kept {
  const had = profile.shells ?? [], hang = won(profile), fresh = brokenIn(state).filter((id) => !hang.includes(id));
  return { ...profile, shells: [...had, ...fresh], fresh };
}

const list: readonly Deal[] = dealsOf(game);
const hung = (profile: Kept): readonly Deal[] => (ALL ? list : won(profile).flatMap((id) => list.find((d) => d.id === id) ?? []));
export const shells: DealTable<Shape> = {
  list,
  on: ["regular", "hard"],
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
/** And the one a run that waits on the title is in. */
export const shellWaiting = (save: ShellState["save"]): Deal | null => (save.kind !== "ok" || save.won === true || save.lost === true ? null : dealNamed(game, save.variant ?? undefined));
