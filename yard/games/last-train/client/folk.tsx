// Who stands by the line until they are painted: the nine riders, and those who speak at the stops between the fights, each a
// drawing made in code in the kept style (one plum line, flat inks, one shade). A painting of the same name takes a drawing's place
// (art.tsx). Everybody faces left, as the painted figures do.
//
// Each is read by its outline at a phone's size: Mabel a ball on four sticks with a suitcase, the Lookout all neck, Nell a loaf with
// a greaser's brush as long as herself.

import type { Drawn } from "../../../packages/shell/src/game.ts";
import { DRAW, PAINT } from "./skin.tsx";

const LINE = 3;
export const shape = (d: string, ink: string, w = LINE): string => `<path d="${d}" fill="${ink}" stroke="${DRAW.line}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const stroke = (d: string, w = LINE, ink: string = DRAW.line): string => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
/** A thick limb or horn: its line under it, so it is edged as a shape is. */
export const limb = (d: string, w: number, ink: string): string => stroke(d, w + 2 * LINE) + stroke(d, w, ink);
export const oval = (x: number, y: number, rx: number, ry: number, ink: string, w = LINE): string => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${ink}" stroke="${DRAW.line}" stroke-width="${w}"/>`;
export const dot = (x: number, y: number, r: number, ink: string = DRAW.line): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="${ink}"/>`;
export const shade = (d: string, a = 0.2): string => `<path d="${d}" fill="${DRAW.line}" fill-opacity="${a}"/>`;
const at = (x: number, y: number, s: number, body: string, turned = false): string => `<g transform="translate(${x} ${y}) scale(${turned ? -s : s} ${s})">${body}</g>`;

/** A leg from y0 down to the ground at y1, with its hoof. */
const leg = (x: number, y0: number, y1: number, w: number, ink: string): string => shape(`M${x - w / 2} ${y0}V${y1 - 6}H${x + w / 2}V${y0}Z`, ink, 2.5) + shape(`M${x - w / 2 - 1.5} ${y1}l1.5-9h${w}l1.5 9Z`, DRAW.ironDeep, 2.5);
/** Four legs, the far two shaded. */
const legs = (near: readonly [number, number], far: readonly [number, number], y0: number, y1: number, w: number, ink: string): string =>
  far.map((x) => leg(x, y0, y1 - 3, w, ink) + shade(`M${x - w / 2} ${y0}h${w}V${y1 - 12}h${-w}Z`, 0.3)).join("") + near.map((x) => leg(x, y0, y1, w, ink)).join("");
const tail = (x: number, y: number, dx: number, dy: number, ink: string): string => limb(`M${x} ${y}q${dx * 0.9} ${-6} ${dx} ${dy}`, 3, ink) + shape(`M${x + dx - 5} ${y + dy - 4}q5 -6 10 0q4 12 -3 22q-10 -6 -7 -22Z`, DRAW.patch, 2.5);

type Head = { readonly ink?: string; readonly ears?: "out" | "droop" | "up"; readonly lids?: true; readonly old?: true; readonly horns?: string; readonly over?: string };
/** A cow's head, about 90 wide and 60 tall round its own middle, looking left. `horns` stand behind it, `over` on it. */
const head = (h: Head = {}): string => {
  const ink = h.ink ?? DRAW.hide;
  const ear = { out: "M20 -14C32 -28 50 -28 60 -20C50 -6 34 -3 22 -6Z", droop: "M20 -14C34 -16 46 -4 48 14C38 16 24 6 18 -4Z", up: "M10 -24C10 -42 18 -54 26 -58C34 -46 32 -30 24 -20Z" }[h.ears ?? "out"];
  const inner = { out: "M28 -14C36 -21 46 -22 53 -19C46 -10 36 -8 28 -9Z", droop: "M27 -9C35 -7 41 2 43 9C36 8 29 2 25 -5Z", up: "M15 -28C16 -40 20 -47 25 -51C29 -42 27 -32 22 -25Z" }[h.ears ?? "out"];
  const farEar = { out: "M-8 -26C-14 -38 -26 -42 -34 -38C-30 -28 -20 -22 -10 -20Z", droop: "M-12 -22C-22 -22 -28 -12 -28 -4C-20 -6 -12 -12 -8 -18Z", up: "M-8 -24C-12 -40 -8 -50 -2 -56C6 -48 8 -34 4 -24Z" }[h.ears ?? "out"];
  return [
    h.horns ?? "",
    shape(farEar, ink, 2.5),
    shape("M-24 0C-26 -20 -10 -30 8 -28C26 -26 32 -10 28 6C24 22 6 26 -10 24C-20 22 -24 12 -24 0Z", ink),
    shade("M28 4C24 22 6 26 -10 24C-16 23 -20 19 -22 13C-4 20 16 16 28 4Z"),
    oval(-22, 10, 15, 12, h.old === true ? DRAW.white : DRAW.muzzle, 2.5),
    dot(-30, 7, 2) + dot(-21, 6, 2),
    stroke("M-32 16Q-22 21 -13 15", 2),
    h.lids === true ? stroke("M-9 -7q5 4 11 0", 2.5) : `${dot(-4, -8, 5)}${dot(-5.6, -9.8, 1.7, DRAW.white)}`,
    stroke(h.lids === true ? "M-10 -13q6 -5 13 -2" : "M-11 -16q6 -5 13 -2", 2),
    shape(ear, ink, 2.5),
    shape(inner, DRAW.muzzle, 0.01),
    h.over ?? "",
  ].join("");
};

type Figure = { readonly w: number; readonly h: number; readonly body: () => string };

const FOLK = {
  // ---- the riders ----
  mabel: {
    w: 214, h: 170,
    body: () => legs([82, 150], [98, 134], 118, 168, 9, DRAW.hide) + tail(192, 66, 12, 26, DRAW.hide) + oval(118, 82, 76, 60, DRAW.hide) + shade("M190 92A76 60 0 0 1 52 112Q120 134 190 92Z") + shape("M108 26q24 -4 34 14q-4 20 -26 16q-20 -8 -8 -30Z", DRAW.patch, 2) + shape("M150 80q20 -4 22 14q-8 16 -24 8q-8 -12 2 -22Z", DRAW.patch, 2) +
      at(52, 62, 1, head({ over: shape("M0 -26q-6 -14 4 -20q0 8 8 8q2 8 -4 12Z", DRAW.patch, 2) })) +
      // the suitcase in her teeth, hay out of its side
      stroke("M16 76v10", 4) + stroke("M46 96l10 -6M46 102l13 0M46 108l10 7", 3, PAINT.lemon) + shape("M2 88h44v32h-44Z", PAINT.azure) + stroke("M2 100h44", 2) + shape("M2 88h9v8h-9ZM37 88h9v8h-9ZM2 112h9v8h-9ZM37 112h9v8h-9Z", DRAW.steel, 1.5),
  },
  old_milkers: {
    w: 268, h: 150,
    body: () => legs([88, 176], [104, 192], 88, 148, 8, DRAW.wash) + oval(134, 70, 72, 28, DRAW.wash) + shade("M206 74a72 28 0 0 1 -142 6q70 24 142 -6Z") +
      // the one behind looks the other way
      at(218, 54, 0.92, head({ ink: DRAW.wash, ears: "droop", lids: true, old: true, horns: limb("M6 -26q-2 -14 -12 -16M18 -24q8 -8 4 -18", 5, DRAW.hide) }), true) + at(50, 54, 0.96, head({ ink: DRAW.hide, ears: "droop", lids: true, old: true, over: `<circle cx="-4" cy="-6" r="10" fill="none" stroke="${DRAW.steel}" stroke-width="3"/><circle cx="-24" cy="-4" r="8" fill="none" stroke="${DRAW.steel}" stroke-width="3"/>` })) +
      // one shawl over both their backs
      shape("M70 46Q134 26 200 46L212 100l-12 8l-10 -7l-11 8l-11 -8l-11 8l-11 -8l-11 8l-11 -8l-11 8l-11 -8l-11 8l-11 -8l-11 8l-10 -8Z", PAINT.ash) + stroke("M76 66Q134 48 198 66M72 84Q134 68 204 84", 3, DRAW.white) + stroke("M96 42l-4 62M134 36v68M172 42l4 62", 2.5, DRAW.white),
  },
  cow_on_the_line: {
    w: 196, h: 206,
    body: () => shape("M34 204Q6 204 10 186Q14 176 44 178L70 190Z", DRAW.hide) + shape("M168 204q22 -4 18 -18q-6 -10 -26 -6L132 190Z", DRAW.hide) + shape("M58 74Q96 48 128 72Q176 122 172 180Q166 204 120 204H84Q42 204 40 176Q40 116 58 74Z", DRAW.hide) + shade("M172 180Q166 204 120 204H84Q56 204 46 192Q130 206 150 104Q174 144 172 180Z") + shape("M124 92q26 20 26 54q-22 10 -34 -14q-10 -26 8 -40Z", DRAW.patch, 2) + leg(74, 130, 204, 17, DRAW.hide) + leg(104, 130, 204, 17, DRAW.hide) + stroke("M62 128q8 8 14 2M94 130q10 8 18 0", 2.5) + shape("M12 204l6 -14h16l5 14Z", DRAW.ironDeep, 2.5) +
      at(74, 54, 1.28, head({ ears: "droop", lids: true, over: shape("M-18 -18q-2 -18 12 -20q18 -8 26 8q2 8 -2 14q-6 -6 -10 0q-6 -8 -12 0q-6 -6 -14 -2Z", DRAW.patch, 2.2) + stroke("M-32 18q-12 2 -20 -6", 2.6, PAINT.jade) + shape("M-56 10q-4 -10 6 -14q4 8 -2 14Z", PAINT.jade, 1.5) })),
  },
  night_shift: {
    w: 226, h: 172,
    body: () => legs([72, 152], [90, 170], 126, 170, 13, PAINT.bone) + tail(192, 62, 14, 34, PAINT.bone) + shape("M62 50Q130 30 184 48Q204 60 208 132l-12 8l-14 -7l-14 8l-15 -8l-15 8l-15 -8l-15 8l-15 -8l-15 8l-15 -8l-12 7Q42 92 62 50Z", DRAW.white) + shade("M184 48Q204 60 208 132l-12 8l-14 -7l-14 8l-15 -8Q182 100 184 48Z", 0.14) + stroke("M52 122Q130 132 206 118", 2.5, DRAW.wash) + shape("M56 54q-12 10 -8 24q14 8 26 0q8 -14 2 -26Z", DRAW.wash, 2) + oval(62, 78, 5, 5, DRAW.steel, 2) +
      at(52, 52, 1.06, head({ ink: PAINT.bone, lids: true, over: shape("M-26 -14Q-26 -46 6 -46Q36 -44 36 -14Q6 -24 -26 -14Z", DRAW.iron) + stroke("M-30 -12Q6 -24 40 -12", 5) + oval(-16, -32, 9, 9, DRAW.lamp, 2.5) })),
  },
  ezra: {
    w: 246, h: 226,
    body: () => legs([104, 190], [120, 206], 122, 224, 9, DRAW.wash) + tail(214, 92, 12, 48, DRAW.wash) + shape("M84 88Q96 78 116 86Q160 104 206 84Q224 92 218 122Q206 140 176 134Q136 146 104 134Q84 124 84 88Z", DRAW.wash) + shade("M218 122Q206 140 176 134Q136 146 104 134Q94 130 90 120Q150 132 220 108Z") + stroke("M196 96q8 10 4 24M134 104q-3 14 2 24M148 106q-3 14 2 24M162 104q-3 14 2 22", 2) + shape("M88 126Q70 104 66 74l28 -8Q104 80 118 92Z", DRAW.wash) +
      at(66, 58, 1.02, head({ ink: DRAW.wash, ears: "droop", old: true, horns: "", over: shape("M-14 24q-2 20 6 32q8 -14 8 -32Z", DRAW.white, 2) + stroke("M-14 -16q8 -8 18 -2", 5, DRAW.white) + limb("M-10 -26Q-44 -34 -50 2Q-52 30 -34 36", 6, DRAW.hide) + limb("M14 -26Q58 -40 72 0Q78 34 58 44", 7, DRAW.hide) })) +
      // his hat on the nearer horn's tip
      shape("M98 98q30 -10 60 2q-4 8 -16 6q-2 -18 -16 -18q-14 2 -12 18q-12 0 -16 -8Z", PAINT.lemon, 2.5),
  },
  nell: {
    w: 268, h: 112,
    body: () => legs([98, 214], [114, 230], 78, 110, 14, DRAW.patch) + tail(240, 46, 14, 14, DRAW.patch) + shape("M82 36Q160 22 236 38Q254 52 246 80Q160 96 86 82Q70 56 82 36Z", DRAW.patch) + shade("M246 80Q160 96 86 82Q80 72 78 62Q166 82 250 62Q250 72 246 80Z", 0.28) + stroke("M100 34Q160 24 226 36", 5, DRAW.soot) + shape("M170 46q24 -4 30 12q-14 12 -30 6q-8 -8 0 -18Z", DRAW.hide, 2) +
      at(76, 46, 1.08, head({ ink: DRAW.patch, horns: limb("M2 -26q-2 -8 -8 -10M20 -24q6 -6 4 -12", 5, DRAW.hide), over: shape("M-16 -20Q-12 -40 12 -38Q32 -36 32 -20Q8 -28 -16 -20Z", PAINT.azure, 2.5) + stroke("M-22 -16q14 -8 32 -6", 5) + stroke("M-30 0l12 3", 4, DRAW.soot) })) +
      // the greaser's brush in her teeth
      limb("M30 65H74", 5, DRAW.steel) + shape("M22 57h10v16h-10Z", DRAW.steel, 2) + shape("M6 55h16v20h-16Z", DRAW.white, 2.5) + shape("M2 58q2 -6 9 -5v24q-1 9 -4 9q-3 0 -3 -8q-3 -8 -2 -20Z", DRAW.soot, 2),
  },
  lookout: {
    w: 148, h: 250,
    body: () => legs([62, 118], [74, 106], 186, 248, 9, DRAW.hide) + tail(132, 166, 10, 26, DRAW.hide) + shape("M50 164Q90 146 128 156Q142 172 134 194Q92 208 56 196Q42 180 50 164Z", DRAW.hide) + shape("M44 188Q40 120 46 58h24Q70 120 78 180Z", DRAW.hide) + shade("M70 58Q70 120 78 180L64 186Q58 120 60 58Z") + shade("M134 194Q92 208 56 196Q50 188 48 180Q92 196 137 180Q137 188 134 194Z") + shape("M96 160q18 -4 24 8q-6 14 -22 10q-8 -10 -2 -18Z", DRAW.patch, 2) + shape("M46 96q12 6 25 0v16q-14 6 -26 0Z", DRAW.patch, 2) +
      at(52, 62, 0.94, head({ ears: "up", horns: limb("M0 -28v-9M16 -28v-9", 4, PAINT.bone), over: limb("M14 -26L46 -14", 7, DRAW.steel) + shape("M40 -22l14 5l-5 13l-14 -5Z", DRAW.ironDeep, 2.5) })) + dot(47, 55, 6) + dot(45, 52.6, 2.2, DRAW.white),
  },
  lamplighter: {
    w: 238, h: 214,
    body: () => legs([106, 186], [122, 202], 168, 212, 14, DRAW.patch) + shape("M80 104Q120 78 176 90Q222 104 220 160l-10 24l-14 -10l-12 16l-16 -12l-14 14l-16 -12l-14 12l-14 -14l-14 8Q66 150 80 104Z", DRAW.patch) + shade("M176 90Q222 104 220 160l-10 24l-14 -10l-12 16l-16 -12Q206 140 176 90Z", 0.28) + stroke("M112 112q4 26 -4 50M142 102q8 30 0 62M174 106q12 28 4 58", 2.5) +
      at(88, 112, 1.1, head({ ink: DRAW.patch, horns: limb("M-6 -26q-8 -6 -4 -14", 6, DRAW.hide), over: limb("M16 -26Q34 -92 -18 -92Q-52 -90 -54 -62", 8, DRAW.hide) + shape("M-22 -4Q-26 -34 4 -34Q30 -32 28 -4Q22 -14 14 -12Q8 -18 2 -22Q-4 -10 -10 -10Q-18 -12 -22 -4Z", DRAW.patch, 2.5) })) + dot(83, 105, 5) + dot(81.4, 103, 1.8, DRAW.white) +
      // the lantern on the crook's tip
      stroke("M29 46v8", 3) + shape("M12 60h34l-6 -9h-22Z", DRAW.iron, 2.5) + shape("M14 60h30v32h-30Z", DRAW.iron, 2.5) + shape("M19 65h20v22h-20Z", DRAW.lamp, 2) + shape("M10 92h38v6h-38Z", DRAW.iron, 2.5),
  },
  top_pen: {
    w: 262, h: 176,
    body: () => [52, 78, 104, 130, 156, 182, 208].map((x) => leg(x, 124, 174, 11, x % 52 === 0 ? DRAW.hide : DRAW.wash)).join("") +
      at(206, 52, 0.86, head({ ink: DRAW.wash })) + at(150, 40, 0.92, head({ ink: DRAW.patch, horns: limb("M2 -26q-4 -12 -12 -12M20 -24q8 -8 4 -16", 5, DRAW.hide) })) + at(98, 52, 0.88, head({ ink: DRAW.hide })) + at(48, 66, 0.9, head({ ink: PAINT.bone })) +
      [0, 1, 2].map((i) => shape(`M18 ${70 + i * 24}H238V${88 + i * 24}H18Z`, DRAW.white, 2.8) + stroke(`M40 ${79 + i * 24}h60M124 ${81 + i * 24}h80`, 1.6, DRAW.wash)).join("") + [14, 122, 230].map((x) => shape(`M${x} 60h14v80h-14Z`, DRAW.wash)).join(""),
  },
  // ---- who speaks at a stop ----
  /** The Bum Steer: a lean steer leaning on his switch, a straw in his mouth, an old lilac waistcoat with money out of its pocket. */
  steer: {
    w: 250, h: 208,
    body: () => legs([98, 192], [114, 208], 116, 206, 11, PAINT.bone) + tail(220, 86, 14, 46, PAINT.bone) + shape("M78 84Q140 68 212 82Q226 96 218 128Q150 146 88 132Q72 108 78 84Z", PAINT.bone) + shade("M218 128Q150 146 88 132Q82 124 78 112Q150 134 222 110Z") + shape("M82 82Q118 72 152 78Q158 108 150 138Q116 142 88 132Q74 108 82 82Z", PAINT.ash) + shape("M110 104h30v22h-30Z", PAINT.ash, 2) + shape("M114 92l8 -4l3 16h-10ZM126 90l9 -2l1 16h-10Z", PAINT.jade, 2) +
      at(64, 64, 1.06, head({ ink: PAINT.bone, horns: limb("M4 -26q-4 -22 -26 -22M20 -24q16 -4 12 -18q-10 -4 -14 6", 6, DRAW.hide), over: stroke("M-34 18l-22 -8", 2.6, PAINT.lemon) + stroke("M-32 15Q-20 26 -8 13", 2.5) })),
  },
  /** An imp at his counter: sleeve garters, tiny spectacles, a ledger. */
  clerk: {
    w: 204, h: 178,
    body: () => shape("M72 86Q104 72 134 88L146 120H62Z", DRAW.white) + stroke("M76 98l12 6M130 98l-12 6", 5, PAINT.azure) + shape("M66 48Q60 20 92 14Q130 8 140 40Q142 68 112 76Q74 78 66 48Z", DRAW.steel) + shade("M140 40Q142 68 112 76Q92 78 78 68Q122 72 140 40Z") + shape("M136 44q24 -16 38 -8q-10 20 -34 22Z", DRAW.steel) + shape("M70 40q-22 -14 -34 -4q12 18 32 18Z", DRAW.steel) + shape("M78 18q-4 -12 4 -16q6 8 8 14ZM118 14q4 -10 12 -10q0 10 -4 16Z", DRAW.hide, 2.5) + shape("M62 30Q92 10 138 28L128 36Q94 24 70 40Z", PAINT.jade, 2.5) +
      `<circle cx="84" cy="50" r="8" fill="${DRAW.white}" stroke="${DRAW.line}" stroke-width="2.5"/><circle cx="106" cy="50" r="8" fill="${DRAW.white}" stroke="${DRAW.line}" stroke-width="2.5"/>` + dot(82, 53, 2.6) + dot(104, 53, 2.6) + shape("M92 54q-12 8 -8 14q8 0 14 -8Z", DRAW.steel, 2) + stroke("M88 72q12 0 20 -5", 2.2) +
      shape("M8 116H198V130H8Z", DRAW.wash) + shape("M16 130H190V176H16Z", DRAW.patch) + stroke("M58 132v42M104 132v42M150 132v42", 2.2) + shade("M16 160H190V176H16Z") + shape("M34 116l8 -14q22 -8 34 2q14 -8 34 0l6 12Z", DRAW.white, 2.5) + stroke("M76 104v12", 2) + limb("M134 108q-10 4 -26 0", 8, DRAW.steel),
  },
  /** The barman of the Milk Bar: a skeleton steer polishing a glass behind his bar, milk in rows. */
  barman: {
    w: 216, h: 204,
    body: () => shape("M66 96Q106 80 148 96L158 146H58Z", DRAW.white) + shape("M92 90h30l6 56h-42Z", DRAW.ironDeep) + shape("M96 92l12 8l12 -8l0 14l-12 -6l-12 6Z", DRAW.line, 1.5) + limb("M82 34q-30 -4 -34 -26M130 34q30 -4 34 -26", 8, DRAW.hide) + shape("M76 42Q82 22 106 22Q132 22 138 42Q136 62 126 70L120 92Q106 100 94 92L88 70Q76 62 76 42Z", PAINT.bone) + dot(92, 50, 8) + dot(121, 50, 8) + dot(100, 84, 2.5) + dot(112, 84, 2.5) + shade("M138 42Q136 62 126 70L120 92Q112 98 106 97Q122 70 124 26Q136 32 138 42Z") +
      shape("M4 142H212V158H4Z", DRAW.wash) + shape("M12 158H204V202H12Z", PAINT.azure) + stroke("M60 160v40M108 160v40M156 160v40", 2.2) + shade("M12 186H204V202H12Z") + shape("M24 142v-30q0 -6 4 -10v-8h12v8q4 4 4 10v30Z", DRAW.white, 2.5) + shape("M172 142v-30q0 -6 4 -10v-8h12v8q4 4 4 10v30Z", DRAW.white, 2.5) + limb("M150 112q14 14 -14 20", 9, DRAW.white) + shape("M108 112h22l-3 26h-16Z", DRAW.brim, 2.5),
  },
  /** Death: a tall lean figure in a long pale dust coat, a longhorn's skull for a face, his scythe's blade tied up in a cloth. */
  death: {
    w: 184, h: 282,
    body: () => limb("M146 280V34", 5, DRAW.patch) + shape("M146 36Q104 4 60 34Q104 24 140 56Z", DRAW.steel) + shape("M84 22l22 -4l4 22l-22 0Z", DRAW.white, 2.2) + shape("M58 108Q92 88 126 108L142 268Q94 288 44 268Z", DRAW.wash) + shade("M126 108L142 268Q120 280 98 280Q118 190 108 100Z") + stroke("M92 106V276", 2.4) + dot(98, 140, 3) + dot(99, 164, 3) + dot(100, 188, 3) + limb("M118 126Q152 142 146 168", 14, DRAW.wash) + oval(146, 172, 9, 8, PAINT.bone, 2.5) + limb("M66 126Q42 146 50 176", 14, DRAW.wash) + oval(51, 184, 8, 8, PAINT.bone, 2.5) +
      limb("M66 66q-34 2 -54 -18M112 66q30 4 46 -14", 7, DRAW.hide) + shape("M62 66Q66 48 90 48Q114 48 116 66Q114 82 106 88L100 108Q90 114 80 108L74 88Q62 82 62 66Z", DRAW.white) + dot(77, 72, 6.5) + dot(101, 72, 6.5) + dot(85, 101, 2.2) + dot(94, 101, 2.2) + shape("M38 56Q90 38 142 56Q132 64 90 60Q50 64 38 56Z", DRAW.ironDeep) + shape("M64 50Q64 22 90 24Q116 22 116 50Q90 44 64 50Z", DRAW.ironDeep),
  },
  /** The preacher at his tent: a thin crow of a man in black and a tall hat, one arm up, his book held to his chest. */
  parson: {
    w: 178, h: 262,
    body: () => limb("M66 118Q34 92 28 46", 13, DRAW.ironDeep) + oval(27, 36, 9, 11, DRAW.hide, 2.5) + stroke("M24 27v-14", 5) + stroke("M24 27v-14", 2, DRAW.hide) + shape("M60 110Q94 94 126 112L150 222q-20 -2 -30 10q-12 -10 -26 0q-14 -10 -26 0q-10 -10 -26 -8Z", DRAW.ironDeep) + shade("M126 112L150 222q-20 -2 -30 10Q122 170 108 104Z", 0.35) + leg(76, 224, 260, 12, DRAW.soot) + leg(108, 224, 260, 12, DRAW.soot) + shape("M80 104h26l-4 16h-18Z", DRAW.white, 2.5) + shape("M64 74Q64 52 94 50Q120 52 120 76Q118 102 94 106Q82 106 74 98L44 92Q56 84 66 84Z", DRAW.hide) + shade("M120 76Q118 102 94 106Q88 106 82 103Q112 96 112 58Q120 64 120 76Z") + dot(82, 76, 4) + stroke("M72 66l16 4", 3) + stroke("M70 97q12 2 18 -5", 2.4) + shape("M46 56Q92 42 138 56Q128 64 92 60Q58 64 46 56Z", DRAW.ironDeep) + shape("M68 52L72 8Q94 2 114 8L118 52Q92 46 68 52Z", DRAW.ironDeep) + stroke("M70 44Q92 38 117 44", 5, DRAW.wash) + limb("M122 126Q142 156 106 164", 13, DRAW.ironDeep) + shape("M78 140h30v36h-30Z", DRAW.patch) + stroke("M84 146v24", 3, DRAW.lamp),
  },
  /** One of his bills of sale, nailed on: red paper, his seal, no words that could be read. */
  bill: {
    w: 72, h: 92,
    body: () => shape("M6 12L64 6L68 82L56 78L46 88L34 80L22 88L8 80Z", DRAW.devil) + stroke("M18 30L54 27M18 42L55 39M19 54L42 52", 4, DRAW.white) + oval(50, 64, 9, 9, DRAW.white, 2.5) + oval(35, 13, 5, 5, DRAW.steel, 2.5),
  },
  /** The luggage label on a carriage that starts the next fight coupled: the sign for it (glyphs.tsx `label`) as a thing, nothing written on it. */
  label: {
    w: 100, h: 74,
    body: () => shape("M34 22H95V70H34L10 46Z", PAINT.bone, 4) + shade("M95 58V70H34L24 60Z") + oval(33, 46, 6, 6, DRAW.steel, 2.5) + limb("M33 46C20 34 12 20 7 5", 2.5, DRAW.hide),
  },
} as const satisfies Readonly<Record<string, Figure>>;

export type FolkId = keyof typeof FOLK;
export const FOLK_IDS = Object.keys(FOLK) as readonly FolkId[];
export const isFolk = (id: string): id is FolkId => Object.hasOwn(FOLK, id);

/** How wide each stands for its height. */
export const folkAspect = (id: FolkId): number => FOLK[id].w / FOLK[id].h;

/** Its drawing at any size, its feet on the box's foot. */
export function folk(id: FolkId): Drawn {
  const { w, h, body } = FOLK[id];
  return (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.max(1, Math.round(size.w))}" height="${Math.max(1, Math.round(size.h))}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax meet">${body()}</svg>`;
}
