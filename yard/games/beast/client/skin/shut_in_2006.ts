import type { Pt } from "../lines.ts";
import { box, ellipse, flat, poly, stroke } from "../lines.ts";

// Act 1's close in a run that shut SCP-2006 in (2026-12-24). The painting (`whole.scene.a1-close`, 1672 by 941) has the Grey
// Man in the cage, so what shows between the front bars is drawn again: the cell where he stood, and it, after the painter's
// picture of it in a cage: its knees at its chin and its sheet pulled round it, so that its eyes, the points of its horns and
// its toes are all one sees, in its figure's own colours (scp_2006.ts). Regression (a player, 2026-12-24): it sat there black,
// with ears, and was taken for somebody else. A painting of its own, `whole.scene.a1-close-2006`, takes this one's place.

const INK = "#01191f", SHEET = "#d9cbbd", LIT = "#f3eadf", UNDER = "#b3a29a", FOLD = "#9a8a85", SEWN = "#f7efdc", HIDE = "#5d3b33", PIT = "#3a201d", BONE = "#f0e2bd", EYE = "#fff6df";
const BACK_BAR = "#2d5258", BACK_LINE = "#042a2e";
const TILE = "#2a7177", GROUT = "#165f66", SKIRT = "#47707b", FLOOR = "#54798f", WALL = "#3f6f65", WALL_FAR = "#376659", SHADE = "#3a5d73";

/** The openings between the front bars, over the middle rail and under it, that it shows in. */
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

function sits(): string {
  const inked = (d: string, fill: string, w = 3): string => flat(d, fill) + stroke(d, INK, w);
  const sheet = "M12 -4C2 -60 4 -112 20 -160C34 -200 44 -230 52 -262C57 -277 74 -279 82 -267C93 -251 112 -245 130 -245C148 -245 167 -251 178 -267C186 -279 203 -277 208 -262C216 -230 226 -200 240 -160C256 -112 258 -60 248 -4Z";
  const horn = (x: number): string => inked(`M${x - 13} -266C${x - 17} -294 ${x - 5} -314 ${x + 24} -320C${x + 14} -304 ${x + 14} -286 ${x + 11} -267C${x + 4} -274 ${x - 6} -274 ${x - 13} -266Z`, BONE);
  const lit = "M58 -250C52 -214 36 -178 28 -142C18 -98 20 -50 24 -18C10 -62 10 -112 26 -156C38 -190 48 -222 58 -250Z";
  const folds = "M66 -246C62 -214 52 -186 42 -160M84 -250C84 -226 78 -208 70 -192M194 -246C198 -214 208 -186 218 -160M176 -250C176 -230 182 -210 190 -196M30 -120C26 -84 28 -50 34 -20M230 -120C236 -84 234 -50 228 -20";
  // Its knees at its chin, the sheet over them with its sewn hem, and its feet under that.
  const leg = (x: number): string => {
    const toes = [-21, 0, 21].map((at) => inked(ellipse(x + at, -9, 10.5, 11), BONE, 2.2)).join("");
    const knee = `M${x - 42} -24C${x - 44} -78 ${x - 30} -122 ${x} -123C${x + 30} -122 ${x + 44} -78 ${x + 42} -24C${x + 24} -36 ${x - 24} -36 ${x - 42} -24Z`;
    return inked(`M${x - 38} -2C${x - 44} -44 ${x + 44} -44 ${x + 38} -2Z`, HIDE) + toes + inked(knee, SHEET) + flat(`M${x - 30} -46C${x - 32} -84 ${x - 20} -112 ${x - 2} -115C${x - 18} -100 ${x - 24} -76 ${x - 22} -46Z`, LIT) + `<path d="M${x - 38} -36C${x - 22} -46 ${x + 22} -46 ${x + 38} -36" fill="none" stroke="${SEWN}" stroke-width="4" stroke-dasharray="9 6"/>`;
  };
  // Two holes of two sizes, and what looks out of them.
  const eye = (x: number, y: number, r: number): string => inked(ellipse(x, y, r * 1.3, r * 1.36), PIT, 2.6) + flat(ellipse(x + 1, y + 1, r, r * 1.04), EYE) + flat(ellipse(x + r * 0.42, y + 1, r * 0.42, r * 0.48), INK) + flat(ellipse(x + r * 0.3, y - r * 0.18, r * 0.13, r * 0.13), EYE);
  return horn(68) + horn(192) + inked(sheet, SHEET) + flat("M48 -122C70 -138 190 -138 212 -122L214 -6H46Z", UNDER) + flat(lit, LIT) + stroke(folds, FOLD, 3) + leg(82) + leg(178) + eye(130, -158, 19) + eye(188, -163, 14);
}

/** Where it sits, in the painting's measure. */
const AT = { x: 334, y: 703 } as const;

/** What is laid over the painting: the cell where the Grey Man stood, and it there. */
export const scp2006ShutIn = (): string =>
  `<defs><clipPath id="between-the-bars"><path d="${OPENINGS.map(poly).join("")}"/></clipPath><mask id="but-the-tag"><path fill="#fff" d="${box(290, 330, 310, 400)}"/><path fill="#000" d="${poly(TAG)}"/></mask></defs>` +
  `<g mask="url(#but-the-tag)"><g clip-path="url(#between-the-bars)">${cellBehind()}${flat(ellipse(AT.x + 128, AT.y - 1, 150, 9), SHADE)}<g data-who="scp-2006" transform="translate(${AT.x} ${AT.y})">${sits()}</g></g></g>`;
