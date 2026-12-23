import type { Drawn, Others, Pt } from "../lines.ts";
import { box, ellipse, flat, laid, n, poly, stroke, under } from "../lines.ts";
import { HIM_SITTING, RUTH_READING, cutOut } from "./cut_out.ts";
import { INK, doormanToUs } from "./after_you.ts";
import { greyMan } from "./shut_in.ts";

// The story's pictures from the end of Act 2 to the last fight (2026-12-23), in the hand of the opening's paintings and
// in their measure (1672 by 941): Ruth let out and O-5 shut in by her own book, the yard emptying through the gate, his
// block with every door shut, and SCP-3125 on every screen. Each says who, where and what has just happened with its
// words covered (the coordinator, ADDENDUM-289).

const line = (d: string, w = 5): string => stroke(d, INK, w);
const inked = (d: string, fill: string, w = 5): string => flat(d, fill) + line(d, w);

const PINK = "#e23aae", PINK_LIT = "#f8aade";
const chalk = (d: string, w: number): string => stroke(d, PINK, w) + stroke(d, PINK_LIT, w * 0.28);

// ---- his block, from its own floor ---------------------------------------------------------------------------------------

const GREEN = "#b1d4b6", GREEN_LIT = "#c8e6ca", GREEN_HIGH = "#aed3b9", RAIL = "#f2ede1", TILE = "#71dcd9", TILE_JOINT = "#3f9fa0", TILE_LIT = "#a5f0ec";
const FLOOR = "#5c839b", FLOOR_BACK = "#4b7695", FLOOR_LIT = "#7298ad";
const DOOR = "#517b9e", DOOR_LIT = "#7ea3c0", DOOR_SHADE = "#3b5f80", DARK = "#01342e", BAR = "#a7b0b6", BAR_LIT = "#dfe3e2", BAR_SHADE = "#7f8b93";

/** The wall of the block and its floor, whose foot is at `foot`: green gloss over tiles, and the lights on their rods. */
function block(foot: number, lamps: readonly number[]): string {
  let out = flat(box(0, 0, 1672, 941), GREEN) + flat(box(0, 0, 1672, 96), GREEN_HIGH) + flat(box(0, 96, 1672, 22), RAIL) + stroke("M0 96H1672M0 118H1672", INK, 3);
  for (const [x, y, w] of [[60, 158, 210], [560, 180, 170], [1010, 150, 230], [1380, 190, 200]] as const) out += flat(`M${x} ${y}l${w} -10l-14 12l${-w} 12Z`, GREEN_LIT);
  out += flat(box(0, 330, 1672, foot - 330), TILE);
  for (let x = 30; x < 1672; x += 64) out += stroke(`M${x} 330V${foot}`, TILE_JOINT, 2.4) + stroke(`M${x + 3} 332V${foot}`, TILE_LIT, 1.6);
  for (let y = 330 + 62; y < foot; y += 62) out += stroke(`M0 ${y}H1672`, TILE_JOINT, 2.4) + stroke(`M0 ${y + 3}H1672`, TILE_LIT, 1.6);
  out += line("M0 330H1672", 4) + flat(box(0, foot - 26, 1672, 26), "#3f8f96") + line(`M0 ${foot - 26}H1672`, 3);
  out += flat(box(0, foot, 1672, 941 - foot), FLOOR) + flat(box(0, foot, 1672, 26), FLOOR_BACK) + line(`M0 ${foot}H1672`, 5);
  for (const [x, y, w] of [[90, 60, 300], [700, 120, 360], [1200, 50, 260], [420, 180, 240]] as const) out += flat(`M${x} ${foot + y}h${w}l-30 8h${-w}Z`, FLOOR_LIT);
  for (const x of lamps) out += line(`M${x + 50} 0V40M${x + 250} 0V40`, 5) + inked(box(x, 38, 300, 30), "#fdfefd", 5) + inked(box(x - 4, 34, 26, 38), BAR_SHADE, 4.4) + inked(box(x + 278, 34, 26, 38), BAR_SHADE, 4.4);
  return out;
}

/** A window of a cell's door, `see` behind its bars. */
function barred(x: number, y: number, w: number, h: number, bars: number, see = ""): string {
  let out = flat(box(x, y, w, h), DARK) + see;
  for (let i = 1; i <= bars; i++) { const at = x + (w * i) / (bars + 1); out += inked(box(at - 5, y, 10, h), DOOR, 3.6) + flat(box(at - 3, y, 3, h), DOOR_LIT); }
  return out + line(box(x, y, w, h), 5);
}

/** A cell's door shut in its frame, from (`x`, `y`) to the floor, his mark on it. */
function shutDoor(x: number, y: number, w: number, foot: number, window: string, mark: string): string {
  const h = foot - y;
  let out = inked(box(x - 18, y - 18, w + 36, h + 18), DOOR, 6) + flat(box(x - 13, y - 13, w + 26, 6), DOOR_LIT) + flat(box(x + w + 4, y - 6, 9, h), DOOR_SHADE);
  out += inked(box(x, y, w, h), DOOR, 5) + flat(box(x + 5, y + 5, 7, h - 8), DOOR_LIT) + flat(box(x + w - 14, y + 5, 10, h - 8), DOOR_SHADE);
  for (const at of [y + h * 0.16, y + h * 0.78]) out += inked(box(x + w - 6, at, 24, 58), BAR_SHADE, 4.4) + line(`M${x + w - 6} ${n(at + 29)}h24`, 3);
  out += inked(box(x + 16, y + h * 0.57, 34, 52), BAR_SHADE, 4.4) + inked(ellipse(x + 33, y + h * 0.57 + 20, 8, 8), BAR_LIT, 3.4);
  return out + window + mark;
}

/** A cage with `inside` in it: its back bars, its floor, its posts, its roof, and his tag. `x`, `y` its top left corner; `inks` its back and its floor. */
function cage(x: number, y: number, w: number, h: number, gaps: number, inside: string, tag: Pt, inks: readonly [string, string] = ["#2f6470", "#456f85"]): string {
  const bar = (at: number, wide: number, top: number, foot: number, ink: string, lit: string): string => inked(box(at - wide / 2, top, wide, foot - top), ink, wide > 12 ? 5 : 3.6) + flat(box(at - wide * 0.26, top + 2, wide * 0.28, foot - top - 4), lit);
  let out = flat(box(x, y + 12, w, h - 24), inks[0]) + flat(box(x, y + h * 0.88, w, h * 0.12 - 12), inks[1]) + stroke(`M${x} ${n(y + h * 0.88)}h${w}`, INK, 4);
  for (let i = 0; i < gaps; i++) out += bar(x + 10 + ((i + 0.5) * (w - 20)) / gaps, 9, y + 20, y + h * 0.88, "#5d7d8b", "#7f9ca7");
  out += inside + inked(box(x - 10, y + h - 30, w + 20, 34), BAR, 6) + flat(box(x - 5, y + h - 25, w + 10, 8), BAR_LIT);
  for (let i = 0; i <= gaps; i++) out += bar(x + 10 + (i * (w - 20)) / gaps, 16, y + 20, y + h - 28, BAR, BAR_LIT);
  return out + inked(box(x - 10, y, w + 20, 34), BAR, 6) + flat(box(x - 5, y + 5, w + 10, 8), BAR_LIT) + tagged(tag, 1);
}

/** His pink tag, hung by its string from (`x`, `y`). */
function tagged([x, y]: Pt, k: number): string {
  const string = "M0 0C-14 20 -6 34 2 40M0 0C14 16 10 34 2 40";
  return `<g transform="translate(${x} ${y}) scale(${k})">${stroke(string, INK, 8) + stroke(string, RAIL, 3.4) + inked(poly([[-26, 50], [-10, 32], [16, 32], [32, 50], [32, 116], [-26, 116]]), PINK, 5) + flat(ellipse(3, 46, 5, 5), RAIL)}</g>`;
}

/** The edge of a cell's bunk, in its doorway. */
const bunkIn = (x: number, y: number, w: number): string =>
  inked(box(x, y, w, 26), "#e6e1d0", 5) + flat(box(x + 3, y + 14, w - 6, 10), "#a3aca1") + inked(box(x, y + 26, w, 20), DOOR, 5) + inked(box(x + w - 34, y + 46, 16, 86), DOOR, 5);

// ---- O-5 ----------------------------------------------------------------------------------------------------------------

const WOOL = "#2b2744", WOOL_LIT = "#4a4570", WOOL_SHADE = "#1b1930", DRESS = "#4b3f66", DRESS_SHADE = "#372e4d", CRIMSON = "#a02348", CRIMSON_SHADE = "#701a3a";
const HAIR = "#8d92ab", HAIR_LIT = "#b9bfd1", HAIR_SHADE = "#666a86", SKIN = "#dba58f", SKIN_SHADE = "#b97f72", GOLD = "#e8ad3f", GOLD_LIT = "#f8d97c", GLOVE = "#f4efe2", GLOVE_SHADE = "#cdc6c0";

/** A hand round a bar, its middle at (`x`, `y`). */
const gripping = (x: number, y: number, left: boolean, ink = GLOVE, shade = GLOVE_SHADE): string =>
  `<g transform="translate(${n(x)} ${n(y)})${left ? "" : " scale(-1 1)"}">${inked("M-24 -22C-20 -34 8 -36 20 -28C28 -22 26 -12 20 -8C28 -4 28 8 20 12C26 18 22 30 12 30C-4 34 -22 30 -26 18C-32 4 -30 -12 -24 -22Z", ink, 5)}${flat("M-24 16C-14 26 4 28 18 22C18 28 14 30 10 30C-4 33 -20 29 -24 16Z", shade)}${line("M20 -8C8 -10 -2 -8 -8 -4M20 12C8 10 -2 12 -8 14", 3.4)}</g>`;

/** O-5 as the fight shows her (o5.ts), her feet at 0,0 and 500 tall; her hands on the bars either side of her when `held`, by her sides when not. */
export function o5(held: number | null): string {
  let out = "";
  // Her cape, its lining, her shoes.
  out += inked("M-66 -352C-104 -300 -128 -160 -150 -34C-110 -14 -70 -22 -40 -14L40 -14C70 -22 110 -14 150 -34C128 -160 104 -300 66 -352Z", WOOL, 6);
  out += flat("M-46 -330C-64 -220 -84 -110 -96 -26C-74 -24 -56 -20 -40 -18L40 -18C56 -20 74 -24 96 -26C84 -110 64 -220 46 -330Z", CRIMSON) + flat("M20 -330C40 -220 60 -110 70 -22L96 -26C84 -110 64 -220 46 -330Z", CRIMSON_SHADE);
  out += stroke("M-104 -240C-116 -160 -126 -96 -134 -40M104 -240C116 -160 126 -96 134 -40", WOOL_LIT, 5);
  out += inked("M-40 -18C-52 -16 -58 -8 -56 0L-6 0L-6 -20Z", WOOL_SHADE) + inked("M40 -18C52 -16 58 -8 56 0L6 0L6 -20Z", WOOL_SHADE);
  // Her dress, buttoned down its front.
  out += inked("M-46 -346C-56 -240 -60 -120 -62 -22C-30 -14 30 -14 62 -22C60 -120 56 -240 46 -346Z", DRESS, 6) + flat("M24 -344C38 -230 42 -110 42 -18L60 -23C58 -120 54 -240 44 -344Z", DRESS_SHADE) + line("M0 -300V-18", 3.4);
  for (const y of [-190, -146, -102, -58]) out += inked(ellipse(0, y, 6, 6), GOLD, 3.4);
  // Her arms.
  if (held === null) {
    for (const s of [-1, 1]) out += `<g transform="scale(${s} 1)">${inked("M46 -340C78 -336 92 -300 96 -250C98 -216 96 -190 92 -170L62 -172C64 -210 60 -260 46 -290Z", DRESS, 6)}${inked("M60 -176L94 -174L93 -158L60 -160Z", GOLD, 4.4)}${inked("M62 -160C58 -140 62 -120 74 -114C88 -112 94 -130 92 -158Z", GLOVE, 5)}</g>`;
  } else {
    for (const s of [-1, 1]) out += `<g transform="scale(${s} 1)">${inked(`M46 -340C76 -338 96 -300 102 -262C108 -244 ${held - 4} -238 ${held - 8} -262L${held + 24} -270C${held + 18} -218 ${held - 10} -204 92 -212C66 -224 52 -270 46 -300Z`, DRESS, 6)}${inked(`M${held - 14} -272L${held + 26} -282L${held + 28} -264L${held - 10} -254Z`, GOLD, 4.4)}</g>`;
  }
  // The cape's collar over her shoulders, and its two wings.
  for (const s of [-1, 1]) out += `<g transform="scale(${s} 1)">${inked("M18 -352L48 -372L104 -442C102 -404 90 -368 62 -344Z", CRIMSON, 6)}${flat("M62 -346C88 -368 100 -402 103 -436L74 -376Z", CRIMSON_SHADE)}</g>`;
  out += inked("M-20 -368C-60 -366 -92 -352 -92 -334C-90 -318 -58 -320 -36 -328L0 -322L36 -328C58 -320 90 -318 92 -334C92 -352 60 -366 20 -368Z", WOOL, 6) + stroke("M-80 -340C-66 -352 -44 -356 -28 -356M80 -340C66 -352 44 -356 28 -356", WOOL_LIT, 5);
  // The key at her throat.
  out += stroke("M-34 -334L0 -288L34 -334", INK, 10) + stroke("M-34 -334L0 -288L34 -334", GOLD, 5) + stroke(ellipse(0, -270, 16, 16), INK, 15) + stroke(ellipse(0, -270, 16, 16), GOLD, 7.4);
  out += inked("M-5 -252H5V-196H22V-186H5V-178H18V-168H-5Z", GOLD, 4.4) + stroke("M-2 -248V-176", GOLD_LIT, 3);
  // Her neck, her face, her mouth turned down.
  out += inked("M-16 -386H16V-356C6 -350 -6 -350 -16 -356Z", SKIN_SHADE, 5) + inked("M-42 -442C-46 -404 -28 -370 0 -368C28 -370 46 -404 42 -442C40 -470 -40 -470 -42 -442Z", SKIN, 6);
  out += flat("M20 -376C38 -390 46 -414 42 -442L30 -440C34 -414 30 -392 8 -369Z", SKIN_SHADE) + stroke("M-15 -386C-8 -393 8 -393 15 -386", "#7c1f38", 6) + line("M-3 -414C-6 -406 -6 -402 0 -401M-28 -396C-26 -390 -24 -386 -20 -384M28 -396C26 -390 24 -386 20 -384", 3);
  for (const s of [-1, 1]) out += inked(ellipse(s * 45, -404, 7, 9), GOLD, 4);
  // Her hair swept up into its bun.
  out += inked(ellipse(16, -508, 34, 31), HAIR, 6) + stroke("M-2 -522C10 -532 30 -530 40 -516M-6 -506C8 -514 30 -512 42 -500", HAIR_SHADE, 4);
  out += inked("M-48 -424C-58 -470 -34 -496 0 -496C36 -496 58 -470 48 -424C46 -442 34 -456 18 -462C8 -458 -8 -458 -18 -462C-34 -456 -46 -442 -48 -424Z", HAIR, 6) + stroke("M-38 -456C-32 -474 -18 -484 -2 -486M38 -456C34 -472 22 -482 10 -486", HAIR_LIT, 5) + line("M0 -494C-6 -482 -10 -472 -18 -462M0 -494C6 -482 10 -472 18 -462", 3);
  // Her glasses.
  for (const s of [-1, 1]) out += `<g transform="scale(${s} 1)">${inked("M4 -430C6 -442 26 -446 52 -456C52 -436 44 -418 26 -416C12 -415 4 -420 4 -430Z", "#f2fffd", 7)}</g>`;
  return out + line("M-6 -432C-3 -436 3 -436 6 -432", 6);
}

// ---- the end of Act 2 ----------------------------------------------------------------------------------------------------

/** Ruth a step out of a door, the binder in her arms, her face to screen-left: `k` is how large. */
function ruthWalking(others: Others, x: number, foot: number, k: number): string {
  // Painted, she stands, and she is worried: her legs, her mouth and her brow are drawn again.
  const legs = inked("M-14 -222L42 -222C44 -160 52 -96 66 -40L30 -28C14 -70 0 -110 -8 -150Z", "#263a4b") + inked("M28 -30L66 -42C76 -36 84 -22 80 -14C74 -4 58 0 44 0C28 2 10 4 8 -8C8 -18 18 -24 28 -30Z", "#c6c1b4") + inked("M-36 -222L26 -222C22 -150 0 -84 -30 -22L-66 -36C-50 -90 -40 -150 -36 -222Z", "#314759") + inked("M-70 -38C-88 -34 -104 -26 -104 -14C-102 -4 -92 -2 -82 -2L-40 -4C-32 -6 -30 -16 -30 -26Z", "#e1dcd0");
  const glad = flat(ellipse(108.5, 93, 12, 6), "#e2c5cc") + flat("M102 37L121 38L121 47L102 47Z", "#e2c5cc") + stroke("M97 90C102 99 114 99 119 89", INK, 3) + stroke("M104 41C109 35 114 35 118 38", INK, 3.6);
  return `<g data-who="keeper" transform="translate(${n(x)} ${n(foot)}) scale(${k})">${legs}<g clip-path="url(#ruth-top)">${others.as("keeper", "idle", 0, 0, 530, true)}<g transform="scale(-1.016 1.016) translate(-81 -526)">${glad}</g></g></g><defs><clipPath id="ruth-top"><path d="M-120 -560H120V-214H-120Z"/></clipPath></defs>`;
}

/** "Thank you." "Don't tell anyone.": the Beast holds a cell's door open, Ruth comes out of it, and O-5 is in a cage beside them. */
export const letOut: Drawn = (_, _size, him, others) => {
  let out = block(690, [150, 760, 1300]);
  // The open cell: its frame, the dark, the bunk, the light on its floor.
  out += inked(box(692, 150, 336, 552), DOOR, 6) + flat(box(698, 156, 324, 7), DOOR_LIT) + inked(box(716, 176, 288, 526), DARK, 5) + bunkIn(850, 520, 154) + flat(poly([[716, 702], [1004, 702], [1070, 776], [690, 776]]), FLOOR_BACK);
  // Its leaf, swung out toward us.
  out += inked(poly([[704, 170], [560, 96], [560, 838], [704, 716]]), DOOR, 6) + flat(poly([[698, 178], [568, 112], [568, 122], [698, 188]]), DOOR_LIT) + inked(poly([[560, 96], [540, 102], [540, 830], [560, 838]]), DOOR_SHADE, 5);
  out += flat(poly([[596, 222], [668, 246], [668, 366], [596, 360]]), DARK) + [614, 632, 650].map((x) => { const top = 222 + (x - 596) * 0.33; return inked(box(x - 4, top, 8, 360 + (x - 596) * 0.08 - top), DOOR, 3.4); }).join("") + line(poly([[596, 222], [668, 246], [668, 366], [596, 360]]), 5);
  for (const [x, y] of [[580, 140], [688, 196], [580, 800], [688, 700]] as const) out += inked(ellipse(x, y, 5, 6), BAR_LIT, 3);
  out += under(330, 872, 250, "#3f6680") + him("camattack", 310, 868, 640);
  out += under(890, 836, 130, "#3f6680") + ruthWalking(others, 892, 832, 1.04);
  return out + under(1400, 852, 260, "#3f6680") + `<g data-lock="">${cage(1190, 226, 420, 622, 5, `<g data-who="boss-2" transform="translate(1400 812) scale(1.02)">${o5(null)}</g>`, [1558, 262])}</g>`;
};

/** "It's your book, O-5.": she has the bars in both hands, and Ruth the book open before her. */
export const heldByTheBook: Drawn = (_, _size, _him, others) => {
  let out = block(860, [420, 1160]);
  out += flat(box(770, 60, 840, 900), "#2f6470") + flat(box(770, 60, 840, 70), "#265560");
  for (const x of [862, 1000, 1190, 1380, 1518]) out += inked(box(x - 8, 60, 16, 900), "#5d7d8b", 4) + flat(box(x - 4, 60, 4, 900), "#7f9ca7");
  const at = 'transform="translate(1190 1210) scale(2.02)"';
  out += `<g data-who="boss-2" ${at}>${o5(128)}</g>`;
  const bars = [790, 934, 1062, 1318, 1446, 1590].map((x) => inked(box(x - 17, 40, 34, 930), BAR, 6) + flat(box(x - 9, 40, 9, 930), BAR_LIT)).join("");
  out += `<g data-lock="">${bars}${inked(box(740, 24, 900, 60), BAR, 6)}${flat(box(748, 32, 884, 14), BAR_LIT)}${tagged([1530, 78], 1.7)}</g><g ${at}>${gripping(-127, -292, true)}${gripping(127, -292, false)}</g>`;
  // Ruth, to her knees: what the book and her arms do not hide of her, then her out of the painting she sits in.
  out += inked("M204 794L178 974H708L648 794Z", "#314759", 7) + line("M460 874V964", 5) + inked("M194 754C184 804 180 844 184 882C308 910 548 910 676 882C680 844 676 804 662 754Z", "#4b6689", 7);
  return out + `<g data-who="keeper">${cutOut(RUTH_READING, others.painting(RUTH_READING.painting), "ruth-reads", 78, -776, 1.92)}</g>`;
};

// ---- the yard ------------------------------------------------------------------------------------------------------------

const NIGHT = "#222870", STEEL = "#566ab6", STEEL_LIT = "#7d90cf", STEEL_SHADE = "#3a4c96", LEMON = "#f4e25a", ROAD = "#3f4a96", RIVET = "#b8c4c0";

function yardPost(x: number, y: number, foot: number): string {
  const w = 84;
  const down = (at: number): number => Math.min(foot, at);
  let bands = "";
  for (let at = y + 46; at < foot; at += 92) bands += poly([[x, at], [x + w, down(at + 46)], [x + w, down(at + 92)], [x, down(at + 46)]]);
  return flat(box(x, y, w, foot - y), LEMON) + flat(bands, STEEL_SHADE) + line(box(x, y, w, foot - y), 6) + inked(box(x - 8, y - 26, w + 16, 30), STEEL, 6) + inked(ellipse(x + w / 2, y - 40, 20, 18), "#fdf7dc", 5);
}

/** A leaf of the gate swung open, from its hinge at `x0` to its end at `x1`, its foot and head falling away from (`y0`, `f0`) to (`y1`, `f1`). */
function openLeaf(x0: number, x1: number, y0: number, f0: number, y1: number, f1: number): string {
  let out = "";
  const at = (t: number): readonly [number, number, number] => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, f0 + (f1 - f0) * t];
  for (let i = 0; i <= 5; i++) { const [x, y, f] = at(i / 5); out += inked(box(x - 7, y, 14, f - y), RIVET, 4.6) + flat(box(x - 4, y + 4, 4, f - y - 8), "#e4ece8") + inked(poly([[x - 10, y + 2], [x, y - 32], [x + 10, y + 2]]), RIVET, 4.6); }
  for (const t of [0.05, 0.5, 0.94]) { const y = (k: number): number => { const [, a, f] = at(k); return a + (f - a) * t; }; out += inked(poly([[x0, y(0)], [x1, y(1)], [x1, y(1) + 26], [x0, y(0) + 26]]), STEEL, 5); }
  return out;
}

/** Everybody out ("Everyone's leaving. You could go too."): the front gate wide open, the Doorman at it, and all of them running for it past the Beast. */
export const everyoneLeaves: Drawn = (plate, size, him, others) => {
  let out = laid(plate, size);
  out += `<defs><linearGradient id="leaving-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="300"><stop offset="0" stop-color="#222870"/><stop offset=".5" stop-color="#4a3c94"/><stop offset="1" stop-color="#684cb0"/></linearGradient></defs>${flat(box(620, 0, 1052, 500), "url(#leaving-sky)")}`;
  out += [[760, 90], [850, 200], [930, 60], [1020, 150], [1120, 80], [1210, 190], [1480, 120], [1590, 70], [1620, 210], [900, 300], [1160, 290]].map(([x, y]) => flat(box(x!, y!, 5, 5), LEMON)).join("");
  // The road away over the hills, and the yard's ground before it.
  out += flat("M620 470C730 410 860 404 960 440C1080 392 1220 390 1330 432C1450 404 1580 410 1672 430V700H620Z", NIGHT) + flat("M1120 408C1160 420 1160 436 1110 452C1000 486 900 540 770 700H1250C1190 600 1150 540 1200 500C1240 466 1210 420 1150 404Z", ROAD);
  out += flat("M620 690H1672V941H620Z", "#566ab0") + flat("M740 690H1290L1420 941H420Z", "#6478ba") + stroke("M620 690H1672", NIGHT, 4);
  // Those already on the road, the smallest furthest.
  for (const [who, x, foot, tall] of [["beast_guard", 1146, 446, 34], ["kennel_dog", 1116, 470, 48], ["runner", 1060, 492, 36], ["beast_eyes", 1000, 528, 92], ["beast_guard", 1092, 552, 88], ["kennel_dog", 950, 600, 120], ["beast_eyes", 1080, 690, 210]] as const) out += others.as(who, "attack", x, foot, tall);
  out += openLeaf(660, 512, 130, 700, 70, 800) + openLeaf(1330, 1540, 130, 700, 70, 830) + yardPost(620, 90, 700) + yardPost(1290, 90, 700);
  // Those at the gate and those still in the yard.
  out += others.as("beast_moth", "attack", 1010, 330, 200) + others.as("beast_moth", "attack", 800, 210, 130) + others.as("fence_walker", "attack", 850, 770, 440);
  out += under(1130, 812, 150, "#46589c") + others.as("runner", "attack", 1130, 812, 200) + under(610, 866, 100, "#46589c") + others.as("beast_guard", "attack", 610, 862, 330) + under(930, 902, 120, "#46589c") + others.as("kennel_dog", "attack", 930, 900, 330);
  out += under(1490, 872, 116, "#46589c") + `<g data-who="villain" transform="translate(${n(1490 - 480 * 0.78)} ${n(872 - 872 * 0.78)}) scale(.78)">${doormanToUs()}</g>`;
  return out + under(240, 900, 210) + him("host", 240, 896, 640);
};

// ---- his block, full ------------------------------------------------------------------------------------------------------

/** "Is he gone?" "No. I live here.": every door shut and marked, The Grey Man at the bars of his, and the Beast on the bench beside it. */
export const everyDoorShut: Drawn = (_, _size, _him, others) => {
  let out = block(744, [40, 640, 1240]);
  const mark = (x: number): string => chalk(`M${x + 8} 470L${x - 4} 590`, 13);
  out += shutDoor(66, 190, 220, 744, barred(114, 240, 124, 120, 4), mark(176)) + shutDoor(1512, 190, 220, 744, barred(1560, 240, 124, 120, 4), mark(1622));
  // His window, as wide as his door: him behind it, and his hands round two of its bars.
  const at = { x: 418, y: 206, w: 232, h: 262 } as const;
  const see = `<defs><clipPath id="his-window"><path d="${box(at.x, at.y, at.w, at.h)}"/></clipPath></defs><g clip-path="url(#his-window)">${flat(box(at.x, at.y, at.w, at.h), "#0d4a45")}<g data-who="boss-1" transform="translate(522 824) scale(2.05)">${greyMan(0.8)}</g></g>`;
  const hands = `<g transform="translate(476 424) scale(.94)">${gripping(0, 0, true, "#d5dcd8", "#aab6b8")}</g><g transform="translate(592 424) scale(.94)">${gripping(0, 0, false, "#d5dcd8", "#aab6b8")}</g>`;
  out += shutDoor(378, 160, 312, 744, barred(at.x, at.y, at.w, at.h, 3, see) + hands, chalk("M544 512L528 650", 16));
  // The bench he sits on, and him.
  out += under(1040, 866, 350, "#3f6680") + inked(box(800, 716, 22, 104), DOOR_SHADE) + inked(box(1408, 716, 22, 104), DOOR_SHADE) + inked(box(770, 690, 690, 30), "#f0e9d6", 6) + inked(box(770, 718, 690, 30), DOOR, 6) + flat(box(776, 722, 678, 6), DOOR_LIT);
  return out + `<g data-who="player">${cutOut(HIM_SITTING, others.painting(HIM_SITTING.painting), "him-sitting", 1984, 98, 0.86, true)}</g>`;
};

// ---- SCP-3125, shut in ----------------------------------------------------------------------------------------------------

const BONE = "#fbf6ee", BONE_SHADE = "#c9b4ee", VIOLET = "#7b47cf", VOID = "#1c0e37", RED = "#e2335f", RED_SHADE = "#8f1c43";

/** One of its fingers, along `path` from its root to its nail, thick at each knuckle. */
function finger(path: readonly Pt[]): string {
  const [first, second, third, last] = path as readonly [Pt, Pt, Pt, Pt];
  const all = [first, first, second, third, last, last];
  const at = (t: number): Pt => {
    const i = Math.min(2, Math.floor(t * 3)), u = t * 3 - i, [a, b, c, d] = [all[i]!, all[i + 1]!, all[i + 2]!, all[i + 3]!];
    const of = (k: 0 | 1): number => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u ** 2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3);
    return [of(0), of(1)];
  };
  const steps = 18, wide = (t: number): number => 23 - 13 * t + 4 * Math.cos(t * 3 * 2 * Math.PI);
  const side = (s: number, from = 0): Pt[] => Array.from({ length: steps + 1 - from }, (_, j) => { const t = (j + from) / steps, [x, y] = at(t), [ax, ay] = at(Math.max(0, t - 0.03)), [bx, by] = at(Math.min(1, t + 0.03)), far = Math.hypot(bx - ax, by - ay); return [x - ((by - ay) / far) * wide(t) * s, y + ((bx - ax) / far) * wide(t) * s] as Pt; });
  const [ex, ey] = at(1), [px, py] = at(0.94), far = Math.hypot(ex - px, ey - py), [ux, uy] = [(ex - px) / far, (ey - py) / far];
  const nail = `M${n(ex - uy * 12 - ux * 12)} ${n(ey + ux * 12 - uy * 12)}Q${n(ex + ux * 14)} ${n(ey + uy * 14)} ${n(ex + ux * 46)} ${n(ey + uy * 46)}Q${n(ex + ux * 8 + uy * 10)} ${n(ey + uy * 8 - ux * 10)} ${n(ex + uy * 12 - ux * 12)} ${n(ey - ux * 12 - uy * 12)}Z`;
  const knuckle = [1 / 3, 2 / 3].map((t) => { const [x, y] = at(t), [bx, by] = at(t + 0.03), h = Math.hypot(bx - x, by - y), [vx, vy] = [(bx - x) / h, (by - y) / h]; return stroke(`M${n(x - vy * 9)} ${n(y + vx * 9)}Q${n(x + vx * 5)} ${n(y + vy * 5)} ${n(x + vy * 9)} ${n(y - vx * 9)}`, BONE_SHADE, 4); }).join("");
  return inked(nail, VIOLET, 5) + inked(poly([...side(1), ...side(-1).reverse()]), BONE, 6) + flat(poly([...side(1), ...side(0.45).reverse()]), BONE_SHADE) + knuckle;
}

/** SCP-3125 as the fight shows it (scp_3125.ts), folded up to go in a cage: a five-sided rent, an eye with five fangs round it, and five fingers out of it. */
export function fives(): string {
  const turn = (k: number, r: number, off = 0): Pt => [Math.sin((k / 5) * 2 * Math.PI + off) * r, -Math.cos((k / 5) * 2 * Math.PI + off) * r];
  const rent = poly([0, 1, 2, 3, 4].map((k) => turn(k, 98, 0.62)));
  let out = inked(rent, VOID, 14) + stroke(rent, VIOLET, 7);
  out += finger([[-6, -44], [-22, -112], [16, -158], [58, -134]]) + finger([[-40, -14], [-104, -52], [-146, -6], [-132, 56]]) + finger([[42, -12], [106, -44], [148, 4], [128, 66]]);
  out += finger([[-28, 36], [-76, 92], [-92, 150], [-44, 162]]) + finger([[30, 34], [70, 96], [82, 148], [34, 166]]);
  out += inked(ellipse(0, 0, 50, 50), RED_SHADE, 6) + flat(ellipse(0, 0, 36, 36), RED) + inked(ellipse(0, 0, 11, 27), VOID, 4) + flat(ellipse(-9, -14, 6, 8), "#ffd4e2");
  for (let k = 0; k < 5; k++) { const p = turn(k, 62, 0.62), q = turn(k, 30, 0.62), s = turn(k, 11, 0.62 + Math.PI / 2); out += inked(poly([[p[0] - s[0], p[1] - s[1]], [p[0] + s[0], p[1] + s[1]], q]), "#fdf4dc", 4); }
  return out;
}

/** A screen of the Site with what his camera has on it, its middle at (`x`, `y`), as near as `half` of it to each side. */
function screen(x: number, y: number, w: number, h: number, half: number): string {
  const [iw, ih] = [w - 28, h - 30];
  let out = inked(box(x - w / 2, y - h / 2, w, h), STEEL_SHADE, 6) + flat(box(x - w / 2 + 5, y - h / 2 + 5, w - 10, 7), STEEL_LIT) + inked(box(x - iw / 2, y - ih / 2 + 1, iw, ih), "#3fc4d6", 5);
  out += `<svg x="${n(x - iw / 2 + 3)}" y="${n(y - ih / 2 + 4)}" width="${iw - 6}" height="${ih - 6}" viewBox="${-half} ${-half} ${2 * half} ${2 * half}" preserveAspectRatio="xMidYMid slice"><use href="#fives"/></svg>`;
  return out + stroke(`M${n(x - iw / 2 + 12)} ${n(y + ih / 2 - 22)}L${n(x - iw / 2 + 44)} ${n(y - ih / 2 + 14)}`, "#c9fbff", 5);
}

/** "Everybody, this is SCP-3125.": it is in a cage, his camera is on it, and it is on every screen of the yard. */
export const onEveryScreen: Drawn = (plate, size, him) => {
  let out = laid(plate, size) + `<defs><g id="fives">${fives()}</g></defs>`;
  out += inked(box(1030, 60, 26, 760), STEEL, 6) + inked(box(1590, 60, 26, 760), STEEL, 6) + inked(box(1000, 800, 86, 28), STEEL_SHADE, 5) + inked(box(1560, 800, 86, 28), STEEL_SHADE, 5) + inked(box(1010, 40, 626, 28), STEEL, 6);
  for (const [x, y, half] of [[1140, 160, 100], [1323, 160, 190], [1506, 160, 62], [1140, 350, 180], [1323, 350, 58], [1506, 350, 120], [1140, 540, 60], [1323, 540, 130], [1506, 540, 190]] as const) out += screen(x, y, 176, 176, half);
  out += under(915, 852, 240) + `<g data-lock="">${cage(716, 400, 400, 450, 4, '<g data-smudge="smudge-caged" transform="translate(916 622) scale(1.06)"><use href="#fives"/></g>', [1066, 436], ["#1f2a68", "#34458e"])}</g>`;
  return out + under(330, 880, 230) + him("camattack", 330, 876, 680);
};
