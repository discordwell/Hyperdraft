// Has records made: in a worker, so that no page ever waits for its music, or here, one at a time with the page let in
// between, where a worker cannot be had.

import { RATE } from "./choir.ts";
import type { Ask } from "./records.ts";
import { make } from "./records.ts";

type Wanted = { readonly ask: Ask; made: readonly AudioBuffer[] };
export type Order = { readonly job: number; readonly ask: Ask };
export type Done = { readonly job: number; readonly made: readonly Float32Array<ArrayBuffer>[] };

let hand: Worker | null | undefined;
let jobs = 0;
const waits = new Map<number, (made: readonly Float32Array[] | null) => void>();

/** The worker, started with the first bed; null where there is none, or once it has failed. */
function worker(): Worker | null {
  if (hand !== undefined) return hand;
  try {
    const w = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
    w.onmessage = (e: MessageEvent<Done>) => {
      waits.get(e.data.job)?.(e.data.made);
      waits.delete(e.data.job);
    };
    w.onerror = () => {
      hand = null;
      for (const tell of waits.values()) tell(null);
      waits.clear();
    };
    hand = w;
  } catch {
    hand = null;
  }
  return hand;
}

async function made(ask: Ask): Promise<readonly Float32Array[]> {
  const w = worker();
  if (w !== null) {
    const job = jobs++;
    const got = await new Promise<readonly Float32Array[] | null>((ok) => {
      waits.set(job, ok);
      w.postMessage({ job, ask } satisfies Order);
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
  return Promise.all(
    all.map(async (r) => {
      r.made = cut(ctx, await made(r.ask));
    }),
  ).then(() => undefined);
}
