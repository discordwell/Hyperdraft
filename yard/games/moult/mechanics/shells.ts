// The shells she can walk out in (2026-12-27, asked for so: who has broken a boss of Act 1 begins the next run in its shell, and in each a
// moult does another thing). Each is a deal of the kit (deals/), and what of it is a rule and not a number of the pack stands here as a `Kind`:
// moult.ts, things.ts, road.ts and the page read it where they read her own. With none chosen it is `OWN`, and nothing is another than it was.

import type { Game, RunState } from "../../../packages/core/src/index.ts";
import { MOULT } from "./kinds.ts";

/** What a shell holds, what she walks in wearing, the Shell that makes 1 Might, how much more a shell holds after a moult, what a moult costs; how much she has to shed for the Spare Shell. */
export const TUNING = { holds: 30, wears: 15, per: 5, grows: 5, cost: 1, limbs: 4, spare: 15 };

export type ShellId = "stag" | "wallfish" | "hornet" | "dor" | "forty-legs";
/** The boss whose shell it is, by the name its breaking is kept under (content/story.ts `brokeFlag`). */
export const BOSSES: Readonly<Record<ShellId, string>> = { stag: "stag", wallfish: "wallfish", hornet: "hornet", dor: "dor", "forty-legs": "forty_legs" };

export type Kind = {
  readonly holds: number; readonly wears: number; readonly grows: number; readonly limbs: number;
  /** The old shell hits the nearest foe for so many times all that would have made Might, and there is no Might for it; 0 where it is not thrown. */
  readonly throws: number;
  /** She walks into each fight with it full, and a won fight makes it hold so much more for good, a hard one or a boss so much. */
  readonly swells: { readonly won: number; readonly hard: number } | null;
  /** Her energy each turn is the limbs she has. */
  readonly runs: boolean;
  /** What she sheds goes on to a pile in front of her, and nothing lies behind her. */
  readonly piles: boolean;
  /** No hit takes more health than this off her. */
  readonly most: number | null;
  /** What heals her or takes her health on the road, and what heals her in a jar, is this part of what it is to her own. */
  readonly part: number;
  /** The least health she can be left with at most, by an event that takes some of it for good. */
  readonly leastMost: number;
};

/** Her own. */
export const OWN: Kind = { holds: TUNING.holds, wears: TUNING.wears, grows: TUNING.grows, limbs: TUNING.limbs, throws: 0, swells: null, runs: false, piles: false, most: null, part: 1, leastMost: 20 };

/** By the deal's id, and so by its file's name. */
export const KINDS: Readonly<Record<ShellId, Kind>> = {
  stag: { ...OWN, throws: 3 },
  // At 10, 2 and 6 it held 89 by Loy and won 38 of 40 on Regular, and stopped newcomers in Act 1 (2026-12-28; own.md has the count).
  wallfish: { ...OWN, holds: 15, grows: 0, swells: { won: 1, hard: 3 } },
  hornet: { ...OWN, limbs: 3, runs: true },
  // Walking in with 15 on, a first run won 20 of 45 in it on Regular and 10 in her own on the same starts, and as often where it held 15 (2026-12-28; own.md).
  dor: { ...OWN, wears: 0, holds: 20, grows: 0, piles: true },
  "forty-legs": { ...OWN, most: 1, part: 4, leastMost: 5 },
};

export const kindOf = (game: Pick<Game, "content">): Kind => kindBy(game.content.deal);
/** By the shell's id; her own for none. */
export const kindBy = (shell: string | undefined): Kind => KINDS[shell as ShellId] ?? OWN;

/** What her shell holds as a fight begins, by what the fights she has won have made of it (things.ts `Carried`). */
export const holdsIn = (kind: Kind, run: Pick<RunState, "mech">): number => kind.holds + ((run.mech?.[MOULT] as { readonly grew?: number } | undefined)?.grew ?? 0);
/** How much more it holds for good once a fight of this kind is won. */
export const swellsBy = (kind: Kind, tier: string): number => (kind.swells === null ? 0 : tier === "normal" ? kind.swells.won : kind.swells.hard);

/** For whoever weighs her health (the players): how much of it 1 is worth to one who has so much less. */
export const dearIn = (game: Pick<Game, "content">): number => kindOf(game).part;
/** A number of health as it is in this shell: a part of it, and never nothing. */
export const partOf = (kind: Kind, n: number): number => Math.ceil(n / kind.part);
