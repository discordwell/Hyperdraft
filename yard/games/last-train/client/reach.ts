// How far a foe's picture reaches from where it stands. A figure stands by its feet, and they are seldom under the middle
// of its picture: a bull's lantern is all on one side of him, a dancer's lifted boot on the other.

import type { StageFigure } from "../../../packages/shell/src/game.ts";
import { gaitOf, paintedFacing } from "./rail/ride.ts";
import STANDS from "./rail/stands.json" with { type: "json" };
import { SIZES } from "./sizes.tsx";

const FEET = STANDS.feet as Readonly<Record<string, Readonly<Record<string, number>>>>;

const LOADS = STANDS.loads as Readonly<Record<string, number>>;
/** How far under a carriage's highest point one who stands on the middle of its load stands, as a share of its height; 0 for a bare flatcar. */
export const loadUnder = (art: string): number => LOADS[art] ?? 0;

const DECKS = STANDS.decks as Readonly<Record<string, number>>;
/** How high a carriage's boards lie over the rail, as a share of its length: a coach's are its roof. */
export const deckUp = (art: string): number => DECKS[art] ?? DECKS["car_empty"]!;

const WHEELS = STANDS.wheels as unknown as Readonly<Record<string, Readonly<Record<string, readonly (readonly number[])[]>>>>;
/** A round this large, as a share of the picture's height, is not a wheel: take_in.py took a pram's whole body for one. */
const NO_WHEEL = 0.22;

/** Where a machine's wheels stand in its picture in a pose, across, from the hindmost to the foremost; null where none were found. */
function wheelsAt(id: string, pose: string): readonly number[] | null {
  const box = SIZES[`char.${id}.${pose}`]?.box;
  const at = box === undefined ? [] : (WHEELS[id]?.[pose] ?? []).filter((w) => w[2]! < NO_WHEEL * (box[3] - box[1])).map((w) => w[0]!);
  if (at.length === 0) return null;
  return at.sort((a, b) => (paintedFacing(id, "idle") === "right" ? a - b : b - a));
}

/**
 * Where a machine's foot is in the picture it is struck in, as a share of the picture's width: its hind wheels stay where they
 * were, and what else of it comes down to the rail (a cowcatcher, one wheel of three) is not its foot. Null for any other.
 * Regression (a player's look, 2026-12-23): the Milk Train jumped 150 px back out of the page as it was struck.
 */
export function struckFoot(art: string, pose: string): number | null {
  const id = art.replace(/^enemy\//, "");
  if (pose !== "hit" || gaitOf(art) !== "wheels") return null;
  const [rest, struck, feet, size] = [wheelsAt(id, "idle"), wheelsAt(id, "hit"), FEET[id]?.["idle"], SIZES[`char.${id}.hit`]];
  if (rest === null || struck === null || feet === undefined || size === undefined) return null;
  return (feet + struck[0]! - rest[0]!) / size.w;
}

/** From its feet to its picture's sides at rest, in shares of its width. */
export type Reach = { readonly left: number; readonly right: number };

/**
 * How far behind its feet and before them a machine's last wheels stand at rest, in shares of its height; as far as a
 * machine's do whose wheels are drawn by hand (rail/gear.ts), for one that take_in.py found none on.
 */
export function wheelsOf(art: string): { readonly behind: number; readonly before: number } {
  const id = art.replace(/^enemy\//, "");
  const box = SIZES[`char.${id}.idle`]?.box;
  const at = wheelsAt(id, "idle");
  if (box === undefined || at === null) return { behind: 0.3, before: 0.3 };
  const from = (x: number) => Math.abs(x - FEET[id]!["idle"]!) / (box[3] - box[1]);
  return { behind: from(at[0]!), before: from(at.at(-1)!) };
}

/**
 * How far before its feet a foe's picture at work ends, in shares of its height at rest: what it strikes with is painted
 * there (the slag out of a ladle's lip), and may reach much further than it does at rest.
 */
export function worksTo(art: string): number {
  const id = art.replace(/^enemy\//, "");
  const [rest, work] = [SIZES[`char.${id}.idle`]?.box, SIZES[`char.${id}.attack`]?.box];
  const feet = FEET[id]?.["attack"] ?? FEET[id]?.["idle"];
  if (rest === undefined || work === undefined || feet === undefined) return 0;
  return (paintedFacing(art, "attack") === "right" ? work[2] - feet : feet - work[0]) / (rest[3] - rest[1]);
}

/** A foe's reach as the stage draws it where it `faces`; one with no picture stands on its middle. */
export function reachOf(art: string, faces: StageFigure["faces"]): Reach {
  const id = art.replace(/^enemy\//, "");
  const box = SIZES[`char.${id}.idle`]?.box;
  const feet = FEET[id]?.["idle"];
  if (box === undefined || feet === undefined) return { left: 0.5, right: 0.5 };
  const [before, behind] = [(feet - box[0]) / (box[2] - box[0]), (box[2] - feet) / (box[2] - box[0])];
  const painted = paintedFacing(art, "idle");
  return painted === null || painted === faces ? { left: before, right: behind } : { left: behind, right: before };
}

/** One on its rail: where its feet are and how large it is drawn, and the way it faces. */
export type OnRail = Pick<StageFigure, "art" | "faces"> & { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/**
 * How far one on its rail may run the way it faces before it meets the next one there. Where that one faces it, it stops
 * short by its picture at work. Regression (a stranger's look, 2026-12-24): each Slag Ladle rolled on as far as it had room at
 * rest, and poured over the wheels of the other.
 */
export function roomAhead(one: OnRail, others: readonly OnRail[]): number {
  const dir = one.faces === "right" ? 1 : -1;
  return Math.min(...others.flatMap((o) => {
    const far = dir * (o.x - one.x);
    if (far <= 0 || Math.abs(o.y - one.y) > 0.2 * one.h) return [];
    return [far - (o.faces === one.faces ? (o.w + one.w) / 2 : worksTo(one.art) * one.h + reachOf(o.art, o.faces)[o.faces] * o.w)];
  }));
}
