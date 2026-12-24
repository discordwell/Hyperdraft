// The three ways the Doorman fights at the Front Gate (2026-12-24, asked for so): each run draws one (core run/deal.ts),
// the one not met longest first, and every map of the run shows which from its first step on (client/how-he-comes.tsx).
// His first form, SCP-3125's door behind him and its script are the same in all three; what comes with his second form is not.

import type { GateWay } from "../../mechanics/types.ts";

/** `room`: what the case's name adds to the Front Gate's own, null for the first. `says`: how it plays, as the sign on the map says it when pointed at. */
export type WayWords = { readonly room: string | null; readonly says: string };

export const WAYS: Readonly<Record<GateWay, WayWords>> = {
  queue: { room: null, says: "Shut him in, and he lets himself out again and opens the door to everything you walked past." },
  chains: { room: "Seven Chains", says: "Shut him in, and he lets himself out again and opens the door to something huge on seven chains, which pushes harder each turn." },
  fire: { room: "The Fire", says: "Shut him in, and he lets himself out again with a burning man, who burns the last card you play each turn." },
};

/** What a Hard fight's flag says once it is walked past: what was in it comes in at the last fight in the first way alone. */
export const wentPast = (what: string): string => `you went past the Hard fight with ${what} in it, and it waits for you with the Doorman, if he comes with everything you walked past.`;

/** The ways a run is dealt one of (2026-12-24): one still being built is left out, and only its own start opens it (client/gate.ts). */
export const DRAWN: readonly GateWay[] = ["queue", "chains", "fire"];
