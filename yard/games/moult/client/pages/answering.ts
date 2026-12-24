// An answer at an event is given on one page and stands on the next (event.tsx, after.tsx), and it is one leaf to the eye: no
// page turns, what the picture has begun goes on, and the sentence she chose goes from where she pressed it to where it stays.

import { EVENTS } from "../../content/events.ts";
import type { CameAt } from "../../mechanics/road.ts";

type Given = Pick<CameAt, "id" | "label">;
let last: { readonly of: string; readonly at: number; readonly top: number } | null = null;
const nameOf = (t: Given): string => `${t.id} ${t.label}`;

export const eventBy = (id: string) => EVENTS.find((e) => e.id === id);
/** Its place among the choices of its event. */
export const placeOf = (t: Given): number => eventBy(t.id)?.choices.findIndex((c) => c.label === t.label) ?? -1;

/** She has pressed it, where it stands so far down the window; or, with null, nothing is answered here yet. */
export function answers(t: Given | null, top = 0): void {
  last = t === null ? null : { of: nameOf(t), at: performance.now(), top };
}
/** How long ago she gave this answer, in ms, and how far down it stood: long ago and nowhere where the page was opened on it. */
export const answered = (t: Given): { readonly since: number; readonly top: number | null } => (last?.of === nameOf(t) ? { since: performance.now() - last.at, top: last.top } : { since: 60_000, top: null });
