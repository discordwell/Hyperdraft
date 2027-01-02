// How things stand, for whatever plays: the page says it (`stands`), and the noise, the birds and the tune follow. The
// shell starts and ends the beds by the page (beds.ts); what changes under one of them comes through here.

import type { SoundAsk } from "../../../packages/shell/src/game.ts";
import type { NoiseName } from "./noises/index.ts";
import type { Sound } from "./sounds.ts";

export type Now = {
  /** The noise of this fight, or of what wakes him (where.ts), and the town. */
  noise: NoiseName; city: string;
  /** How badly the fight goes, 0 to 1 (`badly`). */
  badly: number;
  /** How far he is, 0 to 1 (content/far.ts). */
  far: number;
  /** Who sits in the row, by the days each has waited. */
  waits: readonly number[];
};
export const now: Now = { noise: "mower", city: "dayton", badly: 0.35, far: 0, waits: [] };

type Heard = { goes?(): void; wins?(): void; sings?(at: number): void };
const heard = new Set<Heard>();
/** Something that plays wants to be told; what comes back ends that. */
export function hears(h: Heard): () => void { heard.add(h); return () => void heard.delete(h); }
/** So it stands now. A noise is told only when it goes better or worse than before: what has settled stays settled while he thinks. */
export function stands(is: Partial<Now>): void { const was = now.badly; Object.assign(now, is); if (now.badly !== was) for (const h of [...heard]) h.goes?.(); }
/** The last of them has signed: the noise stops, there is nothing, and then a bird. */
export function wins(): void { won = true; for (const h of [...heard]) h.wins?.(); }
/** The first bird after it begins then, on the audio clock, s. */
export const sings = (at: number): void => { for (const h of [...heard]) h.sings?.(at); };
/** A fight is won, and what follows it (the stillness, the first bird) is still to be heard, whatever page comes meanwhile. */
let won = false;
export const stillWon = (page: string): boolean => { if (page !== "fight" && page !== "reward") won = false; return won; };

/** How badly it goes, by what he has left of his patience, what will be taken from him before he is next, and how full their weeks are (each 0 to 1). As a fight begins it is about a third. */
export function badly(patience: number, threat: number, full: number): number { return Math.max(0, Math.min(1, 0.08 + 0.72 * (1 - patience) ** 0.8 + 0.42 * threat - 0.34 * full)); }

let hand: ((a: SoundAsk) => void) | null = null;
/** The shell's own hand, given once (`GameAudio.bedHand`), for what the page plays by itself: `say`. */
export const given = (play: (a: SoundAsk) => void): void => { hand = play; };
export const say = (a: SoundAsk & { readonly sound: Sound }): void => hand?.(a);
