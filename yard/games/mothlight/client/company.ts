// Who is at the cove with Pip (mechanics/road.ts `companyOf`): the stage says it before a frame and before a cove is made
// ready, and the scene builds and shows them. The page has an unseen button over each, and a press there is told here.

import type { Friend } from "../content/road.ts";

/** How long each goes on with its answer to a touch, in ms at the plain speed. */
export const ANSWERS: Readonly<Record<Friend, number>> = { cat: 3600, jelly: 2200, moth: 3000, moths: 3200, crab: 2800, letter: 1900 };

let now: readonly Friend[] = [];
const hears = new Set<(who: Friend) => void>();

export const companyNow = (): readonly Friend[] => now;
export const tellCompany = (who: readonly Friend[]): void => { now = who; };
export function onTouch(hear: (who: Friend) => void): () => void { hears.add(hear); return () => hears.delete(hear); }
export const touch = (who: Friend): void => { for (const hear of hears) hear(who); };
