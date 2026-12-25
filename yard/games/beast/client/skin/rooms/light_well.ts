import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines, swing } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk } from "./strokes.ts";

// D Block (2026-12-24, asked for so): the well in the middle of the block, floor over floor of cells about it, and down
// through all of it hang the great lamps. The last one is still on and swings, over three cells whose doors stand open.

const { deep, light, signal } = ROOM_INKS.light_well;

/** The lamp that burns, high in the middle (asked for, 2026-12-23: not behind the cage again), and over every head and number: where it hangs still, how wide its shade is; its chain goes up to what is over the picture. */
const LAMP = { x: 40, y: 196, r: 164, up: 900 } as const, HANGS = { by: 0.045, every: 5 } as const;
/** The galleries, from the top down: where each one's floor is, and how tall a cell's door on it. The lowest is ours. */
const GALLERIES = [[96, 78], [246, 108], [438, 154]] as const;
/** How far apart a gallery's doors are, and how wide each, by how tall they are. */
const every = (tall: number): number => tall * 1.42, wide = (tall: number): number => tall * 0.56;

/** A shade as wide as a cart, about the middle of its mouth. `out`: it is not on. */
function shade(b: Brush, out: boolean): void {
  const r = LAMP.r;
  b.rect(-13, -196, 26, 60, out ? "#16204a" : "#243166");
  b.form(b.shade(-150, 0, out ? "#2b3a74" : "#5064ac", out ? "#1a2450" : "#283672"), `M-34 -150H34L52 -112C150 -86 ${r - 8} -44 ${r} 0H-${r}C-${r - 8} -44 -150 -86 -52 -112Z`, 0, 0, 1);
  b.stroke(out ? "#5a70bc" : "#ffd98a", 5, [-150, -34], [-112, -72], [-54, -104]);
  b.oval(0, 0, r, out ? 20 : 22, out ? "#080d24" : "#ffeb9c");
  if (out) { b.oval(0, 6, 46, 24, "#33438a"); b.oval(-12, 2, 14, 6, "#6f86d2"); } else b.oval(0, 8, r * 0.66, 40, "#fffbe2");
}

/** The three cells that stand open under the lamp: each its doorway, its door swung out to the left of it, and the walk's rail before it. */
function open(b: Brush): void {
  const [y, tall] = GALLERIES[2], w = wide(tall), top = y - tall;
  for (const n of [-1, 0, 1]) {
    const x = LAMP.x + n * every(tall), left = x - w / 2, out = left - 0.62 * w, up = 11;
    b.rect(left - 7, top - 9, w + 14, tall + 9, b.shade(top, y, "#ffdf92", "#b07a3c"));
    b.rect(left, top, w, tall, b.shade(top, y, "#0b0a1c", "#20142a", "#4e3026"));
    // What the lamp reaches of the cell: its floor, and the end of a bed with the blanket thrown off.
    b.shape("#c98e4a", [left, y], [x + w / 2, y], [x + w / 2, y - 12], [left, y - 26]);
    b.shape("#6f4a34", [x - 6, y - 58], [x + w / 2, y - 62], [x + w / 2, y - 30], [x - 6, y - 24]);
    b.shape("#d9b27c", [x - 10, y - 66], [x + w / 2, y - 72], [x + w / 2, y - 56], [x - 10, y - 50]);
    // The door, edge to us: its window's bars, its hatch, its bolt out.
    b.shape(b.across(out, left, "#fff0bc", "#e2ad5a"), [left, top], [out, top - up], [out, y + up], [left, y]);
    b.shape("#3a2436", [left - 9, top + 24], [out + 12, top + 18], [out + 12, top + 66], [left - 9, top + 64]);
    for (const k of [0.36, 0.64]) b.rect(out + (left - out) * k - 2, top + 17, 5, 50, "#ffe6a8");
    b.shape("#a8743c", [left - 12, y - 58], [out + 13, y - 60], [out + 13, y - 42], [left - 12, y - 42]);
    b.shape("#fff6d4", [out - 11, y - 76], [out + 6, y - 76], [out + 6, y - 67], [out - 11, y - 67]);
  }
  const rail = 50, from = LAMP.x - every(tall) * 1.62, to = LAMP.x + every(tall) * 1.4;
  for (const [at, thick] of [[rail, 6], [rail / 2, 3]] as const) b.rect(from, y - at, to - from, thick, b.across(from, to, "#7f95dc00", "#ffe3a4", "#ffe3a4", "#7f95dc00"));
  for (let x = -1910 + 26; x < to; x += 60) if (x > from) b.rect(x, y - rail, 5, rail, "#e0b06a");
  b.rect(from, y, to - from, 7, b.across(from, to, "#a4b8f400", "#fff0c4", "#fff0c4", "#a4b8f400"));
}

/** What the lamp and its chain are, for the ones that hang still. */
function hung(b: Brush, pen: Pen, x: number, y: number, size: number, lean: number): void {
  b.rect(x - 4 * size, 0, 8 * size, y - 180 * size, "#1c2858");
  pen.save();
  pen.translate(x, y);
  pen.rotate(lean);
  pen.scale(size, size);
  shade(b, true);
  pen.restore();
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.light_well), random = randomSource(37);
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#32438c", "#3b4e98", "#24306a"));
  // Each floor of it: the wall, its cells' doors, the walk before them, the rail. Smaller the higher.
  for (const [n, [y, tall]] of GALLERIES.entries()) {
    const top = n === 0 ? 0 : GALLERIES[n - 1]![0] + 22, w = wide(tall), slab = 14 + n * 6, rail = 26 + n * 12;
    b.rect(-1920, top, 3840, 26 + n * 10, b.shade(top, top + 26 + n * 10, "#0b1230", "#0b123000"));
    pen.fillStyle = b.shade(y - tall, y, "#141d48", "#1d2a60");
    pen.beginPath();
    const doors: number[] = [];
    for (let x = LAMP.x - every(tall) * 20; x < 1960; x += every(tall)) if (x > -1960) doors.push(x);
    for (const x of doors) pen.rect(x - w / 2, y - tall, w, tall);
    pen.fill();
    // A bar of each door's window catches the light; over each a number's plate.
    pen.fillStyle = "#6f86d2";
    pen.beginPath();
    for (const x of doors) { for (let k = 0; k < 4; k++) pen.rect(x - w * 0.3 + k * w * 0.18, y - tall * 0.86, w * 0.06, tall * 0.26); pen.rect(x - w / 2 - 3, y - tall, 3, tall); }
    pen.fill();
    b.rect(-1920, y, 3840, slab, b.shade(y, y + slab, "#a4b8f4", "#4a5eac", "#1a2558"));
    b.rect(-1920, y + slab, 3840, 10 + n * 5, "#0b1230a0");
    pen.fillStyle = "#7f95dc";
    pen.beginPath();
    pen.rect(-1920, y - rail, 3840, 4 + n);
    pen.rect(-1920, y - rail * 0.5, 3840, 2 + n * 0.5);
    for (let x = -1910 + n * 13; x < 1920; x += 34 + n * 13) pen.rect(x, y - rail, 3 + n, rail);
    pen.fill();
  }
  // Ours: the great posts that carry all of it, and the dark of the cells between them.
  b.rect(-1920, 478, 3840, FLOOR - 478, b.shade(478, FLOOR, "#141d48", "#1d2a60"));
  for (let x = LAMP.x - 1488; x < 1960; x += 372) { b.rect(x - 34, 464, 68, FLOOR - 464, b.across(x - 34, x + 34, "#5a70bc", "#8ea4e6", "#33438a", "#1a2558")); b.rect(x - 46, 464, 92, 20, "#7f95dc"); b.rect(x - 44, FLOOR - 22, 88, 22, "#4a5eac"); }
  pen.fillStyle = "#3b4e98";
  pen.beginPath();
  for (let x = LAMP.x - 1488; x < 1960; x += 372) for (let k = 0; k < 9; k++) pen.rect(x + 62 + k * 31, 508, 9, FLOOR - 508);
  pen.fill();
  for (let k = 0; k < 40; k++) b.rect(-1920 + random() * 3840, 24 + random() * 420, 3, 3, "#a4b8f470");
  // Its light is yellow on the blue, to the galleries' ends: the Catcher's stair and the showers are lit cold (2026-12-23).
  const warm = pen.createRadialGradient(LAMP.x, 210, 40, LAMP.x, 210, 640);
  for (const [at, a] of [[0, 0.82], [0.45, 0.6], [1, 0]] as const) warm.addColorStop(at, `rgb(190 122 40 / ${a})`);
  b.rect(LAMP.x - 640, 0, 1280, FLOOR, warm);
  dusk(pen, "12 17 48", { x: LAMP.x, y: 220, w: 620, h: 230 }, { top: 0.34, low: 0.48, side: 0.2, most: 0.88 });
  open(b);
  // The ones that are out, dark in the dark.
  hung(b, pen, 760, 236, 0.86, 0.05);
  hung(b, pen, 1430, 292, 0.8, -0.16);
  hung(b, pen, -690, 284, 0.84, 0.1);
  b.glow(LAMP.x, LAMP.y + 20, 640, 330, `${signal}58`);
  b.rect(-1920, 610, 3840, 110, b.shade(610, FLOOR, `${deep}00`, `${deep}98`));
}

export const light_well: Room = {
  wall,
  tints: { stone: "#4a5eac", joint: "#0b1230", lamp: "#ffd878" },
  // Big old flags. The lamp's round of light goes to and fro over them as it swings.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float row = floor(pos.y/1.3);
    vec2 at = vec2(pos.x/2.1 + .5*mod(row,2.), pos.y/1.3);
    float seam = min(line(fract(at.x)-.5,.008) + line(fract(at.y)-.5,.012), 1.);
    float own = fract(sin(dot(vec2(floor(at.x+.5),floor(at.y+.5)),vec2(12.99,78.2)))*437.5);
    vec3 color = mix(stone*(.8+.3*own), joint, .7*seam) * (.07 + .14*near);
    float swing = -sin(clock*${(TAU / HANGS.every).toFixed(4)})*${(HANGS.by * LAMP.up / 100).toFixed(3)};
    vec2 off = vec2(pos.x - .4 - swing*1.5, (pos.y + 4.3)*1.75);
    float d = length(off);
    color += lamp * (.2*(1. - smoothstep(2.1,2.9,d)) + .07*exp(-d*d*.05)) * (1.-.5*seam);
    color += shine(pos, vec2(.01,.06)) * .1;
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    // All of it about where its chain is fast, far over the picture.
    {
      w: 780, h: 380, at: [LAMP.x, LAMP.y - LAMP.up], hold: [390, -LAMP.up], fine: 0.32, lit: true, does: swing({ ...HANGS, seen: 0.7 }),
      paint(pen) {
        const g = pen.createLinearGradient(0, 0, 0, 380);
        for (const [at, a] of [[0, 0.4], [0.4, 0.14], [1, 0]] as const) g.addColorStop(at, `rgb(255 205 96 / ${a})`);
        pen.fillStyle = g;
        pen.beginPath();
        for (const [x, y] of [[256, 0], [524, 0], [768, 380], [12, 380]] as const) pen.lineTo(x, y);
        pen.fill();
      },
    },
    {
      w: 400, h: 300, at: [LAMP.x, LAMP.y - LAMP.up], hold: [200, 226 - LAMP.up], does: swing(HANGS),
      paint(pen) { pen.translate(200, 226); const b = brush(pen, ROOM_INKS.light_well); b.rect(-5, -226, 10, 60, "#7f95dc"); for (let k = 0; k < 4; k++) b.oval(0, -216 + k * 16, 8, 9, k % 2 === 0 ? "#a4b8f4" : "#33438a"); shade(b, false); },
    },
    { w: 900, h: 700, at: [LAMP.x, LAMP.y - LAMP.up], hold: [450, 330 - LAMP.up], color: light, lit: true, does: swing({ ...HANGS, seen: 0.2 }) },
  ],
};
