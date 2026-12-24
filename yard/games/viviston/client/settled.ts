// What holds a page up while it is made, and is not seen on it yet, waits until all of that page has come (measured 2026-12-24: a fight stood in the dark while its shields were made ready and the wiki was read, and its ships came in by jerks).
import { quiet } from "../../../packages/shell/src/art/coming.ts";
import { idle } from "./her-layer.tsx";

/** A page is waited for, or lies in the dark still; and how long its ships may be on their way once that has gone, ms. */
const busy = (): boolean => "waits" in document.documentElement.dataset || document.body.dataset["dark"] !== undefined, COME = 2500, LOOK = 200;
const after = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
/** Settles when whoever comes onto this page is there: at once on one that has long been. */
export async function allHere(): Promise<void> { while (busy()) { while (busy()) await after(LOOK); await after(COME); } }
/** And when nothing is on its way to it any more either, and it has nothing else to do. */
export async function settled(): Promise<void> { await quiet(); await allHere(); await new Promise<void>((done) => idle(done)); }
