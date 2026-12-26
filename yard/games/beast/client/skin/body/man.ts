// What stands in the drawn one's place and goes by his joints (hero.ts `dress`): his body (one.ts), or, until that is here,
// his picture (still.ts). No loader of files in it, so whoever builds him can ask at no cost what is here by now.

import type * as THREE from "three";
import type { Figure } from "../../../../../packages/shell/src/cinema/figure/read.ts";
import type { Sight } from "../../../../../packages/shell/src/cinema/sight.ts";
import type { Place } from "./aims.ts";
import type { Face } from "./faces.ts";
import type { Built, Drawn, Side } from "./pose.ts";

/** What the page tells his face, of the room he stands in: whom the player's card is over, what he starts at and when, and when he winks, on the page's own clock in ms. */
export type Heeds = { readonly aim: Place | null; readonly starts: { readonly at: number; readonly where: Place | null } | null; readonly winks: number | null };

/** What is told of a moment besides his joints. */
export type Told = {
  /** The stage's clock, seconds; 0 on a page that is held. */
  readonly time: number;
  /** How far a blow on him has him out of his stance, and how far he says no, each 0 to 1. */
  readonly hit: number;
  readonly no: number;
  /** What he acts on, or null. */
  readonly at: Place | null;
  /** How far he looks into the lens, or away from everybody, by himself. */
  readonly sight: Sight;
  /** He keeps his eyes on what stands still for it, and does not blink. */
  readonly stares: boolean;
  /** He is stood for a picture, and not on his way from one moment to the next. */
  readonly held: boolean;
  /** Whom the player's card is over, or null. */
  readonly aim: Place | null;
  /** Since when he starts at something, and winks, on the stage's clock, or null; and where that something is. */
  readonly startled: number | null;
  readonly start: Place | null;
  readonly winks: number | null;
};

export type Man = {
  /** Stands in the drawn one's root, its ground at that one's feet. */
  readonly root: THREE.Group;
  /** Puts him where the drawn one's joints say. */
  readonly stands: (him: Drawn, built: Built, told: Told) => void;
  /** How far a blow on him has him white, 0 to 1. */
  readonly pales: (much: number) => void;
  /** The middle of a palm and his mouth, in the world. */
  readonly palm: (i: Side, into: THREE.Vector3) => THREE.Vector3;
  readonly mouth: (into: THREE.Vector3) => THREE.Vector3;
  /** Has him a shape in one colour, his eyes and his teeth in another (staged.ts `Shade`), or as he is (null). */
  readonly shades: (as: readonly [dark: number, lit: number] | null) => void;
  /** The light the room round him edges him with, in linear numbers; none until he is told. */
  readonly lit?: (by: THREE.Color) => void;
  /** Where the sole of each of his shoes is, in the world, the left one first. */
  readonly shoes?: () => readonly THREE.Vector3[];
  /** Has him make one face as he stands there now, for whoever looks at it. */
  readonly makes?: (face: Face) => void;
  /** What he wears on his head hangs on this, built for the drawn one's. */
  readonly hat: THREE.Object3D;
  /** The middle of his face, for whoever takes a picture of it. */
  readonly face: THREE.Object3D;
};

/** The drawn one's feet are half his height under his middle. */
export const GROUND = -0.5;
/** How tall he is with his horns, in the heights the drawn one has; and how far his file has to be turned to stand with its front to us, degrees. */
export const HIM = { tall: 1.12, front: 0 } as const;

/** `after`: his picture stood there before, so he begins as that has him and goes on from it. `once`: he is stood for pictures that are drawn once, and has the finest fur there is. `prints`: it is SCP-914's Wrong Copy of him (../wrong_copy.ts). */
export type Makes = (file: Figure, after: boolean, once: boolean, prints?: boolean) => Man;
/**
 * One of his paws by itself (paw.ts): whose it is, 0 the one at the picture's left; where the middle of its palm is, which
 * way its fingers and its palm look, how its arm comes to it (as its fingers go, where nothing is said), how long it is from
 * the wrist to the fingertips, and how far its fingers are shut, 0 to 1.5: all of them, or the thumb first. `sleeve`: false for an arm that ends at the elbow.
 */
export type PawAt = { readonly side: Side; readonly at: P; readonly along: P; readonly palm: P; readonly arm?: P; readonly long: number; readonly shut: number | readonly [number, number, number, number, number]; readonly sleeve?: false; /** His head by itself in place of a paw, straight to us: `at` is the middle of his face and `long` how wide his head is; nothing else is asked. */ readonly head?: true };
type P = readonly [number, number, number];
export type Paws = {
  readonly held: (file: Figure, at: PawAt) => THREE.Group;
  /** The work of one in pieces, for a page that goes on meanwhile. */
  readonly steps: (file: Figure, at: PawAt) => readonly (() => void)[];
};
type Here = { readonly file: Figure; readonly makes: Makes; readonly paws: Paws | null };

/** Where his picture is, told by files.ts (still.ts asks for it). */
let picture: string | null = null;
export const pictureNow = (): string | null => picture;
let here: Here | null = null;
let there = false;
/** Whether the build has his body at all: without it he is drawn in code, as he was. */
export const hasBody = (): boolean => there;
export function bodyComing(still: string | null): void { [there, picture] = [true, still]; }
/** His body, once it is here (files.ts). */
export const bodyNow = (): Here | null => here;
const told = new Set<() => void>();
export function bodyIs(file: Figure | null, makes?: Makes, paws: Paws | null = null): void {
  here = file === null || makes === undefined ? null : { file, makes, paws };
  there = here !== null || there;
  for (const tell of [...told]) tell();
}
/** Tells once it comes, and again when a finer one does. */
export function onBody(tell: () => void): () => void {
  told.add(tell);
  return () => void told.delete(tell);
}
