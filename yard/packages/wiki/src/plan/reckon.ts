/// <reference lib="dom" />
// The chances of a way worked out beside the page, in a worker that runs the page's own script, so that what he presses,
// scrolls and types goes on meanwhile. Regression (2026-12-24): they were worked out on the page, all of them after every
// press on the map, and a page of 40 groups moved by jerks for 14 to 23 seconds.

import { Odds } from "./odds.ts";
import type { Route, RunPlan } from "./plan.ts";
import type { Share } from "./strip.ts";

/** One thing to work out: how often a way brings one of these things, or any of them. */
export type Job = { readonly of: readonly string[]; readonly way: Route };

/** Works jobs out, one after another. What it knows of one thing serves every way; of several looked for as one, only of the last. */
function reckoner(plan: RunPlan): (job: Job) => readonly Share[] {
  const one = new Map<string, Odds>();
  let several = { key: "", odds: null as Odds | null };
  const oddsOf = (of: readonly string[]): Odds => {
    const key = of.join(" ");
    if (of.length === 1) {
      const known = one.get(key) ?? new Odds(plan, of);
      one.set(key, known);
      return known;
    }
    if (several.odds === null || several.key !== key) several = { key, odds: new Odds(plan, of) };
    return several.odds!;
  };
  return ({ of, way }) => oddsOf(of).along(way).map(({ free, seen }) => ({ free, seen }));
}

/** The worker's side: the plan comes first, as the page has it written, and then a job at a time. */
export function serve(): void {
  let works: ((job: Job) => readonly Share[]) | null = null;
  self.onmessage = ({ data }: MessageEvent<string | Job>) => {
    if (typeof data === "string") works = reckoner(JSON.parse(data) as RunPlan);
    else self.postMessage(works!(data));
  };
}

/**
 * The page's side. `next`: the job he waits for most, or null for none; it is asked again when one is done, so what he no
 * longer looks at is never begun. `done`: told each job's shares. What comes back is called when there may be more to do.
 * Where a browser gives no worker the jobs are done on the page, one at a time.
 */
export function beside(script: string, plan: string, next: () => Job | null, done: (job: Job, shares: readonly Share[]) => void): () => void {
  let worker: Worker | null = null;
  let here: ((job: Job) => readonly Share[]) | null = null;
  let at: Job | null = null;
  const onPage = (): void => {
    worker = null;
    here = reckoner(JSON.parse(plan) as RunPlan);
  };
  const told = (shares: readonly Share[]): void => {
    const job = at!;
    at = null;
    done(job, shares);
    wake();
  };
  const work = (job: Job): void => {
    if (here !== null) setTimeout(() => told(here!(job)));
    else worker!.postMessage(job);
  };
  const begin = (): void => {
    if (script === "") return onPage();
    try {
      const url = URL.createObjectURL(new Blob([script], { type: "text/javascript" }));
      worker = new Worker(url);
      worker.onmessage = ({ data }: MessageEvent<readonly Share[]>) => told(data);
      worker.onerror = () => {
        onPage();
        if (at !== null) work(at);
      };
      worker.postMessage(plan);
    } catch {
      onPage();
    }
  };
  const wake = (): void => {
    if (at !== null) return;
    at = next();
    if (at === null) return;
    if (worker === null && here === null) begin();
    work(at);
  };
  return wake;
}
