// A kept run is told in the page that keeps it (tell.ts), a little at a time, so that the page goes on meanwhile: at once as
// it is kept, for a later build could not step it again, and when it is opened with no story beside it yet.

import { readRunLog } from "../../../protocol/src/runlog/format.ts";
import type { RunLog } from "@yard/protocol";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { Later } from "../app/later.ts";
import { later } from "../app/later.ts";
import type { GameShape } from "../game.ts";
import type { FightKept } from "../lookback/kept.ts";
import type { Shelf } from "./shelf.ts";
import type { ActTold, KeptStory } from "./story.ts";
import type { Told as ToldGame } from "./tell.ts";

/** What a page needs to have for its kept runs to be told: the shell's store, or the little a client of a game's own gives in its place. */
export type Keeps = { readonly shelf: Shelf; readonly game: ToldGame<GameShape>; getSnapshot(): { readonly model: unknown } };

/** What tells a run: it comes with the first run that is kept or opened. */
export const TELL = later(() => import("./tell.ts"));

/** How long the page is held at a time, in ms: less than a frame while it goes on beside, and longer once somebody waits for the story. Measured 2026-12-24: a run of 330 steps takes 1 to 2 s in all, most of it the game's own observations. */
const SLICE_MS = { beside: 10, waited: 40, most: 240 } as const;
/** How far the runs told now have come, in parts of a hundred. */
const far = new Map<string, number>(), farSeen = new Set<() => void>();
const reached = (runId: string, n: number | null): void => {
  if (n === null) far.delete(runId);
  else far.set(runId, n);
  for (const f of farSeen) f();
};
const seesFar = (f: () => void): (() => void) => (farSeen.add(f), () => void farSeen.delete(f));

/** How much of a run has been read, in parts of a hundred, while it is being told; null before that and after. */
export const useFar = (runId: string): number | null => {
  const now = (): number | null => far.get(runId) ?? null;
  return useSyncExternalStore(seesFar, now, now);
};
/** How many pages wait for a story now. */
let waiting = 0;

/** `whole`: the run's story. `summed`: this build cannot step it, and this is what its last line says. Null: its lines are not here. */
export type Told = { readonly story: KeptStory; readonly from: "whole" | "summed"; readonly lost: FightKept | null } | null;

const tellings = new WeakMap<object, Map<string, Promise<Told>>>();

/**
 * Tells a kept run, once for a page however often it is asked, and lays its story on the shelf. `last`: what its last page
 * shows, while that stands, and `behind` the maps of the acts before that (acts.ts): a run that was begun on an older build than
 * it ended on can be told by nothing else.
 */
export function tellKept(store: Keeps, runId: string, endedAt: string | null, last: unknown = null, behind?: readonly ActTold[]): Promise<Told> {
  const of = tellings.get(store) ?? new Map<string, Promise<Told>>(), id = `${runId} ${endedAt}`;
  tellings.set(store, of);
  void TELL.want();
  void store.game.kept?.own?.want();
  const now = of.get(id) ?? tell(store, runId, last, behind);
  of.set(id, now);
  return now;
}

/** A kept run's log; null where its lines are not here, or say nothing readable. */
export function logOf(store: Keeps, runId: string): RunLog | null {
  const text = store.shelf.text(runId);
  try {
    return text === null ? null : readRunLog(text).log;
  } catch {
    return null;
  }
}

/**
 * What tells a run, the shell's part and a game's own, once it is here. A fetch that was given up on is made again by whoever asks for a story next (`tellKept`).
 * Regression (found by reading, a game's lead, 2026-12-25): kept while the line was down, a run stayed untold until the
 * page was loaded anew, and its page said that the browser had had no room for its steps.
 */
const here = <T,>(part: Later<T>): Promise<T> =>
  new Promise((ok) => {
    const look = (): void => {
      const { it } = part.now();
      if (it === null) return;
      stop();
      ok(it);
    };
    const stop = part.subscribe(look);
    look();
  });

async function tell(store: Keeps, runId: string, last: unknown, behind: readonly ActTold[] | undefined): Promise<Told> {
  const log = logOf(store, runId);
  if (log === null) return null;
  const part = store.game.kept?.own, { tellRun, summed, closed } = await here(TELL), own = part === undefined ? null : await here(part), model = store.getSnapshot().model;
  const steps = tellRun(store.game, log, model, own);
  let at = steps.next(), n = 0, page = 0;
  for (let from = performance.now(); at.done !== true; at = steps.next(), n++) {
    // Once somebody waits, it takes as long at a time as the page takes in between. Regression (a stranger on a phone, 2026-12-28):
    // on a slow machine 40 ms of it stood between two frames of a second, and the story was there after four minutes.
    const { beside, waited, most } = SLICE_MS, now = performance.now();
    if (now - from < (waiting > 0 ? Math.min(most, Math.max(waited, page)) : beside)) continue;
    reached(runId, Math.floor((100 * n) / log.actions.length));
    await new Promise((r) => setTimeout(r));
    from = performance.now();
    page = from - now;
  }
  reached(runId, null);
  const told = at.value?.story ?? summed(store.game, log, model), story = told.whole || last === null ? told : closed(told, store.game, last, model, behind);
  // What the run's last line alone says is read off it again each time.
  if (story.summed !== true || last !== null) store.shelf.tell(runId, story);
  return { story, from: fromOf(story), lost: at.value?.fights?.now?.lost === true ? at.value.fights.now : null };
}

const fromOf = (story: KeptStory): "whole" | "summed" => (story.summed === true ? "summed" : "whole");

/** A kept run's story for the page to draw: the one on the shelf, or the one told now. Undefined until there is one. */
export function useTold(store: Keeps, runId: string, endedAt: string | null): Told | undefined {
  const { shelf } = store;
  const runs = useSyncExternalStore(shelf.subscribe, shelf.runs, shelf.runs);
  const [told, setTold] = useState<{ readonly of: string; readonly told: Told } | null>(null);
  const kept = shelf.story(runId);
  useEffect(() => {
    if (kept !== null) return;
    let reads = true;
    waiting++;
    void tellKept(store, runId, endedAt).then((t) => reads && setTold({ of: runId, told: t }));
    return () => {
      reads = false;
      waiting--;
    };
  }, [store, runId, endedAt, runs]);
  if (kept !== null) return { story: kept, from: fromOf(kept), lost: null };
  return told?.of === runId ? told.told : undefined;
}
