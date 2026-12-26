import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { creep, light as shines } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk, placed } from "./strokes.ts";

// The Filing Room (2026-12-24): drawers from the floor to the ceiling, wall to wall. One is out, with the lamp on it, and every file
// in it has gone white, tabs and all. A sheet stands up out of the middle: what is written on it goes, and is written again.
// Another drawer opens by a hand's breadth now and then, and shuts.

const { deep, light, signal } = ROOM_INKS.filing;

/** A drawer's front, and the lines they stand in; the one that is out, by the middle of its front's top edge. */
const DRAWER = { w: 148, h: 88 } as const, OUT = { x: 884, y: 402 } as const;
/** The one that opens a little: its place in the lines. */
const PEEPS = { col: 9, row: 2 } as const;
const colAt = (col: number): number => -1924 + col * DRAWER.w, rowAt = (row: number): number => 4 + row * DRAWER.h;

/** A front: its face, a card in its holder, a pull under it. */
function front(b: Brush, x: number, y: number, w: number, h: number, card: string): void {
  b.round(x, y, w, h, 5, "#0b1a28");
  b.round(x + 3, y + 3, w - 6, h - 7, 4, b.shade(y, y + h, "#6f9cb8", "#4a7898", "#335a78"));
  b.rect(x + 8, y + 5, w - 16, 2, "#c4e4f470");
  b.round(x + w * 0.3, y + h * 0.2, w * 0.4, h * 0.22, 3, "#0b1a28");
  b.rect(x + w * 0.3 + 3, y + h * 0.2 + 3, w * 0.4 - 6, h * 0.22 - 6, card);
  b.round(x + w * 0.36, y + h * 0.6, w * 0.28, h * 0.16, 6, "#0b1a28");
  b.round(x + w * 0.36 + 2, y + h * 0.6, w * 0.28 - 4, h * 0.1, 5, "#c8d8e0");
}

/** The sheet that stands up out of the files: its left edge and its top from the drawer's, and its size. */
const SHEET = { x: -46, y: -190, w: 104, h: 132 } as const;

/** The one that is out: its sides, going back into the wall; its files, one before the other, and not a word on any of them. */
function drawer(b: Brush): void {
  const { x, y } = OUT, back = y - 104, half = 158, far = 84;
  // The hole it came out of, and its floor.
  b.rect(x - far - 6, back - 74, far * 2 + 12, 98, "#050d16");
  b.shape("#0b1a28", [x - far - 6, back - 6], [x + far + 6, back - 6], [x + half + 6, y + 4], [x - half - 6, y + 4]);
  b.shape(b.across(x - half, x + half, "#3f6a88", "#28495f"), [x - far, back], [x + far, back], [x + half, y], [x - half, y]);
  // The files from the back to the front, each a little wider than the last, its tab one place on.
  for (let k = 0; k < 9; k++) {
    const t = k / 8, at = back + 14 + (y - back - 10) * t, w = far - 6 + (half - 20 - far) * t, tab = x - w + 10 + ((k * 3) % 5) * (w * 0.36), high = 44 + 12 * t;
    b.shape("#0b1a28", [x - w - 4, at + 4], [x - w - 2, at - high - 4], [x + w + 2, at - high - 4], [x + w + 4, at + 4]);
    b.shape("#0b1a28", [tab - 4, at - high], [tab + 2, at - high - 21], [tab + w * 0.34 + 2, at - high - 21], [tab + w * 0.34 + 8, at - high]);
    b.shape(b.shade(at - high, at, "#ffffff", "#cdd6de"), [x - w, at + 3], [x - w + 1, at - high], [x + w - 1, at - high], [x + w, at + 3]);
    b.shape("#fbfdff", [tab, at - high + 1], [tab + 5, at - high - 17], [tab + w * 0.34 - 2, at - high - 17], [tab + w * 0.34 + 4, at - high + 1]);
    if (k === 4) { b.shape("#0b1a28", [x + SHEET.x - 5, at - 8], [x + SHEET.x - 1, y + SHEET.y - 5], [x + SHEET.x + SHEET.w + 7, y + SHEET.y - 1], [x + SHEET.x + SHEET.w + 4, at - 8]); b.shape("#ffffff", [x + SHEET.x, at - 10], [x + SHEET.x + 4, y + SHEET.y], [x + SHEET.x + SHEET.w + 2, y + SHEET.y + 4], [x + SHEET.x + SHEET.w - 1, at - 10]); }
  }
  front(b, x - half - 8, y, half * 2 + 16, 128, "#ffffff");
  // The colour that was in them went down the front, and off.
  for (const [k, ink] of ["#141218", "#18b4e0", "#e42a94", "#f6d02c"].entries()) { b.stroke(ink, 7, [x + 96 + k * 10, y + 4], [x + 97 + k * 10, y + 58 + ((k * 37) % 50)]); b.oval(x + 97 + k * 10, y + 60 + ((k * 37) % 50), 5.5, 8, ink); }
}
/** The lamp on the drawer's edge: its neck, its shade, what it gives. */
function lamp(b: Brush, pen: Pen): void {
  const { x, y } = OUT;
  b.shape(b.shade(y - 206, y + 10, `${light}78`, `${light}00`), [x - 78, y - 190], [x - 24, y - 206], [x + 128, y + 6], [x - 130, y + 6]);
  for (const [c, w] of [["#0b1a28", 14], ["#d8b45c", 7]] as const) { pen.strokeStyle = c; pen.lineWidth = w; pen.lineCap = "round"; pen.beginPath(); pen.moveTo(x - 150, y + 4); pen.bezierCurveTo(x - 190, y - 100, x - 150, y - 210, x - 66, y - 222); pen.stroke(); }
  placed(pen, x - 56, y - 208, -0.28, 1, () => { b.form(b.across(-46, 46, "#f8d070", "#c88a34"), "M-22 -30H22L46 16H-46Z", 0, 0, 1, ["#0b1a28", 5]); b.oval(0, 17, 40, 8, "#fffbe0"); });
}

/** A ladder on the wall's rail, where nobody has left it for years. */
function ladder(b: Brush): void {
  const x = 268, top = 30, lean = 104;
  for (const s of [0, 86]) { b.stroke("#07121c", 17, [x + s, top], [x + s - lean, FLOOR]); b.stroke("#a88a5c", 9, [x + s, top], [x + s - lean, FLOOR]); }
  for (let k = 1; k < 9; k++) { const t = k / 9, y = top + (FLOOR - top) * t, at = x - lean * t; b.stroke("#07121c", 15, [at, y], [at + 86, y]); b.stroke("#a88a5c", 8, [at, y - 1], [at + 86, y - 1]); }
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.filing), random = randomSource(127);
  b.rect(-1920, 0, 3840, 1080, "#0b1a28");
  for (let row = 0; row < 8; row++) for (let col = 0; col < 27; col++) {
    const x = colAt(col), y = rowAt(row);
    front(b, x + 2, y + 2, DRAWER.w - 4, DRAWER.h - 4, random() > 0.18 ? "#e8e0c4" : "#c48a8a");
  }
  // Paper out of a few that would not shut.
  for (const [col, row] of [[4, 3], [12, 1], [16, 5], [22, 2], [24, 4]] as const) { const x = colAt(col) + 26 + random() * 30, y = rowAt(row); b.shape("#e4dcc8", [x, y - 20], [x + 58, y - 26], [x + 62, y + 5], [x + 3, y + 5]); }
  ladder(b);
  b.rect(-1920, 20, 3840, 12, "#a88a5c"); b.rect(-1920, 32, 3840, 5, "#07121c");
  dusk(pen, "6 14 24", { x: OUT.x, y: 330, w: 330, h: 270 }, { top: 0.5, low: 0.36, side: 0.12, most: 0.9 });
  b.glow(OUT.x, OUT.y - 60, 330, 250, `${signal}40`);
  drawer(b);
  lamp(b, pen);
  b.glow(OUT.x - 50, OUT.y - 180, 130, 90, `${light}70`);
  b.rect(-1920, 610, 3840, 98, b.shade(610, FLOOR, `${deep}00`, `${deep}90`));
}

export const filing: Room = {
  wall,
  tints: { lino: "#5c7f92", gap: "#0a1622", lamp: light },
  // Lino in long sheets, dull but for the lamp's pool on it.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float sheet = min(line(fract(pos.x*.2)-.5,.0035) + line(fract(pos.y*.11)-.5,.006), 1.);
    float worn = .5 + .5*sin(pos.x*.7 + sin(pos.y*1.3)*.8);
    vec3 color = mix(lino*(.8+.16*worn), gap, .8*sheet) * (.07 + .14*near);
    color += lamp * .1 * exp(-pow((pos.x - ${(OUT.x / 100).toFixed(2)})*.38,2.)) * exp(-.42*(pos.y+6.));
    color += shine(pos, vec2(.012,.05)) * .12;
    return color * (.92+.16*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    // One drawer opens a little, and shuts.
    { w: DRAWER.w - 4, h: 26, at: [colAt(PEEPS.col) + DRAWER.w / 2, rowAt(PEEPS.row) + 15], fine: 0.2, paint(pen) { pen.fillStyle = "#02060a"; pen.fillRect(0, 0, DRAWER.w, 26); } },
    {
      w: DRAWER.w + 8, h: DRAWER.h + 4, at: [colAt(PEEPS.col) + DRAWER.w / 2 + 4, rowAt(PEEPS.row) + DRAWER.h / 2 + 2], does: creep({ down: 17, wide: 0.05, tall: 0.05, every: 12, pushes: 1 }),
      paint(pen) { const b = brush(pen, ROOM_INKS.filing); front(b, 4, 2, DRAWER.w, DRAWER.h, "#e8e0c4"); b.round(4, 2, DRAWER.w, DRAWER.h, 5, "#060e189c"); },
    },
    // What was written on the sheet.
    {
      w: SHEET.w, h: 84, at: [OUT.x + SHEET.x + SHEET.w / 2, OUT.y + SHEET.y + 54], does: shines({ seen: 0.5, by: 0.5, every: 8, late: 0.18 }),
      paint(pen) { const b = brush(pen, ROOM_INKS.filing); for (let n = 0; n < 6; n++) b.stroke("#2c3e52", 4, [13, 10 + n * 13], [30 + ((n * 41) % 31), 9 + n * 13], [n === 5 ? 52 : 92 - ((n * 17) % 14), 11 + n * 13]); },
    },
    { w: 660, h: 520, at: [OUT.x, 350], color: signal, lit: true, does: shines({ seen: 0.1, by: 0.012, every: 3.9 }) },
  ],
};
