// What a drawing of her arms is told, sixty times a second. Places are in CSS pixels of the canvas.

import type { Shield } from "../../ship-painted/shield.ts";

export type Spot = { readonly x: number; readonly y: number };

/** One arm as it is now. */
/** The end of an arm whose hand is a picture that the page lays over it (`look/cuff.ts`): it goes over into that picture between `begins` and `whole`, there half as wide as the one and the other of `half`, and in its shade. */
export type Cuff = {
  readonly begins: Spot;
  readonly whole: Spot;
  readonly half: readonly [number, number];
  readonly elbow: Spot;
  /** A strip of that picture, its arm coming from the left: the column of it, the middle there, and half of it, below nought where the picture is turned over. */
  readonly shade: { readonly of: HTMLCanvasElement; readonly x: number; readonly mid: number; readonly half: number };
  /** Only what lies beyond its elbow: that comes down before her, and the rest of it stands behind her (asked for so, 2026-12-23). */
  readonly past: boolean;
  /** Another is pulled, and this one stands back, 0 to 1. */
  readonly dim: number;
  /** How round its elbow is, in halves of a wrist: one that floats is a long curve. Without it, as round as one that holds. */
  readonly round?: number;
  /** Its lit side is at its left as it goes, 1, or at its right, -1: the outer one of an arm that goes up, over and down again. Without it the light says so. */
  readonly lit?: 1 | -1;
};

export type Reach = {
  readonly id: string;
  /** What the hand is: a name in the ship's `KINDS`, or a part's id. An unknown one is drawn as her plain hand. */
  readonly looks: string;
  /** Which part it is, by its id. */
  readonly part?: string;
  /** Hers, or taken off a ship: skin, or black metal with flesh climbing over it. Only the plain arms show it: on the painted ones the name and the badge say it. */
  readonly metal: boolean;
  /** The special arm it sits in, a kind of `content/arms.ts` as "davit" or "shyOne"; without it, a plain one. */
  readonly arm?: string;
  /** Where it leaves her, and the middle of its palm. A number is written on the palm, about 0.9 of `size` wide. */
  readonly root: Spot;
  /** The direction out of her there, one long, y down. Her skin swells round `root`, which lies on her outline or a little inside it. Without it (she is not on the page yet), nothing swells. */
  readonly out?: Spot;
  /** What she has become, as `under` of the 3D ship says it: 0 the skin she set out with, 1 dark and wet. Without it, 0. */
  readonly tone?: number;
  readonly palm: Spot;
  /** What it holds: its middle, how large it is, and what: a ship, a wound of hers, or another thing. The fingers close round it. Null: it holds nothing. */
  readonly on: (Spot & { readonly r: number; readonly is?: "ship" | "wound" | "thing"; /** A place on a hull that is this hand's own, and `r` is half as thick as the hull is there: the fingers lie over it, or the whole hand is behind it; "box": it hangs from the hand, that lies on its upper edge; "edge": it hangs from her hand, the fingers before it from above and the thumb behind it; "up": it is held up from below, the fingers before it and the thumb behind it; "pinned": it lies on her hand, and that is behind it whatever it is. */ readonly hull?: "over" | "under" | "box" | "edge" | "up" | "pinned"; /** That hull is so high that all of her arm lies before it, and not only her hand. */ readonly tall?: boolean }) | null;
  /** What it holds is as thin as a spar there: the fingers close round it. */
  readonly round?: boolean;
  /** It comes down on what it holds from close above it. */
  readonly short?: boolean;
  /** Half the width of the palm. */
  readonly size: number;
  /** How far the fingers are closed, 0 open to 1 shut. */
  readonly shut: number;
  /** How far an empty hand spreads its fingers, 0 usual to 1 wide. */
  readonly spread?: number;
  /** How hard it trembles, 0 to 1: it slips at the end of this turn. */
  readonly tremble: number;
  /** How much of its grip is gone, 0 to 1: it pales and thins. */
  readonly tired: number;
  /** It has let go and hangs, 0 to 1. */
  readonly limp: number;
  /** What it holds has it shut in: it can do nothing, and is as grey as the hands under her that are done (asked for so, 2026-12-25). */
  readonly shutIn?: true;
  /** Pointed at, or picked up, 0 to 1. */
  readonly lit: number;
  /** How plainly it is seen, 0 to 1: it steps back while something is read where it is. 0: not at all. */
  readonly seen?: number;
  /** In a fight the root of an arm is behind her and never seen through her open bays. A number: this hand has hold of nothing and is on its way or goes with the pointer (`look/led.ts`), and so far its fingers have turned up, 0 as it hangs under her to 1. Null: it holds something (asked for so, 2026-12-24). */
  readonly passes?: number | null;
  /** How far it has come out from behind her, 0 to 1: the whole arm slides, and what is still behind her line is not seen. Without it, wholly (asked for so, 2026-12-23). */
  readonly comes?: number;
  /** Its hand has been taken off: what draws back into her is the arm alone (asked for so, 2026-12-23). */
  readonly bare?: true;
  /** Another number: it has gone back into her and comes out elsewhere, and is not drawn on from how it was. */
  readonly anew?: number;
  /** What people aboard have left on it (asked for by the lead, 2026-12-23): white chalk on its palm, a small steady warm light under its skin, a broad band of worn orange webbing round its wrist. */
  readonly chalk?: boolean; readonly light?: boolean; readonly band?: boolean;
  /** Its number, where it holds a ship: of several on one the highest lies in front (asked for so, 2026-12-24). */
  readonly weighs?: number;
  /** It is on its way to strike, and shut. */
  readonly fist?: boolean;
  /** It lets go as this turn ends: half open already. */
  readonly loose?: boolean;
  /** Open, and its fingertips are burnt (asked for so, 2026-12-24). */ readonly burnt?: boolean;
  /** One of many on the same ship: it may leave her close under it. */
  readonly crowd?: boolean;
  /** How much a hand at rest leans on from straight down, 0 to 1. One with a part hangs the steeper, the closer they stand beside one another. */
  readonly close?: number;
  /** It lies flat on something that is over her, and pushes. */
  readonly pushes?: boolean;
  /** All of its arm is seen before what the page draws, and not only from its elbow on. */
  readonly whole?: true;
  /** Its palm is towards us and not its back. */
  readonly palmOut?: boolean;
  /** Its hand is a picture that another lays over the end of it: only the arm is drawn, `palm` is its wrist, and this is the way that hand goes from there, in radians: 0 up, turning as a clock does. */
  readonly wrist?: number;
  /** It is one of a chain and holds the wrist of the hand before it: where its fingers are, and which hand of the chain it is, counted from the one on the ship. */
  readonly link?: { readonly to: Spot; readonly nth: number; /** On which side its number stands: 1 to the right of the way from the ship along the chain. */ readonly side: 1 | -1 };
  /** The next hand of the chain has it by its forearm: that goes from its wrist to there and no farther, and what is beyond lies under the fingers of the other, a hand with the part `by`, half of its palm `size`, whose arm goes on along `way`. It has no arm of its own to her (asked for so, 2026-12-27: "hands holding hands"). */
  readonly held?: { readonly at: Spot; readonly way: number; readonly size: number; readonly by: string };
  /** The same in the new look, where an arm also takes the shade of that hand. */
  readonly cuff?: Cuff;
};

export type Arms = {
  /** Draws all of them, the last on top, and nothing else on the canvas. `now` in seconds. `calm`: reduced motion. */
  draw(arms: readonly Reach[], now: number, calm: boolean, /** The shields of the ships and hers, over them all. */ shields?: readonly Shield[]): void;
  /** The middle of an arm so many pixels above its wrist, as it was drawn last; null for one that was not. */
  along?(id: string, far: number): Spot | null;
  /** False until its pictures are there and it can draw. Without it, it always can. */
  there?(): boolean;
  /** Where the number of a hand stands, beside its wrist, as it was drawn last; null for one that was not. */
  heel?(id: string): Spot | null;
  /** Where the sign of a hand that was made better stands: beside its wrist too, on the other side of it, or so many pixels further down the arm (asked for so, 2026-12-24). Null for one that was not drawn. */
  plus?(id: string, far?: number): Spot | null;
  /** Where what hangs from a hand (`hull` "box") hangs, the middle of its upper edge, as it was drawn last, and how far that is turned; null for a hand that has nothing so. */
  web?(id: string): (Spot & { readonly turn: number }) | null;
  /** Where an arm grows out of her, where its elbow is and where its hand, as it was drawn last: whoever looks after it asks here (asked for so, 2026-12-23). Null for one that was not drawn. */
  ends?(id: string): { readonly foot: Spot; readonly elbow: Spot; readonly hand: Spot } | null;
  /** How far this is from a hand as it was drawn last, from its arm, both nought where they are, and from the middle of its palm: whoever presses a hand means what they see (asked for so, 2026-12-24). Null for one that was not drawn. */
  off?(id: string, at: Spot): { readonly hand: number; readonly arm: number; readonly palm: number } | null;
  /** How far a hand that hangs with this part reaches to each side of its arm, and how far left of it its number stands, clear of the part. `size`: half of its palm, `down`: how far that is under her, whose belly is at `line`. Without it, or null: its picture is not there yet. */
  spans?(part: string, size: number, down: number, line: number): { readonly left: number; readonly right: number; readonly number: number } | null;
  /** Where the feet of them are drawn, behind herself and so outside the board: whoever darkens the board darkens this with it. Null before it is there. */
  feet?(): HTMLCanvasElement | null;
  /** The canvas's place in CSS pixels, and pixels for each. */
  size(w: number, h: number, dpr: number): void;
  dispose(): void;
};
export type MakeArms = (canvas: HTMLCanvasElement) => Arms;
