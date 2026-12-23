import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk, placed } from "./strokes.ts";

// The Plague Doctor (2026-12-23): his ward, at night. He has cured them all: every bed along the wall is thrown open and
// empty, and under the lamp the last one sits up, with the sheet over him yet and the ticket on his toe.

const { deep, light, signal } = ROOM_INKS.ward;

/** The lit bed's middle, and how high a mattress is; the lamp over it; the beds that are empty. */
const BED = { x: -470, top: 566, half: 236 } as const, LAMP = { x: -470, y: 116 } as const, EMPTY = [-1700, -1100, 372, 964, 1560] as const;
/** Where the last one sits, by the hip; his foot. */
const HIP = -568, FOOT = { x: HIP + 338, y: BED.top - 30 } as const;

/** An iron bed from the side, its head at the left: rails, mattress, pillow. */
function bed(b: Brush, x: number): void {
  const { half, top } = BED;
  for (const [s, up] of [[-1, 118], [1, 66]] as const) {
    b.round(x + s * half - 9, top - up, 18, FLOOR - top + up - 8, 8, "#1a1222");
    b.round(x + s * half - 6, top - up + 3, 12, FLOOR - top + up - 14, 6, b.across(x + s * half - 6, x + s * half + 6, "#e6dcf0", "#8c7c9c"));
  }
  b.rect(x - half, top + 34, half * 2, 14, "#1a1222");
  b.rect(x - half, top + 36, half * 2, 8, "#a596b4");
  b.round(x - half + 8, top, half * 2 - 16, 40, 14, "#1a1222");
  b.round(x - half + 11, top + 3, half * 2 - 22, 33, 12, b.shade(top, top + 38, "#d6c6d8", "#9c86a4"));
}
/** One that somebody has left: the dent in the pillow, the sheet thrown off over the foot and down on the floor. */
function left(b: Brush, x: number): void {
  bed(b, x);
  const { half, top } = BED;
  b.form("#e2d4e4", "M-52 6C-60 -20 -34 -30 -14 -20C6 -12 22 -24 40 -22C60 -18 58 6 48 8Z", x - half + 74, top, 1, ["#1a1222", 5]);
  b.form(b.shade(-70, 150, "#dccede", "#a48eac"), "M-86 8C-70 -34 -34 -20 -10 -46C18 -76 60 -62 92 -48C122 -34 118 20 112 60C108 100 126 126 150 142C100 150 60 146 26 138C44 104 36 70 20 44C-10 18 -50 24 -86 8Z", x + half - 110, top, 1, ["#1a1222", 5]);
  b.stroke("#8c769a", 5, [x + half - 96, top - 24], [x + half - 62, top + 26], [x + half - 56, top + 104]);
  b.stroke("#8c769a", 5, [x + half - 42, top - 40], [x + half - 22, top + 20], [x + half - 14, top + 112]);
}
/** A curtain on its rings, from `x0` to `x1`, its folds; it ends above the floor. */
function curtain(b: Brush, x0: number, x1: number): void {
  const folds = Math.max(2, Math.round((x1 - x0) / 34)), step = (x1 - x0) / folds;
  b.shape("#1a1222", [x0 - 4, 96], [x1 + 4, 96], [x1 + 10, 636], [x0 - 10, 636]);
  for (let k = 0; k < folds; k++) {
    const x = x0 + k * step;
    b.shape(b.across(x, x + step, "#7e5c8e", "#c9a4d0", "#93709f"), [x, 98], [x + step, 98], [x + step + (k - folds / 2 + 1) * 1.4, 630 - (k % 2) * 8], [x + (k - folds / 2) * 1.4, 630 - (k % 2) * 8]);
    b.rect(x + step * 0.5 - 3, 80, 6, 20, "#d8cce2");
  }
}

/** Who sits up under his sheet, by the hip at 0,0. No face: a sheet. */
function sitting(b: Brush): void {
  const cloth = "M-128 62C-122 10 -112 -40 -104 -92C-98 -150 -92 -182 -58 -204C-44 -212 -44 -222 -46 -240C-50 -286 -18 -306 12 -302C46 -298 62 -270 56 -238C52 -218 50 -210 62 -198C92 -176 96 -140 102 -100C106 -78 122 -72 150 -78C186 -88 210 -92 232 -76C262 -54 288 -44 318 -36C326 -20 318 10 326 46C306 66 292 44 270 58C246 72 230 50 204 62C176 74 156 52 128 64C96 76 74 54 44 66C10 78 -14 56 -46 68C-78 80 -100 58 -128 62Z";
  b.form(b.shade(-302, 66, "#efe0e2", "#dccad9", "#b9a3c1", "#9c84a9"), cloth, 0, 0, 1, ["#1a1222", 7]);
  // How it hangs: from the crown, from the shoulders, from the knees.
  b.form("#b49cc070", "M-128 60C-122 10 -112 -40 -104 -92C-98 -150 -92 -182 -58 -204C-70 -150 -66 -60 -86 62Z", 0, 0, 1);
  b.form("#a58db260", "M102 -100C106 -78 122 -72 150 -78C130 -40 128 10 128 62C110 70 96 66 84 60C92 0 92 -50 102 -100Z", 0, 0, 1);
  for (const [color, width, points] of [
    ["#a890b8", 5, [[-44, -206], [-30, -150], [-38, -60], [-30, 40]]], ["#a890b8", 5, [[52, -204], [44, -140], [58, -70], [48, 44]]], ["#c2aeca", 4, [[8, -190], [2, -110], [12, -30]]],
    ["#a890b8", 5, [[232, -74], [216, -30], [222, 40]]], ["#c2aeca", 4, [[176, -78], [168, -20], [174, 40]]], ["#c2aeca", 4, [[284, -46], [276, 0], [280, 40]]],
  ] as const) b.stroke(color, width, ...points);
}
/** The foot that is out, sole to the right; the ticket hangs on its toe. */
function foot(b: Brush): void {
  b.form(b.across(-20, 40, "#a7b7a4", "#c9d6bc"), "M-34 26C-30 -4 -24 -14 -12 -22C-6 -44 -4 -62 8 -66C20 -68 22 -56 20 -40C26 -20 30 0 26 22C10 34 -14 34 -34 26Z", 0, 0, 1, ["#1a1222", 6]);
  b.stroke("#7e9080", 4, [6, -44], [10, -30]);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.ward), random = randomSource(113);
  // Plaster above, tiles below, a rail for the curtains all along.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, 480, "#6d5a7e", "#8a749a"));
  b.rect(-1920, 430, 3840, FLOOR - 430, b.shade(430, FLOOR, "#7e8fa0", "#566478"));
  for (let y = 430; y < FLOOR; y += 56) b.rect(-1920, y, 3840, 3, "#39445890");
  for (let x = -1920; x < 1920; x += 56) b.rect(x, 430, 3, FLOOR - 430, "#39445890");
  for (let k = 0; k < 40; k++) b.rect(-1920 + Math.floor(random() * 68) * 56 + 3, 433 + Math.floor(random() * 5) * 56, 53, 53, random() > 0.5 ? "#9fb0be38" : "#2e384c38");
  b.rect(-1920, 420, 3840, 14, b.shade(420, 434, "#c4d0d8", "#6a7888"));
  b.rect(-1920, 72, 3840, 14, "#1a1222");
  b.rect(-1920, 75, 3840, 7, "#c8bcd4");
  for (const x of EMPTY) left(b, x);
  for (const [x0, x1] of [[-1450, -1320], [-880, -752], [22, 136], [604, 730], [1206, 1320]] as const) curtain(b, x0, x1);
  dusk(pen, "17 11 26", { x: LAMP.x, y: 390, w: 350, h: 380 }, { top: 0.5, low: 0.36, side: 0.16, most: 0.87 });
  // The lamp on its arm, and what it gives.
  b.shape(b.shade(LAMP.y, 640, `${light}66`, `${light}00`), [LAMP.x - 78, LAMP.y + 18], [LAMP.x + 78, LAMP.y + 18], [LAMP.x + 330, 640], [LAMP.x - 330, 640]);
  bed(b, BED.x);
  b.stroke("#1a1222", 16, [LAMP.x, -10], [LAMP.x, LAMP.y - 50]);
  b.stroke("#b8aac6", 9, [LAMP.x, -10], [LAMP.x, LAMP.y - 50]);
  b.form(b.across(-100, 100, "#8d7ca0", "#efe6f6", "#75668a"), "M-104 22C-98 -40 -52 -66 0 -66C52 -66 98 -40 104 22Z", LAMP.x, LAMP.y, 1, ["#1a1222", 7]);
  b.oval(LAMP.x, LAMP.y + 22, 92, 13, light);
  b.glow(LAMP.x, LAMP.y + 40, 230, 130, `${light}60`);
  b.rect(-1920, 640, 3840, 68, b.shade(640, FLOOR, `${deep}00`, `${deep}90`));
}

export const ward: Room = {
  wall,
  tints: { tile: "#8d86a4", gap: "#171020", lamp: light },
  // Tiles, washed; the lamp lies on them, long.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(.92,.84); vec2 cell = fract(at)-.5;
    float own = fract(sin(dot(floor(at),vec2(12.99,78.2)))*437.5);
    float seam = min(line(cell.x,.012) + line(cell.y,.02), 1.);
    vec3 color = mix(tile*(.8+.26*own), gap, .75*seam) * (.07 + .14*near);
    color += lamp * .1 * exp(-pow((pos.x - ${(LAMP.x / 100).toFixed(2)})*.34,2.)) * exp(-.4*(pos.y+6.)) * (1.-.5*seam);
    color += shine(pos, vec2(.015,.05)) * .14;
    return color * (.94+.1*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const paper = (w: number, h: number, draw: (b: Brush, pen: Pen) => void) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(w, h, (pen) => draw(brush(pen, ROOM_INKS.ward), pen)) });
    const toe = patch({ x: FOOT.x - 44, y: FOOT.y - 74, w: 88, h: 110 }, 1, paper(88, 110, (b, pen) => placed(pen, 44, 74, 0, 1, () => foot(b))));
    const W = 480, H = 400, body = patch({ x: HIP - 140, y: BED.top - 312, w: W, h: H }, 2, paper(W, H, (b, pen) => placed(pen, 140, 312, 0, 1, () => sitting(b))));
    const ticket = patch({ x: FOOT.x - 10, y: FOOT.y - 66, w: 52, h: 92 }, 3, paper(52, 92, (b) => { b.stroke("#1a1222", 4, [18, 2], [27, 34]); b.round(6, 32, 42, 56, 5, "#1a1222"); b.round(9, 35, 36, 50, 3, "#f0cf92"); b.rect(15, 50, 24, 4, "#8a5a50"); b.rect(15, 60, 16, 4, "#8a5a50"); }));
    const glow = patch({ x: LAMP.x - 380, y: 40, w: 760, h: 640 }, 4, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      // He breathes, for the first time in a while: in with a start, and out slowly. The toe tries itself.
      const t = (time * 0.24) % 1, breath = t < 0.18 ? t / 0.18 : (1 - (t - 0.18) / 0.82) ** 1.6;
      body.scale.y = (H / 100) * (1 + 0.022 * breath);
      body.position.y = (540 - (BED.top + 88) + (H * (1 + 0.022 * breath)) / 2) / 100;
      const wag = Math.max(0, Math.sin(time * 1.3)) * Math.sin(time * 9);
      toe.rotation.z = 0.07 * wag;
      ticket.rotation.z = 0.16 * wag + 0.05 * Math.sin(time * 2.1);
      glow.material.opacity = 0.09 + 0.012 * Math.sin(time * 1.4);
    };
  },
};
