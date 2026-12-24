import type { Pt } from "../lines.ts";
import { box, ellipse, flat, poly, stroke } from "../lines.ts";

// Act 1's close in a run that shut SCP-939 in (2026-12-24). The painting (`whole.scene.a1-close`, 1672 by 941) has the Grey
// Man in the cage, so what shows between the front bars is drawn again: the cell where he stood, and it. It is as dark and as
// plain as its figure in the fight (scp_939.ts); a painting of its own, `whole.scene.a1-close-939`, takes this one's place.

const INK = "#01191f", BACK_BAR = "#2d5258", BACK_LINE = "#042a2e";
const TILE = "#2a7177", GROUT = "#165f66", SKIRT = "#47707b", FLOOR = "#54798f", WALL = "#3f6f65", WALL_FAR = "#376659", SHADE = "#3a5d73";
const HIDE = "#17242d", HIDE_LIT = "#2b3f4b", BONE = "#e9e2c6";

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

/** It, low and long on the cell's floor, its blind head to the left and its mouth a little open; its feet at 0. */
function hunter(): string {
  const inked = (d: string, fill: string = HIDE, w = 3): string => flat(d, fill) + stroke(d, INK, w);
  const leg = (x: number, bend: number, hip: number): string => inked(`M${x - 13} ${hip}C${x + bend - 14} ${hip * 0.62} ${x + bend - 12} ${hip * 0.5} ${x + bend - 6} ${hip * 0.42}L${x - 12} -9L${x - 27} 0H${x + 5}L${x + bend + 7} ${hip * 0.4}C${x + bend + 12} ${hip * 0.6} ${x + 20} ${hip * 0.8} ${x + 17} ${hip}Z`);
  const spines = [[78, -121, 25], [100, -131, 31], [124, -134, 31], [148, -131, 28], [172, -124, 25], [196, -117, 22], [220, -108, 18]].map(([x, y, h]) => inked(`M${x! - 9} ${y! + 8}L${x! + 10} ${y! - h!}L${x! + 11} ${y! + 8}Z`, HIDE, 2.4)).join("");
  const teeth = (y: (x: number) => number, down: boolean): string =>
    Array.from({ length: 10 }, (_, i) => -12 + i * 7.6).map((x, i) => {
      const long = (i % 3 === 1 ? 17 : 11) * (down ? 1 : -0.86);
      return flat(poly([[x, y(x)], [x + 6.4, y(x + 6.4)], [x + 3, y(x) + long]]), BONE) + stroke(poly([[x, y(x)], [x + 6.4, y(x + 6.4)], [x + 3, y(x) + long]]), INK, 1.2);
    }).join("");
  const body = "M52 -100C74 -128 112 -136 152 -126C194 -118 236 -112 256 -90C270 -74 262 -56 240 -52C190 -44 128 -40 88 -48C62 -54 46 -70 52 -100Z";
  const lit = flat("M70 -108C92 -124 122 -128 152 -119C188 -111 226 -106 246 -90C214 -98 178 -101 150 -106C120 -112 92 -112 70 -108Z", HIDE_LIT);
  const jaw = inked("M74 -66C40 -58 14 -46 -8 -46C-20 -46 -22 -56 -12 -58C18 -62 44 -72 66 -82Z");
  const head = inked("M84 -112C58 -122 30 -114 4 -101C-10 -95 -22 -92 -24 -84C-25 -77 -18 -75 -10 -76C18 -78 46 -78 78 -74Z") + flat("M70 -109C48 -114 26 -106 4 -96C-4 -92 -12 -90 -16 -86C10 -92 40 -100 70 -101Z", HIDE_LIT);
  const ear = inked("M68 -108L88 -146L90 -104Z", HIDE, 2.6);
  return leg(206, 14, -70) + leg(96, -12, -66) + spines + inked(body) + lit + leg(230, 16, -72) + leg(74, -14, -68) + jaw + teeth((x) => -58 - Math.max(0, x) * 0.24, false) + head + teeth(() => -77, true) + ear;
}

/** Where it stands, in the painting's measure. */
const AT = { x: 334, y: 703 } as const;

/** What is laid over the painting for a boss that is not the Grey Man: the cell where he stood, and in it who was shut in, `drawn` with its feet at 0. */
export const inTheCell = (who: string, drawn: string): string =>
  `<defs><clipPath id="between-the-bars"><path d="${OPENINGS.map(poly).join("")}"/></clipPath><mask id="but-the-tag"><path fill="#fff" d="${box(290, 330, 310, 400)}"/><path fill="#000" d="${poly(TAG)}"/></mask></defs>` +
  `<g mask="url(#but-the-tag)"><g clip-path="url(#between-the-bars)">${cellBehind()}${flat(ellipse(AT.x + 128, AT.y - 1, 150, 9), SHADE)}<g data-who="${who}" transform="translate(${AT.x} ${AT.y})">${drawn}</g></g></g>`;
export const scp939ShutIn = (): string => inTheCell("scp-939", hunter());
