import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { creep, light as shines } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk, placed } from "./strokes.ts";

// The Filing Room (2026-12-24, asked for so): drawers from the floor to the ceiling, wall to wall. One is out, with its lamp on, and
// two rifles stand in it among the files. Another opens by a hand's breadth now and then, and shuts.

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

/** A rifle on its butt, its muzzle up, about the place where the files hide the rest of it. */
function rifle(b: Brush, pen: Pen, x: number, y: number, lean: number): void {
  const ink = "#050d16", steel = b.across(-16, 16, "#7d8b96", "#46525e", "#242d38");
  placed(pen, x, y, lean, 0.96, () => {
    // The magazine and the grip, the barrel and its mouth, the hand guard, the body, the sight on its rail.
    b.form("#38434f", "M14 -58L46 -48C54 -26 54 -6 48 14L18 8Z", 0, 0, 1, [ink, 5]);
    b.stroke("#6b7883", 3, [24, -44], [28, -18], [24, 4]); b.stroke("#6b7883", 3, [36, -40], [41, -16], [37, 6]);
    b.form(steel, "M-5 -250H5V-150H-5Z", 0, 0, 1, [ink, 5]);
    b.form(steel, "M-8 -274H8V-240H-8Z", 0, 0, 1, [ink, 5]);
    for (const dy of [-266, -256]) b.rect(-8, dy, 10, 4, ink);
    b.form("#46525e", "M-6 -226L-22 -224L-20 -206L-6 -204Z", 0, 0, 1, [ink, 5]);
    b.form(b.across(-15, 15, "#5d6a50", "#424e3a", "#262f24"), "M-14 -186H14L16 -84H-16Z", 0, 0, 1, [ink, 5]);
    for (let k = 0; k < 5; k++) b.rect(-4, -176 + k * 18, 14, 8, "#1a221a");
    b.form(steel, "M-17 -90H17L19 40H-17Z", 0, 0, 1, [ink, 5]);
    b.rect(-8, -66, 14, 34, "#1a222c"); b.stroke("#aebac4", 3, [-13, -86], [-13, 36]);
    b.form("#333e4a", "M-18 -94H-24V-20H-18Z", 0, 0, 1, [ink, 4]);
    b.form(steel, "M-24 -84H-42C-48 -84 -48 -34 -42 -34H-24Z", 0, 0, 1, [ink, 5]);
    b.oval(-34, -85, 9, 4, "#9fe8ff");
  });
}

/** The one that is out: its sides, going back into the wall; the files in it, one behind another, and what stands among them. */
function drawer(b: Brush, pen: Pen, random: () => number): void {
  const { x, y } = OUT, back = y - 104, half = 158, far = 84, rows = 9;
  // The hole it came out of, and its floor.
  b.rect(x - far - 6, back - 74, far * 2 + 12, 98, "#050d16");
  b.shape("#0b1a28", [x - far - 6, back - 6], [x + far + 6, back - 6], [x + half + 6, y + 4], [x - half - 6, y + 4]);
  b.shape(b.across(x - half, x + half, "#3f6a88", "#28495f"), [x - far, back], [x + far, back], [x + half, y], [x - half, y]);
  for (let k = 0; k < rows; k++) {
    const u = (k + 0.6) / rows, at = back + (y - back) * u, w = far + (half - far) * u - 10, tab = (k % 4) / 4 + 0.06, up = 34 + 14 * u, paper = ["#f2d79a", "#e8c47c", "#f0dcb0"][k % 3]!;
    // The rifles stand in between, each with files before it and behind.
    if (k === 4) rifle(b, pen, x + 92, at - 16, 0.09);
    if (k === 6) rifle(b, pen, x + 26, at - 8, 0.01);
    const l = x - w, tx = l + 2 * w * tab, tw = 2 * w * 0.2;
    b.shape("#0b1a28", [l - 3, at + 44], [l - 3, at - up + 9], [tx - 7, at - up + 9], [tx - 2, at - up - 9], [tx + tw + 2, at - up - 9], [tx + tw + 7, at - up + 9], [x + w + 3, at - up + 9], [x + w + 3, at + 44]);
    if (random() > 0.35) b.shape("#fffdf2", [l + 14, at], [l + 18, at - up + 4], [x + w - 20, at - up + 1], [x + w - 12, at]);
    b.shape(b.shade(at - up, at + 30, paper, "#a87c44"), [l, at + 44], [l, at - up + 12], [tx - 5, at - up + 12], [tx, at - up - 6], [tx + tw, at - up - 6], [tx + tw + 5, at - up + 12], [x + w, at - up + 12], [x + w, at + 44]);
    b.rect(tx + 5, at - up - 1, tw - 10, 6, k % 3 === 1 ? "#d0583e" : "#fffdf2");
  }
  front(b, x - half - 8, y, half * 2 + 16, 128, "#fff6d8");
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
  drawer(b, pen, random);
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
    { w: 660, h: 520, at: [OUT.x, 350], color: signal, lit: true, does: shines({ seen: 0.1, by: 0.012, every: 3.9 }) },
  ],
};
