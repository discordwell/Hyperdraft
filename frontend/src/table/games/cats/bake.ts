/** Pictures the room is made of, painted once each in workers and kept while the page is open. */
import { useEffect, useState } from 'react';
import type { Job, Sheets } from './paint/jobs';

export type { Job };
export type Baked = Sheets<CanvasImageSource & { width: number; height: number }>;

/** Few sizes, so that a cat that lies a little smaller is not painted again. */
export const STEPS = [0.5, 0.75, 1, 1.5, 2, 2.75, 4];
const HANDS = 3;
const away = typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined' && typeof ImageBitmap !== 'undefined';

interface Order { key: string; job: Job; done: (out: Baked | null) => void }

const ready = new Map<string, Baked | null>();
const asked = new Map<string, Promise<Baked | null>>();
/** What is painted first: what the eye goes to, the rest of what is on the screen, and what will be wanted. */
export const FIRST = 0, SHOWN = 1, LATER = 2;
const queues: Order[][] = [[], [], []];
const idle: Worker[] = [];
let hands = 0, count = 0;

function hire(): Worker {
  hands++;
  return new Worker(new URL('./paint/worker.ts', import.meta.url), { type: 'module' });
}

function next() {
  for (let queue; (queue = queues.find((q) => q.length)); ) {
    const worker = idle.pop() ?? (hands < HANDS ? hire() : undefined);
    if (!worker) return;
    const { key, job, done } = queue.shift()!, n = ++count;
    const end = (out: Baked | null) => {
      worker.onmessage = worker.onerror = null;
      ready.set(key, out);
      idle.push(worker);
      done(out);
      next();
    };
    worker.onmessage = ({ data }: MessageEvent<{ n: number; out?: Baked }>) => data.n === n && end(data.out ?? null);
    worker.onerror = () => end(null);
    worker.postMessage({ n, job });
  }
}

const keyOf = (job: Job): string => JSON.stringify(job);

/** The picture, or null when it could not be painted. */
export function bake(job: Job, rank: number = SHOWN): Promise<Baked | null> {
  const key = keyOf(job), there = asked.get(key);
  if (there) {
    for (const lower of queues.slice(rank + 1)) {
      const at = lower.findIndex((o) => o.key === key);
      if (at >= 0) queues[rank].push(...lower.splice(at, 1));
    }
    return there;
  }
  const made = away ? new Promise<Baked | null>((done) => {
    queues[rank].push({ key, job, done });
    next();
  }) : import('./paint/jobs').then(({ paint }): Baked => paint(job)).catch((why) => {
    console.warn('Not painted:', key, why);
    return null;
  }).then((out) => {
    ready.set(key, out);
    return out;
  });
  asked.set(key, made);
  return made;
}

/** Whether it is painted (or cannot be). */
export const isBaked = (job: Job): boolean => ready.has(keyOf(job));

/** A picture with the order it was painted by. */
export interface Hung<J extends Job = Job> { job: J; out: Baked }

/** The same cat as it is painted already, in this pose or sitting, for the size nearest to this: it stands in while its own is made. */
function likeIt<J extends Job>(job: J): Hung<J> | null {
  if (job.what !== 'cat') return null;
  const sizes = [...STEPS].sort((a, b) => Math.abs(a - job.px) - Math.abs(b - job.px));
  for (const as of [{}, { pose: 'sit', mood: 'up' }]) {
    for (const px of sizes) {
      const other = { ...job, ...as, px }, out = ready.get(keyOf(other));
      if (out) return { job: other, out };
    }
  }
  return null;
}

/** The picture as soon as there is one; until then the last one that hung here, or one like it, with its own order. */
export function useBaked<J extends Job>(job: J, rank?: number): Hung<J> | null {
  const key = keyOf(job);
  const [hung, hang] = useState<Hung<J> | null>(null);
  const there = ready.get(key);
  useEffect(() => {
    let live = true;
    void bake(job, rank).then((out) => live && out && hang({ job, out }));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return there ? { job, out: there } : hung ?? likeIt(job);
}
