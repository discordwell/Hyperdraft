// What a drawing of the enemy ships and their wrecks is told, sixty times a second. Places are in CSS pixels of the
// canvas, which lies over the shots and under her arms. Numbers, rings and lines are the board's.

import type { People } from "../peoples.ts";
import type { Blow, Shield, Touch, Whose } from "../../ship-painted/shield.ts";
import type { Spot } from "./arms-types.ts";

/** One ship, or the piece of one that is left. */
export type Hull = {
  readonly id: string;
  /** The foe's id in `content/foes`: the painting is `foe/<kind>`. */
  readonly kind: string;
  /** What is left of it once it broke. */
  readonly wreck: boolean;
  /** Its middle, already on its way with weight in it, and how large it is: it fills a circle of this radius. */
  readonly at: Spot;
  readonly r: number;
  /** How it leans, in radians, from the way it moves. */
  readonly lean: number;
  /** Its number stands here, about 0.7 of `r` wide: keep it quiet behind that. */
  readonly number: Spot;
  /** Share of its hull that is gone, 0 to 1. */
  readonly hurt: number;
  /** How far it is gripped, 0 not at all to 1 caught: it struggles, then buckles. */
  readonly gripped: number;
  /** The palms on it. */
  readonly hands: readonly Spot[];
  /** Where its next shot goes; null: it does not fire this turn. */
  readonly aims: Spot | null;
  /** A blow just now, 1 falling to 0. */
  readonly shake: number;
  /** Pointed at, 0 to 1. */
  readonly lit: number;
  /** The Tether only: the ship it holds (its id; null: it runs off the picture), where it is made fast to her, how many lengths are still out and how many there were. */
  readonly rope?: { readonly from: string | null; readonly to: Spot; readonly left: number; readonly of: number };
  /** How far on it is with what it does, 0 to 1, where that is seen on it. Which is which: shows.ts. */
  readonly how?: number;
  /** The places on its picture that show a state (`marks` in `art/index.json`), each from 0 dark or empty to 1. */
  readonly marks?: readonly number[];
  /** How plainly it is seen, 0 to 1: a thing that drifts off fades, and so does what is not being talked about. */
  readonly alpha: number;
};
/** Something they fired and did not get in with yet: the way it points (an angle, y down), half how long it is, whose it is. */
export type Slug = { readonly at: Spot; readonly way: number; readonly long: number; readonly by: People; readonly alpha: number };
export type Hulls = {
  /** `slugs`: what they fired that hangs in her shield, or is in a hand of hers. */
  draw(hulls: readonly Hull[], now: number, calm: boolean, slugs?: readonly Slug[]): void;
  /** It fires at a place. `skin`: where that comes to her shield; from there it crawls. `lasts`: seconds until it is where it goes. */
  fires(id: string, at: Spot, n: number, skin?: Spot | null, lasts?: number): void;
  /** Its shield goes out in `after` seconds, because it is about to break. */
  falls?(id: string, after: number): void;
  /** It breaks; the piece that is `wreck` in the next `draw` is one of its own. Null: nothing is left. */
  breaks(id: string, wreck: string | null): void;
  /** Something comes to its shield from there in `after` seconds, or rubs along it: hard, 0 to 1, and whose it is. Whether it has a shield that can show it. */
  struck?(id: string, from: Spot, what: Blow["what"], by: Whose, hard: number, after: number): boolean;
  /** What they fired and what crawls through her shield now. */
  slugs?(): readonly (Touch & { readonly by: Whose })[];
  /** The shields they have in the last picture. They are drawn over her arms, so that a hand in one is seen through it. */
  shields?(): readonly Shield[];
  /** Where it fires from, in the last picture; null: it has not been drawn. */
  gun(id: string): Spot | null;
  /** Whether the picture of this kind is there, so that a ship of it is seen. Without this, it is taken to be. */
  there?(kind: string): boolean;
  size(w: number, h: number, dpr: number): void;
  dispose(): void;
};
export type MakeHulls = (canvas: HTMLCanvasElement) => Hulls;
