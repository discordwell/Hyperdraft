// What moves of the rules of the Sparks' hunts besides the animals (the owner, 2026-12-21: "I want to make the mechanic
// something that a human will infer, without text, simply from how the visual elements work"): the teeth round each that
// strikes the Daggertooth. State and motion only, as scene.ts is; what they look like is skin-sparks.ts's.

import { FIG } from "../shape.tsx";
import type { Board, Fish, Hunter } from "./board.ts";
import type { Moving, Scene } from "./scene.ts";
import { follow } from "./scene.ts";

/** The teeth round one of hers that strikes: how many, how far they stand out, and how far they have shut on it. */
export type Bite = Moving & { n: number; open: number; shut: number };
export type SparksNow = {
  readonly bites: Map<number, Bite>;
  /** Whom they have shut on, as far as the replay has told, and when. */
  readonly bitten: Map<number, number>;
};
export const newSparks = (): SparksNow => ({ bites: new Map(), bitten: new Map() });

const wordOf = (h: Pick<Hunter, "own"> | null): string | undefined => h?.own?.word;
/** One that cuts whoever strikes it, by as many as strike. */
const cuts = (h: Pick<Hunter, "own"> | null): boolean => wordOf(h) === "cuts";
/** Whom of hers its teeth will shut on: each whose strike gets to it. */
export const cutBy = (b: Pick<Board, "fish" | "hunter">): readonly Fish[] => (cuts(b.hunter) ? b.fish.filter((f) => f.strike?.at === "h" && f.strike.n > 0) : []);

/** How long a set of teeth stays shut before it lets go, in seconds. */
const HOLDS = 0.32;

export function stepSparks(s: Scene, dt: number): void {
  const { board: b, sparks: now } = s;
  if (!b.playing && !s.telling()) now.bitten.clear();
  const due = new Set(cutBy(b).filter((f) => !now.bitten.has(f.id) && !s.past.dead.has(f.fig) && !(b.playing && s.past.hunt)).map((f) => f.id));
  for (const id of due) if (!now.bites.has(id)) now.bites.set(id, { v: {}, n: 0, open: 0, shut: 0 });
  for (const [id, q] of now.bites) {
    const has = due.has(id);
    const at = now.bitten.get(id);
    const a = s.actor(FIG.follower(id));
    if (has) follow(q, "n", b.hunter?.own?.will ?? 0, 13, dt);
    // They shut on it, hold it a moment, and are gone.
    if (at !== undefined) follow(q, "shut", 1, 34, dt);
    follow(q, "open", has || (at !== undefined && s.clock < at + HOLDS) ? 1 : 0, has ? 10 : 16, dt);
    if (!has && (q.open < 0.03 || a === undefined || a.gone || s.calm)) now.bites.delete(id);
  }
}
