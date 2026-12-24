// Many threads, one function: `many` hands each piece of work to the next free thread and gives the answers back in
// order. A thread keeps the game it has loaded. The pieces are made small (a few seconds), so all end together.

import { availableParallelism } from "node:os";
import { Worker } from "node:worker_threads";
import type { Work, WorkOf } from "./work.ts";

/** Half the machine, five at most: somebody else is using it too. */
export const usual = (): number => Math.max(1, Math.min(5, Math.floor(availableParallelism() / 2)));

export class Threads {
  private readonly idle: Worker[] = [];
  private readonly all: Worker[] = [];
  private readonly waiting: (() => void)[] = [];
  readonly size: number;
  constructor(size = usual()) {
    this.size = size;
    for (let i = 0; i < size; i++) {
      const w = new Worker(new URL("./worker.ts", import.meta.url));
      this.all.push(w);
      this.idle.push(w);
    }
  }

  private async one<K extends keyof Work>(kind: K, input: Work[K][0]): Promise<Work[K][1]> {
    while (this.idle.length === 0) await new Promise<void>((go) => this.waiting.push(go));
    const w = this.idle.pop()!;
    try {
      return await new Promise((resolve, reject) => {
        const heard = (r: { readonly out?: Work[K][1]; readonly error?: string }): void => {
          w.off("error", reject);
          if (r.error === undefined) resolve(r.out as Work[K][1]);
          else reject(new Error(r.error));
        };
        w.once("message", heard);
        w.once("error", reject);
        w.postMessage({ kind, input } as WorkOf);
      });
    } finally {
      this.idle.push(w);
      this.waiting.shift()?.();
    }
  }

  many<K extends keyof Work>(kind: K, inputs: readonly Work[K][0][]): Promise<Work[K][1][]> {
    return Promise.all(inputs.map((x) => this.one(kind, x)));
  }

  async end(): Promise<void> {
    await Promise.all(this.all.map((w) => w.terminate()));
  }
}
