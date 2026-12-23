import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk, placed } from "./strokes.ts";

// The Filing Room (2026-12-23): drawers from the floor to the ceiling, wall to wall. The clerks do not go home, they are filed:
// one drawer is out, made up as a bed, with its lamp still on. Another opens by a hand's breadth now and then, and shuts.

const { deep, light, signal } = ROOM_INKS.filing;

/** A drawer's front, and the lines they stand in; the one that is out, by the middle of its front's top edge. */
const DRAWER = { w: 148, h: 88 } as const, BED = { x: 884, y: 402 } as const;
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

/** The one that is out: its sides, going back into the wall; the pillow at the far end, the blanket, the front it is tucked over. */
function bed(b: Brush, pen: Pen): void {
  const { x, y } = BED, back = y - 104, half = 158, far = 84;
  // The hole it came out of, and its floor.
  b.rect(x - far - 6, back - 74, far * 2 + 12, 98, "#050d16");
  b.shape("#0b1a28", [x - far - 6, back - 6], [x + far + 6, back - 6], [x + half + 6, y + 4], [x - half - 6, y + 4]);
  b.shape(b.across(x - half, x + half, "#3f6a88", "#28495f"), [x - far, back], [x + far, back], [x + half, y], [x - half, y]);
  // A sheet, a pillow with a dent in it, the blanket thrown back from one corner.
  b.shape("#dfe6e2", [x - far + 10, back + 8], [x + far - 10, back + 8], [x + half - 16, y], [x - half + 16, y]);
  b.form(b.shade(back - 26, back + 34, "#ffffff", "#cfd8dc"), `M${x - 62} ${back + 28}C${x - 78} ${back - 4} ${x - 58} ${back - 26} ${x - 30} ${back - 18}C${x - 8} ${back - 8} ${x + 14} ${back - 10} ${x + 34} ${back - 20}C${x + 62} ${back - 26} ${x + 76} ${back} ${x + 62} ${back + 28}C${x + 20} ${back + 36} ${x - 20} ${back + 36} ${x - 62} ${back + 28}Z`, 0, 0, 1, ["#0b1a28", 4]);
  front(b, x - half - 8, y, half * 2 + 16, 128, "#fff6d8");
  const wool = `M${x - 134} ${y - 46}C${x - 60} ${y - 66} ${x + 10} ${y - 40} ${x + 60} ${y - 60}C${x + 90} ${y - 66} ${x + 122} ${y - 40} ${x + 146} ${y - 8}L${x + 152} ${y + 66}C${x + 100} ${y + 78} ${x + 60} ${y + 58} ${x + 8} ${y + 72}C${x - 50} ${y + 84} ${x - 100} ${y + 60} ${x - 150} ${y + 74}L${x - 146} ${y - 6}Z`;
  b.form(b.shade(y - 60, y + 80, "#e88a6a", "#d0583e", "#8a2c28"), wool, 0, 0, 1, ["#0b1a28", 6]);
  b.within(new Path2D(wool), () => { for (const [dy, c] of [[6, "#f6d28a"], [22, "#f6d28a"], [44, "#7a2630"]] as const) { pen.strokeStyle = c; pen.lineWidth = 9; pen.beginPath(); pen.moveTo(x - 170, y + dy + 4); pen.bezierCurveTo(x - 60, y + dy + 14, x + 40, y + dy - 10, x + 170, y + dy); pen.stroke(); } });
  // His tie, over the front with the rest of him not in it.
  b.form("#1f7a66", "M-9 -6L9 -6L6 14L18 92L0 112L-18 92L-6 14Z", x + 112, y - 2, 1, ["#0b1a28", 5]);
}
/** The lamp on the drawer's edge: its neck, its shade, what it gives. */
function lamp(b: Brush, pen: Pen): void {
  const { x, y } = BED;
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
  dusk(pen, "6 14 24", { x: BED.x, y: 330, w: 330, h: 270 }, { top: 0.5, low: 0.36, side: 0.12, most: 0.9 });
  b.glow(BED.x, BED.y - 60, 330, 250, `${signal}40`);
  bed(b, pen);
  lamp(b, pen);
  b.glow(BED.x - 50, BED.y - 180, 130, 90, `${light}70`);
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
    color += lamp * .1 * exp(-pow((pos.x - ${(BED.x / 100).toFixed(2)})*.38,2.)) * exp(-.42*(pos.y+6.));
    color += shine(pos, vec2(.012,.05)) * .12;
    return color * (.92+.16*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const { w, h } = DRAWER, x = colAt(PEEPS.col), y = rowAt(PEEPS.row);
    const dark = patch({ x: x + 2, y: y + 2, w: w - 4, h: 26 }, 1, new THREE.MeshBasicMaterial({ color: "#02060a", transparent: true, depthWrite: false }));
    const peeps = patch({ x, y, w: w + 8, h: h + 4 }, 1.1, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(w + 8, h + 4, (pen) => { const b = brush(pen, ROOM_INKS.filing); front(b, 4, 2, w, h, "#e8e0c4"); b.round(4, 2, w, h, 5, "#060e189c"); }) }));
    const glow = patch({ x: BED.x - 330, y: 90, w: 660, h: 520 }, 2, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      const t = (time * 0.13) % 1, open = Math.max(0, Math.min(1, (t - 0.55) * 14)) * Math.max(0, Math.min(1, (0.9 - t) * 30));
      peeps.scale.set(((w + 8) / 100) * (1 + 0.05 * open), ((h + 4) / 100) * (1 + 0.05 * open), 1);
      peeps.position.y = (540 - y - h / 2 - 15 * open) / 100;
      dark.material.opacity = open;
      glow.material.opacity = 0.1 + 0.012 * Math.sin(time * 1.7);
    };
  },
};
