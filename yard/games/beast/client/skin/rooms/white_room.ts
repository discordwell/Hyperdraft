import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { breath, light as shines } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk } from "./strokes.ts";

// The White Room (2026-12-24): somebody was kept in here who minds blank paper, so the walls are papered with it from the floor to the
// ceiling, sheet by sheet, each held by two bits of tape. Up the middle of it goes one run of four colours, the wrong way for a
// drip, and at the top it has opened on both sides alike, as a folded sheet does with ink in it. What it went by has come down.

const { deep, light, signal } = ROOM_INKS.white_room;

/** A sheet: how far apart they hang, and how high. */
const SHEET = { every: 118, deep: 164, first: -1888, top: -40 } as const;
/** Where it went up. */
const RUN = { x: 250, top: 118 } as const;
const FOUR = ["#141218", "#18b4e0", "#e42a94", "#f6d02c"] as const;

/** Whether the sheet at this place has come off: all along the way it took, and fewer the further off. */
const off = (x: number, y: number, dice: number): boolean => Math.abs(x + SHEET.every / 2 - RUN.x) < 74 + 46 * dice && y > RUN.top - 60 + 120 * dice;

/** The four runs side by side, never quite one, from the skirting up; at a height their way to the left or the right of the middle. */
const way = (k: number, y: number): number => RUN.x + (k - 1.5) * 15 + 9 * Math.sin(y * 0.013 + k) + 4 * Math.sin(y * 0.041 + 2.3 * k);
function runs(b: Brush): void {
  for (const [k, ink] of FOUR.entries()) {
    const at = Array.from({ length: 24 }, (_, i) => { const y = FLOOR - 6 - i * ((FLOOR - RUN.top - 30) / 23); return [way(k, y), y] as const; });
    b.stroke(ink, k === 0 ? 24 : 17, ...at);
    for (let i = 3; i < 22; i += 4) b.oval(at[i]![0], at[i]![1], (k === 0 ? 15 : 11) + (i % 3) * 2, 15, ink);
    b.stroke("#ffffff70", 3, ...at.map(([x, y]) => [x - 4, y] as const));
  }
}
/** The blot it opened into: each half the other's, the colours one in the other. */
function blot(b: Brush): void {
  const wing = "M0 34C20 70 62 88 104 64C132 48 126 22 160 26C204 32 226 4 200 -22C182 -40 156 -20 150 -44C142 -80 98 -92 66 -70C42 -54 40 -30 22 -40C10 -46 2 -40 0 -34Z", inner = [[1, "#141218"], [0.76, "#e42a94"], [0.56, "#18b4e0"], [0.32, "#f6d02c"]] as const;
  const mirrored = wing.replace(/(-?\d+) (-?\d+)/g, (_, x: string, y: string) => `${-Number(x)} ${y}`);
  for (const [size, ink] of inner) for (const half of [wing, mirrored]) b.form(ink, half, RUN.x, RUN.top, size);
  for (const [x, y, r] of [[238, -46, 9], [226, 30, 6], [176, 66, 7]] as const) for (const s of [-1, 1]) b.oval(RUN.x + s * x, RUN.top + y, r, r * 0.9, "#141218");
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.white_room), random = randomSource(2303);
  // The plaster the paper hangs on, grey beside it.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#9aa2b0", "#a9b0bc", "#767e8c"));
  for (let y = SHEET.top; y < FLOOR; y += SHEET.deep) for (let x = SHEET.first; x < 1920; x += SHEET.every) {
    const dice = random(), lean = (random() - 0.5) * 0.03;
    if (off(x, y, dice)) { if (dice > 0.55) { b.rect(x + 40, y + 4, 34, 13, "#e8d9a4b0"); b.rect(x + 46, y + 14, 26, 12 + 8 * dice, "#f4f6fa"); } continue; }
    pen.save(); pen.translate(x + SHEET.every / 2, y); pen.rotate(lean);
    b.rect(-52, 5, 110, 156, "#4c546240");
    b.rect(-55, 0, 110, 156, b.shade(0, 156, "#fdfeff", "#eef1f6"));
    b.rect(-55, 153, 110, 3, "#c6ccd8");
    for (const s of [-34, 14]) b.rect(s, -7, 20, 13, "#e8d9a4a0");
    pen.restore();
  }
  runs(b); blot(b);
  // The skirting, and what has come down lies along it.
  b.rect(-1920, FLOOR - 26, 3840, 26, b.shade(FLOOR - 26, FLOOR, "#e6eaf0", "#9aa2b0")); b.rect(-1920, FLOOR - 28, 3840, 3, "#5c6472");
  for (const [k, x] of [96, 178, 238, 318, 392, 452].entries()) { pen.save(); pen.translate(x, FLOOR - 10); pen.rotate([-0.2, 0.34, -0.06, 0.18, -0.4, 0.1][k]!); b.shape("#4c546266", [-56, 6], [58, 2], [66, 14], [-50, 18]); b.shape("#f6f8fb", [-58, -4], [54, -8], [62, 6], [-52, 10]); pen.restore(); }
  dusk(pen, "16 18 28", { x: RUN.x, y: 330, w: 420, h: 360 }, { top: 0.5, low: 0.42, side: 0.2, most: 0.84 });
  b.glow(RUN.x, 330, 380, 320, `${signal}2c`);
  b.rect(-1920, 640, 3840, 68, b.shade(640, FLOOR, `${deep}00`, `${deep}66`));
}

export const white_room: Room = {
  wall,
  tints: { tile: "#8d95a6", gap: "#1a1e2a", lamp: light },
  // White tiles, washed so often that they shine, and the light of the wall lies on them.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = fract(pos/vec2(1.5,1.12))-.5; float own = fract(sin(dot(floor(pos/vec2(1.5,1.12)),vec2(12.99,78.2)))*437.5), seam = min(line(at.x,.006)+line(at.y,.01),1.);
    vec3 color = mix(tile*(.88+.12*own), gap, .8*seam) * (.08 + .15*near);
    float from = pos.x - ${(RUN.x / 100).toFixed(2)}, down = pos.y + 6.;
    color += lamp * .11 * exp(-pow(from*.33,2.)) * exp(-.42*down) * (1.-.6*seam);
    color += shine(pos, vec2(.012,.05)) * .16;
    return color * (.95+.1*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    // One sheet beside its way hangs by one bit of tape, and stirs.
    {
      w: 112, h: 150, at: [RUN.x + 196, 372], hold: [18, 6], fine: 2, does: breath({ wide: 0.1, tall: 0.03, every: 5.2 }),
      paint(pen) { const b = brush(pen, ROOM_INKS.white_room); b.shape("#4c546250", [14, 10], [108, 34], [82, 148], [2, 118]); b.shape("#f4f6fa", [12, 6], [104, 28], [78, 142], [4, 112]); b.rect(6, 0, 22, 13, "#e8d9a4c0"); },
    },
    { w: 720, h: 600, at: [RUN.x, 330], color: signal, lit: true, does: shines({ seen: 0.13, by: 0.02, every: 5.2 }) },
  ],
};
