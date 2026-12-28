/// <reference path="../../../../../packages/shell/node_modules/vite/client.d.ts" />
// Fetches his body (skin/figures/beast.glb, made in the figure workshop) and what reads such a file, which is a part of the
// script of its own. Nothing waits for it: the title keeps its picture, a fight has his (still.ts), a card its sign, and
// each takes the body as it comes. On a slow line a first copy of it comes before (the shell's node/first-copy.ts), and a
// hand's screen has the file with smaller pictures.
//
// A build with no such file draws him in code, as he was before.

import { unavailable } from "../../../../../packages/shell/src/cinema/available.ts";
import { slowLine } from "../../../../../packages/shell/src/art/line.ts";
import { HIM, photosHere } from "../photo-files.ts";
import { bodyComing, bodyIs } from "./man.ts";

/** For whoever makes him: another file tried in his place, by the address of a page server's page (`&body=/@fs/…/x.glb`), with its picture beside it (x.webp). No player's build asks. */
export const TRIED = (import.meta.env.DEV || import.meta.env.MODE === "makers") && typeof location !== "undefined" ? new URLSearchParams(location.search).get("body") : null;

type Urls = Readonly<Record<string, string>>;
const urlIn = (from: Urls): string | null => TRIED ?? Object.values(from)[0] ?? null;
const WHOLE = urlIn(import.meta.glob<string>("../figures/beast.glb", { query: "?url", import: "default", eager: true }));
const SMALL = urlIn(import.meta.glob<string>("../figures/beast.glb", { query: "?url&small", import: "default", eager: true }));
const FIRST = TRIED === null ? urlIn(import.meta.glob<string>("../figures/beast.glb", { query: "?url&first", import: "default", eager: true })) : null;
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

async function bring(url: string): Promise<void> {
  // A fight's pictures have the line before it: his own stands there for it.
  await photosHere();
  const { comb, makeOne, paws, readFigure } = await until(() => import("./one.ts"));
  const file = await until(() => readFigure(url));
  // Where each hair of his fur stands is worked out while the page goes on.
  await comb(file);
  bodyIs(file, makeOne, paws);
}

let coming: Promise<void> | null = null;
/** Has his body come, once for whoever asks; done as he can stand in it, in the first copy where that is what came. */
export function wantBody(): Promise<void> {
  const whole = onHand() ? (SMALL ?? WHOLE) : WHOLE;
  if (coming !== null || whole === null || unavailable()) return coming ?? Promise.resolve();
  coming = FIRST !== null && slowLine() ? bring(FIRST).then(() => void bring(whole)) : bring(whole);
  return coming;
}
const STILL = TRIED?.replace(/\.glb$/, ".webp") ?? HIM;
if (WHOLE !== null && !unavailable()) bodyComing(STILL);
