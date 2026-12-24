import type { Drawn, Pt } from "../lines.ts";
import { box, ellipse, flat, laid, n, poly, stroke, under } from "../lines.ts";
import { RUTH_READING, cutOut } from "./cut_out.ts";
import { INK } from "./after_you.ts";
import { BAR, BAR_LIT, block, cage, inked, line, tagged } from "./block.ts";

// The two pages of the story with no painting of their own yet (2026-12-23), in the hand of the opening's paintings and in
// their measure (1672 by 941): O-5 shut in by her own book, and SCP-3125 on every screen with its cage empty. Each says
// who, where and what has just happened with its words covered (the coordinator, ADDENDUM-289).

// ---- O-5 ----------------------------------------------------------------------------------------------------------------

const WOOL = "#2b2744", WOOL_LIT = "#4a4570", WOOL_SHADE = "#1b1930", DRESS = "#4b3f66", DRESS_SHADE = "#372e4d", CRIMSON = "#a02348", CRIMSON_SHADE = "#701a3a";
const HAIR = "#8d92ab", HAIR_LIT = "#b9bfd1", HAIR_SHADE = "#666a86", SKIN = "#dba58f", SKIN_SHADE = "#b97f72", GOLD = "#e8ad3f", GOLD_LIT = "#f8d97c", GLOVE = "#f4efe2", GLOVE_SHADE = "#cdc6c0";

/** A hand round a bar, its middle at (`x`, `y`). */
const gripping = (x: number, y: number, left: boolean, ink = GLOVE, shade = GLOVE_SHADE): string =>
  `<g transform="translate(${n(x)} ${n(y)})${left ? "" : " scale(-1 1)"}">${inked("M-24 -22C-20 -34 8 -36 20 -28C28 -22 26 -12 20 -8C28 -4 28 8 20 12C26 18 22 30 12 30C-4 34 -22 30 -26 18C-32 4 -30 -12 -24 -22Z", ink, 5)}${flat("M-24 16C-14 26 4 28 18 22C18 28 14 30 10 30C-4 33 -20 29 -24 16Z", shade)}${line("M20 -8C8 -10 -2 -8 -8 -4M20 12C8 10 -2 12 -8 14", 3.4)}</g>`;

/** O-5 as the fight shows her (o5.ts), her feet at 0,0 and 500 tall, her hands on the bars `held` to either side of her. */
function o5(held: number): string {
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
  for (const s of [-1, 1]) out += `<g transform="scale(${s} 1)">${inked(`M46 -340C76 -338 96 -300 102 -262C108 -244 ${held - 4} -238 ${held - 8} -262L${held + 24} -270C${held + 18} -218 ${held - 10} -204 92 -212C66 -224 52 -270 46 -300Z`, DRESS, 6)}${inked(`M${held - 14} -272L${held + 26} -282L${held + 28} -264L${held - 10} -254Z`, GOLD, 4.4)}</g>`;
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

const STEEL = "#566ab6", STEEL_LIT = "#7d90cf", STEEL_SHADE = "#3a4c96";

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
function fives(): string {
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

/** "Everybody, this is SCP-3125.", in a run none of its spiders was shut in: it is on every screen of the yard, and his camera is on a cage with nobody in it. */
export const onEveryScreenLoose: Drawn = (plate, size, him) => {
  let out = laid(plate, size) + `<defs><g id="fives">${fives()}</g></defs>`;
  out += inked(box(1030, 60, 26, 760), STEEL, 6) + inked(box(1590, 60, 26, 760), STEEL, 6) + inked(box(1000, 800, 86, 28), STEEL_SHADE, 5) + inked(box(1560, 800, 86, 28), STEEL_SHADE, 5) + inked(box(1010, 40, 626, 28), STEEL, 6);
  for (const [x, y, half] of [[1140, 160, 100], [1323, 160, 190], [1506, 160, 62], [1140, 350, 180], [1323, 350, 58], [1506, 350, 120], [1140, 540, 60], [1323, 540, 130], [1506, 540, 190]] as const) out += screen(x, y, 176, 176, half);
  out += under(915, 852, 240) + `<g data-open="">${cage(716, 400, 400, 450, 4, "", [1066, 436], ["#1f2a68", "#34458e"], true)}</g>`;
  return out + under(330, 880, 230) + him("camattack", 330, 876, 680);
};
