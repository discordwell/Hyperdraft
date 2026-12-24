// What holds a page up while it is made, and is not seen on it yet, waits until all of that page has come (measured 2026-12-24: a fight stood in the dark while its shields were made ready and the wiki was read, and its ships came in by jerks).
import { quiet } from "../../../packages/shell/src/art/coming.ts";

/** A moment in which the page has nothing else to do. */
export const idle = (what: () => void): void => { if (window.requestIdleCallback === undefined) setTimeout(what, 60); else requestIdleCallback(what, { timeout: 1500 }); };

let comes = (): boolean => false;
/** The board of a fight says here whether somebody is still on the way onto it. */
export const awaitsShips = (are: () => boolean): void => { comes = are; };
/** The page that was asked for is waited for, lies in the dark still, or its ships are on their way onto it. */
export const comesStill = (): boolean => "waits" in document.documentElement.dataset || document.body.dataset["dark"] !== undefined || comes();
/** The dark needs so long to go, and so often it is looked, ms. */
const LIFTS = 700, LOOK = 200;
const after = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
/** Settles when whoever comes onto this page is there: at once on one that has long been. */
export async function allHere(): Promise<void> { while (comesStill()) { while (comesStill()) await after(LOOK); await after(LIFTS); } }
/** And when nothing is on its way to it any more either, and it has nothing else to do. */
export async function settled(): Promise<void> { await quiet(); await allHere(); await new Promise<void>((done) => idle(done)); }
