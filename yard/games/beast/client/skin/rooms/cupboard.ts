import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines, seldom, slides } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { ball, disc, dusk, placed } from "./strokes.ts";

// The Prize Cupboard, and Lost Property (2026-12-24, asked for so): shelves to the ceiling with what nobody came back for,
// umbrellas and odd gloves most of all, and one deep shelf kept clear and lit for a cup for second place. Beside it a box
// slides along its shelf, with nobody at it.

const { deep, light, signal } = ROOM_INKS.cupboard;

/** The cup's own shelf, and how the rest are laid out: how wide a hole is, and where each shelf's board lies. */
const CUP = { x: -735, y: 96, w: 350, h: 366 } as const;
const HOLE = 175, BOARDS = [104, 281, 462, 700] as const, FIRST = -1960;
const COLORS = ["#e2553d", "#f2b338", "#3fa38c", "#4f7fd9", "#efe6d0", "#8a5bc4", "#d98236", "#6fae4a", "#38415f", "#b13b50"] as const;
/** The box that slides: the stretch of shelf it has to itself, right of the cup, and where on it it lies. */
const SLIDES = { x0: CUP.x + CUP.w, x1: CUP.x + CUP.w + 2 * HOLE, y: 281, at: -296, far: 168, w: 136, h: 104 } as const;

/** One glove, about its wrist, its fingers down: it hangs from a peg. */
function glove(b: Brush, x: number, y: number, s: number, side: 1 | -1, color: string): void {
  const m = (d: string): string => (side > 0 ? d : d.replace(/(-?\d+) (-?\d+)/g, (_, u: string, v: string) => `${-Number(u)} ${v}`));
  const hand = m("M-22 10L-24 38C-38 46 -50 56 -46 68C-40 76 -28 66 -23 60L-23 96C-22 108 -9 108 -9 96L-8 74L-6 74L-6 106C-5 118 8 118 8 106L8 74L10 74L10 100C11 111 23 111 23 100L23 70L25 70L25 86C26 96 37 96 37 86L36 38C36 26 28 16 24 10Z");
  b.form("#0d0a1c80", hand, x + 6 * s, y + 5 * s, s);
  b.form(color, hand, x, y, s);
  b.form("#ffffff2c", m("M-18 14L-20 40C-30 48 -40 56 -42 64C-34 62 -26 54 -18 52L-16 92L-12 92L-12 14Z"), x, y, s);
  b.round(x - 25 * s, y - 14 * s, 52 * s, 27 * s, 6 * s, color);
  for (let k = 0; k < 5; k++) b.rect(x + (-20 + k * 10) * s, y - 12 * s, 3 * s, 23 * s, "#0d0a1c50");
  b.round(x - 5 * s, y - 30 * s, 10 * s, 26 * s, 3 * s, "#d9a45a");
}
/** An umbrella, shut, leaning: its foot at `x`, `y`. */
function umbrella(b: Brush, pen: Pen, x: number, y: number, lean: number, long: number, color: string): void {
  placed(pen, x, y, lean, 1, () => {
    b.stroke("#c9cfe0", 5, [0, 0], [0, -14]);
    b.form(b.across(-13, 13, color, color, "#1a1224"), `M-2 -10L-13 ${-long + 18}L0 ${-long}L13 ${-long + 18}L2 -10Z`, 0, 0, 1);
    b.stroke("#0d0a1c60", 3, [-3, -22], [-4, -long + 18]);
    b.rect(-10, -long + 26, 20, 5, "#f6efdf");
    b.stroke("#d9a45a", 7, [0, -long], [0, -long - 16], [9, -long - 25], [18, -long - 17]);
  });
}

/** Something somebody left behind, in a hole `HOLE` wide that stands on `y`; `room`, how high it may be. */
function thing(b: Brush, pen: Pen, kind: number, x: number, y: number, room: number, a: string, c: string): void {
  switch (kind) {
    case 0: for (const [dx, s, side, ink] of [[-38, 0.92, 1, a], [38, 0.8, -1, c]] as const) glove(b, x + dx, y - room + 34, s, side, ink); return;
    case 1: umbrella(b, pen, x - 34, y, 0.16, 106, a); umbrella(b, pen, x + 4, y, 0.06, 118, "#38415f"); glove(b, x + 48, y - room + 34, 0.8, 1, c); return;
    case 2: glove(b, x - 2, y - room + 36, 1.12, 1, a); return;
    case 3: // Books, one leaning.
      for (const [k, [w, h]] of ([[24, 104], [18, 88], [30, 112], [20, 96]] as const).entries()) { const left = x - 66 + k * 27; b.rect(left, y - h, w, h, [a, c, "#efe6d0", "#38415f"][k]!); b.rect(left + 3, y - h, 4, h, "#ffffff30"); b.rect(left, y - h + 16, w, 6, "#00000030"); }
      placed(pen, x + 62, y, 0.28, 1, () => { b.rect(-22, -100, 22, 100, a); b.rect(-18, -100, 4, 100, "#ffffff30"); });
      return;
    case 4: // A ball.
      disc(pen, x, y - 48, 48, ball(pen, x, y - 48, 48, "#ffffff", a, "#1a1224"));
      b.form("#efe6d0b0", "M-12 -94C-34 -70 -34 -26 -12 -2C-2 -26 -2 -70 -12 -94ZM20 -92C34 -70 34 -26 20 -4C36 -8 48 -28 48 -48C48 -68 36 -86 20 -92Z", x, y, 1);
      return;
    case 5: // Umbrellas in a can.
      for (const [dx, lean, ink] of [[-20, -0.12, a], [4, 0.03, c], [26, 0.17, "#efe6d0"]] as const) placed(pen, x + dx, y - 40, lean, 1, () => { b.form(ink, "M-11 0L-3 -80H3L11 0Z", 0, 0, 1); b.stroke("#d9a45a", 6, [0, -78], [0, -96], [9, -102], [14, -94]); });
      b.round(x - 42, y - 66, 84, 66, 6, b.across(x - 42, x + 42, "#8f9bb8", "#5b6685", "#2d3450"));
      return;
    case 6: // A suitcase with a label tied on.
      b.stroke("#1a1224", 9, [x - 18, y - 92], [x - 18, y - 106], [x + 18, y - 106], [x + 18, y - 92]);
      b.round(x - 70, y - 94, 140, 94, 12, b.shade(y - 94, y, a, a));
      b.round(x - 70, y - 94, 140, 94, 12, b.shade(y - 94, y, "#ffffff30", "#00000050"));
      for (const dx of [-46, 34]) b.rect(x + dx, y - 94, 12, 94, "#1a122480");
      b.shape("#f6efdf", [x - 10, y - 66], [x + 24, y - 58], [x + 18, y - 34], [x - 16, y - 42]);
      return;
    case 7: // A camera, its strap over the edge.
      b.stroke(c, 8, [x - 50, y - 50], [x - 66, y - 20], [x - 60, y + 14], [x - 44, y + 24]);
      b.round(x - 54, y - 70, 108, 70, 10, b.shade(y - 70, y, a, "#1a1224"));
      b.round(x - 26, y - 84, 52, 20, 5, a);
      b.rect(x - 54, y - 48, 108, 28, "#1a1224a0");
      disc(pen, x, y - 34, 28, "#1a1224"); disc(pen, x, y - 34, 23, ball(pen, x, y - 34, 23, "#cfe4ff", "#5b6fa8", "#141a30")); disc(pen, x - 8, y - 42, 5, "#ffffff");
      b.round(x + 30, y - 64, 16, 11, 3, "#fff0c0"); b.round(x - 46, y - 78, 16, 9, 3, c);
      return;
    case 8: // A hat, on another hat.
      for (const [lift, ink] of [[0, a], [34, c]] as const) { b.form(ink, "M-36 -8C-38 -58 38 -58 36 -8Z", x, y - lift, 1); b.form("#1a1224b0", "M-37 -20H37V-8H-37Z", x, y - lift, 1); b.oval(x, y - 7 - lift, 62, 8, ink); }
      return;
    default: // The box of chargers that fit nothing, their leads over its edge.
      b.rect(x - 54, y - 66, 108, 66, "#1a1224");
      b.rect(x - 50, y - 62, 100, 60, "#b5834a");
      b.rect(x - 50, y - 62, 100, 8, "#7c5430");
      b.rect(x - 9, y - 62, 18, 60, "#c99a60");
      for (const [from, to, down, ink] of [[-34, -26, 34, "#e8e4d8"], [-4, 6, 20, "#58607a"], [28, 36, 40, "#e8e4d8"]] as const) {
        pen.strokeStyle = ink;
        pen.lineWidth = 4;
        pen.beginPath();
        pen.moveTo(x + from, y - 58);
        pen.bezierCurveTo(x + from - 4, y - 92, x + to, y - 92, x + to, y - 62 + down);
        pen.stroke();
        for (const at of [-4, 4]) b.stroke("#d6dbe6", 3, [x + to + at, y - 48 + down], [x + to + at, y - 38 + down]);
        b.round(x + to - 9, y - 62 + down, 18, 16, 4, ink);
      }
  }
}

/** The cup, for second: `x`, `y` its foot's middle. */
function cup(b: Brush, pen: Pen, x: number, y: number, s: number): void {
  const gold = (l: number, r: number): CanvasGradient => b.across(l, r, "#8a4f12", "#f0b23a", "#fff3b8", "#f2b93f", "#9a5a16", "#5a300c");
  placed(pen, x, y, 0, s, () => {
    b.round(-62, -44, 124, 44, 5, b.across(-62, 62, "#5b3a2a", "#8a5a3c", "#2f1b16"));
    b.round(-34, -35, 68, 24, 3, "#f3d27a");
    b.form(gold(-46, 46), "M-46 -44C-40 -62 -14 -62 -11 -84C-9 -100 -16 -104 -16 -112H16C16 -104 9 -100 11 -84C14 -62 40 -62 46 -44Z", 0, 0, 1);
    for (const side of [-1, 1]) { pen.strokeStyle = side < 0 ? "#f0b23a" : "#a8651b"; pen.lineWidth = 13; pen.beginPath(); pen.moveTo(side * 66, -226); pen.bezierCurveTo(side * 122, -236, side * 112, -150, side * 46, -142); pen.stroke(); }
    b.form(gold(-78, 78), "M-78 -246H78C78 -176 44 -112 0 -108C-44 -112 -78 -176 -78 -246Z", 0, 0, 1);
    b.oval(0, -246, 78, 13, "#fff0ae");
    b.oval(0, -245, 68, 9, "#7a430f");
    b.form("#ffffff90", "M-60 -232C-58 -186 -42 -152 -26 -136C-38 -162 -46 -196 -46 -232Z", 0, 0, 1);
    b.text("2", 8, -160, 74, "#8a4a10");
  });
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.cupboard), random = randomSource(40);
  b.rect(-1920, 0, 3840, 1080, "#241c40");
  let was = -1;
  for (const [row, y] of BOARDS.entries()) {
    const top = row === 0 ? 0 : BOARDS[row - 1]! + 16, high = y - top;
    b.rect(-1920, top, 3840, high, b.shade(top, y, "#1b1533", "#3a2f63"));
    for (let x = FIRST; x < 1920; x += HOLE) { if (y === SLIDES.y && x > SLIDES.x0 && x < SLIDES.x1) continue; b.rect(x + 12, top, 10, high, "#0d0a1c70"); b.rect(x, top, 13, high, b.across(x, x + 13, "#7a68b4", "#4a3d7c")); }
    for (let x = FIRST; row > 0 && x < 1920; x += HOLE) {
      let kind = Math.floor(random() * 10);
      if (kind === was) kind = (kind + 3) % 10;
      was = kind;
      const a = COLORS[Math.floor(random() * COLORS.length)]!, c = COLORS[Math.floor(random() * COLORS.length)]!;
      if (x >= CUP.x && x < CUP.x + CUP.w && y < CUP.y + CUP.h + 20) continue;
      if (y === SLIDES.y && x >= SLIDES.x0 && x < SLIDES.x1) continue;
      thing(b, pen, x === CUP.x - HOLE ? 2 : kind, x + HOLE / 2 + 6, y, high, a, c);
    }
    // The shade of the board over them, and the board they stand on.
    b.rect(-1920, top, 3840, 46, b.shade(top, top + 46, "#0d0a1ccc", "#0d0a1c00"));
    b.rect(-1920, y + 14, 3840, 14, "#0d0a1c88");
    b.rect(-1920, y, 3840, 17, b.shade(y, y + 17, "#8f7cc9", "#574891"));
  }
  dusk(pen, "15 11 32", { x: -560, y: 260, w: 560, h: 330 }, { top: 0.4, low: 0.44, side: 0.26, most: 0.86 });
  // The one shelf kept clear.
  const { x, y, w, h } = CUP, mid = x + w / 2, foot = y + h;
  b.round(x - 14, y - 14, w + 28, h + 32, 12, "#e2b04a");
  b.round(x - 14, y - 14, w + 28, h + 32, 12, b.shade(y - 14, foot + 18, "#ffffff40", "#5a300c90"));
  b.rect(x, y, w, h, b.shade(y, foot, "#7a1f33", "#4d1226"));
  for (let k = 0; k < 10; k++) b.rect(x + k * 35, y, 35, h, b.across(x + k * 35, x + k * 35 + 35, "#2a0a1890", "#d6526a38", "#2a0a1890"));
  b.shape(b.shade(y, foot, "#fff0b0c0", "#fff0b018"), [mid - 40, y], [mid + 40, y], [mid + 160, foot], [mid - 160, foot]);
  b.oval(mid, foot - 6, 120, 13, "#2a0a18a0");
  cup(b, pen, mid, foot - 6, 1.26);
  b.round(mid - 46, y - 2, 92, 14, 5, "#fff6d0");
  b.glow(mid, y + 170, 420, 330, `${light}50`);
  b.glow(mid, y + 40, 200, 180, `${signal}50`);
  b.rect(-1920, 600, 3840, 120, b.shade(600, FLOOR, `${deep}00`, `${deep}90`));
}

export const cupboard: Room = {
  wall,
  tints: { rug: "#7a2440", weave: "#d9a24a", board: "#3a2f63", lamp: "#ffe7a0" },
  // Dark boards, and a long worn runner before the shelves, as before a prize-giving.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float row = pos.y*1.7, f = fwidth(row);
    vec3 color = board * (.1 + .16*near) * (.86 + .28*fract(floor(row)*.37));
    color *= .45 + .55*smoothstep(0.,1.5,(.5-abs(fract(row)-.5))/f);
    color += shine(pos, vec2(.005,.05)) * (.16 + .2*near);
    float e = abs(pos.y + 3.1) - 1.15;
    vec2 fig = fract(vec2(pos.x*.8, (pos.y+3.1)*.9)) - .5;
    vec3 cloth = mix(rug, weave, .5*line(abs(fig.x)+abs(fig.y)-.32,.03) + line(e+.16,.035));
    float over = length(vec2(pos.x + 5.6, (pos.y + 4.)*1.4));
    cloth *= .1 + .3*exp(-over*over*.06);
    color = mix(color, cloth, 1. - smoothstep(0.,.03+fwidth(pos.y),e));
    color += lamp * .06 * exp(-over*over*.1);
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    {
      w: SLIDES.w + 12, h: SLIDES.h, at: [SLIDES.at, SLIDES.y], hold: [SLIDES.w / 2, SLIDES.h], does: seldom(22, slides({ far: SLIDES.far, takes: 2.6, stays: 4 })),
      paint(pen) {
        const b = brush(pen, ROOM_INKS.cupboard), { w, h } = SLIDES;
        b.rect(6, h - 6, w + 6, 6, "#0d0a1c90");
        b.rect(0, 0, w, h, b.across(0, w, "#f0c98c", "#d09a58", "#9a6838"));
        b.rect(0, 0, w, 13, "#e2b474");
        b.rect(w / 2 - 12, 0, 24, h, "#f6e2b4");
        b.rect(0, h - 5, w, 5, "#6b4426");
        b.round(w - 42, 34, 26, 11, 5, "#4a2c1a");
        b.shape("#f6efdf", [14, 46], [46, 44], [47, 70], [15, 72]);
        b.stroke("#8a6a4c", 3, [20, 54], [40, 53]); b.stroke("#8a6a4c", 3, [20, 62], [36, 61]);
      },
    },
    { w: 170, h: 170, at: [CUP.x + CUP.w / 2 - 45, 185], color: "#fff6d0", lit: true, does: shines({ seen: 0.3, by: 0.1, every: 4.8 }) },
  ],
};
