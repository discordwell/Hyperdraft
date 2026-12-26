import { ROOM_INKS, brush, randomSource, type Brush, type Paint, type Pen } from "../brush.ts";
import { light as shines, swing } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk, placed } from "./strokes.ts";

// The Runaway (2026-12-24, asked for so): the iron stair between the floors of the block. Bed sheets are knotted into a rope
// and tied to the landing's rail under the only lamp, one of the knots an orange overall; it swings a little yet.
// It is the first room of all (asked for, 2026-12-23): the open cage, its money, who runs and the first hand are the lightest
// things in it, and the sheets come second. So its lamp is a cold and a low one, and the overall the one warm thing here.

const { deep, light, signal } = ROOM_INKS.stair;

/** The landing, and the lamp over it. */
const LAND = { x0: -960, x1: -196, y: 412 } as const, LAMP = { x: -500, y: 104 } as const;
/** The rail over the landing's edge, where the sheets are tied; and how long they are, down to the floor. */
const RAIL = LAND.y - 176, TIED = { x: -492, y: RAIL } as const, LONG = FLOOR - RAIL;
/** A flight's steps: how far across and up each is. */
const STEP = { w: 62, h: 39 } as const;

/** A flight from its foot (or its top) at `x`, `y`, `n` steps, going `to` right (1) or left (-1) and `up` or down; its rail with it. */
function flight(b: Brush, x: number, y: number, n: number, to: 1 | -1, up: 1 | -1, iron: Paint, edge: Paint): void {
  const at = (k: number): readonly [number, number] => [x + to * k * STEP.w, y - up * k * STEP.h];
  const [ex, ey] = at(n);
  // Its two strings, the treads between them, and light on each tread's nose.
  b.shape(iron, [x, y - 8], [ex, ey - 8], [ex, ey + 40], [x, y + 40]);
  for (let k = 0; k <= n; k++) { const [sx, sy] = at(k); b.rect(sx - 38, sy - 8, 76, 9, iron); b.rect(sx - 38, sy - 9, 76, 3, edge); }
  for (let k = 0; k <= n; k += 1) { const [sx, sy] = at(k); b.rect(sx - 3, sy - 150, 6, 146, iron); }
  b.stroke(iron, 16, [x, y - 152], [ex, ey - 152]);
  b.stroke(edge, 4, [x, y - 158], [ex, ey - 158]);
}

/** A sheet from one knot to the next, about its upper end, twisted: `full` to each side between them. `ends`: it is the last one, and its end falls open. */
function sheet(b: Brush, tall: number, full: number, cloth: readonly [light: string, mid: string, dark: string], ends = false): void {
  const w = full, out = ends
    ? `M-12 -4C${-w} 12 ${-w - 3} 34 ${-w + 2} ${tall * 0.5}C${-w - 8} ${tall * 0.72} ${-w - 22} ${tall * 0.9} ${-w - 34} ${tall}L${-w + 6} ${tall - 7}L2 ${tall + 2}L${w - 4} ${tall - 8}L${w + 30} ${tall - 1}C${w + 16} ${tall * 0.86} ${w + 6} ${tall * 0.7} ${w - 1} ${tall * 0.5}C${w + 4} 34 ${w} 12 12 -4Z`
    : `M-12 -4C${-w} 10 ${-w - 4} ${tall * 0.26} ${-w + 1} ${tall * 0.5}C${-w - 3} ${tall * 0.74} ${-w + 2} ${tall - 10} -11 ${tall + 3}H12C${w} ${tall - 12} ${w + 4} ${tall * 0.74} ${w - 1} ${tall * 0.5}C${w + 4} ${tall * 0.26} ${w - 2} 10 12 -4Z`;
  b.within(new Path2D(out), () => {
    b.rect(-90, -10, 180, tall + 20, b.across(-w, w, cloth[1], cloth[0], cloth[1], cloth[2]));
    // Its folds go round it, each with the shade under it.
    for (let y = -40; y < tall + 10; y += 27) {
      const fall = ends && y > tall * 0.45 ? 30 : 0;
      b.form("#0000", `M${-w - 8} ${y}C${-w * 0.4} ${y + 16} ${w * 0.4} ${y + 24 + fall} ${w + 8} ${y + 46 + fall}`, 0, 5, 1, [`${cloth[2]}66`, 10]);
      b.form("#0000", `M${-w - 8} ${y}C${-w * 0.4} ${y + 16} ${w * 0.4} ${y + 24 + fall} ${w + 8} ${y + 46 + fall}`, 0, 0, 1, [cloth[2], 2.6]);
    }
  });
}
/** A knot of two ends, about its middle: each end's corner stands out of it, and one is drawn over the other. */
function knot(b: Brush, over: readonly [light: string, mid: string, dark: string], under: readonly [light: string, mid: string, dark: string], lean: 1 | -1): void {
  const ear = (side: number, c: readonly [string, string, string], down: number): void => {
    b.form(b.across(side * 12, side * 62, c[1], c[0]), `M${side * 8} -7C${side * 26} ${-20 + down} ${side * 46} ${-16 + down * 1.6} ${side * 62} ${-20 + down * 2.4}C${side * 58} ${4 + down * 2} ${side * 48} ${20 + down * 1.7} ${side * 34} ${22 + down}C${side * 26} ${16 + down * 0.6} ${side * 18} 10 ${side * 8} 9Z`, 0, 0, 1);
    b.stroke(c[2], 3, [side * 16, 0], [side * 34, 1 + down], [side * 50, down * 1.8]);
  };
  ear(-lean, under, 12);
  ear(lean, over, 5);
  b.form(b.shade(-18, 20, under[0], under[1], under[2]), "M-22 -8C-20 -20 18 -22 23 -8C27 4 24 18 14 21C2 25 -16 24 -22 15C-27 6 -25 -1 -22 -8Z", 0, 0, 1);
  b.form(b.shade(-20, 18, over[0], over[1], over[2]), `M${-lean * 24} -13C${-lean * 10} -23 ${lean * 6} -20 ${lean * 26} 3C${lean * 25} 14 ${lean * 17} 20 ${lean * 10} 19C${lean * 2} 4 ${-lean * 12} -2 ${-lean * 25} 2Z`, 0, 0, 1);
  b.stroke(over[2], 2.5, [-lean * 22, 3], [-lean * 6, 3], [lean * 9, 20]);
}

const WHITE = ["#f1eefc", "#c3bbe4", "#7268a4"] as const, TICKING = ["#dcd9f6", "#a7a1d6", "#5d5594"] as const, ORANGE = ["#ffab5c", "#ee7527", "#8f3a20"] as const;

/** The overall, upside down about the knot one of its legs is tied into; the other leg has flopped over and one sleeve hangs loose, and the next sheet is tied to the other sleeve. */
function overall(b: Brush): void {
  const seam = "#9c401e", dark = "#7c321d";
  // The loose sleeve behind, and its cuff.
  b.form(b.shade(150, 246, "#d9641f", "#b04a1e"), "M-34 158C-56 166 -66 186 -66 206L-70 240L-42 244C-42 222 -34 206 -20 196Z", 0, 0, 1);
  b.form(dark, "M-71 236L-41 240L-42 251L-73 247Z", 0, 0, 1);
  // The tied leg, long and narrow, down to the seat; the waist, and the body to its shoulders.
  b.form(b.across(-46, 50, "#ffa655", "#f07a2b", "#b94f20"), "M-11 -2C-16 22 -26 52 -30 82C-38 98 -40 114 -34 130C-40 146 -44 164 -40 182C-30 196 -18 200 -12 198H16C30 196 40 188 44 176C46 160 42 144 36 130C46 112 46 94 38 84C30 78 22 76 18 74C16 50 14 24 11 -2Z", 0, 0, 1);
  b.stroke(seam, 3, [-3, 6], [-8, 40], [-14, 74]);
  b.stroke(seam, 3, [5, 10], [6, 36]);
  b.stroke(seam, 3, [18, 74], [8, 88], [-4, 96]);
  // The waist is gathered; its front with the buttons, and a pocket with its flap.
  b.form(dark, "M-36 126C-12 134 14 134 37 126L37 135C14 142 -12 142 -36 135Z", 0, 0, 1);
  for (const x of [-26, -14, 12, 25]) b.stroke(seam, 2.5, [x, 142], [x * 1.1, 153]);
  b.stroke(seam, 3.5, [0, 140], [2, 196]);
  for (const y of [152, 167, 182]) b.oval(-6, y, 3.6, 3.6, "#ffe2b8");
  b.form(seam, "M13 158L35 155L36 163L14 166Z", 0, 0, 1);
  // The collar, open and hanging, with the dark in it.
  b.form("#5c2417", "M-20 194C-8 190 12 190 24 194C14 202 -10 202 -20 194Z", 0, 0, 1);
  b.form("#ff9a48", "M-25 188C-20 198 -8 202 -1 197L-9 214C-21 212 -29 202 -25 188ZM29 188C24 198 12 202 3 197L11 214C23 212 32 202 29 188Z", 0, 0, 1);
  // The other leg, bent over its own knee and hanging, with its cuff.
  b.form(b.shade(66, 182, "#ffa04c", "#ee7527", "#cf5f22"), "M10 100C14 70 40 52 64 62C84 72 88 96 86 122L90 172L56 176C56 150 54 128 46 112C36 116 20 114 10 100Z", 0, 0, 1);
  b.form(dark, "M55 168L91 164L92 176L56 180Z", 0, 0, 1);
  b.stroke(seam, 3, [48, 74], [60, 90], [62, 112]);
  // The sleeve that is tied, from the shoulder down into the next knot.
  b.form(b.across(8, 50, "#f58a38", "#c25522"), "M42 168C58 184 52 206 38 218C28 226 24 232 23 240H4C6 226 12 214 20 206C26 200 28 192 26 184Z", 0, 0, 1);
  b.stroke(seam, 3, [40, 184], [38, 200], [22, 218]);
}

/** The whole rope, about the rail it is tied to: how far down its knots are. */
const KNOTS = [132, 344] as const;
function rope(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.stair);
  placed(pen, 12, KNOTS[1], 0, 1, () => sheet(b, LONG - KNOTS[1], 23, TICKING, true));
  placed(pen, 0, 0, 0, 1, () => sheet(b, KNOTS[0], 25, WHITE));
  placed(pen, 0, KNOTS[0], 0, 0.89, () => overall(b));
  placed(pen, 0, KNOTS[0], 0, 1, () => knot(b, WHITE, ORANGE, 1));
  placed(pen, 12, KNOTS[1], 0, 1, () => knot(b, TICKING, ORANGE, -1));
  // Twice round the rail, and a knot under it.
  for (const x of [-20, 6]) b.form(b.across(x - 4, x + 26, "#ffffff", "#d3cdef", "#887eba"), `M${x} -13C${x + 4} -19 ${x + 18} -19 ${x + 22} -13L${x + 20} 16H${x + 3}Z`, 0, 0, 1);
  placed(pen, 1, 17, 0, 1, () => knot(b, WHITE, TICKING, -1));
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.stair), random = randomSource(23);
  // The shaft: painted brick, two storeys of it, a dado as high as a shoulder.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#4a3f78", "#5a4c86", "#3a3064"));
  pen.fillStyle = "#2b225266";
  for (let row = 0, y = 0; y < FLOOR; row++, y += 30) { pen.fillRect(-1920, y, 3840, 2); for (let x = -1920 + (row % 2) * 44; x < 1920; x += 88) if (row % 2 === 0 || random() > 0.4) pen.fillRect(x, y, 2, 30); }
  // The floor above: its slab, and the hole the stair goes up through.
  b.rect(-1920, 0, 760, 40, "#1c1638");
  b.rect(-1920, 40, 760, 8, "#7a6cab");
  b.rect(620, 0, 1300, 40, "#1c1638");
  b.rect(620, 40, 1300, 8, "#7a6cab");
  // A tall window on the stair, night behind it.
  for (const x of [330, 1180]) { b.rect(x - 8, 92, 226, 330, "#241c46"); b.rect(x, 100, 210, 314, b.shade(100, 414, "#1b2350", "#2c3a72")); for (let k = 1; k < 3; k++) b.rect(x + k * 70 - 4, 100, 8, 314, "#241c46"); for (const y of [204, 308]) b.rect(x, y, 210, 8, "#241c46"); b.rect(x - 18, 418, 246, 14, "#6d60a0"); }
  // The flight behind, from the landing up and away to the left.
  flight(b, LAND.x0 + 10, LAND.y, 14, -1, 1, "#33285e", b.across(LAND.x0 - 500, LAND.x0, "#8577b8", "#8f86c6"));
  dusk(pen, "20 14 40", { x: LAMP.x, y: 290, w: 470, h: 340 }, { top: 0.36, low: 0.4, side: 0.26, most: 0.86 });
  b.glow(LAMP.x, LAMP.y + 60, 620, 480, `${signal}48`);
  // The landing on its two posts, dark under it, and the flight down to the floor on the right.
  b.rect(LAND.x0 + 30, LAND.y + 30, LAND.x1 - LAND.x0 - 60, FLOOR - LAND.y - 30, b.shade(LAND.y, FLOOR, "#0e0a20e8", "#171130a0"));
  for (const x of [LAND.x0 + 24, LAND.x1 - 50]) b.rect(x, LAND.y + 20, 26, FLOOR - LAND.y - 20, b.across(x, x + 26, "#5b4d8c", "#2a2150", "#17112e"));
  for (const s of [0, 1]) b.stroke("#2a2150", 10, [LAND.x0 + 40 + s * (LAND.x1 - LAND.x0 - 80), LAND.y + 40], [LAND.x0 + 170 + s * (LAND.x1 - LAND.x0 - 340), FLOOR]);
  flight(b, LAND.x1 - 6, LAND.y, 7, 1, -1, b.across(LAND.x1, LAND.x1 + 460, "#4b3866", "#2a2050"), b.across(LAND.x1, LAND.x1 + 460, "#9188c8", "#5f5494"));
  b.rect(LAND.x0, LAND.y, LAND.x1 - LAND.x0, 34, b.shade(LAND.y, LAND.y + 34, "#7a6fae", "#3a2d62", "#1a1334"));
  b.rect(LAND.x0, LAND.y - 3, LAND.x1 - LAND.x0, 6, "#a59ce0");
  for (let x = LAND.x0 + 20; x < LAND.x1; x += 52) b.rect(x, LAND.y + 10, 30, 6, "#120d27");
  // Its rail, with the light behind it.
  for (let x = LAND.x0; x <= LAND.x1; x += 47.75) b.rect(x - 4, RAIL, 8, LAND.y - RAIL, b.across(x - 4, x + 4, "#8a80c0", "#40345e"));
  b.rect(LAND.x0 - 8, RAIL - 10, LAND.x1 - LAND.x0 + 16, 18, b.shade(RAIL - 10, RAIL + 8, "#aba3e2", "#6a5f9c", "#352a54"));
  // The lamp: a plain enamel shade on a rod.
  b.rect(LAMP.x - 4, 0, 8, LAMP.y - 60, "#191230");
  b.form(b.shade(-66, 8, "#6d5aa0", "#2d2352"), "M-20 -66H20L30 -44C84 -34 112 -14 118 8H-118C-112 -14 -84 -34 -30 -44Z", LAMP.x, LAMP.y, 1);
  b.oval(LAMP.x, LAMP.y + 8, 118, 13, "#a39ad8");
  b.oval(LAMP.x, LAMP.y + 14, 34, 20, "#cfc9f6");
  b.shape(b.shade(LAMP.y + 8, LAND.y, `${light}50`, `${light}08`), [LAMP.x - 116, LAMP.y + 8], [LAMP.x + 116, LAMP.y + 8], [LAMP.x + 330, LAND.y], [LAMP.x - 330, LAND.y]);
  b.rect(-1920, 610, 3840, 110, b.shade(610, FLOOR, `${deep}00`, `${deep}98`));
}

/** How the rope hangs: its shadow on the wall goes with it. */
const SWINGS = swing({ by: 0.035, every: 5.6 });
const ROPE = { w: 240, h: LONG + 40, hold: [120, 34], does: SWINGS } as const;

export const stair: Room = {
  wall,
  tints: { tile: "#6a5c98", joint: "#120d24", lamp: "#a297ee" },
  // Worn tiles in a chequer; the lamp lies on them before the landing.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(1.5,1.2), w = abs(fract(at*.5)*2.-1.)-.5, s = clamp(w/(fwidth(at)*1.2+.001),-1.,1.);
    vec3 color = mix(joint*1.6, tile, .5+.32*s.x*s.y) * (.07 + .13*near);
    color *= .92 + .14*sin(pos.x*1.6+sin(pos.y*2.1))*sin(pos.y*1.8);
    float over = length(vec2(pos.x + 4.9, (pos.y+5.2)*1.5));
    color += lamp * .2*exp(-over*over*.16);
    color += shine(pos, vec2(.008,.05)) * (.1 + .12*near);
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    { w: 840, h: 720, at: [LAMP.x, LAMP.y + 100], color: light, lit: true, does: shines({ seen: 0.12, by: 0.015, every: 4.3 }) },
    { ...ROPE, at: [TIED.x + 30, TIED.y + 16], paint(pen) { pen.translate(ROPE.hold[0], ROPE.hold[1]); const b = brush(pen, ROOM_INKS.stair); b.form("#0a08184d", `M-14 0C-42 30 -36 90 -14 ${KNOTS[0]}L-34 205C-44 230 -44 260 -44 290C-66 310 -70 330 -72 362H-42L-14 ${KNOTS[1]}C-24 400 -20 440 -6 ${LONG - 10}H34C46 440 46 400 26 ${KNOTS[1]}L46 296H90L86 236C86 200 60 170 40 180L14 ${KNOTS[0]}C40 80 38 30 14 0Z`, 0, 0, 1); } },
    { ...ROPE, at: [TIED.x, TIED.y], paint(pen) { pen.translate(ROPE.hold[0], ROPE.hold[1]); rope(pen); } },
  ],
};
