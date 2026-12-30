// How fast what moves between two pages moves, and when what flies arrives: by one count for what is seen (`flights.ts`)
// and what is heard (`sound/heard.ts`).

import type { Settings, ShellState } from "../../../../packages/shell/src/game.ts";
import { DEFAULT_SETTINGS, namespaceOf } from "../../../../packages/shell/src/game.ts";
import { readSettings } from "../../../../packages/shell/src/session/save.ts";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../../packages/shell/src/stage/timing.ts";
import { stored } from "../stored.ts";

const settings = (): Settings => (typeof window === "undefined" ? DEFAULT_SETTINGS : readSettings(stored(), namespaceOf("viviston")));
/** 1 as drawn, less when the player wants it fast: what the shell holds a page by. */
export const quick = (): number => speedFactor[settings().speed];
/** The same, and 0 when nothing is to move. */
export const pace = (): number => (typeof window !== "undefined" && (new URLSearchParams(location.search).has("still") || levelOf(settings().motion) === "off") ? 0 : quick());

let back = false, jump = 0;
/** Told by each page as it is drawn (`index.tsx`), before anything on it: whether one came to it by going back, or forward again (`ShellState.back`). */
export function cameBy(shell: Pick<ShellState, "back" | "jump">): void { back = shell.back === true && (back || shell.jump !== jump); jump = shell.jump ?? 0; }
/** The page is one that is gone back to: until something other than Undo is pressed there it stands finished, nobody comes in again and nothing sounds again (asked for so, 2026-12-24). */
export const stands = (): boolean => back;
/** Counts the times one went to another page or moment by the way back: what stays on the page from one of them to the next is put where it goes when this has changed. */
export const jumps = (): number => jump;
/** A page of the comic lies over the page that goes and the one that comes: neither is seen to change under it (asked for so, 2026-12-26: after Skip the title was there once more). */
let covered = false;
export function covers(is: boolean): void { covered = is; }
/** `pace()` for what plays as a page comes: 0 where it stands finished. */
export const opening = (): number => (back || covered ? 0 : pace());
/** For so long after its first picture, `since`, what such a page draws by itself is put where it goes and does not go there: she and her places may come a picture or two later. */
export const settles = (since: number): boolean => back && performance.now() - since < 400;
/** Undo itself, by its key, its button or its list, ends nothing: one presses it once more than there is something to undo. */
const undoes = (e: PointerEvent | KeyboardEvent): boolean => e.ctrlKey || e.metaKey || ("key" in e && e.key.toLowerCase() === "z") || (e.target instanceof Element && e.target.closest('[data-control="undo"], [data-region="way-back"]') !== null);
if (typeof window !== "undefined") for (const press of ["pointerdown", "keydown"] as const) addEventListener(press, (e) => { if (!undoes(e)) back = false; }, true);

/** She goes from page to page herself (`leave.ts`): the shell's picture of the last page, laid over the next, would show her twice. Only over a drawer she lies still. */
export const turns = (from: string, to: string): null | undefined => (/^drawer:/.test(from) || /^drawer:/.test(to) ? undefined : null);

/** One page after the other: what was written on the last is gone before the next one's words come, and both take no longer than one of them did; ms as drawn. */
export const TURN = { goes: 90, comes: 190 } as const;

/** She sails for so long, ms as drawn: long enough for each day's light to be seen to go while she is still on her way, three days in less than twice the time of one, and the whole way is never long (asked for so, 2026-12-24). */
const DAY = 960, MORE = 380, WAY = 2300;
export const sails = (days: number): number => (days <= 0 ? 0 : Math.min(DAY + MORE * (days - 1), WAY));
/** The page goes on so long before she lies still, ms as drawn: it takes some pictures to be there, and she grows into it as she arrives, in the same movement (asked for so, 2026-12-24). */
export const EARLY = 100;
/** How far along her way she is, 0 to 1, after so much of its time: she is heavy, sets out slowly and comes to rest where she goes. */
export const along = (t: number): number => t * t * (3 - 2 * t);
/** When she passes the stroke of each of so many days: it lies in the middle of its day. ms as drawn, from the moment she sets out. */
export const strokes = (days: number): readonly number[] => Array.from({ length: days }, (_, i) => sails(days) * (0.5 - Math.sin(Math.asin(1 - (2 * i + 1) / days) / 3)));

/** How long each thing is on its way, and how long after it the next of its kind leaves, ms as drawn. However many come, the last leaves within `most`. */
export const FLIGHT = { part: { ms: 560, apart: 60, most: 240 }, person: { ms: 1500, apart: 0, most: 0 }, blood: { ms: 460, apart: 34, most: 300 }, box: { ms: 440, apart: 105, most: 520 } } as const;
export type Flying = keyof typeof FLIGHT;
/** How long after the first the `i`th of `n` leaves. */
export const leaves = (what: Flying, i: number, n: number): number => Math.min(FLIGHT[what].apart, FLIGHT[what].most / Math.max(1, n - 1)) * i * pace();
/** When it is there. */
export const lands = (what: Flying, i = 0, n = 1): number => FLIGHT[what].ms * pace() + leaves(what, i, n);
