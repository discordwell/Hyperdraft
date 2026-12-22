/** Pictures the board is made of, painted once each in workers and kept while the page is open. */
import { useEffect, useState } from 'react';
import type { Baked, Job } from './paint/worker';

export type { Baked, Job };

const HANDS = typeof navigator === 'undefined' ? 2 : Math.min(4, Math.max(2, (navigator.hardwareConcurrency ?? 4) - 2));
const canBake = typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined';

interface Order {
  key: string;
  job: Job;
  done: (out: Baked | null) => void;
}

const ready = new Map<string, Baked | null>();
const asked = new Map<string, Promise<Baked | null>>();
const queue: Order[] = [];
const idle: Worker[] = [];
let hands = 0;
let count = 0;

function hire(): Worker {
  hands++;
  return new Worker(new URL('./paint/worker.ts', import.meta.url), { type: 'module' });
}

function next() {
  while (queue.length) {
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

export const keyOf = (job: Job): string => JSON.stringify(job);

/** The picture, or null where this browser cannot paint it or the painting did not come. */
export function bake(job: Job): Promise<Baked | null> {
  const key = keyOf(job);
  let there = asked.get(key);
  if (!there) {
    there = canBake ? new Promise((done) => {
      queue.push({ key, job, done });
      next();
    }) : Promise.resolve(null);
    asked.set(key, there);
  }
  return there;
}

/** As it is now: undefined while it is being painted. */
export const baked = (job: Job): Baked | null | undefined => (canBake ? ready.get(keyOf(job)) : null);

export function useBaked(job: Job | null): Baked | null | undefined {
  const [, look] = useState(0), key = job && keyOf(job);
  useEffect(() => {
    if (!job || baked(job) !== undefined) return;
    let live = true;
    void bake(job).then(() => live && look((n) => n + 1));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return job ? baked(job) : null;
}
