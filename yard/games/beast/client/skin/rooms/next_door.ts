import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, disc, dusk } from "./strokes.ts";

// Side by Side (2026-12-23): steel doors all the way down the block, and two of them open, one at each end of the room (asked
// for so). In both it is the same to the last cup, only the other way round: they have never seen each other. But a string goes
// out of the one, over everybody's head and into the other, with a tin at each end.

const { deep, light, signal } = ROOM_INKS.next_door;

/** A door: how wide, its top, how round its corners, and how far on the next one is. */
const DOOR = { w: 196, top: 186, r: 74 } as const, EVERY = 350;
/** The two that are open, by their middles. */
const OPEN = [-640, -640 + 6 * EVERY] as const;
/** The string goes over the tallest number and under the counters. Its hook in either doorway: how far in from its middle, and down; how far the tin hangs from it, and how far the string sags on its way across. */
const HOOK = { dx: 44, y: 194, tin: 150, sag: 46 } as const;

const outline = (x: number, grow = 0): string => { const l = x - DOOR.w / 2 - grow, r = x + DOOR.w / 2 + grow, t = DOOR.top - grow, c = DOOR.r + grow; return `M${l} ${FLOOR}V${t + c}A${c} ${c} 0 0 1 ${l + c} ${t}H${r - c}A${c} ${c} 0 0 1 ${r} ${t + c}V${FLOOR}Z`; };

/** A shut one: a slab with its wheel, a slot, and what light there is along its edge. */
function shut(b: Brush, pen: Pen, x: number): void {
  b.form("#220912", outline(x, 26), 0, 0, 1);
  b.form(b.across(x - DOOR.w / 2 - 20, x + DOOR.w / 2 + 20, "#a04a5c", "#6e2c3e", "#48182a"), outline(x, 20), 0, 0, 1);
  b.form("#1c0810", outline(x, 5), 0, 0, 1);
  b.form(b.across(x - DOOR.w / 2, x + DOOR.w / 2, "#94485a", "#7c3a4c", "#5a2436"), outline(x), 0, 0, 1);
  b.round(x - 46, 268, 92, 26, 10, "#220912");
  b.round(x - 46, 290, 92, 6, 3, "#b7687a");
  pen.strokeStyle = "#2c0d18";
  pen.lineWidth = 17;
  pen.beginPath();
  pen.arc(x, 446, 58, 0, TAU);
  for (let k = 0; k < 3; k++) { const a = 0.3 + (k / 3) * Math.PI; pen.moveTo(x - Math.cos(a) * 58, 446 - Math.sin(a) * 58); pen.lineTo(x + Math.cos(a) * 58, 446 + Math.sin(a) * 58); }
  pen.stroke();
  pen.strokeStyle = "#c27a88";
  pen.lineWidth = 7;
  pen.beginPath();
  pen.arc(x - 2, 443, 58, 0, TAU);
  pen.stroke();
  disc(pen, x, 446, 15, "#c27a88");
  for (const y of [306, 560]) b.round(x - DOOR.w / 2 - 14, y, 40, 54, 7, "#b7687a");
}

/** One that stands open, and what is in it: the wall they share is to the `in_` side, and all he has is against that wall. */
function open(b: Brush, pen: Pen, x: number, in_: 1 | -1): void {
  b.form("#220912", outline(x, 30), 0, 0, 1);
  b.form(b.across(x - DOOR.w / 2 - 24, x + DOOR.w / 2 + 24, "#e08a94", "#a04a5c", "#e08a94"), outline(x, 24), 0, 0, 1);
  b.form("#ffd2cc", outline(x, 4), 0, 0, 1);
  b.within(new Path2D(outline(x)), () => {
    const back = 566, side = x + in_ * (DOOR.w / 2 - 34);
    b.rect(x - DOOR.w / 2, DOOR.top, DOOR.w, FLOOR - DOOR.top, b.shade(DOOR.top, back, "#ecfff4", "#b4f4d4", "#6fcfa8"));
    b.rect(x - DOOR.w / 2, back, DOOR.w, FLOOR - back, b.shade(back, FLOOR, "#2f8a6e", "#58b896"));
    // The shared wall, seen along; the lamp over the bed; the bed's foot.
    b.shape(in_ > 0 ? b.across(side, x + DOOR.w / 2, "#4aa886", "#8fe4be") : b.across(x - DOOR.w / 2, side, "#8fe4be", "#4aa886"), [side, DOOR.top], [x + in_ * DOOR.w / 2, DOOR.top], [x + in_ * DOOR.w / 2, FLOOR], [side, back]);
    b.rect(x - 3, DOOR.top, 6, 34, "#2f7a62");
    b.form("#2f7a62", "M-34 20C-30 -2 -16 -12 0 -12C16 -12 30 -2 34 20Z", x, DOOR.top + 46, 1);
    b.oval(x, DOOR.top + 67, 34, 6, "#ffffff");
    // A coat on a nail, a picture of nothing much, a shelf with one cup; by the wall they share, a stool, worn.
    const far = x - in_ * 44;
    b.form("#3f967a", "M-6 0C-26 8 -30 30 -28 92L-20 96L-14 40L-16 128H18L16 40L22 96L30 92C32 30 26 8 6 0Z", far, 318, 1);
    b.rect(far - 34, 498, 68, 8, "#2f7a62");
    b.round(far - 8, 474, 20, 24, 4, "#ff9a8c");
    b.rect(side - in_ * 38 - 30, 540, 60, 12, "#c9604e");
    b.stroke("#8a3a3a", 7, [side - in_ * 38 - 22, 552], [side - in_ * 38 - 28, 626]);
    b.stroke("#8a3a3a", 7, [side - in_ * 38 + 22, 552], [side - in_ * 38 + 28, 626]);
  });
}

/** A tin, its open end down, hung by its bottom. */
function tin(b: Brush): void {
  b.rect(-23, 0, 46, 56, b.across(-23, 23, "#8f3a2e", "#ff8a6a", "#ffd9b8", "#c2553f", "#7a2c28"));
  b.rect(-23, 17, 46, 22, b.across(-23, 23, "#c9b48c", "#fffbe6", "#fffbe6", "#b89a70"));
  for (const y of [0, 53]) b.rect(-25, y - 3, 50, 6, b.across(-25, 25, "#7f8a88", "#ffffff", "#7f8a88"));
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.next_door), random = randomSource(47);
  // Plates of steel, wine red, bolted along every seam.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#8a3a50", "#76304a", "#481a2e"));
  const seams = Array.from({ length: 12 }, (_, k) => OPEN[0] + (k - 3.5) * EVERY);
  for (const x of seams) { b.rect(x - 24, 0, 48, FLOOR, b.across(x - 24, x + 24, "#a5506a", "#8a3a50", "#5a2038")); b.rect(x - 1, 0, 3, FLOOR, "#2c0d1890"); }
  b.rect(-1920, 72, 3840, 46, b.shade(72, 118, "#b4607a", "#7c3450"));
  b.rect(-1920, 118, 3840, 8, "#2c0d1870");
  pen.fillStyle = "#d08a9a";
  pen.beginPath();
  for (let x = -1900; x < 1920; x += 58) { pen.moveTo(x + 7, 95); pen.arc(x, 95, 7, 0, TAU); }
  for (const x of seams) for (let y = 160; y < FLOOR; y += 58) for (const dx of [-13, 13]) { pen.moveTo(x + dx + 5, y); pen.arc(x + dx, y, 5, 0, TAU); }
  pen.fill();
  for (let k = 0; k < 22; k++) { const x = -1900 + random() * 3800, y = 126 + random() * 60, h = 90 + random() * 240; b.rect(x, y, 14 + random() * 40, h, b.shade(y, y + h, "#2c0d1800", "#2c0d1850", "#2c0d1800")); }
  // A big pipe along the ceiling to all of them.
  b.rect(-1920, 8, 3840, 44, b.shade(8, 52, "#c27a88", "#7c3450", "#34101e"));
  for (const x of seams) b.round(x - 20, 2, 40, 56, 6, b.shade(2, 58, "#e0a0a8", "#8a3a50", "#3c1424"));
  for (let k = -3; k <= 7; k++) if (k !== 0 && k !== 6) shut(b, pen, OPEN[0] + k * EVERY);
  dusk(pen, "28 9 20", OPEN.map((x) => ({ x, y: 390, w: 250, h: 360 })), { top: 0.4, low: 0.42, side: 0.16, most: 0.88 });
  for (const x of OPEN) b.glow(x, 400, 330, 430, `${signal}40`);
  open(b, pen, OPEN[0], 1);
  open(b, pen, OPEN[1], -1);
  for (const x of OPEN) b.glow(x, 330, 220, 260, `${light}14`);
  b.rect(-1920, 610, 3840, 98, b.shade(610, FLOOR, `${deep}00`, `${deep}70`));
}

export const next_door: Room = {
  wall,
  tints: { plate: "#8a4a5c", gap: "#16060e", lamp: "#a8ffd8" },
  // Chequer plate, its raised bars this way and that; out of both doors the same light lies on it, side by side.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos*vec2(3.1,3.6), cell = floor(at), f = fract(at)-.5;
    float turn = mod(cell.x+cell.y,2.) < 1. ? 1. : -1.;
    vec2 g = vec2(f.x*.72 + turn*f.y*.7, f.y*.72 - turn*f.x*.7);
    float bar = (1.-smoothstep(.05,.1+fwidth(at.y)*.5,abs(g.y)))*(1.-smoothstep(.26,.34,abs(g.x)));
    vec3 color = plate * (.05 + .11*near) * (1. + .55*bar);
    color = mix(color, gap*.4, .8*line(fract(pos.x/6.2+.13)-.5,.003));
    float down = pos.y + 6., lit = 0.;
    for (int k = 0; k < 2; k++) { float mid = k == 0 ? ${(OPEN[0] / 100).toFixed(2)} : ${(OPEN[1] / 100).toFixed(2)}; lit += 1. - smoothstep(.8,1.12,abs(pos.x - mid*(1.+.04*down))/(.98+.2*down)); }
    color += lamp * lit * exp(-.42*down) * (.2 + .1*bar);
    color += shine(pos, vec2(.01,.05)) * (.09 + .12*near);
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    // The light in both, which goes up and down in both at once.
    const glow = OPEN.map((x) => patch({ x: x - 230, y: 130, w: 460, h: 520 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
    const from = OPEN[0] + HOOK.dx, to = OPEN[1] - HOOK.dx, w = to - from, h = HOOK.sag + 24;
    const line = (pen: Pen, draw: (dy: number) => void): void => { for (const [color, width, dy] of [["#2c0d18a0", 7, 7], ["#f2d8c4", 5, 0]] as const) { pen.strokeStyle = color; pen.lineWidth = width; pen.lineCap = "round"; pen.beginPath(); draw(dy); pen.stroke(); } };
    // The string, over every head and number; it hums when either says something.
    const string = patch({ x: from, y: HOOK.y - 6, w, h }, 3, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(w / 2, h / 2, (pen) => { pen.scale(0.5, 0.5); line(pen, (dy) => { pen.moveTo(3, 6 + dy); pen.quadraticCurveTo(w / 2, 6 + HOOK.sag * 2 + dy, w - 3, 6 + dy); }); }) }));
    // A tin on its end of it, about the hook.
    const long = HOOK.tin + 64, map = picture(64, long, (pen) => { line(pen, (dy) => { pen.moveTo(32 + dy / 2, 2); pen.lineTo(32 + dy / 2, HOOK.tin); }); pen.translate(32, HOOK.tin); tin(brush(pen, ROOM_INKS.next_door)); });
    const tins = [from, to].map((x) => ({ x, mesh: patch({ x: x - 32, y: HOOK.y, w: 64, h: long }, 4, new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false })) }));
    const still = string.scale.y, top = string.position.y;
    return (time) => {
      for (const g of glow) g.material.opacity = 0.13 + 0.025 * Math.sin(time * 1.9) * Math.sin(time * 0.7);
      // The one speaks, then the other; each time both tins shake.
      const t = time % 6.4, says = t > 1 && t < 2.2 ? Math.sin((t - 1) * 2.62) : t > 3.6 && t < 4.4 ? Math.sin((t - 3.6) * 3.93) : 0, hum = says * Math.sin(time * 47);
      string.scale.y = still * (1 + 0.12 * hum);
      string.position.y = top - (still * 0.12 * hum) / 2;
      for (const [k, { x, mesh }] of tins.entries()) {
        const a = (k === 0 ? 1 : -1) * (0.05 + 0.06 * hum);
        mesh.rotation.z = a;
        mesh.position.x = (x + (Math.sin(a) * long) / 2) / 100;
        mesh.position.y = (540 - HOOK.y - (Math.cos(a) * long) / 2) / 100;
      }
    };
  },
};
