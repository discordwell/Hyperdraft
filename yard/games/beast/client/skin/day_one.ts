import type { Pt } from "../lines.ts";
import { box, ellipse, flat, n, poly, stroke } from "../lines.ts";
import { INK, behindHim, doorman, doormanToUs } from "./after_you.ts";

// The game's ending, Day One, a picture for each of its moments (the coordinator, 2026-12-23): nine pages of it stood over
// one picture, the yard with SCP-3125 in a cage, which half of them had left behind and most runs never shut in. Each is
// drawn over a painting or a plate the style kept, in its own measure (1672 by 941), with the people as the fights show
// them.

/** Him as he is painted, by his pose: his feet's middle, how tall he stands, and whether he looks to screen-left. */
export type Him = (pose: string, x: number, foot: number, tall: number, left?: boolean) => string;
type Drawn = (painting: string, size: { readonly w: number; readonly h: number }, him: Him) => string;

const line = (d: string, w = 5): string => stroke(d, INK, w);
const inked = (d: string, fill: string, w = 5): string => flat(d, fill) + line(d, w);
const laid = (painting: string, { w, h }: { readonly w: number; readonly h: number }): string => `<image href="${painting}" width="${w}" height="${h}"/>`;
/** A shade under somebody's feet. */
const under = (x: number, y: number, rx: number, ink = "#3c5686"): string => flat(ellipse(x, y, rx, rx * 0.12), ink);

const WALL = "#7bba96", WALL_LIT = "#93cbab", WALL_SHADE = "#5f9f80", ROOF = "#3a4c96", ROOF_LIT = "#566ab6";
const STEEL = "#566ab6", STEEL_LIT = "#7d90cf", STEEL_SHADE = "#3a4c96", RIVET = "#b8c4c0";
const NIGHT = "#222870", LEMON = "#f4e25a", PINK = "#e23aae", PINK_LIT = "#f8aade";
/** The yard's sky as the plate has it, from its top down. */
const SKY: readonly (readonly [y: number, ink: string])[] = [[0, "#222870"], [100, "#3b3587"], [215, "#5743a1"], [300, "#684cb0"]];
const PAPER = "#fff1bd", PENCIL = "#2b2038", RED = "#db3950", TAPE = "#d89952";
const LIGHT = "#dffbf6", BONE = "#fbf6ee", BONE_SHADE = "#c9b4ee", VIOLET = "#7b47cf", VOID = "#1c0e37";

/** A stroke of his chalk. */
const chalk = (d: string, w: number): string => stroke(d, PINK, w) + stroke(d, PINK_LIT, w * 0.28);

// ---- the room by the gatehouse ------------------------------------------------------------------------------------------

/** Capitals written by hand, six wide and ten high, for the few words a picture holds: an `img` has none of the page's letters. */
const HAND: Readonly<Record<string, string>> = {
  B: "M0 10V0.6C5 0 5.4 4.6 0.4 4.8C6.4 5 6 10.4 0 10", C: "M5.4 1.8C3 -0.8 0 1.6 0 5.2C0 9.4 3 11 5.6 8.4", D: "M0 0.4V10C7 10 6.6 0.6 0 0.4", E: "M5 0.4H0V10H5.2M0 5H4", H: "M0 0V10M5.4 0V10M0 5H5.4",
  J: "M1 0.4H5.6M3.8 0.4V8C3.6 10.8 0.6 10.4 0.2 8.2", K: "M0 0V10M5.4 0L0.2 5.4L5.6 10", L: "M0 0V10H5", M: "M0 10V0.4L3 6L6 0.4V10", N: "M0 10V0.4L5.4 10V0", O: "M2.8 0.2C-1 0.6 -0.8 10 2.8 10C6.6 9.8 6.2 0.2 2.8 0.2", R: "M0 10V0.4C6 -0.4 6 5 0.4 5.2L5.6 10",
  S: "M5.2 1.6C3.2 -0.8 0 0.4 0.4 2.8C1 5.6 5.6 4.6 5.4 7.6C5 10.8 1.2 10.6 0 8.4", T: "M0 0.4H6M3 0.4V10", Y: "M0 0L2.8 4.8L5.8 0M2.8 4.8V10",
};
/** A word written from (`x`, `y`), its letters `tall`; each leans a little its own way. */
export function written(word: string, x: number, y: number, tall: number, ink: string, w: number): string {
  const k = tall / 10;
  return [...word].map((c, i) => (HAND[c] === undefined ? "" : `<path d="${HAND[c]}" transform="translate(${n(x + i * 8 * k)} ${n(y + Math.sin(i * 4) * 0.4 * k)}) rotate(${n(Math.sin(i * 2) * 3)}) scale(${(k).toFixed(3)})" fill="none" stroke="${ink}" stroke-width="${(w / k).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`)).join("");
}

/** The warning taped to the room's door, as the fight's door has it (scp_3125.ts `door`), its middle at (`x`, `y`). */
const warning = (x: number, y: number, k: number, turn: string): string =>
  `<g transform="translate(${x} ${y}) ${turn} scale(${k})">${inked(box(-84, -52, 168, 104), PAPER, 5)}${written("DO", -58, -36, 30, PENCIL, 5)}${written("NOT", 2, -36, 30, PENCIL, 5)}${written("REMEMBER", -73, 6, 24, PENCIL, 5)}${stroke("M-70 42C-30 36 30 38 70 34", RED, 6)}${inked("M-22 -62L24 -60L23 -44L-23 -46Z", TAPE, 4)}</g>`;

/** The gatehouse's wall across the yard's plate, near enough to see its one door, and that door's frame. */
function gatehouse(): string {
  let out = flat(poly([[812, 96], [1672, 96], [1672, 668], [812, 668]]), WALL) + flat(poly([[812, 96], [856, 96], [856, 668], [812, 668]]), WALL_SHADE);
  // The lamp over the door lights the wall round it.
  out += `<defs><radialGradient id="room-lamp" gradientUnits="userSpaceOnUse" cx="1196" cy="190" r="420"><stop offset="0" stop-color="${WALL_LIT}"/><stop offset="1" stop-color="${WALL_LIT}" stop-opacity="0"/></radialGradient></defs>${flat(box(856, 126, 816, 540), "url(#room-lamp)")}`;
  out += line("M812 126V668H1672", 6) + inked(poly([[790, 84], [1672, 84], [1672, 128], [790, 128]]), ROOF, 6) + stroke("M800 97H1672", ROOF_LIT, 7);
  // A barred window at its left.
  out += inked(box(894, 236, 124, 110), STEEL_SHADE, 5) + flat(box(906, 248, 100, 86), "#f6e9b4") + flat(poly([[906, 248], [960, 248], [906, 312]]), "#fdf7dc");
  for (const x of [930, 956, 982]) out += inked(box(x - 4, 244, 8, 94), STEEL, 3.4);
  out += inked(box(1156, 140, 82, 22), LIGHT, 5) + inked(poly([[1144, 128], [1250, 128], [1238, 144], [1156, 144]]), STEEL_SHADE, 5);
  return out + inked(box(1070, 186, 256, 484), STEEL, 6) + flat(box(1076, 192, 10, 476) + box(1076, 192, 244, 10), STEEL_LIT) + [216, 420, 640].map((y) => flat(ellipse(1313, y, 5, 5), RIVET)).join("");
}

/** The way into the room: `x` from its left post to its right one, `y` from its lintel to the ground. */
const WAY = { x: 1096, y: 212, w: 206, h: 456 } as const;

/** The leaf of the room's door, `d` its outline. */
const leafed = (d: string): string => inked(d, STEEL, 6);

/** Four of the five fingers of what is in the room, and its thumb, round the post of the door he left open. */
function fingers(): string {
  const finger = (y: number, reach: number, bend: number, w: number): string => {
    const x = WAY.x + 34, tip = WAY.x - reach;
    const d = `M${n(x)} ${n(y - w)}C${n(WAY.x + 4)} ${n(y - w - bend)} ${n(tip + 26)} ${n(y - w - bend)} ${n(tip + 8)} ${n(y - 4)}C${n(tip - 4)} ${n(y + 14)} ${n(tip - 10)} ${n(y + 36)} ${n(tip - 8)} ${n(y + 52)}C${n(tip + 8)} ${n(y + 44)} ${n(tip + 22)} ${n(y + 26)} ${n(tip + 32)} ${n(y + 12)}C${n(WAY.x - 2)} ${n(y + w - bend * 0.6)} ${n(WAY.x + 12)} ${n(y + w - 2)} ${n(x)} ${n(y + w)}Z`;
    return inked(d, BONE, 4.6) + flat(`M${n(x)} ${n(y + w)}C${n(WAY.x + 12)} ${n(y + w - 2)} ${n(WAY.x - 2)} ${n(y + w - bend * 0.6)} ${n(tip + 32)} ${n(y + 12)}C${n(tip + 22)} ${n(y + 26)} ${n(tip + 8)} ${n(y + 44)} ${n(tip - 8)} ${n(y + 52)}C${n(tip + 2)} ${n(y + 34)} ${n(tip + 12)} ${n(y + 16)} ${n(tip + 26)} ${n(y + 4)}C${n(WAY.x)} ${n(y + 1)} ${n(WAY.x + 14)} ${n(y + 3)} ${n(x)} ${n(y + 5)}Z`, BONE_SHADE) + line(`M${n(WAY.x - 8)} ${n(y - w - bend * 0.5)}C${n(WAY.x - 12)} ${n(y - 6)} ${n(WAY.x - 12)} ${n(y)} ${n(WAY.x - 9)} ${n(y + 5)}`, 3);
  };
  return [[318, 46, 10, 11], [352, 62, 12, 12], [390, 66, 12, 12], [428, 52, 10, 11], [486, 30, 6, 10]].map(([y, reach, bend, w]) => finger(y!, reach!, bend!, w!)).join("");
}

/**
 * He walked away from SCP-3125's room ("I left that room's door open behind me. I can't remember why that matters."): its
 * door open behind him, the light coming out of it, and what is in there with its hand round the post.
 */
export const roomLeftOpen: Drawn = (plate, size, him) => {
  const { x, y, w, h } = WAY;
  let out = laid(plate, size) + gatehouse();
  out += `<defs><linearGradient id="room-in" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${VOID}"/><stop offset=".42" stop-color="${VIOLET}"/><stop offset="1" stop-color="${LIGHT}"/></linearGradient><linearGradient id="room-out" gradientUnits="userSpaceOnUse" x1="1200" y1="668" x2="820" y2="941"><stop offset="0" stop-color="${LIGHT}" stop-opacity=".95"/><stop offset="1" stop-color="${LIGHT}" stop-opacity="0"/></linearGradient></defs>`;
  out += inked(box(x, y, w, h), "url(#room-in)", 6);
  // The light on the ground, and the hand's shade in it.
  out += flat(poly([[x, 668], [x + w, 668], [1180, 941], [480, 941]]), "url(#room-out)");
  const shade = (i: number): string => { const x0 = 1120 + i * 12, x1 = 1000 + i * 38, x2 = 770 + i * 92, y2 = 884 - Math.abs(i - 2) * 22; return stroke(`M${x0} 684L${x1} 748`, VIOLET, 20) + stroke(`M${x1} 748L${x2} ${y2}`, VIOLET, 17); };
  out += `<g opacity=".32">${[0, 1, 2, 3, 4].map(shade).join("")}</g>`;
  out += fingers();
  // The leaf, swung out to the right, with the warning on it.
  out += leafed(poly([[1302, 206], [1522, 158], [1522, 742], [1302, 674]])) + flat(poly([[1310, 216], [1514, 170], [1514, 184], [1310, 229]]), STEEL_LIT) + inked(poly([[1522, 158], [1540, 162], [1540, 738], [1522, 742]]), STEEL_SHADE, 5);
  for (const [px, py] of [[1326, 236], [1500, 200], [1326, 640], [1500, 690]] as const) out += flat(ellipse(px, py, 5, 6), RIVET);
  out += inked(ellipse(1492, 470, 13, 15), RIVET, 4.6) + stroke("M1492 470L1462 474", INK, 15) + stroke("M1492 470L1462 474", RIVET, 7);
  out += warning(1412, 350, 1.02, "skewY(-9) rotate(-3)");
  return out + under(470, 806, 210) + him("host", 470, 800, 610, true);
};

/**
 * He carried it there and shut it in ("It's small enough to carry now. I've shut it in the one room it's never been in."):
 * the same door shut, the light of it only at its foot, and his one mark on it.
 */
export const roomShut: Drawn = (plate, size, him) => {
  const { x, y, w, h } = WAY;
  let out = laid(plate, size) + gatehouse();
  out += leafed(box(x, y, w, h - 8)) + flat(box(x + 8, y + 8, w - 16, 12), STEEL_LIT) + flat(box(x + w - 20, y + 12, 12, h - 28), STEEL_SHADE) + flat(box(x, y + h - 8, w, 8), LIGHT);
  for (const [px, py] of [[1112, 236], [1286, 236], [1112, 640], [1286, 640]] as const) out += flat(ellipse(px, py, 5, 6), RIVET);
  out += inked(ellipse(1270, 470, 13, 15), RIVET, 4.6) + stroke("M1270 470L1240 474", INK, 15) + stroke("M1270 470L1240 474", RIVET, 7);
  out += flat(poly([[x, 670], [x + w, 670], [x + w + 40, 700], [x - 60, 700]]), LIGHT + "99");
  out += warning(1198, 322, 0.98, "rotate(-4)") + chalk("M1172 412L1160 512", 12);
  return out + under(560, 806, 210) + him("host", 560, 800, 610);
};

// ---- the front gate -----------------------------------------------------------------------------------------------------

/** One of the gate's two posts, `x` its left edge, in the plate's own stripes. */
function gatePost(x: number): string {
  const w = 84, y = 60, foot = 690;
  const down = (at: number): number => Math.min(foot, at);
  let bands = "";
  for (let at = y + 46; at < foot; at += 92) bands += poly([[x, at], [x + w, down(at + 46)], [x + w, down(at + 92)], [x, down(at + 46)]]);
  return flat(box(x, y, w, foot - y), LEMON) + flat(bands, STEEL_SHADE) + line(box(x, y, w, foot - y), 6) + inked(box(x - 8, y - 26, w + 16, 30), STEEL, 6) + inked(ellipse(x + w / 2, y - 40, 20, 18), "#fdf7dc", 5);
}

/** One leaf of the gate, its bars from `x` for `w`. */
function gateLeaf(x: number, w: number): string {
  let out = "";
  for (let i = 0; i < 6; i++) { const at = x + 22 + (i * (w - 44)) / 5; out += inked(box(at - 8, 150, 16, 520), RIVET, 4.6) + flat(box(at - 5, 154, 4, 512), "#e4ece8") + inked(poly([[at - 11, 152], [at, 118], [at + 11, 152]]), RIVET, 4.6); }
  for (const y of [172, 400, 636]) out += inked(box(x, y, w, 26), STEEL, 5) + flat(box(x + 4, y + 4, w - 8, 6), STEEL_LIT);
  return out;
}

/**
 * The front gate shut, from the inside, and its bolt across ("The gate's shut, from the inside. Come on. I'll walk you
 * down."): the Doorman has his hand on it, and the Beast holds his out to him.
 */
export const gateShut: Drawn = (plate, size, him) => {
  let out = laid(plate, size);
  // Outside: the plate's own sky down to the dark hills, and the road away.
  out += `<defs><linearGradient id="gate-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="300">${SKY.map(([at, ink]) => `<stop offset="${n(at / 3)}%" stop-color="${ink}"/>`).join("")}</linearGradient></defs>${flat(box(812, 0, 860, 520), "url(#gate-sky)")}`;
  out += flat("M812 470C900 430 1010 424 1110 452C1210 414 1330 408 1430 446C1530 424 1610 430 1672 444V690H812Z", NIGHT) + flat(poly([[1168, 470], [1212, 470], [1440, 690], [940, 690]]), "#3f4a96") + [[1178, 500, 10], [1172, 548, 16], [1164, 612, 24]].map(([x, y, w]) => flat(poly([[1190 - w! / 4, y!], [1190 + w! / 4, y!], [1190 + w! / 3, y! + w! * 1.7], [1190 - w! / 3, y! + w! * 1.7]]), LEMON)).join("");
  out += [[872, 250], [930, 190], [1010, 232], [1088, 176], [1196, 220], [1290, 184], [1372, 240], [1440, 198], [1052, 300], [1330, 310]].map(([x, y]) => flat(box(x!, y!, 5, 5), LEMON)).join("");
  out += gateLeaf(852, 344) + gateLeaf(1200, 344) + gatePost(770) + gatePost(1542);
  // The bolt across both leaves, and his mark on it: this one is shut in too.
  out += inked(box(1086, 350, 230, 34), "#e4ece8", 5) + flat(box(1090, 372, 222, 9), "#9fb0ab") + inked(box(1106, 336, 26, 62), STEEL, 5) + inked(box(1268, 336, 26, 62), STEEL, 5) + inked(box(1150, 320, 98, 96), STEEL, 6) + flat(box(1156, 326, 86, 10), STEEL_LIT) + chalk("M1202 344L1195 400", 9);
  out += under(826, 788, 116) + `<g data-who="villain" transform="translate(314 131) scale(.7)">${doorman()}</g>`;
  return out + under(446, 794, 190) + him("idle", 446, 790, 560);
};

// ---- his own cell, at night ---------------------------------------------------------------------------------------------

/** The block where the Porter stood in the opening's painting, all of it: the wall, the next doorway, the leaf he held. */
function whereThePorterStood(): string {
  let out = behindHim();
  // The next doorway's far post, and the tiles from it to the leaf.
  out += flat(poly([[748, 40], [812, 62], [874, 100], [874, 440], [748, 440]]), "#6cbcbd") + flat(poly([[716, 90], [748, 74], [748, 730], [716, 716]]), "#5480a3") + flat(poly([[708, 124], [716, 120], [716, 712], [708, 708]]), "#2e5d72") + line("M716 90V716M748 74V730", 3.6);
  out += stroke("M784 58V440M840 60V440", "#358b87", 2.2) + stroke("M748 268L874 217M748 292L874 278M748 366L874 342", "#358b87", 2.2) + stroke("M748 270.4L874 219.4M748 294.4L874 280.4M748 368.4L874 344.4", "#9fe0e1", 1.6);
  out += flat(poly([[745, 758], [802, 780], [802, 806], [745, 786]]), "#39886d") + flat(poly([[745, 786], [802, 808], [802, 880], [745, 880]]), "#9edcc0") + stroke("M745 786L801 807", "#054836", 5);
  // The leaf of his cell's door, and the post past it.
  out += flat(box(881, 316, 37.6, 152), "#638eaf") + flat(box(923, 316, 132, 130), "#4b7599") + flat(box(1016, 268, 39, 60), "#4b7599") + flat(box(1059, 268, 21, 118), "#305e73") + flat(box(1080, 292, 9, 96), "#023629");
  return out + stroke("M878 310V470", INK, 6) + stroke("M920.6 312V430", INK, 4) + stroke("M1057 266V390", INK, 5);
}

/** His cell with nobody in it: the wall he sat against, his bunk with the dip he has made in it, the floor. */
function emptyCell(): string {
  const wall: readonly Pt[] = [[605, 228], [700, 196], [748, 196], [748, 162], [1046, 162], [1046, 219], [1068, 227], [1166, 228], [1166, 312], [1190, 328], [1268, 328], [1268, 1510], [222, 1424], [222, 1000], [322, 1000], [322, 880], [334, 868], [334, 760], [376, 756], [376, 640], [400, 612], [486, 612], [486, 345], [572, 345], [605, 326]];
  let out = flat(poly(wall.map(([x, y]) => [x / 2 + 972, y / 2])), "#023629");
  out += flat(poly([[1084, 711], [1605, 753], [1605, 852], [1227, 787], [1084, 800]]), "#1f6056") + flat(poly([[1084, 711], [1605, 753], [1605, 786], [1084, 738]]), "#0b483a");
  out += inked("M1106 618H1120V716H1106Z", "#618cab", 5) + inked("M1552 680H1576V800H1552Z", "#6990a7", 5) + inked("M1546 798C1546 790 1582 790 1582 798V812C1582 822 1546 822 1546 812Z", "#6990a7", 5);
  out += inked("M1084 602L1605 662V694L1084 624Z", "#4f7c9d", 5) + flat("M1084 612L1605 675V694L1084 624Z", "#336073");
  out += inked("M1084 553C1170 546 1220 583 1330 592C1450 602 1500 566 1605 580V666L1084 607Z", "#e6e1d0", 5) + flat("M1084 577C1170 572 1230 606 1330 615C1450 626 1500 604 1605 622V664L1084 605Z", "#a3aca1");
  return out + line("M1180 568C1210 578 1240 592 1262 598M1500 588C1480 596 1450 604 1424 606", 3);
}

/** The Beast holds his own cell's door for the Doorman ("After you."), who cannot say no to that, and is in it. */
export const afterYou: Drawn = (painting, size, him) => {
  let out = laid(painting, size) + whereThePorterStood() + emptyCell();
  out += flat(ellipse(1412, 826, 130, 14), "#0b483a") + `<g data-who="villain" transform="translate(1034 164) scale(.76)">${doormanToUs()}</g>`;
  return out + under(600, 926, 260, "#2f6f69") + him("idle", 600, 925, 790);
};
