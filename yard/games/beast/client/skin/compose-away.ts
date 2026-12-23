// Has a card's picture put together: by a worker beside the page (compose-worker.ts), or here where there is none to be had.
//
// 2026-12-23, as asked: "a card is never seen without its picture". Measured then on a busy page: put together here, a
// picture was 13 to 22 ms of work and then waited 740 ms at the middle, and up to 2100, for the browser to write the
// canvas out (`toBlob` keeps for an idle moment what it can), so a lesson and a reward opened before theirs had come.

import { WRITTEN, compose, sheets, type Sheets, type Take } from "./compose.ts";
import type { Told } from "./compose-worker.ts";

/** The worker, and who waits for the pictures it has in hand, by card; null comes for one it could not do. */
type Helper = { readonly worker: Worker; readonly waits: Map<string, (blob: Blob | null) => void> };
/** Undefined until one is asked for, null where none is to be had. */
let helper: Helper | null | undefined;
/** The page's own sheets, made once it needs them. */
let here: Sheets | null = null;

function hire(): Helper | null {
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") return null;
  const worker = new Worker(new URL("./compose-worker.ts", import.meta.url), { type: "module" }), waits: Helper["waits"] = new Map();
  const over = (card: string, blob: Blob | null) => {
    const then = waits.get(card);
    waits.delete(card);
    then?.(blob);
  };
  worker.onmessage = ({ data }: MessageEvent<Told>) => {
    if ("wrong" in data) console.warn("A card's picture was not put together beside the page", data.card, data.wrong);
    over(data.card, "blob" in data ? data.blob : null);
  };
  // It could not be fetched, or cannot draw: the page does what it had in hand, and all that comes.
  worker.onerror = () => {
    worker.terminate();
    helper = null;
    for (const card of [...waits.keys()]) over(card, null);
  };
  return { worker, waits };
}

/** Has the worker fetched before there is anything for it to do. */
export function callHelper(): void {
  if (helper === undefined) helper = hire();
}

function away(take: Take): Promise<Blob | null> {
  callHelper();
  const by = helper;
  if (by == null) return Promise.resolve(null);
  return new Promise((then) => {
    by.waits.set(take.card, then);
    by.worker.postMessage(take);
  });
}

/** The picture of a take, written out. `idle`: an idle moment of the page, for what it does itself. */
export async function composed(take: Take, idle: () => Promise<void>): Promise<Blob> {
  const made = await away(take);
  if (made !== null) return made;
  await idle();
  const start = performance.now(), on = (here ??= sheets(() => document.createElement("canvas")));
  compose(on, take);
  performance.measure("still:compose", { start });
  const blob = await new Promise<Blob | null>((then) => (on.pen.canvas as HTMLCanvasElement).toBlob(then, WRITTEN.type, WRITTEN.quality));
  if (blob === null) throw new Error("the canvas gave no picture");
  return blob;
}
