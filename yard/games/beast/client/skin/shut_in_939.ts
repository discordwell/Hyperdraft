import type { Pt } from "../lines.ts";
import { box, ellipse, flat, poly, stroke } from "../lines.ts";

// Act 1's close in a run that shut SCP-939 in (2026-12-24). The painting (`whole.scene.a1-close`, 1672 by 941) has the Grey
// Man in the cage, so what shows between the front bars is drawn again: the cell where he stood, and it, as its
// figure lies in the cage of the fight (scp_939.ts); a painting of its own, `whole.scene.a1-close-939`, takes this one's place.

const INK = "#01191f", BACK_BAR = "#2d5258", BACK_LINE = "#042a2e";
const TILE = "#2a7177", GROUT = "#165f66", SKIRT = "#47707b", FLOOR = "#54798f", WALL = "#3f6f65", WALL_FAR = "#376659", SHADE = "#3a5d73";
const HIDE = "#c9aca6", HIDE_LIT = "#eadfd0", TOES = "#6a566a", EAR = "#6d1a24", VEIN = "#a83c43", MOUTH = "#4a121a", BONE = "#efe9d2";

/** The openings between the front bars, over the middle rail and under it, that he or it shows in. */
const OPENINGS: readonly (readonly Pt[])[] = [[306, 363], [380, 426], [441, 488], [501.5, 543.5], [558.5, 591.5]].flatMap(([a, b]) => [
  [[a!, 334], [b!, 334], [b!, 496.5], [a!, 496.5]],
  [[a!, 516.5], [b!, 516.5], [b!, 716 - (b! - 380) * 0.055], [a!, 716 - (a! - 380) * 0.055]],
]);
/** Where the tag and its string hang over the first of them. */
const TAG: readonly Pt[] = [[286, 486], [318, 486], [316, 520], [331, 538], [331, 597], [286, 597]];

/** The cell where the Grey Man stood: the tiles, the corner, the side wall and the cage's back bars. */
function cellBehind(): string {
  let out = flat(box(410, 517, 78, 138), TILE) + flat(box(442, 378, 46, 277), TILE) + flat(box(442, 334, 46, 44), WALL_FAR) + flat(box(442, 655, 46, 26), SKIRT);
  for (const y of [378, 406, 436, 467, 533, 564, 594, 624, 653]) out += stroke(`M442 ${y}H488`, GROUT, 1.6);
  for (const y of [533, 564]) out += stroke(`M421 ${y}H427`, GROUT, 1.6);
  out += flat(box(503, 334, 41, 352), WALL) + flat(poly([[442, 681], [503, 681], [544, 686], [544, 716], [442, 716]]), FLOOR) + stroke("M442 681H503L544 686", INK, 2.2);
  for (const [x, w] of [[410, 11], [441, 10], [479, 9], [516, 10.5]] as const) out += flat(box(x, 334, w, x === 516 ? 350 : 347), BACK_BAR) + stroke(`M${x} 334V681M${x + w} 334V681`, BACK_LINE, 2.4);
  return out;
}

/** It as it lies in the cage of the fight (scp_939.ts `curls`), its ears up; its feet at 0. In halves: its outline, what the light falls on, and its toes. */
const LIES = {
  body: "M91 -430l2 1 1 2 6 38 19 95 6 36 6 44 2 -1 10 -28 14 -32 49 -96 14 -30 1 -1 3 1 3 -1 22 57 9 30 6 28 2 18 -1 15 -1 11 -3 14 -10 24 -9 13 -9 11 -20 21 36 -5 24 -1 17 2 36 9 44 13 13 3 25 1 9 -2 10 1 21 -4 11 1 9 3 6 5 9 9 12 15 16 9 10 16 0 17 -2 7 9 9 7 12 -1 7 0 5 -3 6 -10 8 -13 5 -33 7 -26 2 -63 0 -54 -4 -12 2 -10 -1 -16 2 -25 0 -13 -2 -8 1 -7 -1 -4 1 -4 -1 2 -3 -1 -2 -36 0 -40 0 -10 2 -13 4 -17 -1 -10 2 -30 -2 -14 2 -11 0 -5 -1 -8 -4 -11 4 -3 -1 -7 1 -1 -2 13 -15 5 -7 6 -3 13 -2 6 -7 7 -3 -1 -1 -96 25 -15 1 -4 -2 -4 -2 -1 -4 4 -5 0 -4 -4 -3 -2 1 -4 -5 -1 5 -2 0 -14 -19 2 -9 5 -7 6 -3 12 -6 88 -32 49 -22 -26 -39 -8 -14 -7 -17 -7 -19 -3 -13 -3 -23 0 -14 3 -21 2 -15 13 -40 35 -80 1 -1ZM160 -75l-14 7 -20 8 -19 7 -31 8 -1 1 1 1 5 -1 7 1 9 2 73 -6 0 -1 -5 -4 -1 -5 -4 -13 1 -5ZM478 -39l-32 16 0 1 1 1 10 -2 13 -3 20 -6 0 -2Z",
  lit: "M88 -429l3 3 4 29 22 125 8 80 -3 14 -2 -2 -2 -48 -5 -44 -25 -150 -2 -4ZM203 -363l-3 10 -52 102 15 -37ZM35 -268l3 2 8 34 8 20 15 25 18 23 16 17 12 -2 -2 11 4 5 16 -17 4 0 2 2 -7 13 -12 4 3 5 9 4 -1 2 -7 4 -46 18 -86 24 -56 17 -9 -1 -2 -2 3 -6 6 -6 16 -7 87 -32 54 -25 -28 -39 -15 -29 -10 -32ZM245 -231l1 3 -5 21 -8 13 -13 16 -37 30 -38 23 -2 -3 5 -16 37 -20 38 -31ZM264 -166l16 1 19 3 84 23 44 0 25 -4 14 4 -3 8 -3 15 -3 0 -14 -16 -3 -2 -3 4 -1 12 -35 18 -31 27 -7 4 -13 -4 -3 -4 -1 -3 11 -22 20 -16 0 -3 -6 -4 -20 -8 -15 -1 -1 34 -1 4 -1 1 -5 -13 -1 -27 -10 -3 -2 2 1 36 -2 2 -2 -3 -5 -28 0 -9 -8 -2 -2 1 1 33 -1 6 -2 1 -10 -39 -4 -5 -1 3 -1 36 -1 4 -2 0 -3 -10 -5 -3 -1 -25 -4 -6 -1 2 -1 27 -2 15 -3 0 -1 -5 -5 -1 -6 -7 -6 -3 -6 2 -5 7 11 19 3 10 -2 7 -4 7 -6 1 -6 -1 -24 -16 -9 2 -8 -2 2 -10 10 -14 0 -2 -17 -9 -21 -3 -1 -4 22 -12 35 -26ZM150 -92l2 1 -1 2 -20 11 -2 -3 2 -4ZM113 -86l6 5 -2 3 -4 0 -6 -3ZM92 -78l11 2 1 2 -2 3 -5 1 -2 -5 -3 -1ZM58 -72l7 5 6 1 3 6 -2 3 -76 22 -35 9 -11 1 1 -6 0 -12 7 3 2 -7 6 9 1 -1 6 4 3 1 2 -3 -2 -4 -1 -9 1 -1 2 1 12 11 5 1 2 -4 -5 -5 -1 -7 2 -2 6 9 5 0 4 5 3 0 3 -3 -1 -4 -5 -4 -1 -5 2 -1 7 9 3 -2 3 2 1 3 3 1 5 -4 -2 -5 -5 -3 1 -5 3 0 4 4 5 2 1 6 4 0 6 -3 0 -6 2 1 4 -2 2 5 8 -2 -2 -7 -5 -3ZM499 -70l16 6 8 16 0 6 -12 9 -27 10 -32 7 -37 3 -43 2 -78 -1 -4 0 1 -2 69 -2 69 -3 45 -8 19 -6 9 -5 -1 -5 -19 -13 8 -11ZM170 -47l6 2 -1 3 -26 0 -6 0 0 -1ZM206 -45l16 1 25 8 0 2 -8 1 -20 -2 -10 -5 -12 -2 0 -2ZM368 -37l16 5 0 2 -14 -3 -3 -2ZM284 -29l3 2 1 3 -5 7 0 3 -21 10 -2 -1 2 -5 -6 3 -9 4 -1 -2 2 -2 16 -7 10 -12ZM35 -22l19 0 2 2 -25 16 1 -6 -10 6 -2 -1ZM79 -22l19 0 2 2 -24 16 0 -6 -10 6 -2 -1Z",
  toes: "M78 -42l8 0 9 2 7 8 13 -8 9 -2 8 0 8 3 5 6 1 8 -7 6 -11 5 -5 -2 -7 6 -9 3 -5 1 -8 -1 -3 1 2 -2 7 -5 3 -7 -1 -8 -3 -2 -7 2 -7 -1 -3 2 -18 20 -18 0 11 -9 2 -6 -2 -8 1 -2 10 -7ZM308 -42l10 0 8 3 4 6 1 7 -2 4 -5 4 -8 3 -8 -1 -20 1 0 -1 1 -7 -2 -7 2 -3 5 -4ZM72 -33l-4 1 -1 2 6 3 4 0 1 -3 -2 -2ZM117 -33l-4 1 -2 2 6 3 4 0 2 -3 -3 -3ZM302 -33l-5 3 6 3 3 0 2 -3 -2 -3Z",
} as const;
/** The insides of its ears and the veins across them, and the lines of its legs. */
const EARS = "M43 -209C49 -180 54 -140 58 -100C60 -86 60 -78 57 -75C46 -80 28 -104 23 -128C20 -152 32 -186 43 -209ZM112 -200C121 -176 127 -158 126 -140C124 -112 104 -82 76 -72C70 -72 64 -73 62 -76C70 -118 90 -160 112 -200Z";
const VEINS = "M32 -180L48 -175M26 -156H52M24 -132L54 -138M30 -108L56 -119M42 -88L58 -101M99 -167Q111 -169 122 -166M91 -150Q109 -149 125 -142M83 -132Q104 -129 121 -117M77 -115Q94 -111 111 -96M71 -100Q84 -96 92 -82";
const LEGS = "M81 -37C82 -28 88 -20 96 -16M171 -39C168 -26 178 -14 196 -10M124 -66C118 -52 122 -36 134 -24";
/** Its mouth, along the upper jaw to its corner and back along the lower. */
const UPPER: readonly Pt[] = [[-27, -29], [8, -37.5], [44, -45.5], [77, -48]], LOWER: readonly Pt[] = [[-25, -15], [-10, -16.5], [22, -25], [62, -38.5]];

/** `n` teeth along a jaw, those at the front the longest, `way` 1 down and -1 up. */
function teeth(jaw: readonly Pt[], n: number, way: 1 | -1): string {
  const at = (u: number): Pt => {
    const k = Math.min(jaw.length - 2, Math.floor(u * (jaw.length - 1))), w = u * (jaw.length - 1) - k, [a, b] = [jaw[k]!, jaw[k + 1]!];
    return [a[0] + w * (b[0] - a[0]), a[1] + w * (b[1] - a[1])];
  };
  return Array.from({ length: n }, (_, i) => {
    const [a, b] = [at((0.9 * (i + 0.05)) / n), at((0.9 * (i + 0.95)) / n)], long = way * (8.6 - (4.6 * i) / n) * (i % 3 === 1 ? 1.25 : 1);
    return poly([a, [(a[0] + b[0]) / 2 - 1.2, (a[1] + b[1]) / 2 + long], b]);
  }).join("");
}

function hunter(): string {
  const mouth = poly([...UPPER, ...[...LOWER].reverse()]), bite = teeth(UPPER, 10, 1) + teeth(LOWER, 9, -1);
  // As large as the cell is wide, and the tips of its ears end behind the middle rail.
  return `<g transform="scale(0.95)"><g transform="scale(0.5)">${flat(LIES.body, HIDE)}${stroke(LIES.body, INK, 6)}${flat(LIES.lit, HIDE_LIT)}${flat(LIES.toes, TOES)}</g>` +
    flat(EARS, EAR) + stroke(EARS, INK, 1.6) + stroke(VEINS, VEIN, 2.2) + flat(mouth, MOUTH) + stroke(mouth, INK, 1.6) + flat(bite, BONE) + stroke(bite, INK, 0.7) + stroke(LEGS, INK, 1.6) + "</g>";
}

/** Where it stands, in the painting's measure. */
const AT = { x: 334, y: 703 } as const;

/** What is laid over the painting for a boss that is not the Grey Man: the cell where he stood, and in it who was shut in, `drawn` with its feet at 0. */
export const inTheCell = (who: string, drawn: string): string =>
  `<defs><clipPath id="between-the-bars"><path d="${OPENINGS.map(poly).join("")}"/></clipPath><mask id="but-the-tag"><path fill="#fff" d="${box(290, 330, 310, 400)}"/><path fill="#000" d="${poly(TAG)}"/></mask></defs>` +
  `<g mask="url(#but-the-tag)"><g clip-path="url(#between-the-bars)">${cellBehind()}${flat(ellipse(AT.x + 128, AT.y - 1, 150, 9), SHADE)}<g data-who="${who}" transform="translate(${AT.x} ${AT.y})">${drawn}</g></g></g>`;
export const scp939ShutIn = (): string => inTheCell("scp-939", hunter());
