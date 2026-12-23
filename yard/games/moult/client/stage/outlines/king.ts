// Act 3, the King: each foe as the plain dark outline of what it is, till it is painted. What is true of each is in the
// notes of the foes; the sizes against her are in outline.ts.

import type { Draw, Pen } from "./pen.ts";
import { face, foot } from "./pen.ts";

/** The same on the other side of the middle too. */
const both = (draw: (s: 1 | -1) => void): void => { draw(-1); draw(1); };

/** A whip scorpion: two thick arms held in a ring before it, feelers as thin as whips, and the wire of a tail straight up. */
const vinegaroon: Draw = (p) => {
  for (const [x, k, u] of [[-8, 0, -22], [6, 14, 22], [20, 38, 54]] as const) p.limb(x, 36, 5, k, 52, 4.4, u, 0, 2);
  p.whip(-18, 44, 2, -44, 74, 1.7, -78, 66, 1.4, -104, 30, 1);
  // The hind body in its bands, the little end of it, and the wire.
  p.mass(6, 40, 20, 50, 48, 50, 68, 42, 74, 35, 66, 27, 44, 22, 18, 24);
  p.gap(() => { for (const x of [18, 28, 38, 48, 58, 66]) p.whip(x, 54, 1.2, x + 3.4, 37, 1.2, x, 20, 1.2); });
  p.limb(72, 36, 7, 82, 40, 4.6);
  p.whip(82, 40, 3, 88, 58, 2.4, 86, 82, 1.8, 90, 104, 1.1);
  p.mass(-30, 36, -22, 46, 0, 48, 12, 42, 13, 32, 2, 25, -20, 26);
  // The far arm, then the near one: together a ring about to close, toothed inside.
  const arm = (dy: number): void => {
    p.limb(-22, 36, 11, -40, 50 + dy, 11, -62, 46 + dy, 10);
    p.mass(-58, 52 + dy, -68, 50 + dy, -77, 38 + dy, -76, 24 + dy, -70, 16 + dy, -71, 28 + dy, -66, 36 + dy, -56, 40 + dy);
    p.mass(-60, 42 + dy, -62, 30 + dy, -67, 21 + dy, -58, 25 + dy, -53, 38 + dy);
    for (const [x, y] of [[-34, 40], [-41, 43.4], [-49, 42.4]] as const) p.plate(x - 2.4, y + dy + 2, x + 2.4, y + dy + 2, x - 1, y + dy - 6);
  };
  p.over(() => arm(8), 0.8);
  p.over(() => { p.limb(-20, 32, 12, -38, 22, 12, -57, 18, 10); p.mass(-54, 24, -64, 23, -74, 14, -76, 4, -66, 10, -56, 12); p.mass(-54, 14, -62, 8, -66, 1, -56, 4, -50, 12); for (const x of [-34, -42, -49]) p.plate(x - 2.4, 25, x + 2.4, 25.6, x - 2, 32); }, 1.1);
  p.over(() => { for (const [x, k, u] of [[-2, -12, -34], [12, 20, 8], [16, 52, 72]] as const) p.limb(x, 30, 6, k, 44, 5, u + 3, 5, 2.6, u - 3, 0, 1.6); }, 0.9);
  p.whip(-20, 40, 2.2, -40, 88, 1.8, -84, 92, 1.4, -118, 56, 1);
};

/** A small jointed body between two swollen lobes, each twice its size: a saddle with a head. `slack`: how far the left one has run out. */
const louse = (p: Pen, slack: number): void => {
  both((s) => {
    for (const [x, u, y] of [[7, 21, 24], [6, 12, 18]] as const) p.limb(s * x, 32, 5, s * u, y, 4, s * (u + 2), 6, 3, s * (u - 4), 1, 2);
    const d = s < 0 ? slack : 0;
    // Tight as a sausage: thick to the end of it.
    p.mass(s * 3, 70, s * 18, 88, s * 44, 94, s * 72, 82, s * 87, 58, s * 88, 32 - d, s * 77, 15 - d, s * 60, 17 - d, s * 51, 34, s * 45, 50, s * 32, 55, s * 14, 50, s * 5, 44);
    p.gap(() => { p.whip(s * 24, 80, 1.6, s * 46, 82, 1.8, s * 66, 70, 1.4); });
  });
  p.over(() => p.mass(-10, 60, -11, 72, -7, 80, 7, 80, 11, 72, 10, 60, 11, 42, 8, 24, 3, 14, -3, 14, -8, 24, -11, 42), 1.8);
  p.gap(() => { for (const y of [30, 41, 52, 63]) p.whip(-10, y + 1, 1.4, 0, y - 1, 1.4, 10, y + 1, 1.4); });
  // Hardly any head: it is a mouth, and two stubs.
  p.over(() => { p.mass(-8, 78, -8, 86, -4, 92, 4, 92, 8, 86, 8, 78, 4, 74, -4, 74); p.limb(0, 90, 6, 0, 97, 4); both((s) => p.limb(s * 6, 88, 2.4, s * 14, 95, 1.6)); }, 1.4);
};
const seamLouse: Draw = (p) => louse(p, 0);
/** The Lord of the Left Seam pours: one lobe is slack, and runs. */
const lordLeft: Draw = (p) => {
  p.put(0, 5, 0.94, () => louse(p, 5), 8);
  p.whip(-72, 14, 6, -76, 8, 4, -77, 2, 5);
  p.mass(-104, 0, -104, 0, -92, 4, -74, 5, -58, 3, -50, 0, -50, 0);
};
/** The Lord of the Right Seam hooks, and hooks again: the lobes are drawn up and the hooks are out. */
const lordRight: Draw = (p) => {
  both((s) => {
    for (const [y, u, v] of [[36, 36, 42], [28, 40, 24], [22, 28, 9]] as const) { p.limb(s * 6, y, 5.6, s * u * 0.7, v + 6, 5, s * u, v, 4); p.whip(s * u, v, 4, s * (u + 13), v + 3, 3.4, s * (u + 16), v - 8, 2.6, s * (u + 6), v - 12, 1.2); }
    p.mass(s * 3, 56, s * 12, 76, s * 22, 98, s * 38, 110, s * 55, 106, s * 63, 90, s * 57, 72, s * 40, 58, s * 14, 47);
    p.gap(() => p.whip(s * 20, 72, 1.6, s * 34, 92, 1.8, s * 48, 97, 1.4));
  });
  p.over(() => p.mass(-9, 54, -10, 66, -6, 73, 6, 73, 10, 66, 9, 54, 10, 36, 7, 18, 2, 10, -2, 10, -7, 18, -10, 36), 1.8);
  p.gap(() => { for (const y of [26, 37, 48, 58]) p.whip(-9, y + 1, 1.4, 0, y - 1, 1.4, 9, y + 1, 1.4); });
  p.over(() => { p.mass(-7, 71, -7, 78, -3, 84, 3, 84, 7, 78, 7, 71, 4, 67, -4, 67); p.limb(0, 82, 5, 0, 89, 3.4); both((s) => p.limb(s * 5, 80, 2.2, s * 11, 88, 1.5)); }, 1.4);
};
/** The Lord of the Nape drinks: head down, and all of it one great bag over that. */
const lordNape: Draw = (p) => {
  both((s) => {
    for (const [x, u] of [[16, 34], [24, 52]] as const) p.limb(s * x, 26, 5, s * u, 24, 4, s * (u + 2), 4, 3, s * (u - 4), 0, 2);
    p.mass(0, 96, s * 24, 101, s * 56, 90, s * 74, 64, s * 68, 38, s * 44, 24, s * 14, 26, 0, 34);
    p.gap(() => { p.whip(s * 22, 92, 1.6, s * 42, 74, 1.8, s * 50, 48, 1.8, s * 40, 30, 1.4); });
  });
  p.over(() => p.mass(-9, 88, 0, 94, 9, 88, 11, 60, 8, 32, 0, 26, -8, 32, -11, 60), 1.8);
  p.gap(() => { for (const y of [38, 50, 62, 74, 85]) p.whip(-9.6, y - 1, 1.4, 0, y + 1, 1.4, 9.6, y - 1, 1.4); });
  p.over(() => { p.mass(-8, 27, -8, 18, -4, 11, 4, 11, 8, 18, 8, 27, 4, 31, -4, 31); p.limb(0, 14, 7, 0, 1, 5); both((s) => p.limb(s * 6, 18, 2.4, s * 15, 11, 1.6)); }, 1.4);
};

/** All leg: a slim body held high, eyes wider than its neck, jaws like two crossed sickles. */
const courser: Draw = (p) => {
  const far = (...j: number[]): void => p.limb(...j);
  far(-14, 56, 5, -34, 80, 4, -62, 34, 2.6, -80, 0, 1.6);
  far(4, 54, 5, 2, 74, 4, -10, 32, 2.6, -8, 0, 1.6);
  far(16, 54, 5, 46, 82, 4, 74, 36, 2.6, 92, 0, 1.6);
  p.mass(-8, 58, 2, 68, 22, 68, 46, 58, 66, 42, 68, 38, 68, 38, 44, 42, 14, 46, -4, 50);
  p.gap(() => { p.whip(-4, 62, 1.1, 24, 58, 1.1, 64, 41, 0.9); for (const [x, y] of [[16, 63.4], [34, 58.6], [50, 50.8]] as const) p.round(x, y, 3, 1.5, -0.35); });
  p.over(() => p.mass(-28, 60, -24, 70, -10, 71, -5, 62, -9, 52, -22, 52), 0.9);
  // The head with its great eyes, and the sickles.
  p.over(() => p.mass(-50, 64, -46, 74, -34, 78, -25, 71, -25, 59, -36, 54, -46, 57), 0.9);
  p.round(-37, 75, 8.6, 7, 0.3);
  p.gap(() => { p.whip(-46, 71, 1, -38, 66.4, 1.1, -29, 72, 1); });
  p.whip(-46, 60, 5, -60, 62, 4.4, -72, 54, 3.2, -72, 44, 1.2);
  p.over(() => { p.whip(-44, 57, 5, -56, 50, 4.6, -70, 53, 3.4, -78, 62, 1.2); }, 0.8);
  p.limb(-60, 61, 2, -61, 56, 0.8);
  p.whip(-44, 72, 1.8, -62, 88, 1.5, -86, 88, 1);
  p.whip(-40, 78, 1.8, -52, 100, 1.5, -76, 106, 1);
  p.over(() => {
    p.limb(-18, 52, 5.6, -44, 44, 4.6, -52, 20, 2.8, -64, 0, 1.7);
    p.limb(2, 48, 5.6, -14, 62, 4.6, 6, 26, 2.8, 14, 0, 1.7);
    p.limb(12, 48, 5.6, 32, 72, 4.6, 50, 26, 2.8, 62, 0, 1.7);
  }, 0.8);
};

/** The lid of its head: dished, pitted, two eyes at the rim. */
const lid = (p: Pen, x: number, y: number, rx: number, ry: number): void => {
  p.over(() => p.round(x, y, rx, ry), 1.6);
  p.gap(() => {
    for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2, b = ((i + 1) / 48) * Math.PI * 2, k = 0.84; p.limb(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k, 1.2, x + Math.cos(b) * rx * k, y + Math.sin(b) * ry * k, 1.2); }
    for (const [u, v] of [[-0.3, 0.3], [0.2, 0.42], [0.42, 0.05], [0.1, -0.1], [-0.36, -0.2], [0.26, -0.42], [-0.1, -0.5]] as const) p.round(x + u * rx, y + v * ry, rx * 0.036, ry * 0.036);
  });
};
/** Shut: the lid fills the doorway, and that is all there is to see. */
const doorhead: Draw = (p) => {
  p.mass(-56, 0, -56, 0, -57, 50, -45, 82, -18, 99, 18, 99, 45, 82, 57, 50, 56, 0, 56, 0);
  p.gap(() => { for (const a of [2, 28, 54, 78, 102, 126, 152, 178]) { const r = (a / 180) * Math.PI; p.limb(Math.cos(r) * 40, 45 + Math.sin(r) * 40, 1, Math.cos(r) * 64, 45 + Math.sin(r) * 62, 1); } both((s) => p.limb(s * 32, 14, 1, s * 60, 8, 1)); });
  lid(p, 0, 45, 41, 42);
  // Two small eyes low at the rim, and the line its jaws are shut in.
  p.gap(() => { both((s) => p.round(s * 33, 28, 1.9)); p.whip(-13, 12.6, 1.3, 0, 10.4, 1.4, 13, 12.6, 1.3); p.limb(0, 10.4, 1.2, 0, 3, 1.2); });
};
/** Out of its doorway: the lid tipped forward, and behind it hardly any animal. */
const doorheadOpen: Draw = (p) => {
  for (const [x, k, u] of [[34, 36, 30], [44, 56, 60], [50, 70, 80]] as const) p.limb(x, 28, 5, k, 42, 4.4, u, 6, 3, u - 6, 0, 2);
  p.mass(28, 30, 32, 42, 42, 42, 46, 32, 40, 24, 32, 24);
  p.round(52, 32, 5, 5);
  p.round(60, 33, 4.4, 5);
  p.mass(62, 34, 68, 46, 84, 46, 92, 34, 84, 22, 68, 22);
  p.gap(() => { p.whip(74, 50, 1.2, 77, 34, 1.2, 74, 18, 1.2); p.whip(82, 48, 1.2, 85, 34, 1.2, 82, 20, 1.2); });
  p.over(() => { for (const [x, k, u] of [[36, 26, 14], [42, 44, 44], [48, 62, 68]] as const) p.limb(x, 26, 6, k, 36, 5, u, 6, 3.4, u - 7, 0, 2); }, 0.9);
  // The jaws, open, under the lower rim.
  p.whip(-2, 18, 6, -20, 10, 5, -30, 2, 2);
  p.whip(6, 14, 6, -6, 2, 5, -14, -1, 2);
  p.put(0, 52, 1, () => { lid(p, 0, 0, 32, 46); p.gap(() => { p.round(-22, -14, 1.8, 2.2); p.round(20, -20, 1.8, 2.2); }); }, 12);
};

/** Stout, one claw as long as himself cocked open on a forked stick, the other hand at his brow. */
const masterGunner: Draw = (p) => {
  p.limb(12, 36, 17, 15, 20, 12, 13, 5, 9);
  foot(p, 14, 0, 16, 6.4);
  p.limb(-2, 36, 17, -6, 20, 12, -5, 5, 9);
  foot(p, -4, 0, 16, 6.4);
  p.mass(-10, 80, -20, 68, -24, 52, -19, 36, -4, 28, 14, 29, 23, 40, 24, 58, 20, 74, 8, 83);
  p.gap(() => { p.whip(-26, 42, 1.1, 0, 37, 1.1, 26, 43, 1.1); p.whip(-24, 35, 1.1, 0, 30.6, 1.1, 24, 36, 1.1); });
  p.limb(0, 82, 11, -1, 86, 12);
  face(p, -2, 92, 9);
  // Cotton in his ear.
  p.gap(() => p.round(1.4, 92, 1.9));
  // The thin arm goes up and shades his eyes.
  p.over(() => { p.limb(17, 74, 8, 27, 88, 6); p.limb(27, 88, 6, 8, 101, 4.4); p.limb(8, 101, 4.4, -10, 98.6, 3); });
  // The stick, and the gun on it.
  p.limb(-54, 0, 3, -54, 42, 3);
  p.limb(-54, 40, 3, -62, 51, 2.6);
  p.limb(-54, 40, 3, -46, 51, 2.6);
  p.over(() => {
    p.limb(-8, 70, 12, -24, 60, 12);
    p.mass(-20, 68, -30, 72, -44, 73, -58, 68, -70, 62, -90, 60, -100, 54, -90, 50, -70, 48, -54, 46, -36, 48, -22, 53);
  }, 1.3);
  p.over(() => p.mass(-56, 68, -50, 78, -58, 90, -72, 102, -88, 108, -84, 98, -76, 86, -68, 74), 1);
  p.round(-57, 71, 4.4);
};

/** As thin as his own instruments: six arms, a fine pair of tongs on each, and two feelers as long as the room. */
const barberSurgeon: Draw = (p) => {
  const tongs = (x: number, y: number, turn: number): void => p.put(x, y, 1, () => { p.whip(0, 0, 2, -6, 3.4, 1.7, -15, 0.8, 0.9); p.whip(0, 0, 2, -6, -3.4, 1.7, -15, -0.8, 0.9); }, turn);
  p.whip(-3, 97, 1.4, -24, 116, 1.2, -58, 114, 1, -82, 84, 0.7);
  p.whip(3, 97, 1.4, 22, 114, 1.2, 50, 100, 1, 66, 62, 0.7);
  p.limb(4, 46, 6, 6, 24, 4.4, 5, 4, 3.6);
  foot(p, 6, 0, 11, 3.4);
  p.limb(-2, 46, 6, -4, 24, 4.4, -3, 4, 3.6);
  foot(p, -2, 0, 11, 3.4);
  // Behind him, the three arms of the other side.
  for (const [y, ex, ey, hx, hy, t] of [[76, 14, 82, 26, 72, 160], [70, 17, 62, 30, 52, 190], [62, 15, 48, 24, 34, 215]] as const) { p.limb(4, y, 3.6, ex, ey, 3, hx, hy, 2.2); tongs(hx, hy, t); }
  p.mass(-5, 82, -8, 74, -7, 60, -5, 52, -8, 40, 8, 40, 5, 52, 7, 60, 8, 74, 5, 82, 0, 85);
  p.gap(() => { for (const y of [77, 67, 57, 47]) { p.limb(-10, y, 1, 10, y, 1); p.limb(-10, y - 2.6, 1, 10, y - 2.6, 1); } });
  p.limb(0, 82, 4.4, -1, 90, 4.4);
  p.put(-1, 93, 1, () => face(p, 0, 0, 6.4));
  p.over(() => { for (const [y, ex, ey, hx, hy, t] of [[77, -14, 86, -30, 80, 0], [70, -18, 68, -34, 60, 8], [62, -16, 50, -30, 40, 20]] as const) { p.limb(-3, y, 4, ex, ey, 3.2, hx, hy, 2.4); tongs(hx, hy, t); } }, 0.8);
};

/** Wide at the top and all mouth, on one short stalk; a napkin, a fork. */
const taster: Draw = (p) => {
  p.mass(-20, 0, -20, 0, -15, 4, -5, 7, 5, 7, 15, 4, 20, 0, 20, 0);
  p.limb(0, 4, 8, 0, 24, 7);
  p.mass(-4, 20, -12, 27, -27, 42, -39, 62, -42, 74, -42, 74, 42, 74, 42, 74, 39, 62, 27, 42, 12, 27, 4, 20);
  p.gap(() => { for (const y of [40, 52]) p.whip(-46, y + 6, 1.2, 0, y - 3, 1.3, 46, y + 6, 1.2); });
  // Narrow above, all of it mouth: the jaw hangs, and the napkin is tied under it.
  p.limb(3, 72, 24, 3, 82, 20);
  p.over(() => { face(p, -1, 91, 16); p.mass(-12, 82, -15, 74, -4, 70, 12, 71, 13, 80); }, 1);
  p.gap(() => p.whip(-14, 85.6, 1.3, -8, 85, 1.5, -3, 81, 1));
  p.over(() => { p.mass(-24, 72, -24, 72, -13, 74, 4, 71, 18, 74, 18, 74, 6, 60, -6, 38, -6, 38, -18, 56); p.mass(17, 73, 17, 73, 28, 82, 31, 78, 31, 78, 24, 73, 30, 67, 27, 64, 17, 71); }, 1.1);
  p.gap(() => { p.limb(-14, 70, 0.9, -8, 50, 0.9); p.limb(0, 68, 0.9, -4, 52, 0.9); });
  p.over(() => { p.limb(-36, 63, 5, -50, 52, 4.4, -58, 64, 4); p.round(-59, 66, 3.6); }, 1);
  p.limb(-55, 50, 2, -70, 98, 2);
  p.whip(-69, 95, 2, -76, 99, 1.9, -80, 114, 1.1);
  p.whip(-69, 95, 2, -66, 103, 1.9, -71, 117, 1.1);
  p.over(() => { p.limb(37, 63, 5, 47, 48, 4.4, 33, 42, 4); p.round(31, 42, 3.4); });
};

/** A mantis, upright: long thin neck, three-cornered head turned to look, both toothed arms folded before it. */
const headsman: Draw = (p) => {
  p.limb(14, 34, 3.4, 30, 48, 2.6, 46, 0, 1.6);
  p.limb(6, 34, 3.4, -14, 46, 2.6, -28, 0, 1.6);
  // The hind body and the wings laid down it.
  p.mass(2, 44, 12, 46, 34, 34, 56, 18, 66, 7, 56, 7, 32, 14, 10, 26, 0, 34);
  p.gap(() => { p.whip(6, 42, 1.1, 30, 28, 1.1, 62, 9, 0.9); });
  p.limb(6, 36, 11, 0, 56, 6.4, -6, 78, 4.6, -9, 90, 4);
  p.limb(-7, 80, 6.6, -9, 87, 5.4);
  p.over(() => { p.limb(4, 32, 3.8, -4, 50, 3, -14, 0, 1.8); p.limb(12, 30, 3.8, 24, 44, 3, 26, 0, 1.8); }, 0.8);
  // The head: an eye at each upper corner, the mouth at the third.
  p.mass(-22, 101, -17, 101, -10, 98.6, -2, 101, 3, 101.4, 4.6, 97, 0, 92, -7, 86, -10, 84, -13, 86, -19, 92, -23.6, 97);
  p.gap(() => { p.whip(-20, 94, 0.9, -17, 98, 0.9, -18, 102, 0.9); p.whip(1, 94, 0.9, -2, 98, 0.9, -1, 102.4, 0.9); });
  p.whip(-12, 100, 1.1, -18, 114, 0.9, -36, 118, 0.6);
  p.whip(-7, 100, 1.1, -4, 116, 0.9, 10, 122, 0.6);
  const arm = (): void => {
    p.limb(0, 0, 4.6, -16, -22, 6.6);
    p.limb(-16, -22, 7.4, -38, 4, 5);
    p.limb(-38, 4, 4.4, -18, -10, 2.4);
    p.whip(-18, -10, 2.2, -14, -14, 1.6, -14, -19, 0.8);
    for (const t of [0.24, 0.42, 0.6, 0.78]) { const x = -16 - 22 * t, y = -22 + 26 * t; p.plate(x + 1.4, y + 4.4, x - 2.6, y + 4.6 + 1, x + 4.6, y + 8.6); }
    p.limb(-38, 4, 2, -44, -4, 1.4, -42, -12, 1);
  };
  p.over(() => p.put(-4, 78, 1, arm, -10), 0.9);
  p.over(() => p.put(-4, 72, 1, arm), 1.1);
};

/** A fat grub sitting up, waving: a small hard head, two hooked jaws held apart, two feelers. */
const petitioner: Draw = (p) => {
  p.whip(66, 8, 7, 48, 12, 26, 24, 22, 42, 4, 40, 48, -4, 60, 42, -9, 76, 32, -13, 86, 22);
  p.limb(66, 9, 5, 82, 17, 2.4);
  p.limb(66, 7, 5, 84, 5, 2.4);
  p.gap(() => { for (const [x, y, u, v] of [[52, 28, 47, -4], [38, 40, 27, -4], [30, 52, 2, 4], [32, 62, -22, 26], [22, 72, -30, 48], [12, 80, -32, 64], [4, 87, -32, 76]] as const) p.whip(x, y, 1.6, (x + u) / 2 + 1, (y + v) / 2 - 2.4, 1.7, u, v, 1.6); });
  for (const [x, y, u, v] of [[-24, 60, -42, 52], [-24, 70, -44, 65], [-23, 79, -42, 78]] as const) p.limb(x, y, 5, (x + u) / 2, y - 1, 4, u, v, 2);
  p.over(() => p.mass(-30, 89, -31, 99, -22, 107, -9, 106, -3, 97, -6, 87, -16, 83), 1.2);
  // Each jaw ends in two hooks.
  p.whip(-28, 101, 5, -46, 113, 4.6, -62, 106, 3.4, -61, 95, 1.4);
  p.limb(-52, 111, 3, -49, 103, 1.2);
  p.whip(-28, 91, 5, -42, 82, 4.6, -58, 83, 3.4, -62, 91, 1.4);
  p.limb(-48, 82, 3, -48, 90, 1.2);
  p.whip(-18, 106, 2.4, -22, 120, 2, -36, 128, 1.2);
  p.whip(-10, 106, 2.4, -3, 119, 2, -9, 131, 1.2);
};

/** Fluted plate that has not been shed for years: a tall man in it. The left of it is the sword arm's side. */
const knight = (p: Pen): void => {
  for (const [x, u] of [[6, 12], [-4, -9]] as const) {
    p.limb(x, 46, 12, u, 27, 9);
    p.over(() => { p.mass(u - 5.6, 28, u - 6, 32, u, 34, u + 6, 31, u + 5, 24, u + 4.4, 14, u + 4, 6, u - 4, 6, u - 5, 16); }, 0.8);
    p.over(() => foot(p, u + 2, 0, 16, 5.6), 0.7);
  }
  p.mass(-10, 81, -15, 72, -13, 60, -10, 54, -15, 40, -15, 40, 15, 41, 15, 41, 11, 54, 13, 64, 14, 74, 9, 81, 0, 83);
  p.gap(() => { for (const y of [53, 48, 43.6]) p.whip(-17, y - 1, 1, 0, y + 1, 1, 17, y - 0.4, 1); });
  p.over(() => p.mass(-8, 83, -7, 78, 0, 76, 8, 78, 9, 83, 4, 87, -4, 87), 0.8);
};
const sirAubrey: Draw = (p) => {
  knight(p);
  face(p, -1.6, 93.4, 7.4, 6);
  // The bag at his belly, and the arm that ends at the elbow curled under it.
  p.over(() => p.mass(-22, 62, -28, 52, -26, 40, -14, 34, 0, 36, 7, 46, 4, 57, -8, 64), 1.5);
  p.gap(() => p.whip(-22, 53, 1, -16, 58.6, 1.1, -8, 59.6, 0.9));
  p.over(() => { p.limb(10, 76, 11, 14, 60, 9.4); p.limb(14, 60, 9.4, 4, 40, 8, -12, 34, 7); p.round(-13, 34, 4.2); }, 1.2);
  p.over(() => { p.mass(3, 76, 4, 84, 12, 86, 19, 80, 20, 70, 20, 70, 12, 73); }, 1);
  // The other holds everybody off.
  p.over(() => { p.limb(-11, 76, 10, -28, 72, 8.4, -42, 78, 6.4); p.round(-44, 79, 4.4); });
  p.over(() => { p.mass(-3, 78, -6, 86, -14, 85, -20, 77, -19, 69, -19, 69, -10, 73); }, 1);
  p.limb(-46, 70, 2.6, -47, 90, 2.6);
  p.plate(-46, 81.4, -46, 77.4, -98, 86.4, -106, 90.6, -98, 90);
};
/** The bag by itself: smooth, tight, on its stalk, its roots feeling about on the floor. */
const sac: Draw = (p) => {
  for (const [x, u, v, e, g] of [[-12, -34, 10, -62, 1], [-6, -22, 4, -40, -1], [2, 0, 4, -8, -1], [8, 26, 6, 40, 1], [12, 38, 12, 66, 2], [-10, -40, 20, -74, 14], [10, 44, 22, 76, 16]] as const) p.whip(x, 26, 5, u, v, 3, e, g, 1);
  p.whip(-34, 10, 2.4, -44, 6, 1.6, -52, -1, 0.9);
  p.whip(38, 12, 2.4, 48, 6, 1.6, 54, -1, 0.9);
  p.mass(-10, 22, -34, 30, -48, 52, -44, 78, -22, 97, 10, 99, 38, 86, 50, 60, 40, 34, 12, 22);
  p.gap(() => { p.whip(-36, 62, 2, -28, 80, 2.6, -10, 89, 2); p.round(34, 40, 3.4, 2.4, 0.6); });
};

/** A live thing with all its fingers spread, `r` across the crown. */
const anemone = (p: Pen, x: number, y: number, r: number): void => p.put(x, y, r / 10, () => {
  p.mass(-5, -9, -5, -9, -4.4, 0, -6.6, 6, 0, 8, 6.6, 6, 4.4, 0, 5, -9, 5, -9);
  for (const [a, l, w] of [[-104, 13, 3], [-78, 16, 2], [-54, 14, 3.4], [-30, 17, 2.4], [-8, 14.6, 3], [14, 17, 2], [36, 14, 3.4], [58, 16.4, 2.4], [82, 14, 3], [106, 13, 2]] as const) p.put(0, 4, 1, () => p.whip(0, 0, 3.4, w - 2.6, l * 0.5, 3, w * 0.4, l, 2.2), a);
});
/** Short, square, knees bent, both arms straight out, and what she holds in each fist. */
const betHannaway: Draw = (p) => {
  p.limb(12, 40, 17, 24, 24, 13, 30, 6, 10);
  foot(p, 33, 0, 19, 7);
  p.limb(0, 40, 17, -18, 26, 13, -14, 6, 10);
  foot(p, -11, 0, 19, 7);
  p.mass(-10, 78, -16, 66, -14, 50, -12, 36, 20, 36, 21, 50, 24, 66, 18, 80, 6, 84);
  p.gap(() => { for (const y of [58, 50, 43]) p.whip(-20, y + 1, 1.3, 4, y - 1, 1.3, 28, y + 1.6, 1.3); });
  p.limb(2, 82, 13, -1, 88, 13);
  face(p, -5, 95, 9.6, 10);
  p.round(5.4, 98.6, 3.6);
  p.over(() => { p.limb(14, 72, 11, -4, 58, 8, -34, 54, 6.4); p.round(-37, 54, 5.4); }, 1.1);
  p.over(() => { p.limb(-6, 74, 11, -30, 78, 8, -58, 80, 6.4); p.round(-61, 80, 5.4); }, 1.1);
  p.over(() => anemone(p, -41, 62, 13), 0.8);
  p.over(() => anemone(p, -66, 89, 13), 0.8);
};
const stinger: Draw = (p) => {
  p.mass(-26, 0, -26, 0, -20, 8, 20, 8, 26, 0, 26, 0);
  anemone(p, 0, 34, 35);
};

/** One leg of him, from the top of the picture to the floor: two joints, and a stiff brush at the end. */
const kingsLeg: Draw = (p) => {
  // It comes from over the window: as small as it is in a row of four, no end of it is seen.
  p.mass(-24, 340, -24, 340, -27, 262, -19, 222, -21, 214, 23, 212, 21, 224, 29, 264, 26, 340, 26, 340);
  p.over(() => p.mass(-22, 211, -19, 221, 0, 225, 21, 220, 24, 209, 19, 176, 13, 148, 15, 139, -13, 139, -12, 148, -18, 178), 1.2);
  p.over(() => p.mass(-14, 136, -12, 144, 0, 147, 13, 143, 16, 135, 16, 118, 12, 98, 15, 88, -13, 90, -11, 96, -15, 118), 1.2);
  p.over(() => p.mass(-16, 88, -14, 95, 0, 98, 15, 94, 17, 86, 12, 66, 9, 50, 11, 44, -10, 44, -9, 52, -13, 68), 1.2);
  p.over(() => p.mass(-13, 43, -11, 49, 0, 51, 11, 49, 13, 42, 9, 32, 9, 22, 9, 22, -9, 22, -9, 22, -9, 32), 1.2);
  p.gap(() => { p.whip(-7, 86, 1, -5, 70, 1, -4, 54, 0.8); p.whip(8, 86, 1, 7, 70, 1, 5, 54, 0.8); p.whip(-6, 134, 1, -7, 116, 1, -6, 100, 0.8); p.whip(-10, 208, 1.2, -9, 180, 1.2, -6, 151, 1); p.whip(12, 206, 1.2, 10, 180, 1.2, 7, 151, 1); p.whip(-12, 330, 1.2, -13, 262, 1.2, -9, 228, 1); });
  for (const [x, y, r] of [[-15, 78, 2.6], [-16, 73, 2], [16, 80, 2.4], [15, 112, 2.8], [16, 106, 2]] as const) p.plate(x - r, y - r, x + r, y - r, x + r * 0.5, y + r, x - r * 0.5, y + r);
  for (let i = 0; i < 15; i++) { const x = -9 + (18 * i) / 14, u = x * (1.5 + 0.12 * (i % 3)); p.limb(x, 23, 1.7, x * 1.2, 12, 1.4, u, (i % 2) * 2.4, 0.7); }
};

/** Two dark plates open like the doors of a barn, and in between, where the tongue would be, the louse. */
const kingsTongue: Draw = (p) => {
  both((s) => {
    p.mass(s * 38, 0, s * 38, 0, s * 26, 30, s * 26, 70, s * 40, 104, s * 40, 104, s * 66, 109, s * 88, 98, s * 97, 70, s * 96, 34, s * 84, 0, s * 84, 0);
    p.gap(() => { p.whip(s * 48, 2, 1.1, s * 38, 32, 1.3, s * 39, 70, 1.3, s * 50, 104, 1.1); p.whip(s * 66, 2, 1.1, s * 60, 34, 1.3, s * 62, 74, 1.3, s * 70, 107, 1.1); });
  });
  p.over(() => p.mass(-20, 4, -28, 26, -30, 52, -24, 76, -14, 91, 0, 96, 14, 91, 24, 76, 30, 52, 28, 26, 20, 4, 0, -1), 2.2);
  p.gap(() => { for (const y of [14, 26, 38, 50, 62, 72]) p.whip(-34, y - 5, 1.5, 0, y + 2, 1.7, 34, y - 5, 1.5); });
  // Seven hooked feet a side, over the edge of the plates.
  both((s) => { for (let i = 0; i < 7; i++) { const y = 80 - i * 11.4, x = [21, 26, 29, 29.6, 29, 27, 23][i]!; p.over(() => p.whip(s * x, y - 3, 4.4, s * (x + 9), y + 1, 4, s * (x + 14), y - 5, 3, s * (x + 10), y - 9, 1.2), 1); } });
  p.over(() => p.mass(-11, 87, -10, 93, -5, 99, 0, 100, 5, 99, 10, 93, 11, 87, 6, 84, -6, 84), 1.4);
  p.gap(() => both((s) => p.whip(s * 8.6, 88.6, 1, s * 7.6, 92.4, 1.5, s * 4.6, 95.6, 0.9)));
};

/** Grown plate in tiers from the neck to the floor, each wider than the last. */
const tiers = (p: Pen, wide: number, n: number, top: number, hollow: boolean): void => {
  const at = (t: number): number => 5 + (wide - 5) * Math.pow(t, 1.25);
  for (let i = n - 1; i >= 0; i--) {
    const y1 = top - (top * i) / n, y0 = top - (top * (i + 1)) / n, w1 = at(i / n) + 1, w0 = at((i + 1) / n) + 2.4;
    p.over(() => {
      p.mass(-w1, y1, -w1, y1, -w0 * 0.96, y0 + (y1 - y0) * 0.36, -w0, y0, -w0, y0, -w0 * 0.5, y0 - (i === n - 1 ? 0 : 2.4), 0, y0 - (i === n - 1 ? 0 : 3.2), w0 * 0.5, y0 - (i === n - 1 ? 0 : 2.4), w0, y0, w0, y0, w0 * 0.96, y0 + (y1 - y0) * 0.36, w1, y1, w1, y1);
    }, 0.9);
    p.gap(() => { for (const k of [-0.66, -0.34, 0, 0.34, 0.66]) p.limb(w1 * k, y1 - (y1 - y0) * 0.22, 0.7, w0 * k, y0 + (y1 - y0) * 0.2, 0.7); });
  }
  // The empty one: open down the back from the collar, and the light through it.
  if (hollow) p.gap(() => p.mass(-3, top + 6, -3, top + 6, 5, top + 6, 5, top + 6, 8, top * 0.72, 5, top * 0.44, 7, top * 0.2, 7, top * 0.2, 0, top * 0.34, -3, top * 0.6, -1, top * 0.8));
};
const oldLady = (p: Pen, y: number, k: number): void => {
  p.limb(0, y - 9 * k, 4.4 * k, -0.6 * k, y, 4.6 * k);
  face(p, -1 * k, y + 5 * k, 5.8 * k);
  p.over(() => p.mass(-4.6 * k, y + 8.6 * k, -4 * k, y + 12.6 * k, 2 * k, y + 14 * k, 6.4 * k, y + 10.6 * k, 7 * k, y + 5 * k, 4 * k, y + 3 * k, 2 * k, y + 8 * k), 0.6);
};
/** Her claws, slender, `long` against the first size's, folded before her or leaned on. */
const oar = (p: Pen, x: number, y: number, k: number, turn: number): void => p.put(x, y, k, () => { p.mass(-4, 2, -4, 2, -5.4, -8, -4, -20, -1, -30, -1, -18, 1, -16, 3.4, -29, 5.4, -16, 4, -4, 3.6, 2, 3.6, 2); }, turn);
const dowager1: Draw = (p) => {
  tiers(p, 30, 6, 82, false);
  oldLady(p, 86, 1);
  p.over(() => { p.limb(9, 70, 6, 15, 56, 5, 2, 50, 4.4); oar(p, 2, 50, 0.72, -74); }, 1);
  p.over(() => { p.limb(-8, 70, 6, -15, 56, 5, -6, 47, 4.4); oar(p, -6, 47, 0.72, 62); }, 1);
};
const dowager2: Draw = (p) => {
  tiers(p, 52, 7, 90, false);
  oldLady(p, 93, 0.94);
  p.over(() => { p.limb(12, 78, 9, 33, 66, 8, 45, 54, 7); oar(p, 45, 54, 1.75, 6); }, 1.2);
  p.over(() => { p.limb(-12, 78, 9, -36, 68, 8, -49, 56, 7); oar(p, -49, 56, 1.8, -6); }, 1.2);
};
/** The third time she does not fit in the picture: there is no head to be seen. */
const dowager3: Draw = (p) => {
  tiers(p, 86, 8, 142, false);
  oldLady(p, 146, 1.1);
  p.over(() => { p.limb(20, 112, 14, 56, 98, 13, 74, 76, 12); oar(p, 74, 76, 2.4, 8); }, 1.4);
  p.over(() => { p.limb(-20, 112, 14, -60, 100, 13, -80, 78, 12); oar(p, -80, 78, 2.5, -8); }, 1.4);
};
const emptyOne = (wide: number, n: number, top: number, arm: number): Draw => (p) => {
  tiers(p, wide, n, top, true);
  // The arms hang as they were left.
  p.over(() => { p.limb(-wide * 0.3, top * 0.84, 6 * arm, -wide * 0.62, top * 0.66, 5 * arm); oar(p, -wide * 0.62, top * 0.66, arm, -4); }, 1);
  p.gap(() => p.limb(-wide * 0.34, top * 0.82, 2.4 * arm, -wide * 0.6, top * 0.67, 2 * arm));
};

/** A tired man's face at a gap in something. */
const lookout = (p: Pen, x: number, y: number, r: number): void => { p.gap(() => p.round(x, y, r * 1.5, r * 1.35)); face(p, x + r * 0.1, y - r * 0.1, r); };
/** The finest suit there is, forty feet of it, a little crooked, one arm hauled up too high, and three faces looking out of the joints. */
const nineteen: Draw = (p) => {
  for (const [x, u] of [[6, 12], [-5, -12]] as const) {
    p.limb(x, 52, 9, u, 30, 7);
    p.over(() => p.mass(u - 5, 31, u, 36, u + 5.4, 31, u + 5, 22, u + 3.4, 12, u + 3, 5, u - 3.4, 5, u - 4, 14, u - 5.4, 24), 0.8);
    p.gap(() => p.limb(u, 30, 0.7, u - 0.4, 8, 0.7));
    p.over(() => foot(p, u + 2, 0, 15, 4.6), 0.7);
  }
  p.mass(-14, 84, -16, 76, -11, 62, -9, 56, -15, 45, -15, 45, 15, 45, 15, 45, 9, 56, 11, 64, 15, 76, 13, 84, 6, 90, -6, 90);
  p.gap(() => { for (const u of [-8, -4, 4, 8]) p.whip(u * 0.6, 81, 0.7, u, 74, 0.8, u * 0.8, 65, 0.7); for (const y of [50.6, 47.6]) p.whip(-17, y - 1.4, 0.8, 0, y + 1, 0.8, 17, y - 1.4, 0.8); });
  lookout(p, 0, 57.6, 3.2);
  // The helm, its visor down to a beak, a comb along the top; under it the first of them.
  p.over(() => { p.mass(-7, 95, -9.6, 101, -7, 108, 0, 111, 6, 108, 7.6, 100, 7, 92, 7, 92, -6, 92, -6, 92); p.mass(-4, 109, 1, 115, 9, 113, 11, 103, 6.4, 105); p.plate(-8, 105, -15, 99.6, -7, 95); }, 0.8);
  p.gap(() => { p.limb(-15, 102.6, 1, -1, 102.6, 1); p.limb(-1, 102.6, 0.7, 1.6, 95, 0.7); });
  lookout(p, 0.4, 87.6, 3.2);
  // One arm hangs. The other is up over the helm, and its claw hangs from it, open.
  p.over(() => { p.limb(15, 78, 7, 20, 62, 5.6, 18, 46, 5); p.mass(14.6, 46, 13.6, 36, 16, 29, 18, 36, 21, 29, 22.4, 38, 21.6, 46); });
  p.over(() => p.mass(8, 80, 9, 87, 16, 88, 21, 82, 21, 73, 21, 73, 15, 76), 0.8);
  p.over(() => { p.limb(-15, 82, 7, -28, 102, 5.8, -45, 101, 5.4); p.mass(-42, 105.6, -51, 107, -59, 100, -65, 80, -64, 70, -57, 84, -52, 90, -51, 72, -47, 66, -44, 84, -41, 97); });
  p.over(() => p.mass(-6, 80, -8, 88, -15, 91, -22, 87, -23, 77, -23, 77, -15, 78), 0.8);
  lookout(p, -14.6, 80, 3.2);
};
const kingAtNineteen: Draw = (p) => p.put(0, 0, 0.95, () => nineteen(p));
/** A lord hauling on a lever, all his weight on it, at `x`. */
const hauls = (p: Pen, x: number): void => p.put(x, 0, 1, () => {
  p.limb(-34, 20, 3, 6, 66, 3);
  p.over(() => {
    foot(p, 14, 0, 15, 5);
    foot(p, -4, 0, 15, 5);
    p.limb(5, 34, 11, 14, 19, 9, 13, 5, 6);
    p.limb(2, 34, 11, -8, 20, 9, -5, 5, 6);
    p.mass(-3, 60, -7, 48, -5, 32, 12, 32, 16, 46, 14, 60, 6, 65);
    p.limb(3, 62, 7, 1, 68, 7);
    face(p, -1, 76, 9.4);
    p.limb(9, 58, 7, -4, 47, 6, -8, 51, 5);
    p.limb(11, 57, 7, 14, 46, 6, 1, 60, 5);
  }, 1.4);
});
/** Which piece of the King's old armour he works is which lord he is: the claw, stood on its wrist; */
const lordClaw: Draw = (p) => {
  p.mass(-26, 0, -26, 0, -30, 20, -42, 44, -47, 70, -40, 112, -40, 112, -30, 80, -20, 66, -14, 64, -8, 68, 0, 108, 0, 108, 12, 74, 12, 46, 4, 22, 4, 0, 4, 0);
  p.gap(() => { p.whip(-36, 14, 1.4, -12, 18, 1.4, 12, 14, 1.4); p.whip(-38, 27, 1.4, -12, 32, 1.4, 12, 27, 1.4); });
  hauls(p, 40);
};
/** a greave with its great shoe; */
const lordLegs: Draw = (p) => {
  p.mass(-24, 84, -20, 66, -19, 24, -19, 24, 7, 24, 7, 24, 9, 62, 6, 84);
  p.over(() => p.mass(-31, 84, -27, 100, -10, 106, 10, 98, 13, 84, 2, 72, -18, 71), 1.6);
  p.over(() => p.mass(9, 0, 9, 0, 12, 14, 8, 28, -12, 31, -26, 22, -48, 12, -62, 6, -66, 0, -66, 0), 1.6);
  p.gap(() => { p.limb(-8, 68, 1.2, -7, 34, 1.2); for (const x of [-46, -34, -22]) p.whip(x - 2, -2, 1.3, x + 2, 12, 1.3, x + 10, 27, 1.3); });
  hauls(p, 42);
};
/** the helm. */
const lordHead: Draw = (p) => {
  p.mass(-34, 0, -34, 0, -40, 24, -40, 60, -28, 86, -6, 96, 10, 84, 14, 54, 10, 22, 12, 0, 12, 0);
  p.over(() => p.mass(-26, 88, -10, 110, 12, 108, 26, 84, 24, 56, 24, 56, 15, 74, 0, 92, -14, 93), 1.6);
  // The visor, down, to its beak: a slit to see by, and holes to breathe.
  p.over(() => p.mass(-36, 68, -36, 68, -54, 60, -80, 40, -80, 40, -58, 22, -34, 14, -34, 14, -14, 26, -10, 46, -18, 62), 1.8);
  p.gap(() => { p.limb(-62, 49, 2.6, -24, 55, 2.6); for (const [x, y] of [[-56, 38], [-48, 40], [-40, 42], [-52, 30], [-44, 32], [-36, 34]] as const) p.round(x, y, 1.6); p.round(-17, 56, 2.2); });
  hauls(p, 44);
};

export const KING: Readonly<Record<string, Draw>> = {
  vinegaroon, "seam-louse": seamLouse, courser, doorhead, "doorhead/open": doorheadOpen, "master-gunner": masterGunner, "barber-surgeon": barberSurgeon,
  taster, headsman, petitioner, "sir-aubrey": sirAubrey, sac, "bet-hannaway": betHannaway, stinger, "lord-left": lordLeft, "lord-right": lordRight,
  "lord-nape": lordNape, "kings-leg": kingsLeg, "kings-tongue": kingsTongue, "dowager-1": dowager1, "dowager-2": dowager2, "dowager-3": dowager3,
  "dowager-empty-1": emptyOne(30, 6, 82, 0.8), "dowager-empty-2": emptyOne(52, 7, 90, 1.7), "king-at-nineteen": kingAtNineteen, "lord-claw": lordClaw, "lord-legs": lordLegs, "lord-head": lordHead,
};
