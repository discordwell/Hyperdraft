// The shells she can walk out in (2026-12-27, asked for so: who has broken a boss of Act 1 begins the next run in its shell, and in each a
// moult does another thing). Each is a deal of the kit (deals/), and what of it is a rule and not a number of the pack stands here as a `Kind`:
// moult.ts, things.ts, road.ts and the page read it where they read her own. With none chosen it is `OWN`, and nothing is another than it was.

import type { Game } from "../../../packages/core/src/index.ts";

/** What a shell holds, what she walks in wearing, the Shell that makes 1 Might, how much more a shell holds after a moult, what a moult costs; how much she has to shed for the Spare Shell. */
export const TUNING = { holds: 30, wears: 15, per: 5, grows: 5, cost: 1, limbs: 4, spare: 15 };

export type ShellId = "stag" | "forty-legs";
/** The boss whose shell it is, by the name its breaking is kept under (content/story.ts `brokeFlag`). */
export const BOSSES: Readonly<Record<ShellId, string>> = { stag: "stag", "forty-legs": "forty_legs" };

export type Kind = {
  readonly holds: number; readonly wears: number; readonly grows: number; readonly limbs: number;
  /** The old shell hits the nearest foe for all that would have made Might, and there is no Might for it. */
  readonly throws: boolean;
  /** No hit takes more health than this off her. */
  readonly most: number | null;
  /** What heals her or takes her health on the road, and what heals her in a jar, is this part of what it is to her own. */
  readonly part: number;
  /** The least health she can be left with at most, by an event that takes some of it for good. */
  readonly leastMost: number;
};

/** Her own. */
export const OWN: Kind = { holds: TUNING.holds, wears: TUNING.wears, grows: TUNING.grows, limbs: TUNING.limbs, throws: false, most: null, part: 1, leastMost: 20 };

/** By the deal's id, and so by its file's name. */
const KINDS: Readonly<Record<ShellId, Kind>> = {
  stag: { ...OWN, throws: true },
  "forty-legs": { ...OWN, most: 1, part: 4, leastMost: 5 },
};

export const kindOf = (game: Pick<Game, "content">): Kind => kindBy(game.content.deal);
/** By the shell's id; her own for none. */
export const kindBy = (shell: string | undefined): Kind => KINDS[shell as ShellId] ?? OWN;

/** A number of health as it is in this shell: a part of it, and never nothing. */
export const partOf = (kind: Kind, n: number): number => Math.ceil(n / kind.part);
