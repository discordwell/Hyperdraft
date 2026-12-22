/** Pictures the room is made of, painted once each in workers and kept while the page is open. */
import { useEffect, useState } from 'react';
import type { Job, Sheets } from './paint/jobs';

export type { Job };
export type Baked = Sheets<CanvasImageSource & { width: number; height: number }>;

const HANDS = 3;
const away = typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined' && typeof ImageBitmap !== 'undefined';

interface Order { key: string; job: Job; done: (out: Baked | null) => void }

const ready = new Map<string, Baked | null>();
const asked = new Map<string, Promise<Baked | null>>();
const soon: Order[] = []; // somebody looks at the place where it goes
const later: Order[] = []; // what will be wanted
const idle: Worker[] = [];
let hands = 0, count = 0;

function hire(): Worker {
  hands++;
  return new Worker(new URL('./paint/worker.ts', import.meta.url), { type: 'module' });
}

function next() {
  while (soon.length || later.length) {
    const worker = idle.pop() ?? (hands < HANDS ? hire() : undefined);
    if (!worker) return;
    const { key, job, done } = (soon.shift() ?? later.shift())!, n = ++count;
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

/** The picture, or null when it could not be painted. `idly`: nobody waits for it, so it comes after what is waited for. */
export function bake(job: Job, idly = false): Promise<Baked | null> {
  const key = keyOf(job), there = asked.get(key);
  if (there) {
    const at = idly ? -1 : later.findIndex((o) => o.key === key);
    if (at >= 0) soon.push(...later.splice(at, 1));
    return there;
  }
  const made = away ? new Promise<Baked | null>((done) => {
    (idly ? later : soon).push({ key, job, done });
    next();
  }) : import('./paint/jobs').then(({ paint }) => {
    ready.set(key, paint(job));
    return ready.get(key)!;
  });
  asked.set(key, made);
  return made;
}

/** The picture as soon as there is one; until then the last one that was asked for here. */
export function useBaked(job: Job | null): Baked | null {
  const key = job && keyOf(job);
  const [shown, show] = useState<Baked | null>(() => (key ? ready.get(key) ?? null : null));
  useEffect(() => {
    if (!job || !key) return;
    let live = true;
    const there = ready.get(key);
    if (there) show(there);
    else void bake(job).then((out) => live && out && show(out));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return (key && ready.get(key)) || shown;
}
