// A kept run is told in the page that keeps it (tell.ts), a little at a time, so that the page goes on meanwhile: at once as
// it is kept, for a later build could not step it again, and when it is opened with no story beside it yet.

import { readRunLog } from "../../../protocol/src/runlog/format.ts";
import type { RunLog } from "@yard/protocol";
import { useEffect, useState, useSyncExternalStore } from "react";
import { later } from "../app/later.ts";
import type { GameShape } from "../game.ts";
import type { FightKept } from "../lookback/kept.ts";
import type { Shelf } from "./shelf.ts";
import type { KeptStory } from "./story.ts";
import type { Told as ToldGame } from "./tell.ts";

/** What a page needs to have for its kept runs to be told: the shell's store, or the little a client of a game's own gives in its place. */
export type Keeps = { readonly shelf: Shelf; readonly game: ToldGame<GameShape>; getSnapshot(): { readonly model: unknown } };

/** What tells a run: it comes with the first run that is kept or opened. */
export const TELL = later(() => import("./tell.ts"));

/** How long the page is held at a time, in ms: less than a frame while it goes on beside, and longer once somebody waits for the story. Measured 2026-12-24: a run of 330 steps takes 1 to 2 s in all, most of it the game's own observations. */
const SLICE_MS = { beside: 10, waited: 40 } as const;
/** How many pages wait for a story now. */
let waiting = 0;

/** `whole`: the run's story. `summed`: this build cannot step it, and this is what its last line says. Null: its lines are not here. */
export type Told = { readonly story: KeptStory; readonly from: "whole" | "summed"; readonly lost: FightKept | null } | null;

const tellings = new WeakMap<object, Map<string, Promise<Told>>>();

/** Tells a kept run, once for a page however often it is asked, and lays its story on the shelf. */
export function tellKept(store: Keeps, runId: string, endedAt: string | null): Promise<Told> {
  const of = tellings.get(store) ?? new Map<string, Promise<Told>>(), id = `${runId} ${endedAt}`;
  tellings.set(store, of);
  void TELL.want();
  const now = of.get(id) ?? tell(store, runId);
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
 * What tells a run, once it is here. A fetch that was given up on is made again by whoever asks for a story next (`tellKept`).
 * Regression (found by reading, HOLD FAST's lead, 2026-12-25): kept while the line was down, a run stayed untold until the
 * page was loaded anew, and its page said that the browser had had no room for its steps.
 */
const teller = (): Promise<NonNullable<ReturnType<typeof TELL.now>["it"]>> =>
  new Promise((ok) => {
    const look = (): void => {
      const { it } = TELL.now();
      if (it === null) return;
      stop();
      ok(it);
    };
    const stop = TELL.subscribe(look);
    look();
  });

async function tell(store: Keeps, runId: string): Promise<Told> {
  const log = logOf(store, runId);
  if (log === null) return null;
  const { tellRun, summed } = await teller(), model = store.getSnapshot().model;
  const steps = tellRun(store.game, log, model);
  let at = steps.next();
  for (let from = performance.now(); at.done !== true; at = steps.next()) {
    if (performance.now() - from < SLICE_MS[waiting > 0 ? "waited" : "beside"]) continue;
    await new Promise((r) => setTimeout(r));
    from = performance.now();
  }
  if (at.value === null) return { story: summed(store.game, log, model), from: "summed", lost: null };
  const { story, fights } = at.value;
  store.shelf.tell(runId, story);
  return { story, from: "whole", lost: fights?.now?.lost === true ? fights.now : null };
}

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
  if (kept !== null) return { story: kept, from: "whole", lost: null };
  return told?.of === runId ? told.told : undefined;
}
