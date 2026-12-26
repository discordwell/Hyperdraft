import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { breath, light as shines } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk } from "./strokes.ts";

// The cloakroom (2026-12-24, asked for so): dark coats from one end to the other, and one of them under the lamp. In No Hard
// Feelings it is a white one, and two shoes stand under it. In The Coat Rack it is a brown one that hangs on no hook at all;
// it stands as if somebody had it on, and out of its sleeve comes a black hand.

const { deep, light, signal } = ROOM_INKS.cloakroom;

/** The white coat's middle: beside the cage and short of the first figure, on a desk and on a phone; and its foot. */
const WHITE = { x: -290, foot: 640 } as const;
/** The rail the coats hang on, and the shelf over it. */
const RAIL = 216, SHELF = 144;
const CLOTH = [["#8a4a34", "#5c2c24"], ["#a87838", "#6c4824"], ["#4a5a70", "#2c3648"], ["#6c6a40", "#40402a"], ["#7c4458", "#4a2838"], ["#8c7a68", "#56483e"], ["#3f5a54", "#263a38"], ["#a4584a", "#66302c"]] as const;

/** A coat on its hanger, seen from the side one hangs them, about the hanger's middle: `w` wide, `h` long. */
const cut = (w: number, h: number, k: number): string => `M0 -2C${-w * 0.2} 2 ${-w * 0.42} 14 ${-w * 0.5} 34C${-w * 0.56} ${h * 0.4} ${-w * (0.5 + 0.05 * Math.sin(k))} ${h * 0.7} ${-w * 0.56} ${h}C${-w * 0.2} ${h + 14} ${w * 0.2} ${h - 8} ${w * 0.56} ${h + 6 * Math.sin(k * 2)}C${w * 0.5} ${h * 0.7} ${w * 0.56} ${h * 0.4} ${w * 0.5} 34C${w * 0.42} 14 ${w * 0.2} 2 0 -2Z`;
function hanging(b: Brush, pen: Pen, x: number, k: number, random: () => number): void {
  const w = 104 + random() * 34, h = 330 + random() * 120, [cloth, dark] = CLOTH[Math.floor(random() * CLOTH.length)]!;
  b.stroke("#c9a878", 4, [x, RAIL + 2], [x, RAIL + 22]);
  b.form("#0e080890", cut(w, h, k), x + 12, RAIL + 32, 1);
  b.form(b.across(x - w / 2, x + w / 2, dark, cloth, cloth, dark), cut(w, h, k), x, RAIL + 24, 1);
  // Its lapel, its sleeve down its side, two folds.
  b.stroke(dark, 5, [x + 4, RAIL + 24], [x - w * 0.12, RAIL + 90], [x + 3, RAIL + 150], [x + 2, RAIL + h - 4]);
  b.stroke(dark, 4, [x + w * 0.34, RAIL + 62], [x + w * 0.37, RAIL + h * 0.66], [x + w * 0.24, RAIL + h * 0.7]);
  b.stroke("#ffd9a824", 5, [x - w * 0.36, RAIL + 52], [x - w * 0.42, RAIL + h * 0.8]);
  pen.fillStyle = "#e0b870a0";
  pen.beginPath();
  for (let n = 0; n < 3; n++) { const y = RAIL + 164 + n * 48; pen.moveTo(x + 14, y); pen.arc(x + 10, y, 4, 0, Math.PI * 2); }
  pen.fill();
}

/** The white coat, about its hanger's middle: long, and rather full for a coat on a hanger. */
function white(b: Brush): void {
  const h = WHITE.foot - RAIL - 24, dark = "#b08a80", seam = "#c9a898";
  b.stroke("#f0c890", 5, [0, -22], [0, 0]);
  b.form(b.across(-104, 104, "#d2b8a8", "#fbf0e2", "#f7eada", "#c4a292"), `M0 -4C-24 -2 -58 8 -74 30C-88 90 -92 190 -90 ${h * 0.6}C-94 ${h * 0.8} -100 ${h * 0.94} -98 ${h}C-60 ${h + 10} -30 ${h - 4} 0 ${h + 2}C34 ${h + 8} 66 ${h - 4} 98 ${h}C100 ${h * 0.92} 92 ${h * 0.78} 92 ${h * 0.58}C92 186 88 92 74 30C58 8 24 -2 0 -4Z`, 0, 0, 1);
  // Its sleeves, and nothing at their ends.
  for (const s of [-1, 1]) {
    b.form(b.across(s * 60, s * 104, "#f4e2d4", "#d2b2a2"), `M${s * 66} 24C${s * 96} 60 ${s * 108} 150 ${s * 106} 246L${s * 72} 250C${s * 74} 180 ${s * 70} 110 ${s * 58} 66Z`, 0, 0, 1);
    b.stroke(dark, 3, [s * 58, 70], [s * 70, 130], [s * 72, 248]);
    b.oval(s * 89, 248, 17, 6, "#5c3a34");
  }
  // Its front, the lapels over a dark lining, two pockets low, one high with a pen in it.
  b.form("#4a2c2a", "M-22 -2C-14 10 14 10 22 -2L2 74Z", 0, 0, 1);
  b.form("#fff8ec", "M-22 -4C-44 12 -48 44 -40 64L-26 58L-24 74L2 116C2 80 -8 34 -22 -4ZM22 -4C44 12 48 44 40 64L26 58L24 74L2 116C4 80 10 34 22 -4Z", 0, 0, 1, [seam, 3]);
  b.stroke(dark, 4, [2, 116], [4, 220], [1, h]);
  for (const y of [146, 196, 246]) b.oval(-9, y, 5, 5, "#a37c70");
  for (const s of [-1, 1]) { b.round(s * 46 - 26, 232, 52, 62, 6, "#f3dfd0"); b.rect(s * 46 - 26, 232, 52, 5, dark); }
  b.round(26, 122, 40, 42, 5, "#f3dfd0"); b.rect(26, 122, 40, 4, dark); b.rect(38, 106, 6, 30, "#3f6a8c"); b.rect(50, 110, 5, 26, "#c9543a");
  for (const [x, w] of [[-58, 5], [-30, 4], [34, 4], [64, 6]] as const) b.form("#0000", `M${x} ${h * 0.72}Q${x * 1.1 - 4} ${h * 0.86} ${x * 1.16} ${h - 4}`, 0, 0, 1, [`${dark}90`, w]);
}
/** The coat that hangs on nothing, about the middle of its collar: brown, long, square in the shoulders, and full. */
function worn(b: Brush): void {
  const h = WHITE.foot - RAIL - 50, dark = "#5a2f1c", edge = "#ffd9a0";
  // The arm on our right is bent, its hand on the hip; the other hangs, and has a hand at its end.
  b.form(b.across(66, 128, "#a4643a", "#7c4426", "#5a2f1c"), "M62 28C94 34 112 70 124 116L132 158C134 168 130 176 122 180L76 208L60 182L98 156L74 104Z", 0, 0, 1);
  b.form(b.across(-104, 104, "#6c3a22", "#c07a48", "#a4643a", "#5a2f1c"), `M-20 4C-52 8 -84 16 -92 36C-90 96 -78 150 -72 ${h * 0.5}C-84 ${h * 0.74} -98 ${h * 0.92} -100 ${h}C-60 ${h + 12} -30 ${h - 2} 0 ${h + 4}C34 ${h + 10} 66 ${h - 2} 100 ${h}C96 ${h * 0.9} 84 ${h * 0.72} 72 ${h * 0.5}C78 150 90 96 92 36C84 16 52 8 20 4Z`, 0, 0, 1);
  b.form(b.across(-122, -62, "#7c4426", "#c88450", "#8c4e2c"), "M-66 22C-94 28 -106 52 -110 94C-116 150 -118 200 -116 240L-74 244C-72 190 -66 130 -60 82Z", 0, 0, 1);
  b.stroke(dark, 4, [-60, 84], [-70, 150], [-75, 242]);
  // The hand: as black as a hole, long in the fingers, with one line of light down it.
  b.form("#08070c", "M-110 238H-80C-76 254 -78 266 -80 278L-83 318C-84 326 -90 326 -91 318L-92 290L-95 326C-96 335 -103 335 -103 326L-103 290L-108 318C-110 326 -116 324 -115 316L-112 280L-122 298C-126 304 -132 300 -129 293L-114 262C-112 254 -112 248 -110 238Z", 0, 0, 1);
  b.stroke("#b9c8e6", 2.5, [-106, 246], [-109, 270], [-103, 286], [-99, 318]);
  b.stroke("#b9c8e670", 2, [-86, 250], [-87, 284], [-87, 312]);
  // Its collar stands up round nothing one can see; lapels, buttons done up wrong, a belt.
  b.form("#1a0d0c", "M-30 -10C-14 2 14 2 30 -10L24 40H-24Z", 0, 0, 1);
  b.form("#d0905a", "M-32 -20C-44 -4 -48 22 -40 46L-6 84C-10 50 -18 20 -26 -8ZM32 -20C44 -4 48 22 40 46L6 84C10 50 18 20 26 -8Z", 0, 0, 1, [dark, 3]);
  b.stroke(dark, 4, [4, 84], [6, 200], [2, h]);
  for (const y of [112, 156]) for (const x of [-20, 22]) { b.oval(x, y, 7, 7, dark); b.oval(x - 1.5, y - 2, 3, 3, edge); }
  b.form("#7c4426", `M-75 ${h * 0.46}C-30 ${h * 0.49} 30 ${h * 0.49} 75 ${h * 0.46}V${h * 0.52}C30 ${h * 0.55} -30 ${h * 0.55} -75 ${h * 0.52}Z`, 0, 0, 1);
  b.round(-20, h * 0.465, 38, 32, 4, "#e0b070"); b.round(-13, h * 0.465 + 7, 24, 18, 2, "#7c4426");
  for (const [x, w] of [[-52, 5], [-26, 4], [34, 4], [62, 5]] as const) b.form("#0000", `M${x} ${h * 0.6}Q${x * 1.1 - 4} ${h * 0.8} ${x * 1.24} ${h - 4}`, 0, 0, 1, [`${dark}a0`, w]);
}
/** The shoes under it, their toes to us: well kept, and their soles in line. */
function shoes(b: Brush): void {
  b.oval(WHITE.x, FLOOR + 1, 128, 9, "#0e0808c0");
  for (const s of [-1, 1]) {
    const x = WHITE.x + s * 46;
    b.rect(x - 17, WHITE.foot - 16, 34, 40, b.across(x - 17, x + 17, "#3a4a60", "#22303f"));
    b.form(b.shade(WHITE.foot + 10, FLOOR, "#d07a44", "#9a4a28", "#5a2a1a"), "M-22 -48C-10 -56 10 -56 22 -48C26 -34 40 -26 41 -10C42 -2 38 0 34 0H-34C-38 0 -42 -2 -41 -10C-40 -26 -26 -34 -22 -48Z", x + s * 6, FLOOR - 4, 1);
    b.form("#ffd9a8c0", "M-24 -20C-20 -30 -10 -34 0 -34C-8 -28 -16 -22 -18 -14Z", x + s * 6, FLOOR - 4, 1);
    b.stroke("#4a2016", 4, [x + s * 6 - 13, FLOOR - 44], [x + s * 6 + 13, FLOOR - 38]);
    b.stroke("#4a2016", 4, [x + s * 6 + 13, FLOOR - 46], [x + s * 6 - 13, FLOOR - 36]);
    b.rect(x + s * 6 - 40, FLOOR - 7, 80, 7, "#2a120e");
  }
}

/** The one under the lamp: what stands on the floor below it, and the coat, about the hanger's middle. */
type Lit = { readonly under: (b: Brush) => void; readonly coat: (b: Brush) => void };

const wall = ({ under }: Lit) => (pen: Pen): void => {
  const b = brush(pen, ROOM_INKS.cloakroom), random = randomSource(61);
  // Old paper in stripes, brown with years and pipes; a board along the foot.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#7c5248", "#8a5c50", "#5c3a34"));
  pen.fillStyle = "#a8706440";
  pen.beginPath();
  for (let x = -1920; x < 1920; x += 68) pen.rect(x, 0, 34, FLOOR);
  pen.fill();
  b.rect(-1920, 640, 3840, 68, b.shade(640, FLOOR, "#7a4c3c", "#3c241e"));
  // The shelf, hats and boxes on it, and the rail under it, from wall to wall.
  b.rect(-1920, SHELF, 3840, 18, b.shade(SHELF, SHELF + 18, "#d09a6a", "#6c4430"));
  b.rect(-1920, SHELF + 18, 3840, 30, "#1c0e0c70");
  for (let x = -1890; x < 1920; x += 92 + random() * 70) {
    const r = random();
    if (r < 0.62) { const c = CLOTH[Math.floor(random() * CLOTH.length)]!; b.oval(x + 34, SHELF - 4, 48, 8, c[1]); b.form(c[0], "M-30 0C-32 -34 -22 -46 0 -42C22 -46 32 -34 30 0Z", x + 34, SHELF - 4, 1); b.rect(x + 4, SHELF - 16, 60, 7, c[1]); }
    else if (r < 0.86) { b.rect(x, SHELF - 54, 84, 54, "#a07858"); b.rect(x - 4, SHELF - 58, 92, 16, "#c49a72"); }
  }
  for (let x = -1860; x < 1920; x += 330) b.shape("#5c3a2c", [x, SHELF + 18], [x + 16, SHELF + 18], [x + 16, RAIL + 8], [x, RAIL + 8]);
  b.rect(-1920, RAIL - 5, 3840, 11, b.shade(RAIL - 5, RAIL + 6, "#f0c890", "#7a5434"));
  // Coats, a little room left about the white one.
  let k = 0;
  for (let x = WHITE.x - 132; x > -1990; x -= 62 + random() * 26) hanging(b, pen, x, k++, random);
  for (let x = 1950; x > WHITE.x + 196; x -= 64 + random() * 26) hanging(b, pen, x, k++, random);
  hanging(b, pen, WHITE.x + 134, k++, random);
  dusk(pen, "28 16 16", { x: WHITE.x, y: 400, w: 330, h: 400 }, { top: 0.42, low: 0.42, side: 0.2, most: 0.88 });
  b.glow(WHITE.x, 380, 420, 420, `${signal}40`);
  // A little brass lamp on the shelf's edge, turned down on it.
  b.stroke("#e0b070", 6, [WHITE.x, SHELF + 2], [WHITE.x, SHELF + 12]);
  b.form(b.shade(SHELF + 6, SHELF + 42, "#ffe6b0", "#b07a40"), "M-88 34C-84 8 -70 0 0 0C70 0 84 8 88 34Z", WHITE.x, SHELF + 6, 1);
  b.oval(WHITE.x, SHELF + 40, 86, 7, "#fffbe8");
  b.shape(b.shade(SHELF + 40, FLOOR, `${light}58`, `${light}14`), [WHITE.x - 86, SHELF + 40], [WHITE.x + 86, SHELF + 40], [WHITE.x + 210, FLOOR], [WHITE.x - 210, FLOOR]);
  b.rect(-1920, 630, 3840, 78, b.shade(630, FLOOR, `${deep}00`, `${deep}50`));
  under(b);
};

const room = (lit: Lit): Room => ({
  wall: wall(lit),
  tints: { board: "#8a5a40", gap: "#170c0a", lamp: "#ffd49a" },
  // Long boards, the lamp on them before the shoes.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float lane = floor(pos.y*1.55), at = pos.x*.21 + fract(lane*.41)*3.;
    float seam = min(line(fract(pos.y*1.55)-.5,.02) + line(fract(at)-.5,.0035), 1.), own = fract(sin(dot(vec2(floor(at+.5),lane),vec2(12.99,78.2)))*437.5);
    vec3 color = mix(board*(.72+.5*own), gap, .8*seam) * (.07 + .13*near);
    color *= .93 + .1*sin(pos.x*7.+own*9.+sin(pos.y*3.)*2.);
    float over = length(vec2(pos.x + ${(-WHITE.x / 100).toFixed(2)}, (pos.y + 5.2)*1.35));
    color += lamp * .13 * exp(-over*over*.13) * (1.-.6*seam);
    color += shine(pos, vec2(.02,.08)) * .06;
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    { w: 700, h: 700, at: [WHITE.x, 400], color: light, lit: true, does: shines({ seen: 0.08, by: 0.01, every: 5.3 }) },
    // It is a little fuller, and a little less.
    { w: 280, h: WHITE.foot - RAIL + 30, at: [WHITE.x, RAIL + 24], hold: [140, 26], does: breath({ wide: 0.022, every: 4.4 }), paint(pen) { pen.translate(140, 26); lit.coat(brush(pen, ROOM_INKS.cloakroom)); } },
  ],
});

export const cloakroom = room({ under: shoes, coat: white });
export const coat_rack = room({ under: (b) => b.oval(WHITE.x, FLOOR + 1, 128, 9, "#0e0808c0"), coat: worn });
