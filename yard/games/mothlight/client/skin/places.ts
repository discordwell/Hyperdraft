// Where else the stage can be than on the open sea under its act's sky. A fight goes on somewhere else where a foe's body
// names a place (foes.ts), as the last of those before it falls; and a page between fights can have a place of its own,
// which its scene names (`AT`, light.ts), in which Pip stands himself.

import type * as THREE from "three";
import type { Friend } from "../../content/road.ts";
import type { Eye } from "./eye.ts";
import type { Does, Done } from "./light.ts";
import type { Frame, Glow, Maps, Ring, Skies } from "./night.ts";
import type { Pen } from "./pen.ts";
import { makeBelly } from "./belly.ts";
import { makeCove } from "./scenes/cove.ts";
import { DARKS } from "./scenes/darks.ts";
import { makeEnd } from "./scenes/end.ts";
import { makeScene } from "./scenes/scene.ts";
import { makeShop } from "./scenes/shop.ts";

/** `home`: the last page of a run won stands there (scenes/end.ts). `dark:` and the name of a choice: what stands in the dark water (scenes/darks.ts). */
export type Place = "belly" | "cove-1" | "cove-2" | "cove-3" | "shop-1" | "shop-2" | "shop-3" | "home" | `dark:${string}`;

/** What goes on in a page's place, each 0 to 1: it opens as Pip comes in; he sleeps; its bed is kept warm; he works at its bench. `bed`: he has paid for it, and sleeps there and not where he sits. */
export type Doing = { readonly comes: number; readonly sleeps: number; readonly warm: number; readonly works: number; readonly bed?: boolean; /** The answer just given there, and how long ago, in ms at the plain speed. */ readonly deed?: { readonly done: Done; readonly ms: number } | null; /** Who was touched (company.ts), and how long ago, the same way. */ readonly touched?: Readonly<Partial<Record<Friend, number>>> };
export const DOING: Doing = { comes: 1, sleeps: 0, warm: 0, works: 0 };
/** The points of a place an answer's drawing flies to and from (road/spots.ts has what each is), and Pip's middle and his lantern's flame: all over its water. */
export type Marks = Readonly<Record<"pip" | "lamp" | "gives" | "from", THREE.Vector3>> & { readonly burns?: THREE.Vector3; readonly flame?: THREE.Vector3; readonly takes?: Readonly<Record<string, THREE.Vector3>> };
/** Pip, as the stage has him: the middle of him on the glass, his size, how he is turned, and how hurt he is. */
export type Guest = { readonly x: number; readonly y: number; readonly size: number; readonly face: number; readonly worn: number; readonly shown: number };

/** What a place is told of a frame. */
export type Within = {
  readonly time: number; readonly half: number; readonly ground: number; readonly eye: THREE.Vector3;
  /** The two lights that carry far enough to show its walls: Pip's lantern, and the strongest of the rest. */
  readonly lights: readonly { readonly x: number; readonly y: number; readonly z: number; readonly power: number; readonly reach: number; readonly color: THREE.Color }[];
  /** 0 to 1: every light but the last put out; and how much of the moon is covered. */
  readonly dark: number; readonly cover: number;
  readonly doing: Doing; readonly guest: Guest | null;
};

/** A lamp that burns over a place's water, from the water up, and how strong: it has its road there. `way`: where its beam goes over the sea. */
export type Lamp = { readonly at: THREE.Vector3; power: number; readonly way: THREE.Vector2; beam: number };
/** What a place that a page stands in is told before a frame: how long it has been there, in ms, where Pip's feet are on the glass, how much of the picture from its top the page leaves free, and where the water lay before it came. */
export type Arrives = { readonly ms: number; readonly time: number; readonly half: number; readonly feet: { readonly x: number; readonly y: number }; readonly free: number; readonly water: number };
/** From where it is seen then: the water on the glass, the eye and the moon (night.ts `Frame.view`), how much of the morning, how far Pip lifts his lantern, what of his light reaches the water, and what else lights it. */
export type Seen = { readonly ground: number; readonly view: NonNullable<Frame["view"]>; readonly dawn: number; readonly lifts: number; readonly pool: number; /** How far what stands before it hides Pip from the water. */ readonly hides: number; readonly glows: readonly Glow[] };

/** A place, ready to stand where the shore stands: `root` over the water and mirrored in it, `back` behind everything; without one it is under the open sky, the act's own, seen as its `skies` say. */
export type Elsewhere = {
  readonly skies: Skies;
  readonly root: THREE.Group;
  readonly back?: THREE.Mesh;
  /** Where its fog begins, and where nothing is seen through it any more, if not as over the act's own sea. */
  readonly air?: readonly [near: number, far: number];
  /** What closes over the picture on the way there and back, before everything else. `way` runs from 0, outside, by 1, all dark but the lantern's flame, to 2, within. */
  readonly gate?: THREE.Mesh;
  pass?(way: number, half: number, lamp: { readonly x: number; readonly y: number } | null, time: number): void;
  readonly lamps?: readonly Lamp[];
  /** What of it is too small to be made out in the water: the water's picture is drawn without. */
  readonly dry?: readonly THREE.Object3D[];
  comes?(f: Arrives): Seen;
  /** What flies about Pip's lantern there. */
  drifts?(pen: Pen, lamp: { readonly x: number; readonly y: number }, time: number): void;
  set(f: Within): void;
  /** Pip is in it himself, and the stage's own is not drawn: where on the glass its water lies, what of it is too near for the water to have a picture of, and the light that carries out over the sea. */
  readonly hosts?: {
    readonly water: number; readonly near: THREE.Object3D; glow(): Glow;
    /** What of the glass the picture shows, if not all of it: its middle, and how many times larger it is drawn. */
    window?(): { readonly x: number; readonly y: number; readonly k: number };
    /** Where he is there, on a glass `half` wide to each side: his middle, and his size. */
    seat(half: number, does: Does): { readonly x: number; readonly y: number; readonly size: number };
    /** What goes over its water. */
    rings?(): readonly Ring[];
    marks?(): Marks;
  };
  /** From where it is seen, if not as a fight is: asked anew each frame. */
  eye?(f: Pick<Frame, "time" | "half" | "doing">): Eye;
  /** The act's own shore stands in it as it does over the sea. */
  readonly shore?: true;
  /** It has no water of the sea's. */
  readonly sea?: false;
  /** How still that lies in it now: 0 as its `skies` say, 1 like a glass, with the moon and the stars in it. */
  still?(): number;
  /** Puts its next piece together, for a place that is much to build at once; false: it is whole. */
  grow?(): boolean;
  /** Whole as it was, it has a piece more to put together by now. */
  lacks?(): boolean;
  /** Nobody is in it now: what it can have again at once is let go. */
  rests?(): void;
  /** Lets go of what is not in `root`. */
  leave?(): void;
};

const PLACES: Readonly<Record<string, (maps: Maps) => Elsewhere>> = { belly: makeBelly, "cove-1": () => makeCove(1), "cove-2": () => makeCove(2), "cove-3": () => makeCove(3), "shop-1": () => makeShop(1), "shop-2": () => makeShop(2), "shop-3": () => makeShop(3), home: makeEnd };
const darkOf = (name: string) => (name.startsWith("dark:") ? DARKS[name.slice(5)] : undefined);
/** Whether there is such a place yet: a choice in the dark water without one keeps its picture. */
export const isPlace = (name: string): name is Place => PLACES[name] !== undefined || darkOf(name) !== undefined;
export function makePlace(name: Place, act: number, maps: Maps): Elsewhere {
  const dark = darkOf(name);
  return dark === undefined ? PLACES[name]!(maps) : makeScene(dark(act), act, maps);
}

/** How long the way there takes, and at what share of it all is dark and the one place becomes the other. */
export const PASSAGE = { ms: 1500, dark: 0.46, wait: 120 } as const;

/** How far along the way a passage is, `t` ms after it began: 0 to 2, and down again on the way out. */
export function wayAt(t: number, into: boolean): number {
  const u = Math.min(1, Math.max(0, (t - PASSAGE.wait) / PASSAGE.ms)), ease = (x: number) => x * x * (3 - 2 * x);
  const way = u < PASSAGE.dark ? ease(Math.min(1, u / (PASSAGE.dark - 0.05))) : 1 + ease(Math.max(0, (u - PASSAGE.dark - 0.05) / (0.95 - PASSAGE.dark)));
  return into ? way : 2 - way;
}

/** Before each frame, with the place somebody is on the way to or back from: its gate stands on the scene, hidden till its `pass` shows it. With nobody on the way the last one is hidden. */
export function makeGates(scene: THREE.Object3D, build: (place: Place) => Pick<Elsewhere, "gate">): (place: Place | null) => void {
  let gate: THREE.Mesh | undefined;
  return (place) => {
    if (place !== null) ({ gate } = build(place));
    if (gate === undefined) return;
    if (place !== null && gate.parent === null) scene.add(gate);
    gate.visible = false;
  };
}
