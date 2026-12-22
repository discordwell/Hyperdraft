// The workers that make her skin, shared by every ship on the page.
import type { Block, Plan } from './plan.ts';
import type { Patch } from './mesh.ts';
import { Mesher } from './mesh.ts';
import type { Answer, Ask } from './worker.ts';

type Job = { key: number; done: (p: Patch | null) => void };
export class Yard {
  private hands: Worker[] = []; private own: Mesher | null = null; private jobs = new Map<number, Job>(); private next = 1; private tail: Promise<unknown> = Promise.resolve();
  users = 0;
  private start(): void {
    if (this.hands.length > 0 || this.own) return;
    const n = Math.max(1, Math.min(10, (navigator.hardwareConcurrency || 4) - 1));
    try {
      for (let i = 0; i < n; i++) {
        const w = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
        w.onmessage = (e: MessageEvent<Answer>) => { const j = this.jobs.get(e.data.job); this.jobs.delete(e.data.job); j?.done(e.data.patch); };
        w.onerror = () => { this.fall(); };
        this.hands.push(w);
      }
    } catch { this.fall(); }
  }
  /** no workers here (a page opened from a file): do it in this thread, a little at a time */
  private fall(): void {
    if (this.own) return;
    this.own = new Mesher();
    for (const w of this.hands) w.terminate();
    this.hands = [];
    this.redo?.();
  }
  private redo: (() => void) | null = null; private stop: (() => void) | null = null;
  /** The skin of each block asked for, one plan at a time. */
  run(p: Plan, ask: readonly Block[], h: number): Promise<Map<number, Patch | null>> {
    const go = async () => {
      this.start();
      const out = new Map<number, Patch | null>();
      const here = async () => {
        const m = this.own!; m.forms(p.prims, p.tables);
        let t = performance.now();
        for (const b of ask) { if (!out.has(b.key)) out.set(b.key, m.block(b.near, b.far, b.x, b.y, b.z, h)); if (performance.now() - t > 24) { await new Promise((r) => setTimeout(r)); t = performance.now(); } }
      };
      if (this.own) { await here(); return out; }
      let left = ask.length;
      if (left === 0) return out;
      await new Promise<void>((done) => {
        this.redo = () => { void here().then(done); }; this.stop = done;
        for (const w of this.hands) w.postMessage({ t: 'forms', prims: p.prims, tables: p.tables } satisfies Ask);
        // the heaviest first; each worker has a few before it and is given the next when one is done
        const order = [...ask].sort((a, b) => a.near.length - b.near.length);
        const give = (w: Worker): void => {
          const b = order.pop(); if (!b) return;
          const job = this.next++;
          this.jobs.set(job, { key: b.key, done: (patch) => { out.set(b.key, patch); if (--left === 0) done(); else give(w); } });
          w.postMessage({ t: 'block', job, key: b.key, near: b.near, far: b.far, x: b.x, y: b.y, z: b.z, h } satisfies Ask);
        };
        for (let k = 0; k < 4; k++) for (const w of this.hands) give(w);
      });
      this.redo = this.stop = null;
      return out;
    };
    const r = this.tail.then(go, go);
    this.tail = r;
    return r;
  }
  /** The last ship is gone: what was being made for her is let go, or whoever comes next would wait for it for ever. */
  leave(): void { if (--this.users > 0) return; for (const w of this.hands) w.terminate(); this.hands = []; this.jobs.clear(); this.stop?.(); }
}
export const yard = new Yard();
