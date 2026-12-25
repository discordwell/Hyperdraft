// What is heard before a blow: the swing of it, the hammer drawn back, the snarl, laid so that it is over as the blow
// lands. The blows still to come say when that is (Timeline.pending), so a swing follows them wherever a step's timing
// goes; one with no time left to be swung from its start comes in on its way.

import type { BlockKind, HowDone } from "@yard/core";
import type { Delivered, TimedCue } from "../shared/timeline/cue.ts";
import { weightOf } from "../shared/theme/weight.ts";
import { cardBlow, foeBlow, isHeavy, swingOf } from "./blows.ts";
import type { Ask } from "./engine.ts";
import { SWINGS } from "./sounds/blows.ts";
import type { Doer } from "./sounds/blows.ts";

/** Two blows closer than this are one swing's, ms on the player's clock. */
const APART = 150;

export type Striker = {
  /** How this enemy, or the room, is about to strike, its kind and its role. */
  readonly how: (uid: number | "scene") => HowDone | null;
  readonly kind: (uid: number) => string | null;
  readonly role: (uid: number) => string;
  /** The card being played. */
  readonly card: string | null;
};

/** The blows a block still holds: how long after `from` each lands, on the replay's clock, and how much it deals. */
function blowsIn(block: BlockKind, from: Delivered, pending: readonly TimedCue[], toHim: boolean): { readonly at: number; readonly n: number }[] {
  const out: { at: number; n: number }[] = [];
  for (const { cue, at, seq } of pending) {
    if (seq <= from.seq) continue;
    if (cue.t === "block" && cue.block === block && cue.edge === "end") break;
    if (cue.t === "event" && cue.event.e === "hit" && (cue.event.attack || block === "sceneAct") && (cue.event.target.unit === "player") === toHim) out.push({ at: at - from.at, n: cue.event.amount });
  }
  return out;
}

/** The swings to lay as this cue is told: an enemy's as its act begins, the room's as it moves on him, his as the card leaves his hand. `rate`: how many times its own speed the replay runs at. */
export function swingsFor(d: Delivered, pending: readonly TimedCue[], rate: number, c: Striker): readonly Ask[] {
  if (d.snap) return [];
  const { cue } = d;
  const foe = cue.t === "block" && cue.block === "enemyAct" && cue.edge === "start" && typeof cue.actor === "number" ? cue.actor : null;
  const played = cue.t === "event" && cue.event.e === "cardMoved" && cue.event.from === "hand" && cue.event.to === "resolving";
  const room = cue.t === "block" && cue.block === "sceneAct" && cue.edge === "start";
  if (foe === null && !room && !played) return [];
  const how: Doer = room ? (c.how("scene") ?? "earth") : foe === null ? cardBlow(c.card) : foeBlow(c.how(foe));
  const by = foe === null ? null : weightOf(c.kind(foe) ?? "", c.role(foe));
  const out: Ask[] = [];
  let last = Number.NEGATIVE_INFINITY;
  for (const { at, n } of blowsIn(room ? "sceneAct" : foe === null ? "play" : "enemyAct", d, pending, !played)) {
    const lands = at / rate;
    if (lands - last < APART) continue;
    last = lands;
    const swing = swingOf(how, isHeavy(n, by)), peak = SWINGS[swing];
    // Before a shot everything holds its breath, the tune too.
    const still = swing === "cock" ? { duck: { db: -9, holdMs: Math.min(lands, peak) } } : {};
    out.push({ id: `swing.${swing}`, inMs: Math.max(0, lands - peak), into: Math.max(0, peak - lands), db: n < 8 ? -4 : 0, ...still });
    // A hammer is drawn back once, and one fuse is lit.
    if (swing === "cock" || swing === "fuse") break;
  }
  return out;
}
