import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { ball, disc, dusk, placed } from "./strokes.ts";

// The prize cupboard, and Lost Property (2026-12-23): shelves to the ceiling with what nobody came back for, forty left
// shoes among it, and one deep shelf kept clear and lit for a cup for second place. One of the shoes hops.

const { deep, light, signal } = ROOM_INKS.cupboard;

/** The cup's own shelf, and how the rest are laid out: how wide a hole is, and where each shelf's board lies. */
const CUP = { x: -735, y: 96, w: 350, h: 366 } as const;
const HOLE = 175, BOARDS = [104, 281, 462, 700] as const, FIRST = -1960;
const COLORS = ["#e2553d", "#f2b338", "#3fa38c", "#4f7fd9", "#efe6d0", "#8a5bc4", "#d98236", "#6fae4a", "#38415f", "#b13b50"] as const;
/** The shoe that hops, on the board of the cup's shelf's right-hand neighbour. */
const HOPS = { x: -290, y: 281 } as const;

/** A left shoe standing on `x`, `y`, its toe to the left: low, a boot, or with a heel. */
function shoe(b: Brush, x: number, y: number, s: number, color: string, kind: number): void {
  const dark = "#1a1224";
  if (kind === 1) {
    b.form(color, "M-46 -8C-50 -26 -34 -34 -12 -38C-4 -52 -6 -84 -4 -96H36C34 -60 40 -30 38 -8Z", x, y, s);
    b.form("#ffffff30", "M-40 -14C-42 -26 -30 -30 -10 -34C0 -48 -2 -76 0 -92H8C6 -60 6 -40 -4 -30C-18 -24 -34 -26 -40 -14Z", x, y, s);
    b.form(dark, "M-50 -10H42V0H18L14 -5H-46Z", x, y, s);
  } else if (kind === 2) {
    b.form(color, "M-50 -4C-46 -16 -28 -16 -10 -28C4 -38 14 -52 36 -54C44 -46 40 -30 38 -24C20 -26 6 -12 -10 -4Z", x, y, s);
    b.form(dark, "M30 -28H40L36 0H31Z", x, y, s);
  } else {
    b.form(color, "M-48 -8C-52 -24 -36 -30 -16 -34C-4 -38 2 -48 10 -54L38 -50C42 -34 42 -18 40 -8Z", x, y, s);
    b.form("#ffffff38", "M-43 -14C-44 -24 -32 -27 -14 -30L-8 -26C-20 -20 -36 -22 -43 -14Z", x, y, s);
    b.form("#f6efdf", "M-51 -10H42V0H-48C-52 -2 -53 -6 -51 -10Z", x, y, s);
    for (const [lx, ly] of [[-8, -35], [0, -41], [7, -48]] as const) b.stroke("#fff8e8", 4 * s, [x + (lx - 5) * s, y + (ly - 2) * s], [x + (lx + 9) * s, y + (ly + 7) * s]);
  }
}

/** Something somebody left behind, in a hole `HOLE` wide that stands on `y`; `room`, how high it may be. */
function thing(b: Brush, pen: Pen, kind: number, x: number, y: number, room: number, a: string, c: string): void {
  switch (kind) {
    case 0: shoe(b, x - 34, y, 1, a, 0); shoe(b, x + 40, y, 0.8, c, 1); return;
    case 1: shoe(b, x - 8, y, 1.25, a, 0); return;
    case 2: shoe(b, x - 36, y, 0.95, a, 2); shoe(b, x + 40, y, 0.95, c, 0); return;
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
    case 7: // A teapot.
      b.stroke(a, 11, [x + 40, y - 60], [x + 66, y - 58], [x + 62, y - 26], [x + 38, y - 22]);
      b.form(a, "M-40 -34L-74 -70L-64 -76L-30 -56Z", x, y, 1);
      b.oval(x, y - 38, 48, 38, ball(pen, x, y - 40, 50, "#ffffff", a, "#1a1224"));
      b.oval(x, y - 74, 20, 6, "#00000040");
      disc(pen, x, y - 82, 8, c);
      return;
    case 8: // A hat, on another hat.
      for (const [lift, ink] of [[0, a], [34, c]] as const) { b.form(ink, "M-36 -8C-38 -58 38 -58 36 -8Z", x, y - lift, 1); b.form("#1a1224b0", "M-37 -20H37V-8H-37Z", x, y - lift, 1); b.oval(x, y - 7 - lift, 62, 8, ink); }
      return;
    default: // Keys to nothing, on their hooks.
      for (let k = 0; k < 6; k++) {
        const kx = x - 60 + (k % 3) * 60, ky = y - room + 26 + Math.floor(k / 3) * 62, ink = k % 2 === 0 ? "#e8c164" : "#b9c2d6";
        pen.strokeStyle = ink;
        pen.lineWidth = 6;
        pen.beginPath();
        pen.arc(kx, ky, 11, 0, 7);
        pen.stroke();
        b.stroke(ink, 6, [kx, ky + 12], [kx + 2, ky + 44]);
        b.stroke(ink, 5, [kx + 2, ky + 42], [kx + 12, ky + 42]);
        b.stroke(ink, 5, [kx + 2, ky + 33], [kx + 10, ky + 33]);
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
    for (let x = FIRST; x < 1920; x += HOLE) { b.rect(x + 12, top, 10, high, "#0d0a1c70"); b.rect(x, top, 13, high, b.across(x, x + 13, "#7a68b4", "#4a3d7c")); }
    for (let x = FIRST; row > 0 && x < 1920; x += HOLE) {
      let kind = Math.floor(random() * 10);
      if (kind === was) kind = (kind + 3) % 10;
      was = kind;
      const a = COLORS[Math.floor(random() * COLORS.length)]!, c = COLORS[Math.floor(random() * COLORS.length)]!;
      if (x >= CUP.x && x < CUP.x + CUP.w && y < CUP.y + CUP.h + 20) continue;
      if (x < HOPS.x && x + HOLE > HOPS.x && y === HOPS.y) shoe(b, HOPS.x, y, 1.2, "#e2553d", 0);
      else thing(b, pen, x === CUP.x - HOLE ? 1 : kind, x + HOLE / 2 + 6, y, high, a, c);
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
  lives({ patch, picture, soft }) {
    const box = { x: HOPS.x - 76, y: HOPS.y - 82, w: 152, h: 84 };
    // The shelf without its shoe, and the shoe over it.
    patch({ x: box.x + 6, y: box.y, w: box.w - 12, h: box.h }, 1, new THREE.MeshBasicMaterial({ color: "#211a3c" }));
    const hops = patch(box, 2, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(box.w, box.h, (pen) => { pen.translate(-box.x, -box.y); shoe(brush(pen, ROOM_INKS.cupboard), HOPS.x, HOPS.y, 1.2, "#b8452f", 0); }) }));
    const mid = CUP.x + CUP.w / 2, glint = patch({ x: mid - 130, y: 100, w: 170, h: 170 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: "#fff6d0", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    const ground = hops.position.y;
    return (time) => {
      const t = time % 6.4, hop = [1, 1.42, 3.9].reduce((up, at) => Math.max(up, t > at && t < at + 0.36 ? Math.sin(((t - at) / 0.36) * Math.PI) : 0), 0);
      hops.position.y = ground + 0.3 * hop;
      hops.rotation.z = 0.16 * hop;
      glint.material.opacity = 0.3 + 0.12 * Math.sin(time * 1.3);
    };
  },
};
