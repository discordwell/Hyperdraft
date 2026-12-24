// What is done at the flattened cottage and at the old camp, seen and heard together (2026-12-23, as asked: the tin is
// pulled out, shaken and opens, and coins fly, or stones fall on her foot; 2026-12-24: "She takes the thing or gives it (one
// short movement, one sound), then the hook is empty and the number flies from it, then the page says what is next"). The
// rules have settled it as the choice is pressed: this tells it, on the step's own replay, so it goes at the player's speed
// and one press goes past it; the page after comes with the last of it, and what it gave or cost is counted then. ms at
// Normal, from the press. What draws it: place-moves.tsx.
// Since 2026-12-24 the tinker's cups go the same way: her coins in his bowl, the stone under a cup, the cups round each other, hers lifted.

import type { Beat, Block, Cue, MotionLevel } from "../../../packages/shell/src/game.ts";
import { isBlock } from "../../../packages/shell/src/game.ts";
import type { DelveSound } from "../audio/cues.ts";
import type { EventPage } from "./event.ts";
import type { DelveEvent, DelveObs } from "./shape.tsx";
import { coinsHeard, goldPaid } from "./stall-times.ts";

/** What a choice came to at the cottage: the anvil out of the stones, the tin opened, or the heap down on her foot. */
export type Heap = "anvil" | "tin" | "stones";
/** And at the camp: the pan off its hook, or a night in the bedroll, slept through or bitten. */
export type Camp = "pan" | "slept" | "bitten";
/** And at the tinker's rug: the stone lay under her cup, or under the other. */
export type Cups = "found" | "missed";
export type Dug = Heap | Camp | Cups;
export const atCups = (dug: Dug): dug is Cups => dug === "found" || dug === "missed";
export const atCamp = (dug: Dug): dug is Camp => dug === "pan" || dug === "slept" || dug === "bitten";

/** Both ends of the gamble go the same way until the third shake: nothing before it tells which it is. */
const BED = { by: 260, lies: 470, ends: 800 } as const;
const TIN = { by: 400, takes: 500, up: 760, shakes: [860, 1000, 1140] } as const;
/** The stone goes under one of the cups, they change places three times, and hers is lifted: until then both ends go the same way, but for the cup the stone went under. */
const RUG = { hides: [150, 420], swaps: [450, 660, 870], swap: 200, lifts: 1110, ends: 1270 } as const;
export const DUG = {
  /** She is by the heap; each blow throws stones off it, and with the last the anvil stands free. */
  anvil: { by: 380, blows: [640, 900, 1180], ends: 1180 },
  /** She has it out, holds it up, shakes it, and sets it down; its lid goes back. */
  tin: { ...TIN, sets: 1260, down: 1430, ends: 1560 },
  /** The heap over her begins to go at the third shake, and the stone that hits her foot lands. */
  stones: { ...TIN, slides: 1140, ends: 1500 },
  /** She is at the hook, has the pan off it, and has it down before her. */
  pan: { by: 260, takes: 420, ends: 640 },
  /** She is by the bedroll, and lies in it as it gets dark; what the night was comes with the light, and nothing before tells which. */
  slept: BED,
  bitten: BED,
  /** As the page after comes the stone is seen, or that none is there; her cup is laid by, and then the other is lifted off it and laid by too (2026-12-24, as asked: "at most about 1.6 s at Normal"). */
  found: { ...RUG, laid: 1440 },
  missed: { ...RUG, other: 1330, turns: 1450, laid: 1600 },
} as const;
/** What it takes of her is felt so long after the page that says so comes: the blow that ends the digging has rung out, and a stone is on her foot at once. */
export const COSTS: Readonly<Record<Dug, number>> = { anvil: 140, tin: 0, stones: 0, pan: 0, slept: 0, bitten: 0, found: 0, missed: 0 };
/** How long she stays with what came of it, and how long she takes to go. */
export const STAYS = { ms: 700, goes: 240 } as const;
/** How long of the page after she is out there: a night is over with it. */
export const staysAt = (dug: Dug): number => (dug === "slept" || dug === "bitten" ? 0 : STAYS.ms);
/** Whether it is worth gold, or may be, which flies out of it into her purse (won.tsx). */
export const paysOut = (dug: Dug | null): boolean => dug === "tin" || dug === "pan" || dug === "found";

/** Whether the step from one page to the next took a choice at an event. */
export const choseAt = (before: EventPage | undefined, after: EventPage | undefined): boolean => before?.chose === null && after !== undefined && after.chose !== null;

/** What the step from one page to the next came to at the cottage, the camp or the tinker's rug, or null for any other step. */
export function dugBy(before: EventPage | undefined, after: EventPage | undefined): Dug | null {
  if ((before?.id !== "cottage" && before?.id !== "camp" && before?.id !== "cups") || before.chose !== null || after === undefined || after.chose === null) return null;
  if (before.id === "cups") return after.said === null ? "found" : "missed";
  const gave = after.gave[0]?.k;
  if (before.id === "camp") return gave === "gold" ? "pan" : after.said === null ? "slept" : "bitten";
  return gave === "raise" ? "anvil" : gave === "gold" ? "tin" : "stones";
}

const heard = (sound: DelveSound, after: number, gain = 0, rate = 1): Beat => ({ beat: "sound", sound, after, ...(gain === 0 ? {} : { gain }), ...(rate === 1 ? {} : { rate }) });

function sounds(dug: Dug, paid: number): readonly Beat[] {
  if (atCups(dug)) {
    const { hides, swaps, lifts } = DUG[dug], { laid } = DUG[dug];
    const second = dug === "missed" ? [heard("stall.lift", DUG.missed.other, -4, 0.9)] : [];
    return [...coinsHeard(paid), heard("stall.slot", hides[1], -4, 1.2), ...swaps.map((at, i) => heard("move.drag", at, -5, 1.25 + 0.1 * i)), heard("stall.lift", lifts), ...second, heard("stall.slot", laid, -5)];
  }
  if (dug === "pan") return [heard("fire.metal", DUG.pan.takes, -5, 1.2)];
  if (dug === "slept" || dug === "bitten") return [heard("night.bed", BED.lies)];
  if (dug === "anvil") {
    const { blows } = DUG.anvil;
    return blows.flatMap((at, i) => [heard("swing.pick", at - 130, -4), heard("course.dug", at, i === 2 ? 0 : -3, 1 + 0.06 * i), ...(i === 2 ? [heard("fire.metal", at, 0, 0.82)] : [])]);
  }
  const { takes, shakes } = DUG[dug];
  return [
    heard("move.drag", takes, -2),
    ...shakes.map((at, i) => heard("stall.coin", at, -2, 0.8 + 0.07 * i)),
    ...(dug === "tin" ? [heard("stall.slot", DUG.tin.down)] : [heard("move.dig", DUG.stones.slides, -1), heard("body.stone", DUG.stones.ends - 130, -4), heard("body.stone", DUG.stones.ends)]),
  ];
}

const flat = (x: DelveEvent | Block<DelveEvent>): readonly DelveEvent[] => (isBlock(x) ? x.children.flatMap(flat) : [x]);

/**
 * The beats a cue of such a step begins with, over its own: the whole of what is done as its block starts, and the page
 * after with the first thing it tells. Null for any other cue, and where nothing moves.
 */
export function dugBeats(cue: Cue<DelveEvent>, at: { readonly obs: DelveObs | null; readonly before?: DelveObs | null }, level: MotionLevel | undefined): readonly Beat[] | null {
  if (level === undefined || level === "off" || cue.t === "panel") return null;
  const dug = dugBy(at.before?.event, at.obs?.event);
  if (dug === null) return null;
  if (cue.t === "block") return cue.edge === "start" && cue.within.length === 0 ? [{ beat: "pace", rate: 1, press: "ends" }, { beat: "hold", ms: DUG[dug].ends }, ...sounds(dug, goldPaid(at.before?.event, at.obs?.event))] : null;
  const first = cue.within[0] === undefined ? cue.event : flat(cue.within[0])[0];
  return cue.event === first ? [{ beat: "pace", rate: 1 }, { beat: "cut" }] : null;
}
