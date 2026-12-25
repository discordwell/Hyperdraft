import * as THREE from "three";
import { makeCast } from "./cast.ts";
import { ease, leap, swell, trip } from "./foe-pose.ts";
import { Piece, coat, ink, sides, type Point } from "./kit.ts";
import { disc, outlined, pressed, turned } from "./shapes.ts";
import type { Trophy } from "./trophies.ts";

// The trophies that are SCPs (2026-12-25, the owner: "it would be cool to make some of them SCPs! Like Loud Hawk probably could
// replace one of the loudness artifacts!"): each built from the kit's shapes at the size of the trophies beside it, with something it
// does by itself and something it does as its rule works (trophies.ts `Its`; ../trophy-lives.ts says when). Each is on the wiki of
// the Foundation as it is here (../../bible/story.ts `credits/entries/`). The hawk is the one that is met in Act 2 as well.

const { PI, sin, cos, max, min, sqrt, floor, abs, hypot } = Math;
const TAU = PI * 2;
type Two = readonly [number, number];

/** A round outline through these, as wide and as high as they say, for a lathe. */
const smooth = (...points: readonly Two[]): THREE.Vector2[] => new THREE.CatmullRomCurve3(points.map(([r, up]) => new THREE.Vector3(r, up, 0))).getSpacedPoints(56).map((v) => new THREE.Vector2(max(0, v.x), v.y));
/** What such an outline is turned to, standing up. */
const lathed = (...points: readonly Two[]): THREE.BufferGeometry => new THREE.LatheGeometry(smooth(...points), 60);
/** How a thing that was hit goes on shaking, over what is left of its time: 0 at both its ends. */
const settles = (t: number, from: number, to: number, times: number): number => { const u = (t - from) / (to - from); return u <= 0 || u >= 1 ? 0 : sin(u * TAU * times) * (1 - u); };
/** What is not there: nothing of it shows, and it takes no room in the picture. */
const NONE = .0001;
const UP = new THREE.Vector3(0, 1, 0);

/** Lays a cloth's own pattern on a shape, by where each point of it is. */
type Weave = (x: number, y: number, z: number) => number;
function woven(g: THREE.BufferGeometry, weave: Weave): THREE.BufferGeometry {
  const at = g.getAttribute("position"), rgb = new Float32Array(at.count * 3), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) c.set(weave(at.getX(i), at.getY(i), at.getZ(i))).toArray(rgb, i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(rgb, 3));
  return g;
}

// ---- SCP-999 ---------------------------------------------------------------------------------------------------------------
const jelly = coat(0xff8a1f, .34, .34), deep = coat(0xe8630c, .2, .3), shine = coat(0xfff6dc, .2, .8), sweet = coat(0xd8203a, .3, .3), mint = coat(0x2fae5b, .3, .3), wafer = coat(0xe0b26a, 0, .3), cocoa = coat(0x7d4a26, 0, .2);
/** How wide the dome is at a height. */
const domeAt = (y: number): number => (y < 8 ? 48 : 48 * sqrt(max(0, 1 - ((y - 8) / 47) ** 2.4)));
const tickle: Trophy = [(p, its) => {
  const all = its.joint(0, -30, 0, p), arms = sides.map((s) => its.joint(s * 35, 21, 13, all));
  all.shape(jelly, lathed([0, 0], [34, -1], [47, 1], [50, 7], [47, 20], [38, 37], [22, 50], [8, 54.6], [0, 55]).scale(1, 1, .84), 0, 0, 0);
  for (const [x, z, r] of [[-41, 18, 12], [-16, 36, 13], [14, 37, 11], [40, 20, 13], [47, -4, 9], [-48, -2, 9]] as const) all.ball(jelly, x, 4, z, r, r * .46, r * .8);
  /** A place on it, `out` from its skin. */
  const on = (x: number, y: number, out: number): number => .84 * sqrt(max(0, domeAt(y) ** 2 - x * x)) + out;
  // The sweets in it, each with the darker jelly it lies in round it.
  for (const [x, y, r] of [[-17, 25, 8.4], [13, 13, 9.4], [18, 35, 8]] as const) all.ball(deep, x, y, on(x, y, -4), r * 1.42, r * 1.34, 5);
  all.ball(sweet, -17, 25, on(-17, 25, -1.6), 7.4, 7.4, 5); all.ball(shine, -19.4, 27.6, on(-17, 25, 2.6), 1.9, 1.5, 1);
  all.ball(mint, 13, 13, on(13, 13, -1), 6.4, 5, 4.4, .3); for (const s of sides) all.shape(mint, new THREE.CylinderGeometry(4.4, .8, 6, 14).rotateZ(-s * PI / 2 + .3), 13 + s * 8.4, 13 + s * 2.6, on(13, 13, 0));
  all.box(wafer, 18, 35, on(18, 35, -.6), 11, 9, 4, -.35); for (const k of [-1, 0, 1]) all.box(cocoa, 18 - k * 1, 35 + k * 2.6, on(18, 35, 1.7), 10, .9, 1, -.35);
  // The light on it.
  all.shape(shine, new THREE.SphereGeometry(1, 24, 14).scale(11, 4.2, 2).rotateZ(.62), -24, 40, on(-24, 40, -.8)); all.ball(shine, -35, 27, on(-35, 27, -.4), 2.6, 4.4, 1.6, .3);
  sides.forEach((s, k) => { const arm = arms[k]!; arm.shape(jelly, lathed([0, -6], [9, -5], [9.4, 6], [8.6, 17], [9.2, 25], [6, 32], [0, 33.6]), 0, 0, 0); arm.ball(shine, -3.6, 22, 7.4, 1.6, 3.4, 1); });
  its.move((rest, work) => {
    const jumps = leap(work, .14, .62, 30), wide = trip(work, .12, .34, .58, .84), wob = sin(rest * TAU * 2.4) * sin(PI * rest) * .075 - .2 * swell(work, 0, .1, .2) + .1 * swell(work, .14, .3, .5) + .24 * settles(work, .62, 1, 1.6) * -1;
    all.position.y = -30 + jumps;
    all.scale.set(1 - wob * .6, 1 + wob, 1 - wob * .6);
    arms.forEach((arm, k) => { const s = sides[k]!; arm.rotation.set(.35 - .1 * wide, 0, -s * (.98 - .4 * wide + wob * 1.5 + .16 * wide * sin(work * TAU * 5))); arm.scale.set(1, .78 + .56 * wide, 1); });
  });
}, -.2, .26];

// ---- SCP-131 ---------------------------------------------------------------------------------------------------------------
const burnt = coat(0xd0581c, .16, .16), mustard = coat(0xe6b21e, .16, .18), eyeball = coat(0xf7fbff, .1, .4), iris = coat(0x1f7fe0, .1, .5), black = coat(0x15181f, .2, .04), hub = coat(0xc7d3dc, .5, .08);
const pods: Trophy = [(p, its) => {
  const made = ([[burnt, -19, -44, 14, 1, 0], [mustard, 21, -40, -14, .96, -.17]] as const).map(([color, x, y, z, size, lean]) => {
    const all = its.joint(x, y, z, p), wheel = its.joint(0, 10, 0, all), eye = its.joint(0, 41, 13.4, all);
    all.shape(color, lathed([0, 9], [12, 10], [21, 18], [25, 30], [24.4, 43], [19, 56], [11, 68], [4.4, 79], [0, 84]), 0, 0, 0);
    for (const s of sides) all.box(hub, 0, 12, s * 6.4, 4.4, 13, 2.4);
    wheel.shape(black, new THREE.TorusGeometry(7, 3.6, 12, 34), 0, 0, 0); for (const s of sides) disc(wheel, hub, 0, 0, s * 2, 5, 2); for (let k = 0; k < 3; k++) wheel.box(black, 0, 0, 3.2, 1.4, 9, 1, k * PI / 3);
    // Its one eye, with nothing to shut it by.
    all.shape(color === burnt ? coat(0x9c3c10, 0, .1) : coat(0xb98508, 0, .1), new THREE.TorusGeometry(14.6, 2, 10, 40), 0, 41, 20);
    eye.ball(eyeball, 0, 0, 0, 16, 16, 16); eye.shape(iris, new THREE.SphereGeometry(16.3, 34, 12, 0, TAU, 0, .66).rotateX(PI / 2), 0, 0, 0); eye.shape(ink, new THREE.SphereGeometry(16.6, 24, 8, 0, TAU, 0, .34).rotateX(PI / 2), 0, 0, 0);
    all.ball(shine, -5, 47, 29, 2.8, 2.8, 1.4);
    return { all, wheel, eye, x, y, size, lean };
  });
  its.move((rest, work) => {
    made.forEach(({ all, wheel, eye, x, y, size, lean }, k) => {
      // They set off together, cannot stop, and come back; the second is a little behind.
      const t = work === 0 ? 0 : max(0, min(1, work * 1.12 - k * .1)), goes = -30 * ease(t, .04, .36) - 7 * swell(t, .3, .46, .6) + 30 * ease(t, .56, .96), rocks = trip(rest, .04, .22, .3, .5) - trip(rest, .46, .66, .74, .96), rolls = goes + 6 * rocks;
      // By themselves they rock on their wheels, and their eyes stay on whoever looks at them.
      all.position.set(x + rolls, y + 2.6 * abs(sin(goes * .5)) * (t > 0 ? 1 : 0), all.position.z);
      all.scale.setScalar(size);
      all.rotation.z = lean + .2 * swell(t, .02, .14, .3) - .34 * swell(t, .3, .43, .58) - .16 * swell(t, .58, .72, .9) + .2 * settles(t, .88, 1, 1) - .12 * rocks;
      wheel.rotation.z = -rolls / 10.6;
      eye.rotation.set(-.1, k === 0 ? .14 : .08, 0);
    });
  });
}, -.16, .14];

// ---- SCP-529 ---------------------------------------------------------------------------------------------------------------
const tabby = coat(0x8f9298, -.7, .1), stripe = coat(0x45474f, -.7, .06), bib = coat(0xf4f1ea, -.6, .22), nothing = coat(0x020203, -1, 0, -1), nose = coat(0xe58a93, 0, .2), green = coat(0xa6cf4a, .1, .5), pinkish = coat(0xd9a0a0, -.4, .12);
const josie: Trophy = [(p, its) => {
  const all = its.joint(0, 0, 0, p), head = its.joint(-25, 25, 3, all), lids = its.joint(0, 1.6, 0, head);
  // Her ribs, level, and behind them nothing: a flat black cut that takes no light.
  const ribs = (): THREE.BufferGeometry => lathed([0, -33], [10, -31], [17.4, -24], [20.8, -12], [20.6, 0], [18.4, 11], [16, 19]).rotateZ(-PI / 2);
  all.shape(tabby, ribs(), 6, 2, 0);
  all.shape(nothing, new THREE.CylinderGeometry(15.6, 15.6, 1.6, 48).rotateZ(PI / 2), 24.6, 2, 0);
  // Her coat ends there all round, or on a dark ground nobody sees where she does.
  all.shape(bib, new THREE.TorusGeometry(16, 1.2, 8, 48).rotateY(PI / 2), 24.4, 2, 0);
  for (const [x, r, arc] of [[19.4, 17, .96], [12, 19.4, .84], [4, 20.9, .94], [-4, 21.2, .8], [-12, 20.1, .76]] as const) all.shape(stripe, new THREE.TorusGeometry(r - 1.5, 2, 8, 40, PI * arc).rotateZ((PI - PI * arc) / 2).rotateY(PI / 2), x, 2, 0);
  all.ball(bib, -21, -3, 5, 9, 14, 12); all.ball(tabby, -20, 13, 1, 13, 13, 12.4);
  for (const s of sides) {
    all.ball(tabby, -13, -8, s * 10.4, 8.6, 13, 7); all.shape(tabby, new THREE.CylinderGeometry(6, 4.8, 34, 20), -14, -26, s * 10.4); all.ball(bib, -16.4, -44, s * 10.4, 8, 4.8, 6.4);
    for (const y of [-20, -27, -34]) all.shape(stripe, new THREE.TorusGeometry(5 + (y + 34) * .08, 1.2, 6, 24).rotateX(PI / 2), -14, y, s * 10.4);
    for (const z of [-2.4, 0, 2.4]) all.ball(stripe, -23.6, -45, s * 10.4 + z, .8, 1.6, .5);
  }
  // Her head, its face to +z.
  head.ball(tabby, 0, 0, 0, 19, 16.6, 16); for (const s of sides) {
    head.shape(tabby, new THREE.ConeGeometry(7.4, 17, 18).scale(1, 1, .6).rotateZ(-s * .34), s * 12, 16.4, -1); head.shape(pinkish, new THREE.ConeGeometry(4.6, 11.4, 16).scale(1, 1, .5).rotateZ(-s * .34), s * 11.8, 15, 1.8);
    head.ball(tabby, s * 10.6, -5, 7, 8, 7, 7); head.ball(bib, s * 4.4, -7, 12.6, 6, 4.8, 5);
    head.ball(ink, s * 7.8, 2, 13, 5.8, 5.9, 3.4); head.ball(green, s * 7.8, 2, 14.1, 4.9, 5, 2.9); head.ball(ink, s * 7.6, 2, 16.6, 1.5, 4.2, .9); head.ball(shine, s * 7.8 - 1.8, 4.2, 16.7, 1.2, 1.2, .7);
    lids.shape(tabby, new THREE.SphereGeometry(1, 22, 14).scale(6.3, 6.6, 4.4), s * 7.8, 0, 13.4);
    for (const k of [-1, 0, 1]) head.cord(bib, .42, [s * 8, -7 + k * 1.6, 15], [s * 17, -7 + k * 3.4, 14.4], [s * 26, -8.6 + k * 5.4, 11.6]);
    head.box(stripe, s * 15.8, -1.4, 7.6, 1.6, 8, 3, s * -1.1);
  }
  head.ball(bib, 0, -10.6, 10.6, 5.4, 4.4, 5); head.ball(nose, 0, -3.6, 17, 2.5, 1.9, 1.5); head.box(ink, 0, -7, 17.4, .8, 3.4, .8);
  for (const [x, a] of [[-4, .14], [0, 0], [4, -.14]] as const) head.box(stripe, x, 11.6, 11.4 - abs(x) * .2, 1.7, 8, 2, a);
  its.move((rest, work) => {
    const turns = trip(work, .04, .3, .68, .94), shut = max(trip(rest, 0, .34, .5, 1), trip(work, .42, .47, .5, .56));
    head.rotation.set(.04 + .34 * turns, .42 + 1.28 * turns, .05 - .16 * turns);
    head.position.set(-25 + 2 * turns, 25 + 1.6 * turns, 3 + 3 * turns);
    lids.scale.set(shut > .04 ? 1 : NONE, max(NONE, shut), shut > .04 ? 1 : NONE); lids.position.y = 1.6 + 5 * (1 - shut);
    all.rotation.z = -.03 * turns;
  });
}, -.66, .12];

// ---- SCP-4384 --------------------------------------------------------------------------------------------------------------
/** The act it does it by, which moves nothing but what is its own (foe-acts.ts), and how long that takes, in s. */
const GIVES = { name: "brings", takes: 1.1 };
const loudHawk: Trophy = [(p, its) => {
  // The bird of Act 2 as it is there, on a lower loudspeaker (scps/hawk.ts), so that it reads as a bird where it stands small.
  const bird = makeCast("enemy/beast_a2_hawk_low"), { root } = bird;
  p.add(root);
  // At rest it does not move at all.
  its.move((_, work) => {
    // The stage it was made for puts it back in its place before each moment of its.
    root.position.set(0, 0, 0); root.rotation.set(0, 0, 0); root.scale.setScalar(100);
    bird.animate(work === 0 ? 0 : 1 + work * GIVES.takes, 0, 0, work === 0 ? null : { name: GIVES.name, began: 1, at: work, to: null, blows: { landed: 0, of: 0, next: 0 } });
  });
}, .34, .1];

// ---- SCP-458 ---------------------------------------------------------------------------------------------------------------
const cardboard = coat(0xc08a54, -.5, .08), edge = coat(0x9a6a3c, -.5, .06), lining = coat(0xfaf3e2, -.4, .24), grease = coat(0xe6cd9a, 0, .16), crust = coat(0xd99242, 0, .16), baked = coat(0xb06a26, 0, .1), cheese = coat(0xffd25a, .1, .26), sauce = coat(0xd3401f, .1, .16), salami = coat(0xb3261e, .1, .16), pepper = coat(0x3f9d3a, .1, .2), olive = coat(0x2c2a35, .2, .06), steam = coat(0xffffff, 0, .7);
/** A piece of a pizza lying on `y`, `long` round from `from` (0 is towards us, a quarter to the right), and `out` of its place. */
const pizza = (p: Piece, from: number, long: number, out: number): readonly [number, number] => {
  const mid = from + long / 2, x = sin(mid) * out, z = cos(mid) * out;
  for (const [color, r, y, high] of [[baked, 35, 0, 2.6], [sauce, 32, 1.4, 2], [cheese, 30.6, 2.5, 2]] as const) p.shape(color, new THREE.CylinderGeometry(r, r, high, 60, 1, false, from, long), x, y, z);
  p.shape(crust, new THREE.TorusGeometry(33.4, 3.4, 12, 60, long).rotateX(PI / 2).rotateY(from - PI / 2 + long), x, 2.4, z);
  // Its two cut sides.
  for (const a of [from, from + long]) p.shape(cheese, new THREE.BoxGeometry(.8, 3.4, 30), x + sin(a) * 15.4, 1.6, z + cos(a) * 15.4);
  return [x, z];
};
const box: Trophy = [(p, its) => {
  const all = its.joint(0, -34, 8, p), lid = its.joint(0, 9, -42, all), one = its.joint(0, 4, 0, all), other = its.joint(0, 4, 0, all), wisps = [-15, 2, 17].map((x) => its.joint(x, 14, -4 + abs(x) * .5, all));
  all.box(cardboard, 0, 0, 0, 86, 3, 86); all.box(lining, 0, 1.6, 0, 80, 1.4, 80);
  for (const s of sides) { all.box(cardboard, s * 42, 5, 0, 2.6, 11, 86); all.box(cardboard, 0, 5, s * 42, 86, 11, 2.6); all.box(edge, s * 42, 10.6, 0, 2.8, .8, 86); }
  all.box(edge, 0, 10.6, 42, 86, .8, 2.8);
  lid.box(cardboard, 0, 43, -1, 88, 86, 2.4); lid.box(lining, 0, 43, .8, 82, 80, 1.4); for (const s of sides) lid.box(cardboard, s * 43, 43, 3.4, 2, 84, 8); lid.box(cardboard, 0, 85, 3.4, 88, 2, 8);
  for (const [x, y, r] of [[-17, 38, 11], [12, 52, 13], [20, 27, 7], [-24, 62, 5]] as const) lid.shape(grease, new THREE.CylinderGeometry(r, r, .5, 28).rotateX(PI / 2), x, y, 1.8);
  const START = .06, WIDE = .84;
  for (const [k, on] of [one, other].entries()) {
    pizza(on, START + WIDE, TAU - WIDE, 0); const [x, z] = pizza(on, START, WIDE, 15);
    const tops: readonly (readonly [number, number, number])[] = [[1.5, 19, 0], [2.3, 22, 0], [3.1, 17, 0], [3.9, 22, 0], [4.7, 19, 0], [5.6, 21, 0], [2.7, 6, 0], [START + WIDE / 2, 21, 1]];
    for (const [a, r, own] of tops) {
      const at: Two = [sin(a) * r + own * x, cos(a) * r + own * z];
      if (k === 0) { on.shape(salami, new THREE.CylinderGeometry(6, 6, 1.4, 26), at[0], 4.2, at[1]); on.ball(sauce, at[0] - 1.6, 4.9, at[1] - 1.4, 1.5, .4, 1.5); }
      else { on.shape(pepper, new THREE.TorusGeometry(5, 1.4, 8, 24).rotateX(PI / 2), at[0], 4.4, at[1]); on.shape(olive, new THREE.TorusGeometry(2.2, 1.2, 8, 18).rotateX(PI / 2), at[0] + 5, 5, at[1] - 6); }
    }
    // What will not let go of the piece.
    for (const s of sides) for (const r of [13, 20, 26]) { const a = START + (s < 0 ? 0 : WIDE), b = a - s * .1; on.cord(cheese, .9, [sin(a) * r, 2.6, cos(a) * r], [sin(a) * r * .9 + x * .5 + s * 1.2, 1.4, cos(a) * r * .9 + z * .5], [sin(b) * r + x, 2.6, cos(b) * r + z]); }
  }
  for (const [k, w] of wisps.entries()) w.cord(steam, 1.5, [0, 0, 0], [k % 2 ? 4 : -4, 8, 0], [k % 2 ? -3 : 3, 17, 0], [k % 2 ? 2 : -2, 25, 0]);
  its.move((rest, work) => {
    // It claps shut on one and opens on another, and once more on the first.
    const shut = max(trip(work, 0, .15, .19, .32), trip(work, .62, .77, .81, .97)), second = work > .17 && work < .79;
    lid.rotation.x = -.3 + shut * (PI / 2 + .3) - .16 * settles(work, .32, .5, 1);
    all.position.y = -34 - 2 * (swell(work, .13, .16, .24) + swell(work, .75, .78, .86));
    one.scale.setScalar(second ? NONE : 1); other.scale.setScalar(second ? 1 : NONE);
    wisps.forEach((w, k) => { const u = min(1, max(0, rest * 1.5 - k * .24)), on = sin(PI * u); w.scale.set(on > .02 ? on : NONE, on > .02 ? .5 + .7 * u : NONE, on > .02 ? on : NONE); w.position.y = 10 + 24 * u; w.rotation.y = u * 1.4 + k; });
  });
}, -.34, .62];

// ---- SCP-662 ---------------------------------------------------------------------------------------------------------------
const silver = coat(0xdbe6ee, .4, .16), shade = coat(0x5e7286, .5, .02), cloth = coat(0xfbfaf4, -.6, .26), fold = coat(0xd9dde2, -.6, .12), glove = coat(0xffffff, -.5, .3), sleeve = coat(0x1a1d26, -.6, .04), faceUp = coat(0xffedbf, 0, .3), back = coat(0xff38ad, 0, .5);
const bell: Trophy = [(p, its) => {
  const it = its.joint(0, -31, 0, p), glint = its.joint(0, 14, 0, it), hand = its.joint(NONE, NONE, 24, p);
  p.box(cloth, 0, -44, 0, 84, 6, 60, .01); p.box(fold, 0, -40.6, 1, 82, 1.2, 58); p.box(cloth, 3, -37, -2, 74, 6, 50, -.02); p.box(fold, 3, -33.8, -2, 60, .6, 38); p.box(cloth, 3, -34, -2, 66, 1.4, 44, -.02);
  // Its foot is where it stands; inside it there is a line cut too fine to read, and no clapper.
  it.shape(silver, new THREE.LatheGeometry(smooth([29, 0], [28.4, 2.6], [23, 10], [18.6, 20], [16.6, 30], [13.4, 37], [6, 41.4], [0, 42]), 64), 0, 0, 0);
  it.shape(shade, new THREE.LatheGeometry([...smooth([27, .4], [22, 9], [17.4, 20], [15.4, 30], [11, 36], [0, 39])].reverse(), 64), 0, 0, 0);
  it.ring(silver, 0, .6, 0, 28, 1.5, PI / 2); it.ring(silver, 0, 9, 0, 24, 1, PI / 2); it.ring(silver, 0, 36, 0, 14.4, .9, PI / 2);
  for (let k = 0; k < 44; k++) { const a = k * TAU / 44; it.shape(silver, new THREE.BoxGeometry(.7, k % 4 === 0 ? 2.6 : 1.7, .6).rotateY(a), sin(a) * 24.6, 5, cos(a) * 24.6); }
  turned(it, silver, [[0, 40], [4.4, 41], [5.6, 44], [3.4, 47.6], [2.5, 52], [3.6, 58], [3.8, 64], [2.7, 70], [4.6, 74], [6, 79], [4.6, 84], [0, 86]]);
  glint.ball(shine, -14, 6, 14.6, 2.2, 11, 1.4, -.24);
  // A white glove at the edge of it, that has a card by its corner. Whose it is one does not see.
  hand.shape(sleeve, new THREE.CylinderGeometry(9, 10, 26, 24).rotateZ(PI / 2), 38, 0, 0); hand.shape(cloth, new THREE.CylinderGeometry(9.4, 9.4, 5, 24).rotateZ(PI / 2), 24, 0, 0);
  hand.ball(glove, 13, 0, 0, 11, 8.6, 6.4); for (const [k, y] of [6, 2, -2, -5.6].entries()) hand.shape(glove, new THREE.CapsuleGeometry(2.7, k === 3 ? 7 : 10, 6, 14).rotateZ(PI / 2 + (y - 1) * .03), 2 + (k === 3 ? 2 : 0), y, 2.4);
  hand.shape(glove, new THREE.CapsuleGeometry(2.9, 9, 6, 14).rotateZ(1.1), 6, 6.4, 7);
  hand.box(faceUp, -9, -12, 4.6, 25, 35, 1.6, .2); hand.box(back, -9, -12, 5.6, 19, 29, .8, .2); hand.box(faceUp, -9, -12, 6.2, 9, 9, .8, .98);
  its.move((rest, work) => {
    // It tips until one sees up into it, once, and is put down.
    const tips = trip(work, .02, .2, .36, .56), rung = settles(work, .06, .5, 4);
    it.rotation.set(-1.02 * tips, 0, .24 * tips + .12 * rung); it.position.set(-8 * tips, -31 + 24 * tips, 10 * tips);
    const comes = trip(work, .42, .62, .76, 1), there = comes > .01 ? 1 : NONE;
    hand.scale.setScalar(there); hand.position.set(comes > .01 ? 96 - 60 * comes : 0, comes > .01 ? 16 - 10 * swell(work, .6, .68, .8) : 0, 24);
    // The light goes once round it.
    const u = ease(rest, 0, 1); glint.rotation.y = rest === 0 ? 0 : TAU * u; const lit = 1 + .5 * sin(PI * rest); glint.scale.set(lit, 1, 1);
  });
}, -.24, .22];

// ---- SCP-1867 --------------------------------------------------------------------------------------------------------------
const brassy = coat(0xe0a93c, .5, .14), water = coat(0x1d7f92, .1, .3), sea = coat(0x4fc3cf, .1, .5), glass = coat(0xd8f4f6, .2, .5), gravel = coat(0xb9a788, 0, .14), pebble = coat(0x8d7f69, 0, .1), slug = coat(0x14171f, .5, .05, .6), stripes = coat(0x3cf06a, 0, .62), tang = coat(0xff7a1c, .1, .46), wood = coat(0x7a4a2a, 0, .06), pin = coat(0xe23b3b, .2, .2);
/** How thick he is from his tail to his head, a joint every 8. */
const THICK = [4, 7, 9.6, 11.4, 12.4, 12.6, 12, 11, 10] as const;
const blackwood: Trophy = [(p, its) => {
  const W = 92, H = 62, D = 44, F = -32;
  p.box(wood, 0, F - 6, 0, W + 10, 6, D + 12);
  p.shape(water, new THREE.BoxGeometry(W - 2, H - 7, 1.6), 0, F + H / 2 - 4, -D / 2 + 1); for (const s of sides) p.shape(water, new THREE.BoxGeometry(1.4, H - 7, D - 2), s * (W / 2 - 1), F + H / 2 - 4, 0);
  p.shape(sea, new THREE.BoxGeometry(W - 3, 1.2, 2), 0, F + H - 8, D / 2 - 1.4); p.shape(sea, new THREE.BoxGeometry(W - 3, 1, D - 4), 0, F + H - 9, 0);
  p.shape(gravel, new THREE.BoxGeometry(W - 3, 6, D - 2), 0, F + 2, 0); for (let k = 0; k < 46; k++) p.ball(k % 3 ? gravel : pebble, ((k * 37) % 87) - 43, F + 5, ((k * 23) % 39) - 19, 3.2 + (k % 3), 2, 3);
  for (const y of [F - 1.6, F + H]) for (const s of sides) { p.box(brassy, 0, y, s * D / 2, W + 5, 5, 4); p.box(brassy, s * W / 2, y, 0, 4, 5, D + 4); }
  for (const x of sides) for (const z of sides) p.box(z > 0 ? brassy : glass, x * W / 2, F + H / 2, z * D / 2, 2.6, H - 4, 2.6);
  for (const [x, h] of [[30, 30], [36, 18]] as const) p.box(glass, x, F + H - 26, D / 2 + .4, 1.7, h, .8, -.5);
  // He goes from right to left, a joint at a time, from his tail to his head.
  const at = its.joint(32, F + 10, 6, p), body: Piece[] = [];
  THICK.forEach((r, k) => {
    const on = its.joint(k === 0 ? 0 : -8, 0, 0, k === 0 ? at : body[k - 1]!), next = THICK[k + 1] ?? r * .8;
    body.push(on);
    on.shape(slug, new THREE.SphereGeometry(r, 26, 18).scale(1.12, .92, 1), 0, r * .5, 0); on.shape(slug, new THREE.SphereGeometry((r + next) / 2, 24, 16).scale(1, .92, 1), -4, (r + next) * .25, 0);
    if (k > 0) for (const a of [-1.02, -.36, .36, 1.02]) on.shape(stripes, new THREE.SphereGeometry(1, 12, 8).scale(5.8, 1.15, 1.7).rotateX(a), -2, r * .5 + cos(a) * r * .93, sin(a) * r * 1.0);
  });
  // The tuft he breathes by, behind.
  const tuft = its.joint(0, 13, 0, body[2]!); for (let k = 0; k < 7; k++) { const a = k * TAU / 7; tuft.tuft(tang, sin(a) * 5, 5, cos(a) * 5, 2.7, 15, -sin(a) * .7); }
  const head = its.joint(-7, 6, 0, body.at(-1)!), horns = sides.map((s) => its.joint(-1, 7, s * 5.4, head));
  head.ball(slug, 0, 0, 0, 9.4, 8.8, 10); head.ball(tang, -7, -2.4, 0, 3.6, 3.2, 6.4); for (const s of sides) head.ball(tang, -4, -4, s * 6, 4, 2.4, 3.2);
  for (const horn of horns) { horn.shape(tang, new THREE.CapsuleGeometry(2.3, 12, 6, 14), 0, 7, 0); horn.ball(shine, 0, 15.4, 0, 2.4, 2.2, 2.4); }
  // What he has collected last, and its card on a pin.
  p.box(cloth, 33, F + 1, D / 2 + 9, 26, 19, 1.2, -.08); for (const [y, w] of [[4, 16], [0, 18], [-4, 11]] as const) p.box(ink, 32, F + y, D / 2 + 10, w, 1.5, .6, -.08); p.shape(hub, new THREE.CylinderGeometry(.6, .6, 8, 8).rotateX(1.2), 33.6, F + 10, D / 2 + 11); p.ball(pin, 33.8, F + 11.4, D / 2 + 14, 2.7);
  its.move((rest, work) => {
    const rears = trip(work, .02, .34, .66, .98), tells = rears * sin(work * TAU * 4), sways = sin(rest * TAU) * .3;
    at.position.set(32 + 6 * rears, F + 10, 6 + 5 * rears);
    // At rest he lies along the gravel, a little bent.
    body.forEach((b, k) => { if (k === 0) { b.rotation.set(0, .1, 0); return; } b.rotation.set(0, (k < 5 ? -.11 : .1) * (1 - rears) + .06 * rears * (k > 4 ? 1 : 0), -(k > 3 && k < 8 ? .34 : k === 8 ? -.5 : 0) * rears - (k > 6 ? .12 : 0) * (1 - rears) + .03 * tells); });
    head.rotation.set(0, .5 * rears + .12 * tells, .1 * tells);
    horns.forEach((h, k) => h.rotation.set(sides[k]! * (.3 + .14 * rears) + sways * .7, 0, .34 + sways * (k ? 1 : .6) + .3 * tells));
    tuft.scale.setScalar(1 + .1 * sin(rest * TAU * 2) + .2 * rears);
  });
}, -.26, .2];

// ---- SCP-066 ---------------------------------------------------------------------------------------------------------------
const yarn = coat(0xa8403a, -.5, .12), yarnDark = coat(0x742826, -.5, .08), umber = coat(0x6b4a34, -.5, .08), oat = coat(0xdcc7a0, -.5, .16), pit = coat(0x2a1012, -.8, .02);
const eric: Trophy = [(p, its) => {
  const ball = its.joint(0, 0, 0, p), R = 33;
  ball.ball(pit, 0, 0, 0, 28);
  // Wound anyhow.
  for (let k = 0; k < 44; k++) { const a = k * 2.399, b = (k * 1.317) % PI, r = R - 2.4 + ((k * 7) % 5) * .7, color = k % 9 === 4 ? oat : k % 7 === 3 ? umber : k % 4 === 1 ? yarnDark : yarn; ball.shape(color, new THREE.TorusGeometry(r * (k % 3 === 2 ? .86 : 1), k % 5 === 0 ? 3.1 : 2.5, 7, 44).translate(0, 0, k % 3 === 2 ? r * .5 : 0).rotateX(a).rotateY(b * 2), 0, 0, 0); }
  // Eyes that do not match, deep between the strands.
  const eyes = ([[-.42, .3, 9.4, 0xd9a531], [.52, .06, 6.6, 0x4a90c8], [.02, -.56, 5, 0x6fae54]] as const).map(([a, up, r, color]) => {
    const dir = new THREE.Vector3(sin(a) * cos(up), sin(up), cos(a) * cos(up)), eye = its.joint(dir.x * (R - 1), dir.y * (R - 1), dir.z * (R - 1), ball);
    ball.ball(pit, dir.x * (R - 7), dir.y * (R - 7), dir.z * (R - 7), r * 1.5, r * 1.4, r * 1.3);
    eye.ball(eyeball, 0, 0, 0, r); eye.shape(coat(color, .1, .4), new THREE.SphereGeometry(r * 1.02, 26, 10, 0, TAU, 0, .72).rotateX(PI / 2), 0, 0, 0); eye.shape(ink, new THREE.SphereGeometry(r * 1.045, 20, 8, 0, TAU, 0, .36).rotateX(PI / 2), 0, 0, 0); eye.ball(shine, -r * .3, r * .36, r * .92, r * .17);
    return eye;
  });
  // Its loose ends, each three pieces long: they lie about it, and stand straight out all at once.
  const ends = ([[-1.25, -.5, yarn], [-2.1, .1, oat], [-.5, -.72, umber], [.42, -.74, yarn], [1.2, -.46, oat], [2.2, .06, yarn], [-1.6, .8, yarnDark], [1.35, .74, yarn]] as const).map(([a, up, color], n) => {
    const out = new THREE.Vector3(sin(a) * cos(up), sin(up), cos(a) * cos(up)), to = new THREE.Quaternion().setFromUnitVectors(UP, out), root = its.joint(out.x * (R - 4), out.y * (R - 4), out.z * (R - 4), p);
    root.quaternion.copy(to);
    const falls = new THREE.Vector3(0, -1, 0).applyQuaternion(to.clone().invert()), about = UP.clone().cross(falls).normalize(), parts: (Piece | undefined)[] = [root];
    for (const k of [0, 1, 2, 3]) {
      const on = (parts[k] ??= its.joint(0, 10, 0, parts[k - 1]!));
      on.shape(color, new THREE.CapsuleGeometry(2.1 - k * .15, 9.4, 5, 12), 0, 5, 0);
      if (k === 3) for (let f = 0; f < 4; f++) on.shape(color, new THREE.CapsuleGeometry(.62, 4.4, 4, 8).rotateZ((f - 1.5) * .22).rotateY(f), (f - 1.5) * .8, 12, sin(f * 2) * .9);
    }
    return { parts: parts as Piece[], to, about, bends: out.y < -.6 ? -.72 : .4 + .13 * (n % 3), first: out.y > .4 ? .8 : out.y < -.6 ? -.4 : .15 };
  });
  const q = new THREE.Quaternion();
  its.move((rest, work) => {
    const stands = trip(work, .04, .11, .72, .96), shakes = stands * (1 - ease(work, .7, .9)), at = work * 1200;
    ball.position.set(shakes * 1.8 * sin(at / 11), shakes * 1.4 * cos(at / 9), 0); ball.rotation.set(0, 0, shakes * .07 * sin(at / 13)); ball.scale.setScalar(1 + .07 * stands);
    for (const { parts, to, about, bends, first } of ends) parts.forEach((part, k) => { q.setFromAxisAngle(about, (k === 0 ? first : bends) * (1 - stands) + shakes * .05 * sin(at / 12 + k)); if (k === 0) part.quaternion.copy(to).multiply(q); else part.quaternion.copy(q); });
    const looks = trip(rest, .05, .3, .66, .92);
    eyes.forEach((eye, k) => { eye.rotation.set((k === 0 ? .3 * looks : 0) - .06, (k === 0 ? 1.0 * looks - .3 : k === 1 ? -.2 : .1) * (1 - stands), 0); eye.scale.setScalar(1 + .22 * stands); });
  });
}, -.1, .2];

// ---- SCP-2295 --------------------------------------------------------------------------------------------------------------
const thread = coat(0xffffff, -.4, .4), felt = coat(0x2f2a33, -.6, .04), ribbon = coat(0x2f8f8a, -.2, .16), heart = coat(0xc22436, .2, .18), vein = coat(0x5d74b8, .1, .14), needle = coat(0xe8f0f6, .6, .3);
const stripesOf = (a: number, b: number, wide: number, lean = 0): Weave => (x, y) => (floor((x * cos(lean) + y * sin(lean)) / wide) % 2 === 0 ? a : b);
const checks = (a: number, b: number, c: number, wide: number): Weave => (x, y) => { const u = abs(floor(x / wide)) % 2, v = abs(floor(y / wide)) % 2; return u + v === 2 ? c : u + v === 1 ? b : a; };
const spots = (a: number, b: number, far: number, r: number): Weave => (x, y) => { const row = floor(y / far), u = x - (floor((x + (row % 2) * far / 2) / far) * far - (row % 2) * far / 2 + far / 2), v = y - (row * far + far / 2); return hypot(u, v) < r ? b : a; };
/** A ball of cloth, fine enough for its pattern. */
const stuffed = (p: Piece, weave: Weave, x: number, y: number, z: number, w: number, h: number, d: number, tilt = 0): void => p.shape(cloth, woven(new THREE.SphereGeometry(1, 48, 34).scale(w, h, d), weave), x, y, z, tilt);
/** Stitches across a line on a ball of cloth at that place, big and plain. */
const sewn = (p: Piece, x: number, y: number, z: number, [w, h, d]: Point, ...line: readonly Two[]): void => {
  for (const [u, v] of line) { const deepAt = d * sqrt(max(0, 1 - (u / w) ** 2 - (v / h) ** 2)); p.box(thread, x + u, y + v, z + deepAt + .3, 5.4, 1.5, 1.2, .12); }
};
const bear: Trophy = [(p, its) => {
  const head = its.joint(0, 13, 2, p), arm = its.joint(-19, 2, 6, p), pulls = its.joint(0, 0, 0, arm), more = its.joint(9, -19, 21.4, p);
  const red = checks(0xc9413a, 0x8f2b2a, 0xf2e3cc, 5), dots = spots(0x3d6ea8, 0xf6f0de, 9, 2.7), cord = stripesOf(0xb98a52, 0x96693a, 3.2), tick = stripesOf(0xf3ead6, 0x5a86b8, 4, .7), plaid = checks(0x4f8a5b, 0x35653f, 0xe9d57c, 6), rose = spots(0xe9b8bf, 0xb8405a, 8, 2.2), plain = stripesOf(0xe0c79a, 0xd6bb8a, 6);
  // Sitting: its body in two halves, a leg and an arm of each cloth.
  p.shape(cloth, woven(new THREE.SphereGeometry(1, 60, 42).scale(25, 27, 21), (x, y, z) => (x < 0 ? cord(x, y, z) : dots(x, y, z))), 0, -20, 0);
  sewn(p, 0, -20, 0, [25, 27, 21], [0, 14], [0, 7], [0, 0], [0, -7], [0, -14]);
  for (const [s, leg, sole] of [[-1, red, rose], [1, plaid, tick]] as const) { stuffed(p, leg, s * 23, -38, 15, 13.4, 12, 19, 0); p.shape(cloth, woven(new THREE.SphereGeometry(1, 40, 28).scale(10.4, 10.4, 3), sole), s * 24, -37, 32); for (let k = 0; k < 9; k++) { const a = k * TAU / 9; p.box(felt, s * 24 + sin(a) * 10.6, -37 + cos(a) * 10.6, 31.4, 1.2, 4, 1.2, -a); } }
  // The arm that has the cloth.
  stuffed(p, tick, 25, -10, 13, 8.6, 17, 8.6, .75); p.shape(coat(0xf2cf4e, -.5, .2), pressed(outlined([-11, -9], [0, -11], [12, -8], [10, 2], [12, 10], [1, 8], [-10, 11], [-8, 1]), 2, .7), 37, -23, 21, .3);
  // The arm that sews, with a needle and what is on it.
  arm.shape(cloth, woven(new THREE.SphereGeometry(1, 44, 32).scale(8.6, 17, 8.6), plaid), -5, -11, 3, -.36);
  pulls.shape(needle, new THREE.CylinderGeometry(1.1, .3, 30, 10), -12, -18, 14, -.9); pulls.shape(needle, new THREE.TorusGeometry(2, .8, 6, 16), -24, -8.4, 14);
  // Its head, seamed down the middle, no two of its pieces alike.
  head.shape(cloth, woven(new THREE.SphereGeometry(1, 72, 52).scale(25, 22, 20), (x, y, z) => (y > 7 ? tick(x, y, z) : x < 0 ? plain(x, y, z) : rose(x, y, z))), 0, 18, 0);
  sewn(head, 0, 18, 0, [25, 22, 20], [0, 1], [0, 5]); for (const x of [-19, -13, -7, 7, 13, 19]) head.box(felt, x, 25, 20 * sqrt(max(0, 1 - (x / 25) ** 2 - .1)) + .6, 1.5, 5.4, 1.2);
  for (const [s, weave] of [[-1, red], [1, cord]] as const) { stuffed(head, weave, s * 19, 35, -2, 10, 10, 5.4); head.ball(cloth, s * 19, 34.4, 2.4, 5.8, 5.8, 2.4); }
  stuffed(head, cord, 0, 11, 16, 10, 7.6, 7); head.ball(felt, 0, 15, 22.6, 4, 2.9, 2.4); head.box(felt, 0, 9.4, 22.8, 1.2, 5, 1);
  head.ball(felt, -9.4, 21, 17, 3.7, 3.7, 2); head.ball(shine, -10.4, 22.4, 18.8, 1, 1, .6); disc(head, ribbon, 9.6, 21, 17, 4.7, 2.2); for (const a of sides) head.box(thread, 9.6, 21, 18.6, 6, 1.1, .8, a * PI / 4);
  // A bow, and on its left a pin: a heart as it is in a chest.
  for (const s of sides) { p.shape(ribbon, pressed(outlined([0, 0], [s * 6, 6], [s * 14, 7], [s * 16, 0], [s * 14, -7], [s * 6, -5]), 5, 2), 0, 7, 21); } p.ball(ribbon, 0, 7, 23, 4, 4.4, 3.4);
  p.ball(heart, 13, -7, 21, 5.4, 6.6, 3.4, .5); p.ball(heart, 10.4, -3.4, 21, 3.8, 3.8, 3); p.cord(heart, 1.5, [11, -2, 22], [11, 3, 22.4], [15, 4, 22]); p.cord(vein, 1.2, [14, -2.6, 22], [15.6, 1.6, 22.4]);
  // One patch more.
  more.shape(cloth, woven(new THREE.BoxGeometry(15, 13, 1.6, 40, 36, 1), checks(0xf2cf4e, 0xd9a52c, 0xfff3c4, 3.6)), 0, 0, 0); for (const s of sides) for (const k of [-1, 1]) { more.box(thread, s * 7.6, k * 3.4, 1, 4.4, 1.3, 1); more.box(thread, k * 4, s * 6.6, 1, 1.3, 4.4, 1); }
  // The white thread, from its paw to its lap: slack, or tight.
  const slack = its.joint(0, 0, 0, p), tight = its.joint(0, 0, 0, p);
  slack.cord(thread, .75, [-43, -7, 20], [-46, -22, 24], [-34, -30, 30], [-20, -21, 26], [-8, -16, 22], [3, -18, 22]);
  const long = 40; tight.shape(thread, new THREE.CylinderGeometry(.75, .75, long, 8).translate(0, long / 2, 0), 0, 0, 0);
  const from = new THREE.Vector3(3, -18, 23), to = new THREE.Vector3(), way = new THREE.Vector3();
  its.move((rest, work) => {
    const pull = max(trip(work, .04, .2, .24, .36), trip(work, .36, .54, .72, .96)), patched = trip(work, .5, .56, .93, 1), nods = trip(rest, .08, .4, .6, .96);
    head.rotation.set(.05 + .14 * swell(work, .02, .3, .8), -.04 + .12 * nods, -.17 + .3 * nods + .08 * pull);
    arm.rotation.set(-.2 * pull, 0, -.95 * pull);
    pulls.rotation.set(0, 0, .1 * pull);
    more.scale.setScalar(max(NONE, patched)); more.rotation.z = .16;
    const on = pull > .05; slack.scale.setScalar(on ? NONE : 1);
    arm.updateMatrix(); to.set(-24, -8.4, 14).applyMatrix4(arm.matrix); way.copy(to).sub(from);
    tight.position.copy(from); tight.scale.set(on ? 1 : NONE, on ? way.length() / long : NONE, on ? 1 : NONE); tight.quaternion.setFromUnitVectors(UP, way.normalize());
  });
}, -.18, .12];

/** The nine by their keys. */
export const SCP_TROPHIES: Readonly<Record<string, Trophy>> = { biscuit: tickle, clipboard: pods, creepy_doll: josie, feedback_loop: loudHawk, snack_bag: box, sticky_note: bell, collector_shelf: blackwood, boombox: eric, gift_bag: bear };
