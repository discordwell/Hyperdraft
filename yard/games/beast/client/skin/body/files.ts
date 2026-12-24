/// <reference path="../../../../../packages/shell/node_modules/vite/client.d.ts" />
// Fetches his two bodies (skin/figures/host.glb and beast.glb, made out of the paintings; docs in the workshop's notes) and
// what reads such files, which is a part of the script of its own. Nothing waits for them: the title keeps its picture, a
// fight has his (still.ts), a card its sign, and each takes the bodies as they come. On a slow line a first copy of both
// comes before (the shell's node/first-copy.ts), and a hand's screen has the files with smaller pictures.
//
// A build with no such files draws him in code, as he was before.

import { unavailable } from "../../../../../packages/shell/src/cinema/available.ts";
import { slowLine } from "../../../../../packages/shell/src/art/line.ts";
import { bodiesAre, bodiesComing, type Files } from "./man.ts";

type Urls = Readonly<Record<string, string>>;
const WHOLE: Urls = import.meta.glob<string>("../figures/{host,beast}.glb", { query: "?url", import: "default", eager: true });
const SMALL: Urls = import.meta.glob<string>("../figures/{host,beast}.glb", { query: "?url&small", import: "default", eager: true });
const FIRST: Urls = import.meta.glob<string>("../figures/{host,beast}.glb", { query: "?url&first", import: "default", eager: true });
const both = (from: Urls): readonly [string, string] | null => {
  const [host, beast] = ["host", "beast"].map((name) => from[`../figures/${name}.glb`]);
  return host === undefined || beast === undefined ? null : [host, beast];
};
/** Whether the page is on a hand's screen. */
export const onHand = (): boolean => typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;

/** How long a line that failed is left before it is asked again, longer every time, and at the most, ms. */
const AGAIN = { first: 1000, most: 15_000 } as const;
const pause = (ms: number): Promise<void> => new Promise((then) => setTimeout(then, ms));
/** Asks until it has it. */
export async function until<T>(ask: () => Promise<T>): Promise<T> {
  for (let again: number = AGAIN.first; ; again = Math.min(AGAIN.most, again * 2)) {
    try { return await ask(); } catch { await pause(again); }
  }
}

async function bring(urls: readonly [string, string]): Promise<void> {
  const { makeTwo, readFigure } = await until(() => import("./two.ts"));
  // One behind the other: side by side both would come at half the pace, and he stands on neither alone.
  const host = await until(() => readFigure(urls[0])), beast = await until(() => readFigure(urls[1]));
  bodiesAre({ host, beast } satisfies Files, makeTwo);
}

let coming: Promise<void> | null = null;
/** Has his bodies come, once for whoever asks; done as he can stand in them, in the first copy where that is what came. */
export function wantBodies(): Promise<void> {
  const whole = both(onHand() ? SMALL : WHOLE), first = both(FIRST);
  if (coming !== null || whole === null || unavailable()) return coming ?? Promise.resolve();
  coming = first !== null && slowLine() ? bring(first).then(() => void bring(whole)) : bring(whole);
  return coming;
}
if (both(WHOLE) !== null && !unavailable()) bodiesComing();
