// The workers that make her skin, shared by every ship on the page.
import type { Block, Plan } from './plan.ts';
import type { Patch } from './mesh.ts';
import { Mesher } from './mesh.ts';
import { breath } from './slices.ts';
import { watch } from './waits.ts';
import type { Answer, Ask } from './worker.ts';

/** Where some have answered, whoever has said nothing for so long, in ms, never will. */
const SILENT = 5000;
/** How it ended with the workers: all is made, they were silent or fell, or the last ship has gone. */
type End = 'made' | 'silent' | 'left';
export class Yard {
  private hands: Worker[] = []; private own: Mesher | null = null; private jobs = new Map<number, (p: Patch | null) => void>(); private next = 1; private tail: Promise<unknown> = Promise.resolve();
  /** Ends what the workers are at now. */
  private end: ((how: End) => void) | null = null;
  users = 0;
  private start(): void {
    if (this.hands.length > 0 || this.own) return;
    const n = Math.max(1, Math.min(10, (navigator.hardwareConcurrency || 4) - 1));
    try {
      for (let i = 0; i < n; i++) {
        const w = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
        w.onmessage = (e: MessageEvent<Answer>) => { const done = this.jobs.get(e.data.job); this.jobs.delete(e.data.job); done?.(e.data.patch); };
        w.onerror = () => { this.dismiss(); this.end?.('silent'); };
        this.hands.push(w);
      }
    } catch { this.here(); }
  }
  /** Sends them away, but for these. */
  private dismiss(but: ReadonlySet<Worker> = new Set()): void { for (const w of this.hands) if (!but.has(w)) w.terminate(); this.hands = this.hands.filter((w) => but.has(w)); this.jobs.clear(); }
  /** No workers here (a page opened from a file), or none that answer: it is done in this thread, a little at a time. */
  private here(): void { this.dismiss(); this.own ??= new Mesher(); }
  /** The skin of each block asked for, one plan at a time. Whoever is asked and says nothing, a worker that has died or whose file hangs, is not waited for: what is missing is
   *  asked of those who did answer, or of new ones where nobody did, and after a second silence it is made here (2026-12-23). */
  run(p: Plan, ask: readonly Block[], h: number): Promise<Map<number, Patch | null>> {
    const go = async () => {
      const out = new Map<number, Patch | null>();
      for (let silences = 0; ;) {
        const missing = ask.filter((b) => !out.has(b.key));
        if (missing.length === 0) return out;
        if (silences === 2) this.here();
        this.start();
        if (this.own) {
          this.own.forms(p.prims, p.tables);
          let t = performance.now();
          for (const b of missing) { out.set(b.key, this.own.block(b.near, b.far, b.x, b.y, b.z, h)); if (performance.now() - t > 24) { await breath(); t = performance.now(); } }
          return out;
        }
        const how = await this.asked(p, missing, h, out, silences > 0);
        if (how === 'left') return out;
        if (how === 'silent') silences++;
      }
    };
    const r = this.tail.then(go, go);
    this.tail = r;
    return r;
  }
  /** `again`: they were silent once already, and a press does not cut them short a second time. */
  private asked(p: Plan, ask: readonly Block[], h: number, out: Map<number, Patch | null>, again: boolean): Promise<End> {
    return new Promise((done) => {
      const alive = new Set<Worker>(), w = watch(() => { this.dismiss(alive); this.end?.('silent'); }, undefined, again ? Infinity : undefined);
      this.end = (how) => { w.over(); this.end = null; done(how); };
      for (const hand of this.hands) hand.postMessage({ t: 'forms', prims: p.prims, tables: p.tables } satisfies Ask);
      // the heaviest first; each worker has a few before it and is given the next when one is done
      const order = [...ask].sort((a, b) => a.near.length - b.near.length);
      let left = ask.length;
      const give = (hand: Worker): void => {
        const b = order.pop(); if (!b) return;
        const job = this.next++;
        this.jobs.set(job, (patch) => { alive.add(hand); w.heard(SILENT); out.set(b.key, patch); if (--left === 0) this.end?.('made'); else give(hand); });
        hand.postMessage({ t: 'block', job, key: b.key, near: b.near, far: b.far, x: b.x, y: b.y, z: b.z, h } satisfies Ask);
      };
      for (let k = 0; k < 4; k++) for (const hand of this.hands) give(hand);
    });
  }
  /** The last ship is gone: what was being made for her is let go, or whoever comes next would wait for it for ever. */
  leave(): void { if (--this.users > 0) return; this.dismiss(); this.end?.('left'); }
}
export const yard = new Yard();
