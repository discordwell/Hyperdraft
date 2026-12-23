import type { Pt } from "../lines.ts";
import { box, ellipse, flat, n, poly, stroke } from "../lines.ts";
import { INK, behindHim, doorman, doormanToUs, overheadArm } from "./after_you.ts";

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
  A: "M0 10L2.8 0L5.8 10M1 6.6H4.8", I: "M1.6 0.2V10", U: "M0 0V7C0.4 11 5.2 11 5.4 7V0",
  B: "M0 10V0.6C5 0 5.4 4.6 0.4 4.8C6.4 5 6 10.4 0 10", C: "M5.4 1.8C3 -0.8 0 1.6 0 5.2C0 9.4 3 11 5.6 8.4", D: "M0 0.4V10C7 10 6.6 0.6 0 0.4", E: "M5 0.4H0V10H5.2M0 5H4", H: "M0 0V10M5.4 0V10M0 5H5.4",
  J: "M1 0.4H5.6M3.8 0.4V8C3.6 10.8 0.6 10.4 0.2 8.2", K: "M0 0V10M5.4 0L0.2 5.4L5.6 10", L: "M0 0V10H5", M: "M0 10V0.4L3 6L6 0.4V10", N: "M0 10V0.4L5.4 10V0", O: "M2.8 0.2C-1 0.6 -0.8 10 2.8 10C6.6 9.8 6.2 0.2 2.8 0.2", R: "M0 10V0.4C6 -0.4 6 5 0.4 5.2L5.6 10",
  S: "M5.2 1.6C3.2 -0.8 0 0.4 0.4 2.8C1 5.6 5.6 4.6 5.4 7.6C5 10.8 1.2 10.6 0 8.4", T: "M0 0.4H6M3 0.4V10", Y: "M0 0L2.8 4.8L5.8 0M2.8 4.8V10",
};
/** A word written from (`x`, `y`), its letters `tall`; each leans a little its own way. */
export function written(word: string, x: number, y: number, tall: number, ink: string, w: number): string {
  const k = tall / 10;
  let at = 0;
  return [...word].map((c, i) => { const from = at; at += c === "I" ? 5.6 : 8; return HAND[c] === undefined ? "" : `<path d="${HAND[c]}" transform="translate(${n(x + from * k)} ${n(y + Math.sin(i * 4) * 0.4 * k)}) rotate(${n(Math.sin(i * 2) * 3)}) scale(${(k).toFixed(3)})" fill="none" stroke="${ink}" stroke-width="${(w / k).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`; }).join("");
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

/** The room's door shut, the light of it only at its foot, and one mark of his on it. */
function shutDoor(): string {
  const { x, y, w, h } = WAY;
  let out = leafed(box(x, y, w, h - 8)) + flat(box(x + 8, y + 8, w - 16, 12), STEEL_LIT) + flat(box(x + w - 20, y + 12, 12, h - 28), STEEL_SHADE) + flat(box(x, y + h - 8, w, 8), LIGHT);
  for (const [px, py] of [[1112, 236], [1286, 236], [1112, 640], [1286, 640]] as const) out += flat(ellipse(px, py, 5, 6), RIVET);
  out += inked(ellipse(1270, 470, 13, 15), RIVET, 4.6) + stroke("M1270 470L1240 474", INK, 15) + stroke("M1270 470L1240 474", RIVET, 7);
  out += flat(poly([[x, 670], [x + w, 670], [x + w + 40, 700], [x - 60, 700]]), `${LIGHT}99`);
  return out + warning(1198, 322, 0.98, "rotate(-4)") + chalk("M1172 412L1160 512", 12);
}

/** He carried it there and shut it in ("It's small enough to carry now. I've shut it in the one room it's never been in."). */
export const roomShut: Drawn = (plate, size, him) => laid(plate, size) + gatehouse() + shutDoor() + under(560, 806, 210) + him("host", 560, 800, 610);

/** A spider entity as the script's fight shows it (scp_3125.ts `spider`): porcelain, five long legs, five eyes in a five-sided mask. */
function spider(): string {
  let out = "";
  for (const [kx, ky, fx, fy] of [[-96, -86, -124, 84], [-58, -128, -72, 90], [8, -140, 12, 92], [66, -126, 82, 90], [104, -82, 130, 82]] as const) out += line(`M${kx * 0.2} -10L${kx} ${ky}L${fx} ${fy}`, 21) + stroke(`M${kx * 0.2} -10L${kx} ${ky}`, BONE, 11) + stroke(`M${kx} ${ky}L${fx} ${fy}`, BONE, 8) + inked(ellipse(kx, ky, 11, 11), VIOLET, 4.6);
  out += inked("M-6 -52C44 -66 92 -34 88 6C84 44 40 56 -4 44C-40 34 -50 -36 -6 -52Z", BONE, 6) + flat("M88 4C84 44 40 56 -4 44C-14 40 -22 34 -28 26C10 40 64 36 88 4Z", BONE_SHADE) + [[34, -26, 9], [58, -4, 7], [30, 8, 6]].map(([x, y, r]) => flat(ellipse(x!, y!, r!, r!), VIOLET)).join("");
  out += inked("M-40 -46L4 -22L-10 32L-68 34L-84 -20Z", VOID, 5);
  out += [[-42, -26], [-20, -10], [-28, 14], [-54, 16], [-64, -8]].map(([x, y]) => flat(ellipse(x!, y!, 6.4, 6.4), "#ff5d8f") + flat(ellipse(x! - 2, y! - 2, 2, 2), "#ffd4e2")).join("");
  return out + inked("M-60 34L-54 62L-46 34Z", "#fdf4dc", 4) + inked("M-34 34L-28 60L-20 34Z", "#fdf4dc", 4);
}

/** One of them stays ("This one's staying. It's the only thing out of that room anybody remembers."): in a cage by the shut door. */
export const spiderKept: Drawn = (plate, size, him) => {
  let out = laid(plate, size) + gatehouse() + shutDoor() + flat(box(880, 776, 330, 26), "#3c5686") + flat(box(888, 470, 316, 300), "#4c679c") + inked(box(876, 762, 340, 26), STEEL, 6);
  out += `<g transform="translate(1046 668) scale(1.04)">${spider()}</g>`;
  for (let i = 0; i < 6; i++) out += inked(box(886 + i * 61, 462, 14, 304), RIVET, 5) + flat(box(889 + i * 61, 466, 4, 296), "#e4ece8");
  out += inked(box(876, 442, 340, 26), STEEL, 6) + flat(box(882, 447, 328, 7), STEEL_LIT);
  return out + under(500, 806, 210) + him("idle", 500, 800, 600);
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

// ---- his own cell, from the inside ---------------------------------------------------------------------------------------

/** Where the opening's first painting has his marks, box by box (x, y, w, h), on each stretch of his wall. */
const MARKS = {
  far: [[0, 152, 29, 67], [0, 254, 29, 69], [0, 359, 29, 69]],
  back: [[422, 140, 78, 56], [422, 278, 77, 57], [423, 354, 76, 57], [426, 208, 81, 56], [503, 141, 74, 54], [504, 277, 75, 57], [504, 352, 75, 57], [512, 207, 78, 56], [581, 141, 76, 54], [583, 276, 75, 56], [583, 351, 76, 56], [595, 206, 76, 55], [660, 140, 77, 55], [662, 275, 71, 55], [663, 349, 76, 56], [675, 206, 74, 55], [736, 274, 66, 55], [743, 139, 80, 55], [754, 205, 75, 56], [829, 139, 78, 55]],
  past: [[1179, 141, 54, 50], [1227, 201, 68, 53], [1235, 141, 65, 52], [1244, 266, 64, 52], [1298, 202, 67, 52], [1301, 141, 65, 51], [1368, 141, 67, 51], [1368, 201, 67, 52], [1437, 141, 64, 51], [1441, 201, 61, 51], [1446, 266, 57, 52]],
  side: [[1522, 197, 52, 70], [1522, 275, 52, 66], [1522, 353, 52, 64], [1523, 128, 50, 68], [1573, 170, 52, 72], [1573, 252, 52, 71], [1573, 337, 52, 68], [1573, 93, 52, 73], [1624, 322, 48, 70], [1624, 58, 48, 77], [1625, 143, 47, 74], [1625, 231, 47, 74]],
} as const;
/** The wall's paint under them, by how high it is. */
const PAINT: Readonly<Record<keyof typeof MARKS, readonly (readonly [y: number, ink: string])[]>> = {
  far: [[130, "#bad8bc"], [230, "#bedbbf"], [340, "#c0dcc0"]],
  back: [[130, "#aed0b2"], [200, "#b3d4b7"], [270, "#b8d9ba"], [410, "#b8d8ba"]],
  past: [[130, "#adcfb1"], [200, "#b0d2b5"], [260, "#b1d4b6"], [330, "#add2b8"]],
  side: [[90, "#b4d0b2"], [200, "#badabc"], [330, "#bcdabd"], [420, "#bfddc0"]],
};

/** His ninety-nine marks washed off the wall. */
function washed(): string {
  return (Object.keys(MARKS) as (keyof typeof MARKS)[]).map((at) => {
    const stops = PAINT[at], y0 = stops[0]![0], y1 = stops.at(-1)![0];
    return `<defs><linearGradient id="wall-${at}" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="0" y2="${y1}">${stops.map(([y, ink]) => `<stop offset="${n(((y - y0) / (y1 - y0)) * 100)}%" stop-color="${ink}"/>`).join("")}</linearGradient></defs>${flat(MARKS[at].map(([x, y, w, h]) => box(x, y, w, h)).join(""), `url(#wall-${at})`)}`;
  }).join("");
}

/** The Doorman inside the cell with its door in his hand, as he stands all night and in the morning. */
const holding = (): string => flat(ellipse(546, 872, 104, 10), "#9fae9a") + `<g data-who="villain" transform="translate(119 120) scale(.86)">${doormanToUs(overheadArm())}</g>`;

/** Ruth's tray, before him where she holds it out past the doorway. */
const TRAY = "M336 532C352 520 372 520 392 524C410 528 420 534 424 538L418 556L430 558L446 567L443 578L426 585L418 598L380 598L366 588L330 588Z";

/** The morning ("Morning. Same rules as always. No boxes, no locks, and no counting."): Ruth with his breakfast, his marks washed off, and the Doorman where he was. */
export const morning: Drawn = (painting, size) =>
  `${laid(painting, size)}${washed()}${holding()}<defs><clipPath id="tray"><path d="${TRAY}"/></clipPath></defs><g clip-path="url(#tray)">${laid(painting, size)}</g>`;

/** Day one ("Day one."): the morning with his first mark on the clean wall. */
export const dayOne: Drawn = (painting, size, him) => morning(painting, size, him) + chalk("M700 150L690 268", 13);

/** The block through the open door by night, where Ruth stands by day. */
function blockByNight(): string {
  let out = flat(poly([[145, 128], [331, 188], [331, 846], [145, 884]]), "#1c6a70") + flat(poly([[145, 128], [331, 188], [331, 330], [145, 316]]), "#175a62");
  // Across it, another cell with its door shut and one mark on it.
  out += inked(poly([[186, 296], [300, 306], [300, 760], [186, 768]]), "#4b7599", 5) + flat(poly([[192, 302], [294, 311], [294, 324], [192, 316]]), "#638eaf") + inked(poly([[212, 356], [274, 360], [274, 430], [212, 430]]), "#0b3440", 4) + stroke("M228 358V428M243 359V429M258 360V429", "#5480a3", 5) + chalk("M250 486L240 566", 8);
  out += flat(poly([[145, 768], [331, 756], [331, 846], [145, 884]]), "#69a799") + flat(poly([[145, 752], [331, 742], [331, 758], [145, 770]]), "#c4f4d6") + line("M145 752L331 742M145 771L331 759", 3);
  // The post and the tiles her tray hid, and the floor under her shoes.
  out += flat(poly([[331, 188], [360, 181], [360, 846], [331, 846]]), "#1d6467") + flat(box(361, 500, 16, 110), "#5a9b98") + flat(poly([[380, 502], [409, 500], [409, 632], [380, 637]]), "#66c8c8") + flat(box(411, 501, 60, 61), "#66c9cb") + flat(box(411, 565, 60, 62), "#66c9cb");
  out += line("M331 190V845M360 182V845M378 166V836", 3.6) + stroke("M380 566L410 563H472M409 500V630M470 502V628", "#2f8f92", 2.4);
  out += flat(poly([[146, 884], [331, 846], [378, 838], [410, 832], [430, 832], [400, 908], [146, 908]]), "#e9e4d0") + stroke("M146 884L331 846L378 837L410 830", INK, 3.6) + stroke("M146 919L238 830M292 908L352 846M150 908H400M250 882H430", "#a9b3a0", 2.4);
  return out;
}

const dimmed = (id: string, [r, g, b]: Pt3): string => `<filter id="${id}" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feColorMatrix values="${r} 0 0 0 0 0 ${g} 0 0 .012 0 0 ${b} 0 .035 0 0 0 1 0"/></filter>`;
type Pt3 = readonly [number, number, number];
/** His lamp with nothing in it. */
const lampOff = (): string => inked("M566 20H1274C1286 24 1284 48 1270 59H572C556 52 552 28 566 20Z", "#7fa99a", 5);
const cellByNight = (painting: string, size: { readonly w: number; readonly h: number }): string => laid(painting, size) + lampOff() + blockByNight() + holding();
/** The light of the block across his floor. */
const doorLight = (ink: string): string => flat(poly([[146, 884], [378, 838], [620, 941], [112, 941]]), ink) + flat(poly([[147, 753], [329, 743], [329, 758], [147, 770]]), "#c4f4d6");

/** That night ("After you." from the Doorman, holding the cell door open from the inside; "Oh, I'm not going anywhere."). */
export const notGoing: Drawn = (painting, size) =>
  `<defs>${dimmed("night", [0.52, 0.66, 0.8])}</defs><g filter="url(#night)">${cellByNight(painting, size)}</g>${doorLight("#c4f4d644")}`;

/** Later ("He's still waiting."): the same with the light gone but for the block's, and their eyes. */
export const stillWaiting: Drawn = (painting, size) => {
  const eyes = `${ellipse(1076, 211, 17, 18)}${ellipse(1107, 203, 14, 16)}M1001 238C1056 262 1118 244 1162 207C1168 232 1152 258 1112 271C1064 287 1014 270 1001 238Z`;
  return `<defs>${dimmed("late", [0.1, 0.17, 0.25])}${dimmed("shine", [0.78, 0.9, 0.96])}<clipPath id="eyes"><path d="${eyes}"/></clipPath></defs><rect width="${size.w}" height="${size.h}" fill="#02131f"/><g filter="url(#late)">${cellByNight(painting, size)}</g>${doorLight("#c4f4d62e")}<g filter="url(#shine)"><g clip-path="url(#eyes)">${laid(painting, size)}</g></g><g transform="translate(119 120) scale(.86)">${flat("M406 189C412 175 430 172 440 181C439 191 430 199 418 199C411 198 407 194 406 189Z", "#86f6f4")}${flat("M377 177C380 172 385 175 386 183C386 191 384 196 382 197C379 194 377 186 377 177Z", "#86f6f4")}${stroke("M396 222C404 248 446 252 464 216", "#5f9fae", 4.6)}</g>`;
};

// ---- his page -----------------------------------------------------------------------------------------------------------

const SHEET = "#fdfaf0", SHEET_SHADE = "#e9e2cc", COVER = "#f0e3bb", COVER_SHADE = "#d6c592", PRINT = "#4660aa", PRINT_PALE = "#c3cde6", LEAD = "#283e5c";

/** A word in the Site's print, plain and even. */
const printed = (word: string, x: number, y: number, tall: number, w: number): string => [...word].map((c, i) => (HAND[c] === undefined ? "" : `<path d="${HAND[c]}" transform="translate(${n(x + (i * 7.6 * tall) / 10)} ${n(y)}) scale(${(tall / 10).toFixed(3)})" fill="none" stroke="${PRINT}" stroke-width="${((w * 10) / tall).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`)).join("");

/**
 * Ruth's binder open at his page in the morning ("There's a word for the one that holds all the rest. I never thought I'd
 * write it."): his class as it was printed, crossed out since Act 1's close ("Keter means it gets out. You keep putting
 * things in."), and the word she has written under it, with her pencil by it. The line says there is a word; the page
 * says which.
 */
export const hisPage: Drawn = (_, { w, h }, him) => {
  let out = flat(box(0, 0, w, h), "#66c8c8"), joints = "";
  for (let x = 60; x < w; x += 152) joints += `M${x} 0V${h}`;
  for (let y = 48; y < h; y += 152) joints += `M0 ${y}H${w}`;
  out += stroke(joints, "#2f8f92", 4) + stroke(joints.replace(/M(\d+) 0V/g, (_all, x: string) => `M${Number(x) + 4} 0V`).replace(/M0 (\d+)H/g, (_all, y: string) => `M0 ${Number(y) + 4}H`), "#9be2df", 2.4);
  let book = flat("M136 190H1552V830H136Z", "#2b7f88") + inked("M150 150C150 138 158 132 170 132H1502C1514 132 1522 138 1522 150V792C1522 804 1514 810 1502 810H170C158 810 150 804 150 792Z", COVER, 7) + flat("M154 780H1518V794C1518 802 1512 806 1502 806H170C160 806 154 802 154 792Z", COVER_SHADE);
  book += inked("M176 156H812V778H176Z", SHEET, 5) + flat(box(780, 159, 30, 616), SHEET_SHADE) + inked("M860 156H1496V778H860Z", SHEET, 5) + flat(box(863, 159, 26, 616), SHEET_SHADE);
  for (const y of [236, 466, 696]) book += inked(ellipse(796, y, 8, 8), COVER_SHADE, 4) + inked(ellipse(876, y, 8, 8), COVER_SHADE, 4) + stroke(`M796 ${y}C800 ${y - 40} 872 ${y - 40} 876 ${y}`, INK, 15) + stroke(`M796 ${y}C800 ${y - 40} 872 ${y - 40} 876 ${y}`, "#b8c4c0", 7);
  // His picture, clipped to the left page: him against the Site's measuring wall, waving.
  book += `<g transform="rotate(-2 470 440)">${flat(box(244, 208, 452, 486), "#d9d2bb")}${inked(box(236, 200, 452, 486), "#ffffff", 5)}${flat(box(258, 222, 408, 408), "#96cdaa")}${[262, 312, 362, 412, 462, 512].map((y, i) => stroke(`M258 ${y}H${i % 2 === 0 ? 318 : 292}`, "#5f9f80", 4)).join("")}${flat(box(258, 566, 408, 64), "#88a0c8")}${him("idle", 446, 616, 340)}${stroke(box(258, 222, 408, 408), INK, 4)}${stroke("M420 238V176C420 160 446 160 446 176V252C446 276 408 276 408 252V190", INK, 11)}${stroke("M420 238V176C420 160 446 160 446 176V252C446 276 408 276 408 252V190", "#b8c4c0", 5)}</g>`;
  book += stroke("M250 724H610M250 750H520", PRINT_PALE, 11);
  // His class.
  book += printed("OBJECT", 918, 204, 30, 5) + printed("CLASS", 1078, 204, 30, 5) + stroke("M918 256H1450", PRINT_PALE, 5) + printed("KETER", 922, 292, 62, 11);
  book += stroke("M902 334C980 318 1080 334 1172 312M908 344C1000 336 1090 330 1166 326", LEAD, 7);
  book += written("THAUMIEL", 914, 408, 88, LEAD, 12);
  book += stroke("M918 566H1444M918 600H1410M918 634H1450M918 668H1240", PRINT_PALE, 11);
  // His chalk, from when he had a look himself.
  book += `<g opacity=".8">${flat("M1420 208C1412 188 1428 176 1446 180C1466 182 1474 202 1466 222C1456 242 1430 240 1420 208Z", PINK_LIT)}${stroke("M1430 208C1430 192 1450 190 1456 204M1434 220C1440 206 1450 208 1452 220", PINK, 4)}</g>`;
  // Her pencil, put down by it.
  const pencil = `${flat("M-60 -14H312V4H-60Z", "#cfc7ae")}${inked("M0 0H270V24H0Z", LEMON, 5)}${flat("M2 15H268V22H2Z", "#d9bf3e")}${inked("M-34 0H0V24H-34Z", "#b8c4c0", 5)}${inked("M-62 2C-70 6 -70 18 -62 22H-34V2Z", "#f0b9ae", 5)}${inked("M270 0L322 12L270 24Z", SHEET_SHADE, 5)}${flat("M304 8L322 12L304 16Z", LEAD)}`;
  book += `<g transform="translate(1482 742) rotate(196)">${pencil}</g>`;
  return `${out}<g transform="translate(836 462) rotate(-2.4) scale(.94) translate(-836 -470)">${book}</g>`;
};
