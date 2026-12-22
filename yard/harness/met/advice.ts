// The line `pnpm yard playable` says of the written lines no code uses. Read on a thread of its own, so that it runs
// beside the parts that answer whether the game plays; where they are done long before it, the line says so instead.

import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import { clientOf } from "../../packages/core/node/manifest.ts";

type Asked = { readonly unusedOf: Manifest };
const asked = workerData as Partial<Asked> | null;
if (!isMainThread && asked?.unusedOf !== undefined) {
  const [{ writtenIn }, { adviceOf }] = await Promise.all([import("./unused.ts"), import("./report.ts")]);
  parentPort!.postMessage(adviceOf(asked.unusedOf.id, await writtenIn(asked.unusedOf)));
}

/** Begins to read; what is given back waits for it no longer than `patience` ms from when it is asked, and is null where there is nothing to say: no line unused, or a source that cannot be read. */
export function unusedAdvice(m: Manifest): (patience: number) => Promise<string | null> {
  if (clientOf(m)?.kind !== "shell") return () => Promise.resolve(null);
  const given: Asked = { unusedOf: m };
  const w = new Worker(new URL(import.meta.url), { workerData: given });
  const said = new Promise<string | null>((good) => {
    w.once("message", good);
    // A game whose source it cannot read has other findings than this one.
    w.once("error", () => good(null));
  });
  return async (patience) => {
    let timer: NodeJS.Timeout | undefined;
    const line = await Promise.race([said, new Promise<string>((good) => (timer = setTimeout(good, patience, `which written lines no code uses was not read in time: pnpm yard met --unused --game ${m.id}`)))]);
    clearTimeout(timer);
    await w.terminate();
    return line;
  };
}
