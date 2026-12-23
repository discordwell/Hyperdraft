// The table of blows: how each card of hers and each move of a beast is struck. A line is a handful of times and two
// shapes, so a new card or beast is one line here (or in beasts.ts); a card with none gets one by what it does (`byDeed`).
//
// A blow goes: `wind` drawing back, `wait` held at the top, `go` the way there, contact; both stand locked for `stop`,
// it stays where it landed for `stay`, and goes home in `back`. All in ms at normal speed. The page's numbers, the
// victim's recoil and what flies off come at contact.

import type { Turned } from "./limbs.ts";
import type { Bent } from "./shape.ts";

/** The kind of blow it is; "none" strikes nobody. */
export type Mark = "crush" | "snip" | "stab" | "bite" | "butt" | "shove" | "rake" | "splash" | "press" | "none";
/** A thing that goes through the air to where the blow lands, leaving as `go` begins. */
export type Flies = "limb" | "claw" | "sand" | "spray" | "vinegar" | "dart" | "jar" | "cast";

export type Blow = {
  readonly wind: number; readonly wait: number; readonly go: number;
  readonly stop: number; readonly stay: number; readonly back: number;
  /** How much of the way to the victim the striker goes itself: 1 until it touches, 0 rooted. */
  readonly step: number;
  /** How high it jumps on the way, a share of its height. */
  readonly leap: number;
  readonly draw: Bent; readonly hit: Bent;
  /** The pictures at the top of the wind-up and on contact; without the picture its shape says it. */
  readonly poses: readonly [draw: string, hit: string];
  /** In the bestiary, where her great claw is on a pin (pictures.ts `arm`): how far it is turned, up and forward, drawn back, as it meets, and gone through. */
  readonly arm?: readonly [drawn: number, meets: number, through: number];
  /** A foe's parts on pins (limbs.ts), by their order: how each is held drawn back, as it meets, and gone through. */
  readonly limbs?: readonly (readonly [drawn: Turned, meets: Turned, through: Turned])[];
  /** The pose it stays in once it has met. */
  readonly leaves?: string;
  readonly mark: Mark;
  /** How high on the victim it lands, a share of the victim's height. */
  readonly at: number;
  /** How hard: what the victim's body and the table do, 0 to 1. */
  readonly force: number;
  readonly flies?: Flies;
  /** The picture of it, where it is one of the book's. */
  readonly of?: string;
  /** Where it flies from: how far before its feet, as a share of its front (behind, under 0), and how high, of its height. */
  readonly from?: readonly [number, number];
  /** So many short ones before the one that lands, all within `go`. */
  readonly taps?: number;
  /** It goes there turning over, so many times round, and comes back the same way. */
  readonly rolls?: number;
  /** Through the one it was struck at, and on into the next. */
  readonly through?: true;
  /** What becomes of the shell she shed: she gets back into it, throws it to somebody, or claps it over him. */
  readonly cast?: "worn" | "thrown" | "clapped";
  /** She comes down on top of it, and not before it. */
  readonly onto?: true;
  /** It is the empty shell behind him that comes down, and he keeps out of its way. */
  readonly husk?: true;
};

const make = (b: Blow) => (more: Partial<Blow> = {}): Blow => ({ ...b, ...more });

/** How much a hit does, for what is seen of it: 0 lightly, 1 with weight, 2 so that the page feels it. */
export const weighs = (n: number, force: number): 0 | 1 | 2 => (n >= 18 || force >= 0.8 ? 2 : n >= 9 ? 1 : 0);
/** By that weight: how far who is hit is rocked back, px beside her 325, and how many chips of it fly. It is home again after `ROCKS_MS`. */
export const ROCKS = [11, 20, 28] as const, CHIPS = [4, 7, 11] as const, ROCKS_MS = 200;
/** The least a blow of hers takes, however small: drawn back so that it is seen, on its way, held where it met. */
const LEAST = { wind: 100, go: 65, stop: 60, back: 180 } as const;

// ---- the parts of her -----------------------------------------------------------------------------------------------

/** The great claw: slow, a real wait at the top, and then all at once. It goes on up through what it meets, and out over the border. */
export const claw = make({
  wind: 250, wait: 210, go: 80, stop: 130, stay: 330, arm: [-1.5, 0.95, 2.35], back: 380, step: 1, leap: 0,
  draw: { x: -0.1, lean: -0.24, bend: -0.12, sy: 0.95, sx: 1.04, rear: 0.08 }, hit: { lean: 0.3, reach: 0.1, sy: 0.95, sx: 1.06, rear: -0.04 },
  poses: ["windup", "crush"], mark: "crush", at: 0.5, force: 0.85,
});
const nipped = make({
  wind: 100, wait: 0, go: 65, stop: 60, stay: 20, back: 180, step: 1, leap: 0, arm: [-0.55, 0, 0],
  draw: { x: -0.07, lean: -0.2, bend: -0.06, sy: 0.95, sx: 1.03 }, hit: { lean: 0.12, reach: 0.12 },
  poses: ["idle", "jab"], mark: "snip", at: 0.62, force: 0.22,
});
/** The small claw: her weight on the back foot, and out and home again. */
export const nip = (more: Partial<Blow> = {}): Blow => {
  const b = nipped(more);
  return { ...b, wind: Math.max(LEAST.wind, b.wind), go: Math.max(LEAST.go, b.go), stop: Math.max(LEAST.stop, b.stop), back: Math.max(LEAST.back, b.back) };
};
/** The small claw as a point: out from behind the great one, low, and in as far as it goes. */
const stab = (more: Partial<Blow> = {}): Blow => nip({ wind: 170, wait: 80, go: 65, stop: 100, stay: 80, step: 1.16, draw: { x: -0.05, lean: -0.05, sy: 0.88, sx: 1.05 }, hit: { x: 0.04, lean: 0.24, reach: 0.26, sy: 0.86, sx: 1.04 }, poses: ["guard", "jab"], mark: "stab", at: 0.42, force: 0.3, ...more });
/** All of her, shoulder first. */
export const body = make({
  wind: 170, wait: 60, go: 150, stop: 110, stay: 110, back: 360, step: 1.12, leap: 0.03,
  draw: { x: -0.12, lean: -0.1, sy: 0.9, sx: 1.05 }, hit: { lean: 0.26, bend: -0.06, sy: 0.96, sx: 1.05 },
  poses: ["guard", "guard"], mark: "shove", at: 0.45, force: 0.8,
});
/** Thrown: the arm goes over and lets go. */
export const thrown = make({
  wind: 170, wait: 70, go: 210, stop: 70, stay: 0, back: 260, step: 0, leap: 0,
  draw: { lean: -0.2, bend: -0.08, rear: 0.06 }, hit: { lean: 0.2, reach: 0.05 },
  poses: ["windup", "jab"], mark: "butt", at: 0.6, force: 0.4, flies: "limb",
});
/** A thing done that strikes nobody: `wind` until it takes effect. */
export const deed = make({
  wind: 130, wait: 0, go: 0, stop: 0, stay: 90, back: 240, step: 0, leap: 0,
  draw: { sy: 0.95, sx: 1.03, bend: 0.05 }, hit: { sy: 0.95, sx: 1.03, bend: 0.05 },
  poses: ["idle", "idle"], mark: "none", at: 0.5, force: 0,
});

// ---- her cards ------------------------------------------------------------------------------------------------------

export const CARDS: Readonly<Record<string, Blow>> = {
  // the starters
  crusher: claw(),
  cut: nip({ stay: 10, hit: { lean: 0.04, reach: 0.2 }, force: 0.2 }),
  plate: deed({ poses: ["guard", "guard"], draw: { sy: 0.93, sx: 1.05, lean: -0.03 }, hit: { sy: 0.95, sx: 1.04 } }),
  eyes: deed({ wind: 160, draw: { bend: 0.16, lean: 0.05, sy: 0.97 }, hit: { bend: 0.12, lean: 0.04, sy: 0.98 } }),
  // attacks
  joint: stab({ wait: 90, at: 0.4 }),
  arm: thrown({ }),
  left: nip({ wind: 150, wait: 50, go: 60, stop: 80, stay: 60, back: 280, draw: { x: -0.06, lean: -0.16, bend: -0.08, sy: 0.96 }, hit: { lean: 0.22, reach: 0.14, sy: 0.95, sx: 1.05 }, poses: ["guard", "jab"], at: 0.7, force: 0.42 }),
  first: nip({ wind: 20, go: 38, stop: 30, stay: 0, back: 110, at: 0.5, force: 0.12 }),
  shoulder: body({ wind: 210, wait: 90, go: 170, stop: 140, stay: 160, back: 460, step: 1.3, draw: { x: -0.14, lean: -0.08, bend: 0.12, sy: 0.84, sx: 1.08 }, hit: { lean: 0.36, bend: 0.06, rot: 0.06, sy: 0.94, sx: 1.06 }, force: 0.95 }),
  back: claw({ wind: 130, wait: 40, go: 90, draw: { lean: -0.16, sy: 0.92, sx: 1.05 }, at: 0.55, force: 0.7 }),
  nut: body({ wind: 120, wait: 60, go: 80, stop: 120, step: 1.2, draw: { lean: -0.22, bend: -0.2, rear: 0.05 }, hit: { lean: 0.34, bend: 0.22, sy: 0.97 }, poses: ["idle", "idle"], mark: "butt", at: 0.85, force: 0.6 }),
  dead: claw({ wind: 160, wait: 30, go: 640, taps: 4, stop: 110, stay: 120, back: 620, draw: { lean: -0.12, sy: 0.96 }, hit: { lean: 0.32, reach: 0.1, sy: 0.92, sx: 1.06 }, force: 0.8 }),
  claw: thrown({ flies: "claw", wind: 220, wait: 50, draw: { x: 0.12, lean: 0.1, sy: 0.88 }, force: 0.45 }),
  four: nip({ wind: 90, go: 60, stop: 50, step: 1.1, leap: 0.06, draw: { x: -0.05, sy: 0.92, lean: -0.08 }, hit: { lean: -0.1, reach: 0.12, bend: -0.1 }, mark: "butt", at: 0.35, force: 0.3 }),
  swing: claw({ wind: 230, wait: 90, go: 120, stop: 80, step: 0.9, through: true, draw: { x: -0.06, lean: -0.2, sx: 0.96 }, hit: { lean: 0.22, reach: 0.2 }, mark: "rake", at: 0.5, force: 0.55 }),
  sit: body({ wind: 200, wait: 40, go: 260, stop: 150, stay: 180, step: 1, leap: 0.35, through: true, onto: true, draw: { sy: 0.8, sx: 1.12 }, hit: { sy: 0.84, sx: 1.14, rot: -0.08 }, poses: ["idle", "idle"], mark: "press", at: 0.75, force: 1 }),
  grip: claw({ wind: 200, wait: 120, go: 90, stop: 160, stay: 260, hit: { lean: 0.22, reach: 0.08 }, force: 0.6 }),
  topple: body({ wind: 180, wait: 80, go: 260, stop: 150, step: 0.3, flies: "cast", mark: "press", at: 0.3, force: 1 }),
  backout: claw({ wind: 340, wait: 260, go: 70, stop: 170, stay: 160, back: 620, draw: { x: -0.14, lean: -0.34, bend: -0.2, sy: 0.93 }, hit: { lean: 0.4, reach: 0.14, sy: 0.9, sx: 1.08 }, force: 1 }),
  under: stab({ wind: 130, wait: 30, go: 80, stop: 80, stay: 50, draw: { sy: 0.78, sx: 1.1, lean: 0.04 }, hit: { sy: 0.78, sx: 1.06, lean: 0.3, reach: 0.24 }, at: 0.3, force: 0.35 }),
  one: claw({ wind: 150, wait: 60, go: 80, stop: 90, stay: 50, back: 340, force: 0.6 }),
  lot: claw({ wind: 420, wait: 340, go: 75, stop: 220, stay: 220, back: 560, draw: { x: -0.18, lean: -0.36, bend: -0.22, sy: 0.9, rear: 0.12 }, hit: { lean: 0.4, reach: 0.16, sy: 0.9, sx: 1.1 }, force: 1 }),
  same: nip({ wind: 40, go: 45, stop: 50, at: 0.55, force: 0.25 }),
  clout: thrown({ flies: "claw", wind: 260, wait: 120, step: 0.4, force: 0.7 }),
  stick: stab({ wind: 110, wait: 60, stop: 90, stay: 60, at: 0.35, force: 0.2 }),
  stool: claw({ wind: 170, wait: 110, go: 100, stop: 130, leap: 0.12, draw: { x: -0.06, sy: 0.7, sx: 1.12, lean: 0.06, bend: 0.12 }, hit: { lean: 0.2, reach: 0.1, sy: 1.05, rear: 0.06 }, poses: ["idle", "crush"], at: 0.7, force: 0.8 }),
  rap: nip({ wind: 40, go: 40, stop: 40, stay: 30, mark: "butt", at: 0.5, force: 0.1 }),
  pickin: stab({ stay: 60, back: 240, draw: { x: -0.04, lean: -0.1, rear: 0.08 }, at: 0.5, force: 0.35 }),
  behind: claw({ wind: 300, wait: 200, go: 100, stop: 150, stay: 260, step: 1.3, through: true, hit: { lean: 0.42, reach: 0.2, sy: 0.92, sx: 1.08 }, mark: "shove", force: 0.95 }),
  over: claw({ wind: 90, wait: 0, go: 75, stop: 170, stay: 200, back: 260, draw: { x: -0.04, lean: -0.12 }, force: 0.75 }),
  room: claw({ wind: 380, wait: 240, go: 140, stop: 190, stay: 160, back: 560, step: 0.92, through: true, draw: { x: -0.16, lean: -0.32, rot: -0.1, sx: 0.94, rear: 0.1 }, hit: { lean: 0.3, reach: 0.22, rot: 0.1, sx: 1.12 }, mark: "rake", force: 1 }),
  tryon: claw({ wind: 170, wait: 60, go: 90, stop: 120, stay: 240, back: 420, hit: { lean: 0.24, reach: 0.06, sy: 0.94 }, force: 0.6 }),
  // what strikes nobody
  notyet: deed({ wind: 180, stay: 300, poses: ["rest", "rest"], draw: { sy: 0.94, lean: -0.05 }, hit: { sy: 0.95, lean: -0.04 } }),
  door: deed({ wind: 260, stay: 340, poses: ["rest", "windup"], draw: { sy: 0.9, sx: 1.06 }, hit: { sy: 1.1, sx: 1.14 } }),
  slab: deed({ wind: 200, stay: 120, poses: ["windup", "windup"], draw: { rear: 0.1, sy: 1.03, lean: -0.08 }, hit: { rear: 0.08, sy: 1.03 } }),
  buckram: deed({ poses: ["guard", "guard"], draw: { sy: 0.9, sx: 1.12 }, hit: { sy: 0.93, sx: 1.1 }, stay: 180 }),
  pick: deed({ wind: 120, stay: 200, draw: { bend: 0.16, lean: 0.06, shake: 0.012 }, hit: { bend: 0.14, lean: 0.05, shake: 0.014 } }),
  takedoor: deed({ wind: 240, stay: 200, poses: ["guard", "guard"], draw: { sy: 0.84, sx: 1.1, lean: 0.08 }, hit: { sy: 1.06, sx: 1.05, rear: 0.08 } }),
  pad: deed({ stay: 180, poses: ["guard", "guard"], draw: { sx: 1.02, sy: 0.94, bend: 0.1 }, hit: { sx: 1.13, sy: 0.98 } }),
  tight: deed({ wind: 180, stay: 220, poses: ["guard", "guard"], draw: { sx: 0.88, sy: 1.02, bend: 0.06 }, hit: { sx: 0.9, sy: 1.01, bend: 0.05 } }),
  nail: deed({ wind: 200, stay: 220, poses: ["rest", "rest"], draw: { lean: -0.08, sy: 1.03 }, hit: { lean: -0.06 } }),
  straps: deed({ wind: 260, stay: 200, poses: ["rest", "rest"], draw: { sx: 0.95, sy: 1.02 }, hit: { sx: 1.14, sy: 1.03 } }),
  front: deed({ wind: 160, stay: 280, poses: ["windup", "jab"], draw: { lean: -0.1 }, hit: { lean: 0.16, reach: 0.12, sy: 0.96 } }),
  halfway: deed({ wind: 200, stay: 260, draw: { bend: 0.22, sy: 0.88, lean: 0.08, shake: 0.004 }, hit: { bend: 0.2, sy: 0.89, lean: 0.07 } }),
  already: deed({ draw: { bend: 0.18, sy: 0.9 } }),
  half: deed({ wind: 180, stay: 160, draw: { bend: 0.2, sy: 0.88, shake: 0.008 }, hit: { sy: 1.04, lean: 0.06 } }),
  holdit: deed({ wind: 180, stay: 260, draw: { lean: -0.14, sy: 0.95 }, hit: { lean: -0.12, sy: 0.96, shake: 0.002 } }),
  tomorrow: deed({ wind: 180, stay: 260, poses: ["guard", "guard"], draw: { bend: 0.12, sy: 0.92 }, hit: { bend: 0.1, sy: 0.93 } }),
  chin: deed({ wind: 150, stay: 280, poses: ["rest", "rest"], draw: { lean: 0.02 }, hit: { lean: 0.18, sy: 0.98 } }),
  count: deed({ wind: 200, stay: 300, poses: ["slip", "slip"], draw: { sy: 0.8, lean: 0.1 }, hit: { sy: 0.82, lean: 0.08 } }),
  drop: deed({ wind: 160, stay: 260, poses: ["rest", "rest"], draw: { sy: 0.96, x: 0.05 }, hit: { sy: 0.95, x: 0.06, lean: 0.04 } }),
  legs: deed({ wind: 130, stay: 240, poses: ["slip", "slip"], draw: { sy: 0.74, lean: 0.3, x: 0.1 }, hit: { sy: 0.7, lean: 0.34, x: 0.42 } }),
  eatone: deed({ wind: 170, stay: 260, poses: ["idle", "hurt"], draw: { bend: 0.12 }, hit: { bend: 0.1, sy: 0.96, shake: 0.004 } }),
  better: deed({ wind: 140, stay: 240, poses: ["jab", "jab"], draw: { lean: -0.08, rear: 0.06 }, hit: { lean: -0.04, rear: 0.08 } }),
  makedo: deed({ wind: 130, stay: 160, poses: ["rest", "rest"], draw: { lean: 0.08 }, hit: { lean: 0.06 } }),
  chew: thrown({ wind: 150, wait: 40, go: 300, mark: "none", force: 0.1 }),
  after: deed({ wind: 170, stay: 200, poses: ["windup", "windup"], draw: { rear: 0.1, lean: -0.12 }, hit: { rear: 0.1, lean: -0.08 } }),
  // the cast
  stand: deed({ wind: 190, stay: 200, poses: ["windup", "guard"], draw: { lean: -0.2, sy: 0.92 }, hit: { lean: 0.1, sy: 1.02 } }),
  rope: deed({ wind: 230, stay: 240, poses: ["windup", "guard"], draw: { lean: -0.2, sy: 0.92 }, hit: { lean: 0.02, sy: 0.96, sx: 1.04 } }),
  drag: deed({ wind: 280, stay: 200, poses: ["windup", "guard"], draw: { x: -0.1, lean: -0.24, sy: 0.9, shake: 0.005 }, hit: { sy: 0.97 } }),
  worry: thrown({ cast: "thrown", flies: "cast", wind: 230, wait: 60, go: 320, stop: 60, stay: 120, back: 340, mark: "none", force: 0.2, draw: { x: -0.12, lean: -0.26, sy: 0.9, bend: -0.06 }, hit: { lean: 0.24, reach: 0.08, sy: 0.97 } }),
  eat: deed({ wind: 180, stay: 320, poses: ["rest", "rest"], draw: { bend: 0.2, sy: 0.86 }, hit: { bend: 0.2, sy: 0.87, shake: 0.008 } }),
  climb: deed({ cast: "worn", wind: 380, stay: 200, draw: { x: -0.18, bend: 0.2, sy: 0.84 }, hit: { sy: 1.05, sx: 1.03 } }),
  shutin: deed({ cast: "clapped", wind: 260, wait: 80, go: 300, stop: 60, stay: 320, poses: ["windup", "crush"], draw: { lean: -0.24, rear: 0.12 }, hit: { lean: 0.26, reach: 0.12, sy: 0.94 } }),
  // the jars: one she drinks, one she rubs in, one she throws
  ...Object.fromEntries(["spirit", "broth", "honey", "clove", "pepper"].map((id) => [`jar_${id}`, deed({ wind: 150, stay: 260, poses: ["rest", "rest"], draw: { lean: -0.05 }, hit: { lean: -0.16, rear: 0.1, sy: 1.03 } })])),
  ...Object.fromEntries(["slime", "chalk", "guts", "blister", "ammonia", "glue"].map((id) => [`jar_${id}`, deed({ wind: 150, stay: 220, poses: ["rest", "rest"], draw: { bend: 0.12, sy: 0.96 }, hit: { bend: 0.06, sy: 0.98, shake: 0.006 } })])),
  ...Object.fromEntries(["vinegar", "lime", "meat"].map((id) => [`jar_${id}`, thrown({ wind: 110, wait: 30, go: 260, flies: "jar", of: `jar/${id}`, poses: ["windup", "jab"], mark: id === "lime" ? "splash" : "none", force: id === "lime" ? 0.35 : 0.1 })])),
  brace: deed({ wind: 170, poses: ["guard", "guard"], draw: { sy: 0.88, sx: 1.08, lean: 0.02 }, hit: { sy: 0.9, sx: 1.07 }, stay: 200 }),
  cover: deed({ poses: ["guard", "guard"], draw: { sy: 0.92, sx: 1.05 }, hit: { sy: 0.93, sx: 1.05 } }),
  elbow: deed({ poses: ["guard", "guard"], draw: { rear: 0.06, sy: 0.96 }, hit: { rear: 0.05, sy: 0.97 } }),
  show: deed({ wind: 200, stay: 220, poses: ["windup", "windup"], draw: { rear: 0.14, lean: -0.06, sy: 1.04 }, hit: { rear: 0.12, sy: 1.05, lean: 0.03 } }),
  slip: deed({ wind: 110, stay: 160, poses: ["slip", "slip"], draw: { sy: 0.78, lean: 0.24, x: -0.05 }, hit: { sy: 0.8, lean: 0.22, x: -0.05 } }),
  wait: deed({ wind: 140, stay: 320, poses: ["jab", "jab"], draw: { lean: -0.05 }, hit: { lean: 0.03, sy: 1.02 } }),
  comeon: deed({ wind: 160, stay: 260, draw: { lean: 0.1, rear: 0.1, sx: 1.05 }, hit: { lean: 0.06, rear: 0.12, sx: 1.07, sy: 1.02 } }),
  stretch: deed({ wind: 220, stay: 120, draw: { sy: 1.09, sx: 0.96, lean: -0.1 }, hit: { sy: 1.08, sx: 0.97, lean: -0.08 } }),
};

/** What a card's play does, for a card nobody has given a blow. */
export type Does = { readonly hits: number; readonly most: number; readonly cost: number; readonly everyone: boolean; readonly shell: number };
/** A decent blow by what the play does: many small ones are the small claw's, one great one the crusher's, and between them, by its size. */
export function byDeed(d: Does): Blow {
  if (d.hits === 0) return d.shell > 0 ? CARDS["plate"]! : deed();
  if (d.everyone) return claw({ ...CARDS["swing"]! });
  if (d.hits > 1 || d.most <= 7) return nip({ force: Math.min(0.4, 0.12 + d.most * 0.02) });
  if (d.cost >= 2 || d.most >= 14) return claw({ force: Math.min(1, 0.45 + d.most * 0.02) });
  return claw({ wind: 150, wait: 70, go: 80, stop: 90, stay: 60, back: 300, force: 0.5 });
}
export const blowOf = (card: string, d: Does): Blow => {
  const own = CARDS[card];
  return own ?? byDeed(d);
};

/** From its start until it lands. */
export const lead = (b: Blow): number => b.wind + b.wait + b.go;
