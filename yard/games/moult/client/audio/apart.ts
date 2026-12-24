// The sounds are worked out sample by sample, a few hundred of them from the first press on. On the page's own thread
// the longest held it for 50 ms at a time, just as the first pages turned (2026-12-23); so a thread of their own does it.
// The shell asks for them one by one, as the page has a moment to spare (its audio/takes.ts). On a fast machine that is as
// good without this thread; on a phone four times slower the page alone had about half of them at best 14 s after the first press,
// and this thread all (2026-12-23).

import type { AudioSound } from "../../../../packages/shell/src/game.ts";
import type { Made } from "./matter.ts";
import { worked } from "./matter.ts";
import { levelOf } from "./mix.ts";
import type { SoundName } from "./table.ts";
import { MADE } from "./table.ts";
import { Worker } from "./thread.ts";

export type Asked = { readonly n: number; readonly id: string; readonly variant: number; readonly rate: number };
export type Answered = { readonly n: number; readonly x: Float32Array<ArrayBuffer> };
type Waits = { readonly done: (x: Float32Array<ArrayBuffer>) => void; readonly fails: (why: Error) => void };

let worker: globalThis.Worker | null = null, tried = false;
const waits = new Map<number, Waits>();
let asked = 0;

/** The worker went, or never came: nothing more is asked of it, and what it still had is worked out on the page. */
function gone(why: string): void {
  worker?.terminate();
  worker = null;
  for (const { fails } of waits.values()) fails(new Error(why));
  waits.clear();
}

function made(): globalThis.Worker | null {
  if (tried || typeof globalThis.Worker === "undefined") return worker;
  tried = true;
  try {
    worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }: MessageEvent<Answered>) => {
      waits.get(data.n)?.done(data.x);
      waits.delete(data.n);
    };
    worker.onerror = (e) => gone(e.message);
  } catch (e) {
    gone(String(e));
  }
  return worker;
}

/** A take worked out on another thread, or null where there is none. */
function apart(id: string, variant: number, rate: number): Promise<Float32Array<ArrayBuffer>> | null {
  const to = made();
  if (to === null) return null;
  return new Promise((done, fails) => {
    const n = ++asked;
    waits.set(n, { done, fails });
    to.postMessage({ n, id, variant, rate } satisfies Asked);
  });
}

/** The shell's sounds from ours. The page has them worked out on that thread; where there is none, here. */
const sound = (id: string, m: Made): AudioSound => ({
  bus: m.bus, variants: m.takes, ms: m.ms, level: levelOf(m.level),
  draw(ctx, variant) {
    const lay = (x: Float32Array<ArrayBuffer>): void => {
      const buffer = ctx.createBuffer(1, x.length, ctx.sampleRate), source = ctx.createBufferSource();
      buffer.copyToChannel(x, 0);
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    }, here = (): void => lay(worked(id, m, variant, ctx.sampleRate));
    const there = apart(id, variant, ctx.sampleRate);
    return there === null ? here() : there.then(lay, here);
  },
});
export const SOUNDS = Object.fromEntries(Object.entries(MADE).map(([id, m]) => [id, sound(id, m)])) as Readonly<Record<SoundName, AudioSound>>;
