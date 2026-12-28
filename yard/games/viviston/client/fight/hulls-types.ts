// What a drawing of the enemy ships and their wrecks is told, sixty times a second. Places are in CSS pixels of the
// canvas, which lies over the shots and under her arms. Numbers, rings and lines are the board's.

import type { Painting } from "../../look/softly.ts";
import type { Blow, Shield, Whose } from "../../ship-painted/shield.ts";
import type { Spot } from "./arms-types.ts";
import type { Way } from "./blows.ts";
import type { Doing } from "./strikes.ts";
import type { Taking } from "./takes.ts";

/** One ship, or the piece of one that is left. */
export type Hull = {
  /** It comes back for the Court, in the Court's white, with its own shape (Appeal; asked for so, 2026-12-26). */
  readonly white?: true;
  readonly id: string;
  /** The foe's id in `content/foes`: the painting is `foe/<kind>`. */
  readonly kind: string;
  /** What is left of it once it broke. */
  readonly wreck: boolean;
  /** That was sawn through: which half of it this is, and what it was cut off, if that is known. */
  readonly sawn?: { readonly side: 1 | 2; readonly off: string | null };
  /** Its middle, already on its way with weight in it, and how large it is: it fills a circle of this radius. */
  readonly at: Spot;
  readonly r: number;
  /** How it leans, in radians, from the way it moves. */
  readonly lean: number;
  /** A boss on its way in: how far it still is from its place, 1 out of the picture to 0. */
  readonly far?: number;
  /** It is a great one held before a rib: its middle is over this x of the page, wherever that rib is, and it lies level across her. */
  readonly spans?: number;
  /** It blocks for her, in the row over her back: there it lies nearly level (asked for so, 2026-12-23). */
  readonly rowed?: boolean;
  /** It has torn itself loose and stands open over her until it strikes, 0 or 1. */
  readonly gapes?: number;
  /** As it comes: how far it leans over her, 0 to 1, and how wide it stands open. */
  readonly rears?: { readonly near: number; readonly open: number } | null;
  /** Its number stands here, about 0.7 of `r` wide: keep it quiet behind that. */
  readonly number: Spot;
  /** So far right of its middle its fires may be seen: there the numbers of the next one begin. Infinity: nothing is there. */
  readonly free?: number;
  /** Share of its hull that is gone, 0 to 1. */
  readonly hurt: number;
  /** How far it is gripped, 0 not at all to 1 caught: it struggles, then buckles. */
  readonly gripped: number;
  /** How far it is pressed together just now, about 0 to 1: thinner across and a little longer, and all that is on it with it. A little below 0 as it springs back. */
  readonly squeezed?: number;
  /** The palms on it. */
  readonly hands: readonly Spot[];
  /** What it strikes next; null: it does not strike this turn. */
  readonly aims: Spot | null;
  /** A blow just now, 1 falling to 0. */
  readonly shake: number;
  /** Pointed at, 0 to 1. */
  readonly lit: number;
  /** The Tether only: the ship it holds (its id; null: it runs off the picture), where it is made fast to her, how many lengths are still out and how many there were. */
  readonly rope?: { readonly from: string | null; readonly to: Spot; readonly left: number; readonly of: number; /** Of the Capstan's chain: how long a length is on the page, whether her hands hold it, and whether another goes in as this turn ends. */ readonly one?: number; readonly held?: boolean; readonly goes?: boolean };
  /** How far on it is with what it does, 0 to 1, where that is seen on it. Which is which: shows.ts. */
  readonly how?: number;
  /** The places on its picture that show a state (`marks` in `art/index.json`), each from 0 dark or empty to 1. */
  readonly marks?: readonly number[];
  /** The blow it strikes just now. */
  readonly blow?: Doing | null;
  /** Of one of the Court: where each of its loose pieces is, as the board says: 0 it hangs, 1 it is at its place, less than 1 on the way there, 2 at its second place (look/stone.ts; asked for so, 2026-12-24). */
  readonly down?: readonly number[];
  /** Seconds since each moment at which a piece of it came down, less than 0 before that: with the blows of others for which it gave the order, all of them, or only that `piece` (asked for so, 2026-12-24). */
  readonly orders?: readonly { readonly t: number; readonly piece?: number }[];
  /** What it takes something with, on its way there and back. */
  readonly takes?: Taking | null;
  /** It strikes a hand of hers aside: at which place, and since when, s. */
  readonly knocks?: { readonly to: Spot; readonly t: number } | null;
  /** It has something of ours, or a hand of hers. */
  readonly has?: boolean;
  /** The last thing of ours it took, for a ship that is painted with it: how it is drawn round its middle, in points of the page, as large as it hangs at her ribs; `wreck`: it is what is left of a ship of that kind. */
  readonly load?: { readonly wreck: string | null; /** It lies in there already, and does not come to it now. */ readonly lies: boolean; draw(g: CanvasRenderingContext2D): void } | null;
  /** Only its outline: where it will stand as it strikes. */
  readonly ghost?: boolean;
  /** It comes later (asked for so, 2026-12-23). `dark`: 1 it is an outline without a light but the point of its engine, 0 it is here; `as`: what its outline is called. `plate`: it lies plate to plate with the others that have that, 1 without a gap to 0. */
  readonly late?: { readonly dark: number; readonly as: string; readonly plate?: number };
  /** What is left of it goes down into her there, through the open doors of her back: how far it has, 0 to 1 (asked for so, 2026-12-24). */
  /** A loose wreck on its way into the hollow of a ship: how far it is, 0 to 1, and how long it is in there (asked for so, 2026-12-24). */
  readonly nests?: { readonly way: number; readonly long: number };
  readonly into?: { readonly at: Spot; readonly wide: number; readonly high: number; readonly way: number };
  /** How plainly it is seen, 0 to 1: a thing that drifts off fades, and so does what is not being talked about. */
  readonly alpha: number;
};
/** A ship by itself, as it hangs there now: its picture, the middle of it and its engines (left, middle, how high) in the picture's dots, and where that middle is, how it is turned and how large one dot is on the page. */
export type Portrait = { readonly im: HTMLCanvasElement; readonly mid: readonly [number, number]; readonly at: Spot; readonly turn: number; readonly k: number; readonly fires: readonly (readonly [number, number, number])[] };
export type Hulls = {
  /** That one, for whoever goes on drawing it when the fight is over. Null: it is not there, or the board draws it. */
  portrait?(id: string): Portrait | null;
  draw(hulls: readonly Hull[], now: number, calm: boolean): void;
  /** Its shield goes out in `after` seconds, because it is about to break. */
  falls?(id: string, after: number): void;
  /** It breaks; the piece that is `wreck` in the next `draw` is one of its own. Null: nothing is left. Seconds until its hull tears, where it is, and those that a hand then takes to bring that piece down; `off`: where the middle of that piece is as it tears, from the middle of the ship; `comes`: so far down it has come by then in the hands on it, `since` it gave; undefined: it is in pieces at once. */
  breaks(id: string, wreck: string | null): { readonly tears: number; readonly hauls: number; readonly off: Spot; readonly comes?: (since: number) => number } | undefined;
  /** It goes off, where it is in the last picture, and nothing of it is left. Whether that is seen: the board has a light of its own for it otherwise. */
  goesOff?(id: string): boolean;
  /** Something comes to its shield from there in `after` seconds, or rubs along it: hard, 0 to 1, and whose it is. Whether it has a shield that can show it. */
  struck?(id: string, from: Spot, what: Blow["what"], by: Whose, hard: number, after: number): boolean;
  /** The shields they have in the last picture. They are drawn over her arms, so that a hand in one is seen through it. */
  shields?(): readonly Shield[];
  /** Of one of the Court: its body, which lies level, from the middle of the ship: from where to where it goes, how high its middle is, half as thick as it is, and its hollows for hands. Null: it has none, or has not been drawn (asked for so, 2026-12-24). */
  block?(id: string): { readonly left: number; readonly right: number; readonly y: number; readonly thick: number; readonly hollows: readonly Spot[] } | null;
  /** Of one of the Court, in radii from its middle: how far it goes up with what hangs over it; how far to the left beside its number and its blow, which are not to stand on stone; and `over`, beside its number alone, where what this turn leaves of it stands as well; `brow`: how far up its stone goes over its middle, where its pull is written. Null: it is no such ship (asked for so, 2026-12-24). */
  frame?(kind: string): { readonly top: number; readonly left: number; readonly over: number; readonly brow: number } | null;
  /** Of one of the Court: how heavy a loose piece of a ship of this kind is, 0 to 1; undefined: it has none (look/stone.ts; asked for so, 2026-12-24). */
  heft?(kind: string, piece?: number): number | undefined;
  /** And how such a piece goes, in seconds: `slides`, so long level to its place, else it falls; `rises`, so long after it came down it goes up again, else it stays there. */
  ways?(kind: string, piece?: number): { readonly slides?: number; readonly rises?: number };
  /** The pieces that came down since this was last asked, where the board says where they stand (`down`); and those that set out to slide there, in how many seconds they will be. */
  landed?(): readonly { readonly id: string; readonly piece: number; readonly in?: number }[];
  /** Its bow, or where else its weapon is made fast, in the last picture; null: it has not been drawn. */
  gun(id: string): Spot | null;
  /** Where its fruit hangs from, in the last picture, by its places; empty: it bears none, or has not been drawn. */
  bears?(id: string): readonly Spot[];
  /** The middle of what stands in its hollow, or would, in the last picture; null: it has none, or has not been drawn. */
  hollow?(id: string, wreck: string): (Spot & { /** How long that wreck is in there. */ readonly long: number }) | null;
  /** How far its plates go from a place on it, that way on the page, as it hangs when it does not lean; `from`: from the middle of the ship. Null: it has not been drawn, or is not known so well. */
  plates?(id: string, from: Spot, way: number): number | null;
  /** How far a place of the page is from what is painted of this ship in the last picture; not above nought: on it. Null: it has not been drawn. */
  off?(id: string, at: Spot): number | null;
  /** The middle of each of its panes in the last picture, row by row from the bow, how far it goes up and down from there, and to its sides; empty: it has none, or has not been drawn. Which of them are whole, cracked or gone is said by `marks`: 1, 0.5, 0. */
  panes?(id: string): readonly (Spot & { readonly r: number; readonly wide: number })[];
  /** Where it lies in the last picture, from bow to stern, if no sign of its own is to lie on it. */
  along?(id: string): readonly Spot[];
  /** The painted ship of this kind, for its shadow; null: there is none. */
  outline?(kind: string): Painting | null;
  /** Draws what this ship strikes a hand aside with, over that hand; false: the board does. */
  shoots?(id: string, over: CanvasRenderingContext2D): boolean;
  /** What of a ship that strikes lies before the hand it has between its blades, drawn over that hand. */
  before?(id: string, over: CanvasRenderingContext2D): void;
  /** Whether a ship of this kind is no more than a spar there; `along`: from its middle to its bow, in radii of the ship. */
  slim?(kind: string, along: number): boolean;
  /** Whether a ship of this kind is one high wall of glass, or a block with hollows for her hands: a hand on it reaches up before that, and its arm lies before it as well (asked for so, 2026-12-24). */
  tall?(kind: string): boolean;
  /** How a kind moves that is painted striking; null: its weapon is drawn by the board. */
  way?(kind: string): Way | null;
  /** A ship that strikes lies over that place in the last picture, or one is out beside which nothing is read; `but`: whoever has its hand on that one, it stays. */
  hides?(at: Spot, but: string | null): boolean;
  /** The lower edge, from left to right, of what is left of a great one that comes down on her as it ends: there her hands push it off her. */
  shoves?(): readonly Spot[];
  /** Takes away from this canvas all that lies where a great one is that has come down over her. */
  covers?(c: CanvasRenderingContext2D): number;
  /** Whether the picture of this kind is there, so that a ship of it is seen. Without this, it is taken to be. */
  there?(kind: string): boolean;
  /** Where on its plates hands of hers can push against it, while it has her under it; empty: it has not. */
  pushed?(id: string): readonly Spot[];
  /** So large that it stands half out of the picture: what is said of it stands together at its bow. */
  great?(kind: string): boolean;
  /** How long its picture is, in radii of the ship. Without this, as long as the plain one. */
  long?(kind: string): number;
  /** Whether it lies level whatever happens, and never hurries (asked for so, 2026-12-24). */
  level?(kind: string): boolean;
  size(w: number, h: number, dpr: number): void;
  dispose(): void;
};
export type MakeHulls = (canvas: HTMLCanvasElement) => Hulls;
