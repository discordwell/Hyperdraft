// Act 2, Hasp: each foe as the plain dark outline of what it is, till it is painted. What is true of each is in the notes
// of the foes; the sizes against her are in outline.ts.

import type { Draw, Pen } from "./pen.ts";
import { face, foot } from "./pen.ts";

/** A quiet man, long straight apron, the knife held down behind his leg. */
const victuallersMan: Draw = (p) => {
  foot(p, 0, 0, 12, 5);
  foot(p, 9, 0, 11, 5);
  p.limb(0, 14, 7, -1, 4, 6);
  p.limb(7, 14, 7, 8, 4, 6);
  p.limb(1, 88, 7, 1, 78, 9);
  p.mass(-3, 83, -9, 78, -12, 66, -12, 52, -14, 30, -16, 10, -16, 10, 10, 10, 10, 10, 9, 30, 11, 44, 8, 56, 11, 68, 9, 80, 3, 84);
  face(p, -0.5, 92.5, 7.6);
  p.gap(() => { p.limb(-13, 53, 0.9, 9.6, 51.5, 0.9); p.limb(8, 51, 0.9, 6, 34, 0.7); });
  // The arm hangs, sleeve rolled above the elbow, and the blade goes on where the arm ends.
  p.over(() => {
    p.limb(6, 77, 8, 11, 62, 7.4);
    p.limb(11.6, 60, 5.2, 14, 46, 4.2);
    p.round(14.4, 43.6, 2.9, 3.4);
    p.plate(12.8, 42, 16, 42, 18.4, 24, 16.6, 15, 14.6, 22);
  });
  p.over(() => { p.limb(-5, 76, 7, -9, 62, 6.4); p.limb(-9.4, 60, 5, -13, 47, 4); p.round(-13.4, 45, 3); });
};

/** An ichneumon at work: the abdomen hooped up behind her and the drill straight down from the end of it, its two sheaths thrown over in a loop. */
const sabreWasp: Draw = (p) => {
  p.limb(-14, 47, 2.6, -36, 62, 2, -50, 24, 1.5, -62, 0, 1.1);
  p.limb(-6, 46, 2.6, -18, 28, 2, -24, 0, 1.2);
  p.limb(4, 46, 3, 26, 38, 2.2, 54, 24, 1.7, 70, 0, 1.2);
  // The wings, thin as they are: their edge and three veins.
  p.mass(0, 55, 18, 57, 42, 49, 64, 38, 70, 31, 62, 29, 38, 35, 10, 47);
  p.gap(() => { p.mass(12, 53, 24, 52.6, 34, 49, 26, 47, 12, 49); p.mass(38, 47.6, 52, 41, 62, 34.6, 60, 33, 46, 38, 32, 44.4); p.mass(20, 45, 32, 42, 46, 35.6, 40, 36, 26, 40); });
  p.whip(2, 52, 2.6, 12, 57, 3.6, 19, 70, 8, 27, 86, 8.8, 39, 92, 7.4, 47, 84, 4, 49, 76, 2.4);
  p.gap(() => { for (const [x, y, u, v] of [[13, 67, 23, 63], [16, 76, 26.4, 72], [20, 86, 30, 80], [28, 94, 35, 86], [40, 97, 42, 88]] as const) p.limb(x, y, 0.8, u, v, 0.8); });
  p.whip(48, 80, 1.3, 60, 99, 1.3, 78, 92, 1.2, 84, 64, 1.1, 76, 38, 0.9);
  p.limb(48.6, 82, 2, 48.6, 0, 1.3);
  p.mass(-20, 52, -14, 59, -2, 58, 5, 52, 3, 46, -8, 43, -18, 46);
  p.over(() => p.round(-24, 50, 4.6, 6.4, 0.1), 0.8);
  p.whip(-26, 55, 1.3, -40, 70, 1.2, -58, 70, 1, -72, 58, 0.8);
  p.whip(-27, 53, 1.3, -44, 58, 1.2, -60, 48, 1, -68, 32, 0.8);
  p.over(() => {
    p.limb(-12, 46, 3.2, -28, 58, 2.4, -38, 22, 1.7, -46, 0, 1.3, -52, 0, 1);
    p.limb(-4, 45, 3.2, -6, 28, 2.4, -8, 4, 1.5, -15, 0, 1.1);
    p.limb(3, 46, 3.8, 24, 55, 2.8, 32, 24, 1.9, 40, 0, 1.4, 34, 0, 1);
  }, 0.7);
};

/** The legs of a bedbug, bent out and hooked, from its rim at `y` to `down`. */
const bugLegs = (p: Pen, y: number, knee: number, down: number, near: boolean): void => {
  for (const [x, out] of near ? ([[-30, -22], [-2, -8], [26, 20]] as const) : ([[-18, -36], [8, 10], [36, 34]] as const)) {
    p.limb(x, y, 5.6, x + out * 0.7, knee, 5, x + out * 1.5, down + 4, 3, x + out * 1.5 - 5, down, 2, x + out * 1.5 - 9, down + 2.6, 1.2);
  }
};
const bugHead = (p: Pen, x: number, y: number): void => {
  p.mass(x - 12, y, x - 9, y + 5, x, y + 6, x + 4, y, x, y - 6, x - 8, y - 5);
  p.limb(x - 9, y - 2, 3, x - 4, y - 14, 2, x + 2, y - 11, 1.4);
  p.limb(x - 8, y + 3, 2.2, x - 18, y + 14, 2, x - 32, y + 14, 1.6, x - 40, y + 5, 1.2);
  p.limb(x - 5, y + 5, 2.2, x - 10, y + 20, 2, x - 24, y + 25, 1.6, x - 33, y + 20, 1.2);
};
/** Flat as a plate seen by its edge. */
const chinch: Draw = (p) => {
  bugLegs(p, 32, 46, 0, false);
  p.mass(-58, 31, -58, 31, -30, 37, 6, 39.6, 44, 37, 72, 30, 72, 30, 40, 26, 0, 24.6, -34, 26);
  p.gap(() => { for (const x of [-32, -14, 4, 22, 38, 52]) p.limb(x, 42, 1, x + 5, 22, 1); });
  bugHead(p, -60, 31);
  p.over(() => bugLegs(p, 29, 44, 0, true), 0.9);
};
/** Drunk full: round as a loaf, the bands drawn apart, its feet off the floor. */
const chinchFull: Draw = (p) => {
  bugLegs(p, 20, 22, 7, false);
  p.mass(-46, 48, -38, 78, -6, 96, 34, 93, 62, 68, 64, 36, 44, 8, 4, 0, -32, 10, -46, 28);
  p.gap(() => { for (const [x, b] of [[-24, 6], [-5, 9], [16, 11], [37, 12]] as const) p.whip(x, 102, 2.6, x + b, 48, 3, x - 2, -4, 2.6); });
  p.over(() => bugHead(p, -46, 27));
  p.over(() => bugLegs(p, 16, 20, 5, true), 0.9);
};

/** Down on one knee, bent to the work: from each hand one finger as long as his arm, and the roll of picks open before him. */
const dubber: Draw = (p) => {
  foot(p, 38, 0, 15, 6);
  p.limb(12, 36, 15, 14, 6, 11, 36, 6, 8);
  p.limb(-4, 88, 9, -1, 78, 12);
  p.mass(-8, 82, -15, 70, -12, 54, -4, 40, 4, 28, 20, 28, 26, 40, 24, 58, 17, 74, 4, 84);
  face(p, -10, 92, 10.4, 12);
  p.gap(() => { p.limb(-15, 94, 0.9, -5, 92.4, 0.9); p.round(-15.4, 92.6, 1.5); });
  p.limb(-14, 60, 7, -24, 48, 6, -36, 50, 5);
  p.whip(-35, 51, 4, -52, 56, 2.8, -74, 50, 1.4);
  p.over(() => { p.limb(8, 36, 15, -17, 36, 11, -15, 6, 8); foot(p, -13, 0, 15, 6); });
  p.over(() => { p.limb(6, 74, 10, -8, 57, 8, -28, 70, 6); p.round(-30, 71, 4); });
  p.whip(-30, 72, 4, -50, 80, 3, -72, 78, 1.4);
  p.plate(-78, 0, -44, 0, -44, 2.6, -78, 2.6);
  p.round(-42, 4.4, 4.4);
  for (const [x, lean, h] of [[-74, -2, 12], [-68, 1, 15], [-62, -1, 11], [-56, 2, 14], [-50, 0, 10]] as const) { p.limb(x, 2, 1.3, x + lean, h, 1.3, x + lean - 2.6, h + 1.4, 1.1); }
};

/** A head as high and round as the body behind it, on eight thin banded legs; the two in front are lifted. */
const spitter: Draw = (p) => {
  const leg = (...j: number[]): void => { p.limb(...j); };
  leg(-14, 44, 3.2, -40, 70, 2.6, -56, 22, 1.9, -64, 0, 1.3);
  leg(4, 42, 3.2, 8, 72, 2.6, 22, 24, 1.9, 26, 0, 1.3);
  leg(6, 42, 3.2, 44, 72, 2.6, 66, 26, 1.9, 74, 0, 1.3);
  leg(-24, 46, 3.2, -52, 78, 2.6, -80, 60, 2, -92, 70, 1.3);
  p.mass(8, 58, 18, 70, 36, 72, 49, 60, 50, 44, 40, 31, 22, 30, 8, 42);
  p.mass(-44, 46, -40, 60, -26, 74, -8, 76, 6, 64, 8, 50, 0, 40, -18, 36, -36, 37);
  p.mass(-44, 48, -48, 40, -47, 30, -42, 29, -38, 38);
  p.over(() => {
    leg(-26, 42, 3.8, -56, 92, 3, -86, 78, 2.2, -104, 92, 1.4);
    leg(-16, 40, 3.8, -30, 62, 3, -38, 22, 2.2, -46, 0, 1.4);
    leg(0, 39, 3.8, -2, 62, 3, 6, 24, 2.2, 6, 0, 1.4);
    leg(6, 40, 3.8, 34, 62, 3, 48, 24, 2.2, 56, 0, 1.4);
  }, 0.8);
  // The bands.
  p.gap(() => {
    for (const [x, y, a, b] of [[-42, 69, 1.7, 1], [-66, 87.3, 0.5, -1], [-34.5, 40, 1, 0.2], [2.4, 40, 1, -0.2], [41.5, 42, 1, 0.4], [-79, 81, 0.5, -1], [-41, 12, 1, 0.3], [5.8, 12, 1, 0], [52, 12, 1, 0.3], [60, 41, 1, 0.4], [-49, 43, 1, 0.3]] as const) p.limb(x - a * 2.4, y - b * 2.4, 1.7, x + a * 2.4, y + b * 2.4, 1.7);
    p.round(-37, 55, 1.6); p.round(-33, 60, 1.4);
  });
};

/** A bean hung in the middle of its legs, which go up out of the picture and come down round it. */
const longLegs: Draw = (p) => {
  const legs = [[-4, -28, 116, -50, 0], [-3, -46, 106, -72, 0], [-2, -13, 121, -26, 0], [-5, -62, 88, -92, 0], [4, 27, 117, 48, 0], [5, 44, 108, 70, 0], [4, 12, 122, 24, 0], [6, 60, 90, 90, 0]] as const;
  for (const [x, kx, ky, fx, fy] of legs) {
    p.limb(x, 54, 1.8, kx, ky, 1.4, fx, fy, 0.9);
    p.limb(kx + (x - kx) * 0.05, ky + (54 - ky) * 0.05, 1.4, kx, ky, 2.2, kx + (fx - kx) * 0.05, ky - ky * 0.05, 1.3);
  }
  p.mass(-13, 50, -12, 57, -4, 60, 2, 56, 10, 60, 22, 58, 27, 50, 22, 43, 10, 43, 2, 47, -6, 44);
  p.limb(-12, 48, 1.6, -18, 42, 1.4, -16, 38, 1);
};

/** The spiny leg of a cockroach. */
const roachLeg = (p: Pen, ...j: number[]): void => {
  p.limb(...j);
  const [x, y, , u, v] = j.slice(3) as [number, number, number, number, number];
  for (const t of [0.2, 0.42, 0.64, 0.86]) { const a = x + (u - x) * t, b = y + (v - y) * t, l = Math.hypot(u - x, v - y), nx = -(v - y) / l, ny = (u - x) / l; for (const s of [1, -1]) p.limb(a, b, 1.5, a + s * nx * 6 + ((u - x) / l) * 5, b + s * ny * 6 + ((v - y) / l) * 5, 0.5); }
};
const roachBody = (p: Pen): void => {
  roachLeg(p, 12, 32, 9, 42, 46, 6, 78, 12, 3, 98, 2, 1.8);
  roachLeg(p, -14, 30, 8, -20, 12, 5, 10, 6, 3, 20, 1, 1.8);
  p.mass(-40, 32, -36, 46, -10, 58, 30, 58, 70, 46, 96, 32, 96, 32, 64, 26, 10, 22, -30, 24);
  p.limb(88, 34, 3, 108, 44, 1.2);
  p.limb(86, 31, 3, 108, 32, 1.2);
  p.gap(() => { p.whip(-30, 53, 1.2, 10, 45, 1.2, 60, 38, 1.2, 92, 33, 1); });
};
/** One long flat shield that hides the head, and two feelers longer than all of it. */
const blackbeetle: Draw = (p) => {
  p.whip(-70, 28, 2, -100, 52, 1.6, -108, 80, 1.2, -90, 104, 0.8);
  p.whip(-68, 30, 2, -82, 66, 1.6, -52, 94, 1.2, 0, 100, 0.8);
  roachLeg(p, -44, 30, 8, -66, 20, 5, -88, 8, 3, -104, 1, 1.8);
  roachBody(p);
  p.over(() => p.mass(-76, 28, -68, 42, -48, 51, -32, 50, -26, 36, -34, 24, -58, 21));
  p.over(() => { roachLeg(p, -34, 28, 9, -50, 16, 6, -72, 8, 3.4, -84, 0, 1.8); roachLeg(p, 22, 28, 10, 40, 14, 6, 66, 8, 3.4, 82, 0, 1.8); }, 0.8);
};
/** The same with a clean hole where the head was, and walking. */
const blackbeetleHeadless: Draw = (p) => {
  roachBody(p);
  // Where the head and the neck plate were: a torn edge.
  p.gap(() => p.plate(-60, 10, -26, 10, -30, 25, -24, 29, -31, 33, -24, 38, -31, 42, -25, 47, -30, 60, -60, 60));
  p.over(() => { roachLeg(p, -18, 28, 9, -42, 44, 6, -68, 34, 3.4, -84, 40, 1.8); roachLeg(p, 22, 28, 10, 40, 14, 6, 66, 8, 3.4, 82, 0, 1.8); }, 0.8);
};

/** Bent sideways under one claw as big as the rest of him; the other hand is a little one. */
const chuckerOut: Draw = (p) => {
  p.limb(13, 46, 15, 24, 24, 11, 24, 6, 9);
  foot(p, 26, 0, 18, 7);
  p.limb(4, 46, 15, -8, 26, 12, -6, 6, 9);
  foot(p, -4, 0, 18, 7);
  p.mass(-12, 78, -14, 64, -6, 50, -4, 40, 20, 40, 24, 54, 26, 70, 20, 82, 6, 86);
  p.limb(-2, 84, 14, -5, 90, 13);
  face(p, -8, 95, 8.4, 12);
  // The little claw on his hip.
  p.limb(22, 77, 9, 34, 62, 6.4, 28, 48, 4.4);
  p.limb(28, 48, 3.6, 24, 42, 2);
  p.limb(28, 48, 3.6, 30, 41, 1.8);
  p.over(() => {
    p.limb(-4, 74, 12, -10, 58, 12, -20, 44, 13);
    // The palm of it, the finger that does not move, and the one that does.
    p.mass(-14, 30, -28, 24, -46, 32, -56, 48, -62, 66, -66, 84, -62, 96, -56, 84, -50, 70, -42, 62, -30, 58, -18, 50, -12, 40);
    p.mass(-22, 56, -34, 62, -44, 78, -50, 98, -44, 108, -38, 98, -30, 84, -20, 72, -16, 62);
  }, 1.3);
  p.gap(() => p.whip(-18, 58, 1.2, -32, 60, 1.4, -42, 66, 1.6));
};

/** Curled round her eggs, and over her own back the two bent pincers, open. */
const earwig: Draw = (p) => {
  for (const [x, u] of [[-36, -48], [-14, -20], [22, 30]] as const) p.limb(x, 20, 5, u, 26, 4, u - 4, 0, 2.4);
  p.whip(-60, 20, 2.4, -78, 44, 1.8, -64, 66, 1.4, -44, 70, 1);
  p.whip(-62, 18, 2.4, -88, 30, 1.8, -96, 52, 1.4, -88, 70, 1);
  // Head, neck plate, the short wing-cases, and the long bare back that goes up and over.
  p.mass(-70, 16, -64, 25, -54, 26, -48, 18, -54, 9, -66, 8);
  p.mass(-52, 20, -46, 30, -32, 32, -28, 20, -34, 10, -48, 10);
  p.whip(-32, 21, 21, -8, 23, 24, 22, 24, 25, 46, 34, 25, 56, 54, 23, 46, 74, 20, 30, 82, 16);
  p.gap(() => { for (const [x, y, u, v] of [[-7, 38, -6, 8], [8, 39, 10, 8], [24, 40, 31, 9], [36, 46, 52, 17], [42, 54, 70, 38], [44, 60, 70, 58], [40, 66, 62, 76], [34, 70, 48, 90]] as const) p.limb(x, y, 1.3, u, v, 1.3); });
  p.mass(34, 74, 22, 74, 16, 82, 20, 90, 34, 92);
  p.whip(20, 87, 6, 2, 101, 5, -20, 99, 4, -34, 86, 1.6);
  p.whip(18, 78, 6, 4, 68, 5, -14, 66, 4, -28, 76, 1.6);
  for (const [x, y] of [[-30, 5.4], [-19, 5.4], [-8, 5.4], [3, 5.4], [14, 5.4], [-24, 14.4], [-13, 14.6], [-2, 14.6], [9, 14.2], [-18, 23], [-6, 23.4], [4, 22.6]] as const) p.over(() => p.round(x, y, 5.6, 5.3), 1.2);
};
/** One of the young, straight and thin. */
const earwigYoung: Draw = (p) => {
  for (const [x, u] of [[-30, -48], [-14, -20], [2, 14]] as const) { p.limb(x, 34, 6, u, 40, 5, u - 6, 0, 3); p.limb(x + 6, 34, 5, u + 18, 34, 4, u + 20, 0, 2.6); }
  p.whip(-62, 46, 4, -88, 78, 3, -120, 92, 2);
  p.whip(-64, 42, 4, -100, 60, 3, -132, 54, 2);
  p.mass(-76, 40, -66, 53, -50, 52, -46, 38, -54, 27, -70, 28);
  p.whip(-48, 40, 21, -20, 38, 23, 20, 38, 23, 56, 42, 17, 74, 46, 12);
  p.limb(74, 50, 6, 100, 62, 4, 116, 62, 2);
  p.limb(74, 43, 6, 102, 46, 4, 118, 52, 2);
  p.gap(() => { for (const x of [-28, -10, 8, 26, 44, 60]) p.limb(x, 54, 1.8, x + 2, 26, 1.8); });
};

/** Reared up like a boxer: two clubs folded tight under the chin, the eyes on their stalks looking two ways, the tail fan flat behind. */
const thumbSplitter: Draw = (p) => {
  // The tail fan, spined.
  p.mass(84, 16, 96, 26, 112, 24, 118, 16, 118, 16, 108, 13, 118, 8, 118, 8, 110, 5, 114, 0, 114, 0, 96, 0, 84, 5);
  for (const x of [30, 46, 62, 78]) p.mass(x - 4, 12, x - 9, 3, x - 5, 0, x + 2, 3, x + 5, 12);
  p.whip(-12, 74, 20, -9, 58, 22, 0, 40, 24, 16, 24, 26, 38, 17, 26, 64, 15, 24, 90, 13, 18);
  p.gap(() => { for (const [x, y, u, v] of [[-24, 56, 4, 62], [-18, 44, 11, 53], [-9, 32, 19, 44], [6, 14, 24, 38], [24, 4, 33, 34], [43, 2, 47, 32], [60, 1, 62, 30], [76, 1, 77, 28]] as const) p.limb(x, y, 1.3, u, v, 1.3); });
  // Three thin walking legs.
  for (const [x, y, u] of [[0, 32, -22], [8, 26, -8], [16, 20, 6]] as const) p.limb(x, y, 4, u, 22, 3, u - 5, 0, 2);
  // The head is no more than the front of it, with the eyes, a barrel each on a short stalk, turned two ways.
  p.mass(-27, 82, -24, 90, -14, 95, -2, 92, 6, 78, 4, 66, -8, 62, -22, 70);
  p.limb(-20, 89, 4.6, -26, 98, 4);
  p.limb(-31.6, 98.6, 6, -23, 103, 6.6);
  p.limb(-11, 91, 4.6, -9, 101, 4);
  p.limb(-9.6, 100, 6, -6.4, 109, 6.6);
  p.mass(-24, 82, -36, 92, -48, 92, -48, 92, -42, 82, -26, 76);
  p.whip(-26, 82, 1.6, -48, 78, 1.2, -62, 88, 1);
  p.whip(-26, 80, 1.6, -50, 70, 1.2, -66, 74, 1);
  // The clubs: the arm down and out, the fist folded back up, its heel to her.
  const club = (x: number, y: number): void => p.put(x, y, 1, () => { p.limb(16, 6, 8, -6, -10, 10); p.mass(-14, -12, -17, 2, -13, 14, -5, 18, 1, 12, 0, -4, -4, -15); p.limb(-6, 14, 5, 9, 11, 3.4); });
  p.over(() => club(-20, 60));
  p.over(() => club(-32, 50));
};

/** Whose shell he stands in: how wide its shoulders are, how low it hangs on him, and the man's own neck above it. */
type Suit = { readonly wide: number; readonly top: number; readonly head: number; readonly shins: number };
const suited = (p: Pen, { wide: w, top, head, shins }: Suit): void => {
  // Legs: shins of his own where the greaves end short.
  for (const [x, s] of [[w * 0.32, 1], [-w * 0.36, -1]] as const) {
    const g = shins > 4 ? shins : 5;
    p.plate(x * 0.7 - w * 0.3, 44, x * 0.7 + w * 0.3, 44, x + w * 0.24, 26, x - w * 0.26, 26);
    p.over(() => p.mass(x - w * 0.28, 27, x - w * 0.2, 31, x + w * 0.16, 31, x + w * 0.26, 26, x + w * 0.22, 16, x + s + w * 0.17, g, x + s + w * 0.17, g, x + s - w * 0.2, g, x + s - w * 0.2, g, x - w * 0.26, 17), 0.9);
    if (shins > 4) p.limb(x + s, g + 2, 5, x + s, 4, 4.4);
    p.over(() => foot(p, x + s + (shins > 4 ? 0 : w * 0.08), 0, shins > 4 ? 11 : 10 + w * 0.26, shins > 4 ? 4.4 : 6.4), shins > 4 ? 0 : 0.8);
  }
  // Neck and head stand up out of the collar.
  p.limb(0, top, 6.4, -1, 100 - head * 1.6, 6);
  p.mass(-w * 0.5, top - 2, -w * 0.64, top - 16, -w * 0.52, 56, -w * 0.66, 38, -w * 0.66, 38, w * 0.66, 38, w * 0.66, 38, w * 0.5, 56, w * 0.62, top - 14, w * 0.46, top - 1, 0, top - 4);
  p.gap(() => { for (const y of [56, 50, 44]) p.whip(-w * 0.8, y - 1.4, 1.2, 0, y + 1, 1.2, w * 0.8, y - 1.4, 1.2); });
};
const pauldron = (p: Pen, x: number, y: number, r: number): void => {
  p.over(() => p.mass(x - r, y - r * 0.5, x - r * 0.9, y + r * 0.5, x, y + r * 0.95, x + r * 0.9, y + r * 0.4, x + r, y - r * 0.7, x + r, y - r * 0.7, x, y - r * 0.35, x - r, y - r * 0.9));
  p.gap(() => p.whip(x - r * 1.1, y - r * 0.1, 1.1, x, y + r * 0.45, 1.1, x + r * 1.1, y - r * 0.16, 1.1));
};
/** The first: a thin neck out of a suit made for somebody twice as wide; a mace. */
const queue1: Draw = (p) => {
  suited(p, { wide: 40, top: 82, head: 6.4, shins: 0 });
  face(p, -2, 93.4, 6.6);
  p.over(() => { p.limb(16, 72, 14, 24, 54, 13, 20, 38, 11); p.mass(14, 38, 13, 26, 18, 20, 21, 28, 25, 20, 28, 28, 26, 38); });
  pauldron(p, 17, 75, 14);
  p.over(() => { p.limb(-17, 70, 14, -28, 54, 13, -36, 58, 11); p.round(-38, 58, 6.4); });
  p.limb(-38, 8, 2.8, -38, 92, 2.8);
  p.round(-38, 95, 6);
  for (const a of [0, 60, 120, 180, 240, 300]) p.put(-38, 95, 1, () => p.plate(-2, 4, 2, 4, 0, 11), a);
  pauldron(p, -17, 76, 14);
};
/** The second: on his toes, a size too big, a short sword. */
const queue2: Draw = (p) => {
  p.put(0, 3, 0.97, () => suited(p, { wide: 32, top: 81, head: 8, shins: 0 }));
    face(p, -5, 92.4, 7.6, 6);
  p.over(() => { p.limb(13, 72, 11, 22, 56, 10, 14, 44, 8); p.round(12, 42, 4.6); });
  p.limb(12, 47, 2.4, 13, 37, 2.4);
  p.limb(6, 41, 2, 19, 43, 2);
  p.plate(14, 38, 10.6, 37.4, 17, 6, 19.4, 13);
  pauldron(p, 13, 75, 10.6);
  p.over(() => { p.limb(-13, 71, 11, -21, 56, 10, -28, 64, 8); p.round(-30, 66, 4.6); });
  pauldron(p, -13, 75, 10.6);
};
/** The third: in the shell of somebody smaller, wrists and shins out of it; big ears, a stick. */
const queue3: Draw = (p) => {
  suited(p, { wide: 23, top: 79, head: 8.4, shins: 17 });
  face(p, -1.6, 90.6, 9);
  p.gap(() => p.whip(0.4, 87, 0.9, 1, 92.6, 1, 4.4, 93, 0.9, 4, 88.6, 0.9, 1.6, 86.6, 0.8));
  p.limb(11, 72, 8, 17, 57, 7);
  p.limb(17, 57, 4, 13, 42, 3.4);
  p.round(13, 40, 3.2);
  pauldron(p, 9, 74, 8);
  p.over(() => { p.limb(-10, 71, 8, -17, 58, 7); p.limb(-17, 58, 4, -25, 47, 3.4); p.round(-26, 46, 3.4); });
  p.limb(-31, 0, 2.6, -25, 62, 2.6);
  pauldron(p, -10, 74, 8);
};
/** The last: a shirt, bare legs, holding his elbows, leaning out to see. */
const queue4: Draw = (p) => {
  p.limb(6, 34, 8, 5, 20, 6, 8, 4, 4.4);
  foot(p, 9, 0, 13, 4.6);
  p.limb(-2, 34, 8, -6, 20, 6, -4, 4, 4.4);
  foot(p, -3, 0, 13, 4.6);
  p.limb(-8, 88, 6, -5, 78, 7);
  p.mass(-8, 82, -16, 74, -15, 60, -13, 44, -14, 27, -14, 27, -6, 29, 4, 26, 15, 28, 15, 28, 13, 46, 11, 62, 8, 76, 0, 83);
  face(p, -11, 91, 9, 8);
  p.gap(() => { p.limb(-8, 27, 0.9, -6, 38, 0.8); p.limb(7, 26, 0.9, 6, 40, 0.8); });
  // Both arms folded before him, a hand on each elbow.
  p.over(() => { p.limb(4, 74, 7.6, 7, 59, 6.4, -14, 60, 5.4); p.round(-16, 60, 3.6); });
  p.over(() => { p.limb(-15, 72, 7, -22, 57, 6, -2, 55, 5.2); p.round(0, 55, 3.4); });
};

/** One great beam over everything; out of the hole in it the beetle hangs, head first. */
const deathWatch: Draw = (p) => {
  // The post it lies on, with its brace, and the beam from edge to edge.
  p.plate(-190, 82, 96, 80, 96, 106, -190, 108);
  p.plate(62, 0, 80, 0, 80, 84, 62, 84);
  p.plate(62, 40, 62, 52, 30, 84, 18, 84);
  p.gap(() => { p.limb(-190, 100, 1, -60, 99, 1); p.limb(-150, 89, 1, -52, 88, 1); p.limb(40, 90, 1, 96, 89, 1); p.limb(26, 98, 1, 70, 98, 1); p.round(71, 92, 2); });
  p.gap(() => p.round(-8, 90, 30, 17));
  // Hind end in the hole; the hood of its neck comes down over the head.
  p.mass(-24, 96, -8, 103, 10, 97, 16, 80, 14, 66, 2, 58, -18, 58, -30, 67, -30, 82);
  p.gap(() => { p.whip(-36, 76, 1.4, -8, 84, 1.6, 22, 76, 1.4); p.limb(-7, 104, 1.1, -7, 84, 1.1); });
  p.mass(-24, 62, -22, 50, -12, 42, -2, 42, 8, 50, 9, 62, -8, 68);
  p.gap(() => p.whip(-28, 58, 1.2, -8, 52, 1.4, 13, 58, 1.2));
  p.limb(-19, 50, 2, -30, 46, 1.8, -36, 38, 1.8);
  p.limb(-36, 38, 2.4, -37, 34, 3.2, -37.4, 29, 2);
  p.limb(3, 48, 2, 13, 42, 1.8, 18, 34, 1.8);
  p.limb(18, 34, 2.4, 19, 30, 3.2, 19.4, 25, 2);
  p.over(() => { p.limb(-26, 70, 6, -46, 70, 5, -50, 84, 3.4, -46, 90, 2); p.limb(12, 70, 6, 32, 70, 5, 37, 84, 3.4, 33, 90, 2); }, 1);
};

const nine = (p: Pen, x: number, y: number, k: number): void => p.put(x, y, k, () => p.whip(3.8, 4, 1.8, 2.8, 7.4, 1.8, 0, 8.8, 1.8, -3, 7.4, 1.9, -4, 4, 2, -3, 0.6, 1.9, 0, -0.6, 1.8, 2.8, 0.8, 1.7, 3.8, 4, 1.8, 3.6, -1.6, 1.8, 1, -6.6, 1.7, -3.4, -8.6, 1.5));
/** A plain narrow door with its number, shut, and the threads that run out from under it. */
export const doorShut = (p: Pen): void => {
  p.plate(-31, 0, 31, 0, 31, 100, -31, 100);
  p.gap(() => { p.plate(-24, 3, -22.6, 3, -22.6, 92.6, 22.6, 92.6, 22.6, 3, 24, 3, 24, 94, -24, 94); p.limb(-7.6, 5, 0.8, -7.6, 91, 0.8); p.limb(7.6, 5, 0.8, 7.6, 91, 0.8); nine(p, 0.5, 70, 1.5); p.round(-17, 46, 1.9); p.limb(-17, 45, 1.2, -17, 40, 1.2); });
  for (const [x, u, v] of [[-26, -84, 1], [-24, -66, 8], [-27, -58, 1], [26, 82, 1], [25, 66, 9], [27, 56, 1]] as const) p.limb(x, 1, 1.2, u, v, 0.6);
};
const numberNineShut: Draw = (p) => doorShut(p);
/** The same thrown open: the door hangs at the side by its hinge, and in the doorway two smooth jaws and the first four legs. */
export const doorOpen = (p: Pen): void => {
  p.plate(-31, 0, 31, 0, 31, 100, -31, 100);
  p.gap(() => p.plate(-24, 3, 24, 3, 24, 94, -24, 94));
  p.plate(33, -1, 66, -6, 66, 108, 33, 98);
  p.gap(() => { p.put(49.5, 70, 1.4, () => nine(p, 0, 0, 1.1)); p.limb(44, 2, 0.8, 44, 98, 0.8); p.limb(55, 0, 0.8, 55, 102, 0.8); });
  p.limb(29, 84, 4, 36, 84, 4);
  p.limb(29, 16, 4, 36, 16, 4);
};
const numberNine: Draw = (p) => {
  doorOpen(p);
  p.mass(-20, 62, -17, 74, -8, 81, 8, 81, 17, 74, 20, 62, 12, 54, -12, 54);
  p.gap(() => { for (const x of [-8.4, -2.8, 2.8, 8.4]) p.round(x, 74, 1.5); p.round(-6, 69.4, 1.2); p.round(6, 69.4, 1.2); });
  for (const s of [-1, 1]) {
    p.over(() => p.mass(s * 1.2, 62, s * 10, 66, s * 17, 58, s * 18, 44, s * 12, 32, s * 4, 31, s * 1.2, 40));
    p.over(() => p.whip(s * 11, 35, 5, s * 12, 22, 4, s * 5, 13, 2.6, s * 1.4, 10, 1.4), 0.9);
  }
  p.over(() => {
    p.limb(-15, 58, 9, -36, 78, 8, -45, 60, 6, -42, 48, 4);
    p.limb(-15, 46, 9, -38, 44, 8, -48, 26, 6, -46, 14, 4);
  }, 1.3);
  p.over(() => {
    p.limb(15, 58, 9, 30, 70, 8, 41, 56, 6, 39, 45, 4);
    p.limb(15, 46, 9, 32, 38, 8, 41, 24, 6, 39, 13, 4);
  }, 1.3);
};

/** Ten legs over a house front, no shell anywhere; one claw is the bigger. */
export const robberCrab = (p: Pen): void => {
  const leg = (s: number, ...j: number[]): void => p.limb(...j.map((n, i) => (i % 3 === 0 ? n * s : n)));
  for (const s of [-1, 1]) {
    leg(s, 14, 66, 9, 50, 96, 9, 84, 62, 6.4, 100, 30, 1.6);
    leg(s, 14, 56, 10, 52, 74, 10, 82, 30, 7, 90, 0, 1.6);
  }
  // The great split back behind, and the head end before it.
  p.mass(-28, 78, -22, 95, 0, 101, 22, 95, 28, 78, 20, 60, -20, 60);
  p.gap(() => { p.whip(-13, 100, 1.2, -17, 80, 1.3, -11, 60, 1.2); p.whip(13, 100, 1.2, 17, 80, 1.3, 11, 60, 1.2); p.limb(0, 102, 1.2, 0, 74, 1.2); });
  for (const s of [-1, 1]) p.over(() => (s < 0 ? leg(s, 14, 48, 10, 44, 50, 9, 56, 24, 6) : leg(s, 14, 48, 10, 44, 50, 9, 58, 18, 6, 58, 0, 1.6)));
  p.over(() => p.mass(-22, 50, -20, 66, -7, 74, 0, 80, 7, 74, 20, 66, 22, 50, 12, 36, -12, 36));
  for (const s of [-1, 1]) { p.limb(s * 5, 70, 2.4, s * 9, 82, 2); p.round(s * 9.6, 84, 2.6, 3.6, -s * 0.3); p.whip(s * 8, 68, 1.6, s * 26, 88, 1.2, s * 44, 112, 0.8); }
  // The claws: the left as big as its body.
  p.over(() => { p.limb(-16, 46, 13, -38, 40, 13, -40, 28, 12); p.mass(-28, 32, -30, 18, -42, 2, -46, 0, -44, 12, -48, 18, -56, 4, -61, 4, -62, 22, -54, 36, -40, 40); }, 1.3);
  p.over(() => { p.limb(15, 44, 10, 30, 36, 9, 30, 26, 8); p.mass(24, 28, 22, 16, 26, 4, 29, 3, 29, 13, 32, 15, 36, 4, 39, 6, 40, 20, 34, 30); });
  for (const s of [-1, 1]) p.over(() => p.limb(s * 6, 40, 4, s * 11, 28, 3, s * 5, 20, 2), 0.8);
};
const robber: Draw = (p) => robberCrab(p);

/** A copper as big as a cart, on its three feet; `steam`, nothing. */
export const copper = (p: Pen): void => {
  p.limb(-44, 12, 9, -50, 0, 7);
  p.limb(44, 12, 9, 50, 0, 7);
  p.limb(0, 8, 9, 0, 0, 8);
  p.mass(-58, 44, -58, 44, -64, 30, -56, 12, -34, 4, 0, 2, 34, 4, 56, 12, 64, 30, 58, 44, 58, 44);
  p.plate(-64, 43, 64, 43, 64, 49, -64, 49);
  p.gap(() => p.limb(-60, 42.4, 1, 60, 42.4, 1));
  for (const s of [-1, 1]) { p.whip(s * 60, 34, 3, s * 73, 33, 3, s * 72, 22, 3, s * 61, 22, 3); }
};
/** Very wide, in a high cap, behind the copper; the long fork upright in one hand, the other on the lid. */
const victualler: Draw = (p) => {
  p.mass(-38, 46, -41, 60, -34, 74, -16, 81, 16, 81, 34, 74, 41, 60, 38, 46);
  p.mass(-14, 80, -15, 88, -11, 95, 9, 95, 13, 88, 13, 80, 6, 74, -8, 74);
  p.mass(-14, 86, -19, 84, -18, 81.5, -13, 82);
  // Moustache, and the cap.
  p.gap(() => p.whip(-18, 80, 1, -9, 81.6, 1.8, 0, 78.4, 1));
  p.over(() => p.mass(-13, 93.4, -13, 93.4, 11, 95, 11, 95, 13, 108, 17, 114, 8, 119, -6, 119, -16, 114, -12, 106), 1);
  p.gap(() => p.limb(-15, 97.4, 1, 14, 98.8, 1));
  copper(p);
  // The lid, pushed to one side.
  p.over(() => { p.mass(8, 49.6, 8, 49.6, 20, 56, 40, 58, 58, 55, 68, 49.6, 68, 49.6); p.round(39, 60, 3.4, 2.8); });
  p.over(() => { p.limb(32, 70, 14, 46, 64, 11, 42, 62, 8); p.round(40, 63, 5, 3.6); });
  p.over(() => { p.limb(-32, 70, 14, -48, 58, 11, -53, 64, 8); p.round(-54, 66, 5); });
  p.limb(-54, 20, 2.4, -54, 98, 2.4);
  p.whip(-54, 97, 2.4, -60, 101, 2.2, -60, 116, 1.2);
  p.whip(-54, 97, 2.4, -48, 101, 2.2, -48, 116, 1.2);
};

/** An outline with fur along it: small tufts, each a corner. */
const furred = (p: Pen, x: number, y: number, rx: number, ry: number, n: number, deep = 3): void => {
  const pts: number[] = [];
  for (let i = 0; i < n; i++) for (const [t, r] of [[0, 1], [0.62, 1 + deep / rx]] as const) { const a = ((i + t) / n) * Math.PI * 2; pts.push(x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r); }
  p.plate(...pts);
};
/** A leaf-cutter bee up on her hind legs, the piece she has cut held out before her to see whether it fits. */
const upholsterer: Draw = (p) => {
  // Her wings lie back over her, two and two.
  p.mass(18, 92, 44, 118, 84, 124, 98, 112, 84, 96, 48, 84, 22, 80);
  p.gap(() => { p.whip(24, 88, 0.9, 56, 104, 1, 90, 113, 0.7); p.whip(44, 98, 0.8, 58, 92, 0.8, 82, 98, 0.7); });
  p.over(() => p.mass(18, 84, 46, 92, 76, 84, 84, 72, 66, 66, 36, 70, 18, 76));
  p.gap(() => p.whip(24, 80, 0.9, 50, 80, 0.9, 76, 75, 0.6));
  // The far legs.
  p.limb(16, 44, 7, 0, 30, 6, 4, 12, 5, -4, 2, 3.4);
  // Behind her waist, short and round, banded, with the brush she carries her flour in under it.
  p.over(() => p.mass(14, 66, 30, 74, 52, 66, 66, 46, 66, 26, 54, 14, 40, 14, 26, 26, 14, 46));
  p.gap(() => { p.whip(26, 72, 1.2, 30, 50, 1.4, 22, 34, 1.2); p.whip(40, 72, 1.2, 46, 46, 1.4, 34, 20, 1.2); p.whip(54, 64, 1.2, 58, 40, 1.4, 48, 14, 1.2); });
  for (const [x, y] of [[16, 40], [21, 32], [27, 25], [33, 19]] as const) p.plate(x + 4, y + 5, x - 7, y - 5, x + 7, y - 2);
  // Her breast, all fur, and the head on it.
  p.over(() => furred(p, 8, 78, 21, 20, 17));
  p.over(() => p.mass(-14, 104, -28, 110, -42, 104, -46, 90, -42, 78, -30, 72, -18, 76, -12, 88));
  p.gap(() => { p.round(-30, 94, 4.6, 8.4, 0.25); p.whip(-44, 86, 1, -34, 80, 1, -20, 80, 1); });
  p.whip(-34, 106, 3, -44, 120, 2.6, -60, 116, 2.2, -68, 104, 2); p.whip(-26, 108, 3, -30, 126, 2.6, -46, 132, 2.2, -58, 124, 2);
  // Shears for jaws.
  p.over(() => p.plate(-44, 86, -58, 84, -66, 74, -55, 78, -44, 78)); p.over(() => p.plate(-40, 78, -48, 70, -62, 68, -50, 63, -36, 71));
  // The leaf: an oval cut clean, its rib and its veins.
  p.over(() => p.put(-56, 40, 1, () => {
    p.round(0, 0, 21, 33);
    p.gap(() => { p.whip(0, -30, 1, 1, 0, 1.6, 0, 30, 1); for (const y of [-18, -6, 6, 18]) { p.whip(0, y, 1.1, 9, y + 5, 0.9, 16, y + 11, 0.6); p.whip(0, y, 1.1, -9, y + 5, 0.9, -16, y + 11, 0.6); } });
  }, 14));
  // The near legs: two hold it by its edge, one stands.
  p.over(() => p.limb(-4, 70, 8, -22, 60, 6.6, -40, 66, 4.6, -47, 62, 3)); p.over(() => p.limb(0, 62, 8, -14, 40, 6.6, -30, 26, 4.6, -40, 22, 3));
  p.over(() => p.limb(24, 40, 10, 6, 26, 7.6, 16, 10, 6, 6, 3, 4)); p.limb(6, 2.4, 3.6, -3, 2.4, 2.6);
};

/** A crab that hangs things on itself, high on its legs, the hooks standing up all round its back. What it has on them is laid over it (stage/Worn.tsx). */
const porter: Draw = (p) => {
  // The far legs, over the edge of the back and down.
  for (const [x, y, k, h, f] of [[40, 66, 74, 84, 96], [28, 60, 58, 70, 76], [-10, 62, -34, 72, -52]] as const) { p.limb(x, y, 6, k, h, 5, (k + f) / 2 + 2, h * 0.42, 4, f, 1.4, 2); }
  // Its back: wide, high in the middle, drawn out to a beak in front.
  p.over(() => p.mass(-40, 78, -40, 78, -26, 84, -14, 98, 14, 108, 42, 100, 62, 80, 62, 60, 44, 46, 14, 42, -12, 50, -26, 68));
  // Hooks, each a hair bent at its end.
  for (const [x, y, u, v] of [[-16, 96, -22, 106], [-2, 103, -6, 114], [14, 107, 14, 119], [30, 104, 35, 115], [45, 97, 54, 106], [57, 84, 68, 90], [62, 70, 73, 72]] as const) p.whip(x, y, 2.8, u, v, 2.2, u + 4, v + 3.4, 1.7, u + 6.4, v - 0.6, 1.2);
  // The edge of its back, and a seam down the middle.
  p.gap(() => p.whip(-28, 72, 1, -8, 56, 1.3, 16, 49, 1.3, 42, 53, 1.3, 57, 66, 1));
  // Its eyes on their stalks, and the two short feelers between them.
  p.over(() => { p.limb(-26, 82, 4, -34, 92, 3.4); p.round(-36, 95, 4.6); }); p.gap(() => p.round(-37, 96, 1.6));
  p.whip(-38, 80, 2, -50, 88, 1.6, -58, 84, 1.1); p.whip(-38, 78, 2, -52, 80, 1.6, -60, 74, 1.1);
  // The near legs, each up to its knee and down to a point.
  for (const [x, y, k, h, f] of [[48, 56, 82, 62, 106], [34, 50, 60, 48, 80], [4, 46, -4, 36, 12], [-10, 52, -28, 46, -30]] as const) p.over(() => { p.limb(x, y, 8, k, h, 6.6, (k * 2 + f) / 3 + 1, h * 0.5, 5); p.limb((k * 2 + f) / 3 + 1, h * 0.5, 5, f, 1.4, 2); });
  // Two small claws it does its hanging with, held before it.
  for (const [x, y, k, h, u, v] of [[-14, 58, -38, 48, -56, 62], [-20, 64, -44, 62, -64, 78]] as const) p.over(() => {
    p.limb(x, y, 7, k, h, 5.6, u, v, 5);
    p.put(u, v, 1, () => { p.mass(5, -5, 5, -5, -5, -7, -13, -2, -22, 4, -22, 4, -12, 4, -8, 3, -14, 9, -14, 9, -4, 8, 5, 5, 5, 5); }, -34);
  });
};

export const HASP: Readonly<Record<string, Draw>> = {
  "victuallers-man": victuallersMan, "sabre-wasp": sabreWasp, chinch, "chinch/full": chinchFull, dubber, spitter, "long-legs": longLegs,
  blackbeetle, "blackbeetle/headless": blackbeetleHeadless, "chucker-out": chuckerOut, earwig, "earwig-young": earwigYoung,
  "thumb-splitter": thumbSplitter, "queue-1": queue1, "queue-2": queue2, "queue-3": queue3, "queue-4": queue4, "death-watch": deathWatch,
  "number-nine": numberNine, "number-nine/shut": numberNineShut, robber, victualler: (p) => p.put(0, 0, 0.92, () => victualler(p)), upholsterer, porter,
};
