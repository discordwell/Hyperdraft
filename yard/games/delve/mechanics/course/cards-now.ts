// What a card or a standing thing comes to as the fight stands, beside its own words: what Rise and the keepsakes add, the
// levels it is higher, what it has counted so far. The page has each where the card is pointed at (client/table.tsx,
// client/course.tsx), and the text has them of the hand and of what stands in the course's lines (tells.ts).

import type { CourseCardData, CourseOp, FoeKind } from "../types.ts";
import { levels } from "./who.ts";
import type { CourseView } from "./words.ts";

/** What Wren's Rise and the keepsakes add to a card that hits. */
export const riseAdds = (n: number): string => `Your Rise adds ${n} to each hit.`;
export const keepsakesAdd = (n: number): string => `Your keepsakes add ${n} to each hit.`;

/** Why a card's face says a higher tier than its own metal's: the keepsakes held (`faceTiers`). */
export const liftWords = (n: number): string => `Your keepsakes give it ${levels(n)}.`;
/** The levels a card came back higher, and those it keeps, till the fight ends. */
export const higherWords = (back: number, kept: number): readonly string[] => {
  const higher = (n: number): string => `${levels(n)} higher for the rest of this fight.`;
  return [...(back > 0 ? [`It came back ${higher(back)}`] : []), ...(kept > 0 ? [`It is ${higher(kept)}`] : [])];
};
/** What a honed card says of it. */
export const honedWords = (n: number): string => `Honed: it gains ${levels(n)} each time it activates, for the rest of this fight.`;

/** What of the fight those sentences read. */
type Dug = Pick<CourseView, "dug" | "loose" | "beyond" | "again" | "lost" | "wallsLost">;

/**
 * For a card that counts the ore dug this fight: how much that is so far (T7 r6 fixer, 2026-12-09,
 * looker-first-timer F4: nothing on the fight screen counted it; the seam's chip counts what is left in the seam). Null for any other.
 */
export function dugSoFar(c: Dug, data: CourseCardData | null): string | null {
  const count = data?.wall?.healthPer?.count ?? data?.ops.flatMap((op) => (op.op === "hitPer" ? [op.count] : []))[0];
  // A3 r1 (LN167 R5): Burst the Vein counts the ore dug beyond the seam's own, said so; the view gives it (`beyond`).
  if (count === "oreBeyond") return c.beyond === undefined ? null : `So far you have ${c.beyond === 0 ? "no" : c.beyond} ore beyond the seam's own in this fight.`;
  if (count !== "oreDug") return null;
  const n = c.dug + c.loose;
  return `So far you have dug or shaken loose ${n === 0 ? "no" : n} ore in this fight${c.again === undefined ? "" : `, which your cards count as ${n + c.again}`}.`;
}

/** For a card that mends and hits for what last turn took: how much that is now (Crust of Bread; 2026-12-22). Null for any other. */
export function lostSoFar(c: Dug, data: CourseCardData | null): string | null {
  if (data?.ops.some((op) => op.op === "mend") !== true) return null;
  const took = [...(c.lost > 0 ? [`${c.lost} from you`] : []), ...(c.wallsLost > 0 ? [`${c.wallsLost} from your walls`] : [])];
  return `Last turn took ${took.length === 0 ? "nothing" : took.join(" and ")}.`;
}

/** That none of the kind a card names is there: what its words say, and what the mark on its block says of it laid (client/course.tsx `idleWords`). */
export const NOBODY: Readonly<Record<FoeKind, { readonly words: string; readonly idle: string }>> = {
  lit: { words: "No foe is lit now.", idle: "No foe is lit when it activates, so it does nothing." },
  night: { words: "No night thing is here now.", idle: "No night thing is here when it activates, so it does nothing." },
  arrived: { words: "Every foe here now was here from the start.", idle: "Every foe here when it activates was here from the start, so it does nothing." },
};

/** What a spike that grows says of its number. */
export const spikeLine = (grows: number): string => `Its number grows by ${grows === 1 ? "one" : grows} each time it activates, with no limit.`;

/** What Light the Room does from beside the blocks. */
export const ROOM_LIFTS = "Each time you Work, it first raises the card on your first block. With three lights or more, it raises every card you lay.";
/** 2026-12-22: Glowworm Jar's number is the lights it is. */
export const jarLights = (n: number): string => `It counts as ${n === 1 ? "1 light" : `${n} lights`} now, and as one more for each foe that falls.`;
/** Whether a card reads the lights lit for the levels it gives, as Light the Room does. */
export const readsLights = (data: CourseCardData): boolean => data.kind === "spike" && data.ops.some((x: CourseOp) => x.op === "tierPer" && x.count === "light");

/** How many lights are lit, and what that does for her. */
export const lightsSaid = (n: number): string => `${n === 1 ? "1 light is lit" : `${n} lights are lit`}, so ${n > 0 ? "every foe is lit" : "a light you set lights every foe"}.`;

/**
 * The words of the light a Lamp Niche put in a wall (A4 r3, LN468): one of the lights lit while the wall stands, dark
 * while it lies flat, gone when it breaks.
 */
export const LAMP_WORDS = (name: string, flat: boolean): { readonly title: string; readonly line: string } => ({
  title: `${name} holds a light`,
  line: flat ? "A Lamp Niche put a light in it. It gives no light while the wall is down, and does again once the wall stands." : "A Lamp Niche put a light in it. While it stands it is one of the lights lit, so every foe is lit.",
});

/** What a Lamp Cairn says while a foe holds its light (2026-12-22, `Built.dark`). */
export const TAKEN_LIGHT = "A foe has its light. It burns again when that foe falls.";

/**
 * The walls a Ring Wall counts, every one but itself; with several there, how many each counts. Regression (a fresh player,
 * 2026-12-23): "One other wall stands" over two others read as a wrong count. It was one: a Ring Wall counts another as any
 * wall (2026-12-26, BRIEF 5.180).
 */
export const wallsCounted = (each: readonly number[]): string => {
  const all = [...new Set(each)], n = all[0]!;
  if (each.length > 1) return `Each Ring Wall counts ${all.map((k) => (k === 0 ? "no" : k === 1 ? "one" : k)).join(" or ")} other ${all.length === 1 && n === 1 ? "wall" : "walls"}`;
  return `${n === 0 ? "No" : n === 1 ? "One" : n} other ${n > 1 ? "walls stand" : "wall stands"}`;
};
/** What the Ring Walls standing give a card laid beside a wall. */
export const besideWalls = (gives: number | string, hitsNone: boolean): string => `a card you lay just left of a wall heals it ${gives}${hitsNone ? "" : `, and one just right of it makes that wall hit for ${gives}`}`;
/** Why that number has a least and a most in one Work. */
const RING_LEVEL = "Each Ring Wall gives while it stands, by the level it last activated at.";
/** How that number moves with the walls, for whoever has no page on which it moves with the row as laid. `fewer`: null with none to lose. `changes`: so do the Ring Walls in this Work. */
export const wallsMove = (fewer: string | null, more: string, changes: boolean): string =>
  `The number goes by the walls that stand as the card activates: ${fewer === null ? "" : `${fewer} with one fewer, `}${more} with one more.${changes ? ` ${RING_LEVEL}` : ""}`;

/**
 * Which weighing of one Work is told of a card that weighs the row more than once: the first in which it hits, else the first. Regression (a
 * player, 2026-12-28): with a Long Shift after it the last was told, the laid cards gone by then, "3 and 0, so it hits nobody", and it hit for 48.
 */
export const weighingTold = (had: readonly [number, number] | undefined, left: number, right: number): readonly [number, number] => (had === undefined || (had[0] !== had[1] && left === right) ? [left, right] : had);
/** The cards on each side of one that hits only as the middle card (Rocking Stone), and what comes of it. `size`: what it hits for as that. */
export const sidesSaid = (left: number, right: number, size = 0): string =>
  `${left === 0 ? "No card" : left === 1 ? "One card" : `${left} cards`} on its left, ${right === 0 ? "none" : right === 1 ? "one" : right} on its right. ${left === right ? `It is the middle card, so it hits every foe for ${size}.` : "It is not the middle card, so it hits nobody."}`;
