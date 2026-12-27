// Has records made: in a worker, so that no page ever waits for its music, or here, one at a time with the page let in
// between, where a worker cannot be had.

import { RATE } from "./choir.ts";
import type { Ask } from "./records.ts";
import { make } from "./records.ts";
import { workshop } from "./workshop.ts";

type Wanted = { readonly ask: Ask; made: readonly AudioBuffer[] };
export type Order = { readonly job: number; readonly ask: Ask };
export type Done = { readonly job: number; readonly made: readonly Float32Array<ArrayBuffer>[] };

let jobs = 0;
const waits = new Map<number, (made: readonly Float32Array[] | null) => void>();
/**
 * What the worker has not been given yet. It has two orders at a time: so it never stands still, and what is short does not wait for all of a long bed that was
 * asked for before it (2026-12-27: a map was left while its music was drawn, and the fight stood silent as long). `long`: it is for one of those.
 */
let queue: { readonly order: Order; readonly long: boolean }[] = [];
let given = 0;
/** From here on it is long, s: no first bars of a place and no sound is. */
const LONG = 40;
function give(w: Worker): void {
  while (given < 2 && queue.length > 0) {
    const next = queue.find((q) => !q.long) ?? queue[0]!;
    queue = queue.filter((q) => q !== next);
    given++;
    w.postMessage(next.order);
  }
}

let hears: Worker | null = null;
/** The worker, told here what it has made; null where there is none, or once it has failed. */
function worker(): Worker | null {
  const w = workshop();
  if (w === null || w === hears) return w;
  hears = w;
  w.addEventListener("message", (e: MessageEvent<Done>) => {
    waits.get(e.data.job)?.(e.data.made);
    waits.delete(e.data.job);
    given--;
    give(w);
  });
  w.addEventListener("error", () => {
    for (const tell of waits.values()) tell(null);
    waits.clear();
    queue = [];
  });
  return w;
}

async function made(ask: Ask, long: boolean): Promise<readonly Float32Array[]> {
  const w = worker();
  if (w !== null) {
    const job = jobs++;
    const got = await new Promise<readonly Float32Array[] | null>((ok) => {
      waits.set(job, ok);
      queue.push({ order: { job, ask }, long });
      give(w);
    });
    if (got !== null) return got;
  }
  await new Promise((ok) => setTimeout(ok, 0));
  return make(ask);
}

function cut(ctx: BaseAudioContext, channels: readonly Float32Array[]): readonly AudioBuffer[] {
  return channels.map((d) => {
    const b = ctx.createBuffer(1, d.length, RATE);
    b.getChannelData(0).set(d);
    return b;
  });
}

/** Makes every record that is wanted; `now` before it returns, for a context that cannot wait. */
export function press(ctx: BaseAudioContext, all: readonly Wanted[], now: boolean): Promise<void> {
  if (now) {
    for (const r of all) r.made = cut(ctx, make(r.ask));
    return Promise.resolve();
  }
  const long = "length" in ctx && (ctx as OfflineAudioContext).length / ctx.sampleRate > LONG;
  return Promise.all(
    all.map(async (r) => {
      r.made = cut(ctx, await made(r.ask, long));
    }),
  ).then(() => undefined);
}
