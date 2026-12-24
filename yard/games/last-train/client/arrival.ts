// How the one a fight is about comes into it: an act's boss from behind, his name on a station board that goes by with the
// land (board.tsx), and only then his line and the hand; a hard fight's foe as any other, with a smaller board by the way.
// One table of times for the page, the stage (rail/arrival.ts) and the replay, which waits for him (views.tsx `waits`).
//
// A boss's wheels are heard a joint of the rail after the fight's page has come, out of step with hers for four of their
// turns, and in step as he stands beside her (audio/roll.ts `FALLS_IN`): `beside` is that moment.

import { BEAT, FALLS_IN } from "../audio/roll.ts";
import type { EncounterView } from "../../../packages/core/src/index.ts";
import { standsOf } from "../content/keys.ts";
import type { Settings } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { Model } from "./shape.tsx";
import { ART } from "./shape.tsx";
import { goesUnder, inMoon, runsBeside } from "./layout.tsx";
import { afloat, rigOf } from "./rail/ride.ts";
import { BOSSES, HARD } from "./said.ts";

/**
 * So long before his wheels fall in with hers he is as good as in his place: what he says and his plates come then, and he
 * settles into step under them. What casts a train as it comes stands level by then, and only folds its arm in. Regression
 * (films, 2026-12-24): he had drawn level, called, said his line and stood there for 1.7 s before the hand was dealt.
 */
export const SETTLES_MS = 250;
/** From this share of its way to its line on, what casts a train as it comes is on the page, and casts: once the board has gone by. */
export const CASTS_FROM = 0.545;

/** What comes: a train on its own rails, one that goes by from its engine to its last carriage, one that casts its own train under hers as it comes, a town on wheels, a rider, a boat, a wagon on the road, or the moon and he who walks into it (rail/lamp.ts); and any foe of a hard fight. */
export type Comer = "train" | "overtakes" | "casts" | "town" | "rides" | "boat" | "wagon" | "rises" | "hard";

/** Ms from the fight's page on. */
export type Coming = {
  readonly how: Comer;
  /** He stands beside her, in step; 0 for one who does as any foe does. */
  readonly beside: number;
  /** The hand is dealt so long after his line and his plates come (`SETTLES_MS`). */
  readonly holds: number;
  /** The board: when it comes onto the page, for how long it is on it, and how long after it came its flaps turn to his name; null: they have. With the motion off it stands beside him. Null: none. */
  readonly board: { readonly from: number; readonly ms: number; readonly turns: number | null; readonly stands: boolean } | null;
};

/**
 * The board has gone by before he comes in from behind (rail/arrival.ts `SEEN`): heard, named, seen, one after another.
 * Regression (films, 2026-12-23): it went over his face just as he drew up, in every act, and on a phone over all of him.
 */
const FULL = { beside: Math.round((1 + FALLS_IN) * BEAT * 1000), holds: 230, board: { from: 0, ms: 2200, turns: 260, stands: false } } as const;
/** Two joints sooner: his wheels are not yet in step, and nobody waits for them at this pace. */
const FAST = { beside: Math.round((FALLS_IN - 1) * BEAT * 1000), holds: 250, board: { from: 0, ms: 1350, turns: 100, stands: false } } as const;
/** One who came this evening already: all of it in less than a second and a half, and nobody has to be told his name. */
const AGAIN = { beside: 900, holds: 250, board: null } as const;
/** With the motion off he stands there and the hand is dealt, his name on a board beside him, which is gone as his line comes. */
const OFF = { beside: 0, holds: 0, board: { from: 0, ms: 900, turns: null, stands: true } } as const;
/** A hard fight waits for nothing: its board goes by while the hand is dealt. */
const BY = { beside: 0, holds: 0, board: { from: 150, ms: 2300, turns: 480, stands: false } } as const;

const HOWS = { engine: "train", town: "town", horse: "rides", model: "train" } as const;

/** One evening: he who came longer ago than this comes as he did the first time. */
const EVENING_MS = 12 * 3600_000;
const KEY = "last-train.came";

/** When each came last, by his fight's id, kept on this device; and the fight he is coming into now, and whether he had come before it. */
let came: Record<string, number> | null = null;
const now = new Map<string, { readonly fight: string; readonly again: boolean }>();

function kept(): Record<string, number> {
  if (came !== null) return came;
  try {
    const had: unknown = JSON.parse(globalThis.localStorage?.getItem(KEY) ?? "{}");
    came = Object.fromEntries(Object.entries(had as object).filter((e): e is [string, number] => typeof e[1] === "number"));
  } catch {
    came = {};
  }
  return came;
}

/** Whether he of the fight `caseId` came this evening already, before the fight `fight`. */
export function cameLately(caseId: string, fight: string, at = Date.now()): boolean {
  const own = now.get(caseId);
  if (own?.fight === fight) return own.again;
  const last = kept()[caseId];
  return last !== undefined && at - last >= 0 && at - last < EVENING_MS;
}

/** He is seen to come into the fight `fight`. `keeps`: this page is a run of the player's, so the device keeps it. */
export function comesNow(caseId: string, fight: string, keeps: boolean, at = Date.now()): void {
  if (now.get(caseId)?.fight === fight) return;
  now.set(caseId, { fight, again: cameLately(caseId, fight, at) });
  came = { ...kept(), [caseId]: at };
  if (!keeps) return;
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(came));
  } catch {
    // A device that keeps nothing has him come as the first time after a reload.
  }
}

/** The fight on the page, told from every other of this page's. */
export const fightOf = (m: Pick<Model, "shell">, day: number): string => `${m.shell.session}:${day}`;

/** How a fight's foe comes; null for a fight whose foes only come. */
export function comingOf(enc: Pick<EncounterView, "case" | "enemies">, settings: Pick<Settings, "motion" | "speed">, again: boolean): Coming | null {
  const caseId = enc.case.id as string;
  if (HARD.has(caseId)) {
    const off = levelOf(settings.motion) === "off";
    return { how: "hard", ...BY, ...(off ? { board: { ...OFF.board, ms: BY.board.ms } } : {}) };
  }
  const boss = enc.enemies[0];
  if (!BOSSES.has(caseId) || boss === undefined) return null;
  const art = ART.foe(String(boss.enemy));
  const kind = String(boss.enemy);
  const how = inMoon(kind) ? "rises" : runsBeside(kind) ? "overtakes" : afloat(art) ? "boat" : goesUnder(kind) ? "casts" : rigOf(art) === null && standsOf(kind)?.on === "road" ? "wagon" : HOWS[rigOf(art) ?? "engine"];
  if (levelOf(settings.motion) === "off") return { how, ...OFF };
  if (settings.speed === "instant") return { how, ...OFF };
  return { how, ...(again ? AGAIN : settings.speed === "normal" ? FULL : FAST) };
}

/** The same, for the fight a page draws; null on one UNDO went back to, where he stands already. */
export function comingIn(m: Pick<Model, "shell">, enc: Pick<EncounterView, "case" | "enemies">, day: number): Coming | null {
  if (m.shell.back === true) return null;
  return comingOf(enc, m.shell.settings, cameLately(enc.case.id as string, fightOf(m, day)));
}

/** How long the Devil takes from the saddle he is thrown out of to his feet (beats.tsx, rail/falls.ts). */
export const UP_AGAIN_MS = 850;
