// What stands in the drawn one's place and goes by his joints (hero.ts `dress`): his two bodies (two.ts), or, until those are
// here, his picture (still.ts). No loader of files in it, so whoever builds him can ask at no cost what is here by now.

import type * as THREE from "three";
import type { Figure } from "../../../../../packages/shell/src/cinema/figure/read.ts";
import type { InAct, Told } from "./line.ts";
import type { Built, Drawn, Side } from "./pose.ts";

/** What the page tells of the run and of whoever plays, or of the picture he is taken for. */
export type Runs = {
  /** The act of the run. */
  readonly act: InAct;
  /** Whether calm pictures are asked for. */
  readonly calm: boolean;
  /** Where the line stands in a picture, whatever he does in it (line.ts `Line.at`); null where it goes by what he does. */
  readonly still: number | null;
};
export const RUNS: Runs = { act: 1, calm: false, still: null };

export type Man = {
  /** Stands in the drawn one's root, its ground at that one's feet. */
  readonly root: THREE.Group;
  /** Puts him where the drawn one's joints say, and the line where it is by then. */
  readonly stands: (him: Drawn, built: Built, told: Told) => void;
  readonly runs: (so: Partial<Runs>) => void;
  /** How far a blow on him has him white, 0 to 1. */
  readonly pales: (much: number) => void;
  /** The middle of a palm and his mouth, in the world. */
  readonly palm: (i: Side, into: THREE.Vector3) => THREE.Vector3;
  readonly mouth: (into: THREE.Vector3) => THREE.Vector3;
  /** Has him a shape in one colour, his eyes and his teeth in another (staged.ts `Shade`), or as he is (null). */
  readonly shades: (as: readonly [dark: number, lit: number] | null) => void;
  /** What he wears on his head hangs on this, built for the drawn one's. */
  readonly hat: THREE.Object3D;
  /** The middle of his head, for whoever takes a picture of it. */
  readonly face: THREE.Object3D;
};

/** The drawn one's feet are half his height under his middle. */
export const GROUND = -0.5;
/** How tall he is, in the heights the drawn one has; and how far each file has to be turned to stand with its front to us, degrees. */
export const HIM = { tall: 1.06, front: { host: 0, beast: 0 } } as const;

export type Files = { readonly host: Figure; readonly beast: Figure };
/** `after`: his picture stood there before, so he begins as that has him and goes on from it. */
export type Makes = (files: Files, after: boolean) => Man;
type Here = { readonly files: Files; readonly makes: Makes };

let here: Here | null = null;
let there = false;
/** Whether the build has his bodies at all: without them he is drawn in code, as he was. */
export const hasBodies = (): boolean => there;
export function bodiesComing(): void { there = true; }
/** His bodies, once they are here (files.ts). */
export const bodiesNow = (): Here | null => here;
const told = new Set<() => void>();
export function bodiesAre(files: Files | null, makes?: Makes): void {
  here = files === null || makes === undefined ? null : { files, makes };
  if (here !== null) there = true;
  for (const tell of [...told]) tell();
}
/** Tells once they come, and again when finer ones do. */
export function onBodies(tell: () => void): () => void {
  told.add(tell);
  return () => void told.delete(tell);
}
