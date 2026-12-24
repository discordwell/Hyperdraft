// The door that wins a fight (2026-12-23, as asked): it gets more room than any other, and a boss's more than the rest.
// Both tell the same: it slams with the largest star there is, the room's lights dip and nothing moves; then he turns to the
// lens, his thumb up for a boss and for anybody else what the fight gave him to do (`wonAct`), the win is heard with it, the
// lamps come up one after another, and only then the page turns. A boss's slams deeper, the fight's music ends with it, it is quiet for longer, and his cell is carried off meanwhile.
//
// One rule, read by what is heard and how long it lasts (beats.tsx, audio.ts), by the page (table.tsx, fight.tsx) and by
// the room's lights (skin/last-lights.tsx). The front gate's fight tells its own end (mechanics/cage/gate.ts) and has none:
// there the door that shuts the Doorman in for good (unlocks.ts `HIS_STILL`) is the loudest and the stillest of all (2026-12-24, as
// asked), and only after it the door of SCP-3125's room opens.

import { CAGE } from "../mechanics/types.ts";
import { gameAt } from "./acts.ts";
import type { BeastSound } from "../audio/cues.ts";
import type { BeastObs } from "./shape.tsx";
import type { Won } from "./skin/acts.ts";
import { slamOf } from "./skin/foe-bodies.ts";

export type LastDoor = "plain" | "boss";

/** In ms at Normal: from the slam until he turns to his camera (a plain door's is its fall's own 400: it is still for 160 of them, then he runs home), and from there to the page's turn. */
export const LAST_DOOR: Readonly<Record<LastDoor, { readonly still: number; readonly won: number }>> = {
  plain: { still: 400, won: 1300 },
  boss: { still: 1500, won: 1300 },
};
/** From the end of the stillness: how long he does for the lens what he does for having won (`wonAct`), a boss's with his thumb up, and when he is there with it, which is when the win is heard and the first lamp comes up. */
export const THUMB_MS = 1300, THUMB_AT = 220;

/** The shortest his camera is off, on the page's clock: shorter is a flicker. */
export const OFF_LEAST = 120;
/**
 * SCP-1471's fall (2026-12-24, asked for so): it is only there while he films. For a third of that stillness his camera is
 * off, and in that time the shut cage is empty (filming.tsx). It goes off once the last of the slam is over: the price's star
 * is gone, the hand is down and the bars are counted, so nothing else moves with it. `off` and `on`, in ms at Normal from the slam, for a stillness of `still`.
 */
export function offAir(still: number): { readonly off: number; readonly on: number } {
  const dark = Math.max(still / 3, OFF_LEAST), off = 0.75 * (still - dark);
  return { off, on: off + dark };
}

/** Which kind the door is that wins the fight on this observation; null for the front gate's fight, and off a fight. */
export function lastDoor(o: BeastObs | null | undefined): LastDoor | null {
  if (o?.screen.view !== "encounter") return null;
  if ((o.screen.mech?.[CAGE] as { readonly gate?: unknown } | undefined)?.gate !== undefined) return null;
  const enemies = gameAt(o).content.enemies as Readonly<Record<string, { readonly role: string } | undefined>>;
  return [...o.screen.enemies, ...(o.screen.caged ?? [])].some((e) => enemies[e.enemy]?.role === "boss") ? "boss" : "plain";
}

/** So little of his health left that he wipes his brow. */
const HURT = 0.4;
/**
 * What he does into the lens as he has won, by what the fight was (2026-12-23, as asked): his thumb is up for a boss and for
 * nothing else. `last`: which door won it; `o`: the page of what it paid. Badly hurt, he wipes his brow; one thing shut in,
 * he shows how tall it was; many, by more than one door, he counts on his fingers; a full cell, he points at; else he
 * leans on the cage.
 */
export function wonAct(last: LastDoor | null, o: Pick<BeastObs, "run" | "paid"> | null): Won {
  if (last === "boss") return "won_thumb";
  if (o === null) return "won_leans";
  if (o.run.hp <= HURT * o.run.maxHp) return "won_wipes";
  const cells = (o.paid?.cells ?? []).map((c) => c.heads);
  const all = cells.reduce((a, b) => a + b, 0);
  if (all === 1) return "won_tall";
  if (all >= 3 && cells.length > 1) return all === 3 ? "won_3" : all === 4 ? "won_4" : "won_5";
  return all >= 3 ? "won_there" : "won_leans";
}

/**
 * What is heard of it as it is seen (skin/motions.ts), ms after he turns to the lens: his arm on the rail, his finger's two
 * jabs, his cloth, his soles after the hop. A boss's thumb is heard as the win alone.
 */
export const WON_SOUND: Readonly<Record<Won, { readonly sound: BeastSound; readonly after: number } | null>> = {
  won_thumb: null, won_leans: { sound: "won.rail", after: 420 }, won_there: { sound: "won.jabs", after: 260 }, won_wipes: { sound: "won.wipes", after: 210 },
  won_tall: { sound: "won.lands", after: 430 }, won_3: { sound: "won.lands", after: 430 }, won_4: { sound: "won.lands", after: 430 }, won_5: { sound: "won.lands", after: 430 },
};

/** How big the slam is of a door that shuts in `heads` (skin/foe-bodies.ts `slamOf`): one that wins is never a small one. */
export const slamFor = (last: LastDoor | null, heads: number): number => (last === "boss" ? 1 : Math.max(last === null ? 0 : 0.5, slamOf(heads)));
