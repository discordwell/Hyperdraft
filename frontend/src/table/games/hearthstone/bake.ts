/** Pictures the board is made of, painted once each in workers and kept while the page is open. */
import { useEffect, useState } from 'react';
import type { Baked, Job } from './paint/worker';

export type { Baked, Job };

const HANDS = Math.min(4, Math.max(2, (typeof navigator === 'undefined' ? 2 : navigator.hardwareConcurrency || 2) - 2));
/** What is wanted first: the largest things on the page, then the glass that is written on, then the cards, the larger ones before the small, then what is only made ahead. */
const FIRST: Partial<Record<Job['what'], number>> = { room: 0, field: 1, trough: 2, kiln: 2, words: 2.5, plain: 2.5 };
const rankOf = (job: Job): number => FIRST[job.what] ?? 4 - Math.min(1, ('k' in job ? job.k * job.k : 1) * job.w * ('h' in job ? job.h : job.w) / 400_000);
const AHEAD = 9;
const canBake = typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined';

interface Order {
  key: string;
  rank: number;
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

/** Everybody at work before there is any: the door paints as soon as it is there. */
export function warm(): void {
  while (canBake && hands < HANDS) idle.push(hire());
}

function next() {
  while (queue.length) {
    const worker = idle.pop() ?? (hands < HANDS ? hire() : undefined);
    if (!worker) return;
    const first = queue.reduce((best, order, i) => (order.rank < queue[best].rank ? i : best), 0);
    const { key, job, done } = queue.splice(first, 1)[0], n = ++count;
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
export function bake(job: Job, ahead = false): Promise<Baked | null> {
  const key = keyOf(job), rank = ahead ? AHEAD : rankOf(job);
  let there = asked.get(key);
  if (there) {
    const waits = queue.find((order) => order.key === key);
    if (waits) waits.rank = Math.min(waits.rank, rank);
  } else {
    there = canBake ? new Promise((done) => {
      queue.push({ key, rank, job, done });
      if (queue.length === 1) void Promise.resolve().then(next); // all that is asked for in one go is there when the first of it is taken
    }) : Promise.resolve(null);
    asked.set(key, there);
  }
  return there;
}

/** As it is now: undefined while it is being painted. */
export const baked = (job: Job): Baked | null | undefined => (canBake ? ready.get(keyOf(job)) : null);

/** Whether all of them are painted; what is not is asked for. */
export function useAllBaked(jobs: readonly Job[]): boolean {
  const [, look] = useState(0), key = jobs.map(keyOf).join();
  useEffect(() => {
    let live = true;
    void Promise.all(jobs.map((job) => bake(job))).then(() => live && look((n) => n + 1));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return jobs.every((job) => baked(job) !== undefined);
}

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
