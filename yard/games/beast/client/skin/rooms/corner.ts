import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, disc, dusk } from "./strokes.ts";

// Two Guards (2026-12-23): where the block goes round a corner. The alarm is going, for he is out; and in its light, large on
// the wall, one sees who comes for him next, at a run: two caps, two nets.

const { deep, light, signal } = ROOM_INKS.corner;

/** The corner's edge: right of it the wall is near and dark, left of it the way goes off behind it and is lit. A phone's first number stands at it, and they run left of that. */
const EDGE = -404, LIT = { x0: -1270, x1: EDGE } as const;
/** The alarm, on a bracket over the corner. */
const ALARM = { x: EDGE - 40, y: 118 } as const;

/**
 * A night guard's shadow running to the left, his feet at 0, 0: cap, coat with its tails behind him, and his own net, held
 * out before him or `over` his head. `stride`: which of the two steps of his run. Regression (the coordinator, 2026-12-23):
 * they stood upright, the second a head shorter with the pole at his arm, and read as a grown-up and a child hand in hand.
 */
function guard(b: Brush, pen: Pen, tall: number, over: boolean, stride: 0 | 1): void {
  const k = tall / 100, ink = "#2a0716";
  const limb = (width: number, ...points: readonly (readonly [number, number])[]): void => b.stroke(ink, width * k, ...points.map(([x, y]) => [x * k, y * k] as const));
  // One leg reaches and the other pushes off; or one takes his weight and the other is folded up behind.
  if (stride === 0) { limb(9, [2, -45], [-18, -35]); limb(7.5, [-18, -35], [-13, -14], [-21, -11]); limb(9, [4, -45], [17, -26]); limb(7.5, [17, -26], [32, -9], [27, -3]); }
  else { limb(9, [2, -45], [-9, -25]); limb(7.5, [-9, -25], [-6, -4], [-15, -3]); limb(9, [4, -45], [9, -26]); limb(7.5, [9, -26], [28, -27], [31, -20]); }
  // He leans into it: the coat from the shoulders to the seat, its tails in the air.
  b.form(ink, "M-20 -77C-15 -84 -3 -83 3 -77C9 -69 13 -57 14 -48L31 -45C29 -39 24 -36 19 -34C11 -33 -1 -35 -7 -38C-9 -48 -17 -62 -20 -77Z", 0, 0, k);
  // Head down between the shoulders, the cap's peak before him.
  b.oval(-19 * k, -86 * k, 8.4 * k, 9 * k, ink);
  b.form(ink, "M-29 -89C-30 -99 -21 -104 -13 -101C-6 -99 -4 -93 -6 -88L-27 -86L-37 -84C-39 -86 -36 -89 -29 -89Z", 0, 0, k);
  // His free arm is behind him, bent.
  limb(7, [0, -73], [15, -65], [20, -53]);
  // The other has the net.
  const [hx, hy, u, v, a] = over ? [-25, -109, -13, -132, 0.95] : [-37, -66, -64, -83, 0.62];
  limb(7, [-13, -74], over ? [-29, -92] : [-24, -58], [hx, hy]);
  limb(2.6, over ? [-31, -97] : [-12, -50], [hx, hy], [u, v]);
  net(b, pen, u * k, v * k, k, a);
}
/** What is on the pole's end: a hoop, and the net that trails back from it by `a`. */
function net(b: Brush, pen: Pen, x: number, y: number, k: number, a: number): void {
  const ink = "#2a0716", at = (u: number, v: number): readonly [number, number] => [u * k, v * k];
  pen.save();
  pen.translate(x, y);
  pen.rotate(-a);
  pen.strokeStyle = ink;
  pen.lineWidth = 2.6 * k;
  pen.beginPath();
  pen.ellipse(0, 0, 15 * k, 5.5 * k, 0, 0, TAU);
  pen.stroke();
  for (let n = 0; n < 6; n++) { const u = -13 + n * 5.2; b.stroke(ink, 0.9 * k, at(u, 4), at(u * 0.8, 18), at(u * 0.24, 33)); }
  for (const v of [10, 17, 24, 30]) { const r = 13.4 - v * 0.33; b.stroke(ink, 0.9 * k, at(-r, v - 1), at(0, v + 2), at(r, v - 1)); }
  pen.restore();
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.corner), random = randomSource(53);
  // The near wall: old tiles to a man's height, plaster over them, all of it the colour of ink.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#3a4a62", "#324158", "#1c2638"));
  b.rect(-1920, 392, 3840, 16, b.shade(392, 408, "#7f94b0", "#42546e"));
  pen.fillStyle = "#16203080";
  pen.beginPath();
  for (let y = 408; y < FLOOR; y += 50) pen.rect(-1920, y, 3840, 4);
  for (let row = 0, y = 408; y < FLOOR; row++, y += 50) for (let x = -1920 + (row % 2) * 50; x < 1920; x += 100) pen.rect(x, y, 4, 50);
  pen.fill();
  pen.fillStyle = "#8fa6c234";
  pen.beginPath();
  for (let k = 0; k < 70; k++) pen.rect(-1916 + Math.floor(random() * 38) * 100, 412 + Math.floor(random() * 6) * 50, 92, 5);
  pen.fill();
  // What runs along it: a hand rail of pipe, wires on pegs, and one fire hose on its reel.
  for (const y of [40, 64, 88]) b.rect(EDGE, y, 1920 - EDGE, 7, "#1c2638");
  for (let x = EDGE + 120; x < 1920; x += 210) b.rect(x, 32, 12, 72, "#5f7490");
  for (const [x, y, r] of [[1330, 262, 84]] as const) {
    b.rect(x - 112, y - 112, 224, 224, "#141d2c");
    b.rect(x - 104, y - 104, 208, 208, "#2b3850");
    pen.strokeStyle = "#6e3a48";
    pen.lineWidth = 13;
    pen.beginPath();
    for (let k = 0; k < 4; k++) { pen.moveTo(x + r - k * 17, y); pen.arc(x, y, r - k * 17, 0, TAU); }
    pen.stroke();
    disc(pen, x, y, 18, "#8fa6c2");
    b.stroke("#6e3a48", 13, [x + r, y], [x + r + 2, y + 170], [x + r - 26, y + 214]);
  }
  dusk(pen, "15 20 32", { x: -700, y: 320, w: 560, h: 460 }, { top: 0.36, low: 0.42, side: 0.24, most: 0.86 });
  // Round it: a wall set far back, red with the alarm, its tiles going off to the left.
  const { x0, x1 } = LIT;
  b.rect(x0, 0, x1 - x0, FLOOR, b.across(x0, x1, "#5c1530", "#b52c3a", "#ff5c42", "#ff8a5c"));
  pen.fillStyle = "#7a1c3054";
  pen.beginPath();
  for (let k = 0; k < 7; k++) { const y = 408 + k * 42; pen.moveTo(x1, y); pen.lineTo(x1, y + 5); pen.lineTo(x0, 390 + k * 31 + 4); pen.lineTo(x0, 390 + k * 31); pen.closePath(); }
  for (let k = 0, x = x1 - 20; x > x0; k++, x -= 84 - k * 2.4) pen.rect(x, 0, 3, FLOOR);
  pen.fill();
  b.shape("#ffd0a03c", [x1, 396], [x1, 412], [x0, 388], [x0, 378]);
  // Its foot: the floor back there, before ours begins.
  b.shape(b.across(x0, x1, "#2a0c1c", "#7c2030"), [x0, 640], [x1, 676], [x1, FLOOR], [x0, FLOOR]);
  b.shape("#2a0c1c", [x0, 628], [x1, 662], [x1, 678], [x0, 642]);
  b.rect(x0 - 10, 0, 330, FLOOR, b.across(x0 - 10, x0 + 320, "#141a2a", "#141a2a00"));
  // Up by the ceiling it is dark: the picture's words and counters stand there.
  b.rect(x0, 0, x1 - x0, 220, b.shade(0, 220, "#1c0a18e8", "#1c0a18b0", "#1c0a1800"));
  // The corner itself: a steel edge, dented by everything that ever went round it, and dark behind the edge.
  b.rect(EDGE - 26, 0, 26, FLOOR, b.across(EDGE - 26, EDGE, "#2a071600", "#2a0716c0"));
  b.rect(EDGE, 0, 34, FLOOR, b.across(EDGE, EDGE + 34, "#ffb08a", "#8fa6c2", "#4a5d78"));
  for (const [y, h] of [[430, 26], [508, 40], [590, 18]] as const) b.form("#1c263890", `M0 0C12 ${h * 0.3} 12 ${h * 0.7} 0 ${h}Z`, EDGE, y, 1);
  b.rect(-1920, 610, 3840, 98, b.shade(610, FLOOR, `${deep}00`, `${deep}60`));
}

/** The alarm: a glass on a bracket, a cage of wire about it. */
function alarm(b: Brush): void {
  b.rect(-6, -80, 76, 14, "#5f7490");
  b.round(-34, -76, 68, 28, 6, b.shade(-76, -48, "#a9bcd4", "#42546e"));
  b.form(b.shade(-50, 40, "#ffe0a0", "#ff6a48", "#d8302c"), "M-30 -50H30V10C30 50 -30 50 -30 10Z", 0, 0, 1);
  b.form("#fff6d8", "M-13 -40H13V4C13 20 -13 20 -13 4Z", 0, 0, 1);
  for (const x of [-22, 0, 22]) b.stroke("#2a3448", 4, [x, -50], [x * 1.25, 0], [x * 0.7, 40]);
  for (const y of [-24, 6]) b.stroke("#2a3448", 4, [-33, y], [33, y]);
}

export const corner: Room = {
  wall,
  tints: { stone: "#41526c", joint: "#0c1220", lamp: "#ff6a48" },
  // Slabs, and the red lying out from round the corner in one long piece, ended by the corner's own shadow.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos/vec2(2.6,1.9) + vec2(.3,.1);
    float seam = min(line(fract(at.x)-.5,.006) + line(fract(at.y)-.5,.009), 1.), own = fract(sin(dot(floor(at+.5),vec2(12.99,78.2)))*437.5);
    vec3 color = mix(stone*(.82+.3*own), joint, .75*seam) * (.07 + .14*near);
    float down = pos.y + 6., edge = ${(EDGE / 100).toFixed(2)} + .9*down;
    float red = (1. - smoothstep(-.12-.05*down,.12+.1*down,pos.x-edge)) * smoothstep(-14.,-8.5,pos.x + 1.2*down) * exp(-.27*down);
    color += lamp * red * (.19 + .06*sin(clock*2.2)) * (1.-.5*seam);
    color += shine(pos, vec2(.008,.05)) * (.1 + .14*near);
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    // Their shadows, the two steps of their run side by side in one picture.
    const w = LIT.x1 - LIT.x0, h = 640, map = picture(w * 2, h, (pen) => {
      const b = brush(pen, ROOM_INKS.corner);
      for (const stride of [0, 1] as const) for (const [x, over] of [[500, false], [718, true]] as const) { pen.save(); pen.translate(x + stride * w, h - (stride === 1 ? 0 : 8)); guard(b, pen, 404, over, over ? ((1 - stride) as 0 | 1) : stride); pen.restore(); }
    });
    map.repeat.x = 0.5;
    const shadows = patch({ x: LIT.x0, y: 40, w, h }, 1, new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: 0.86 }));
    const glow = patch({ x: ALARM.x - 620, y: ALARM.y - 420, w: 1240, h: 900 }, 2, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    patch({ x: ALARM.x - 80, y: ALARM.y - 90, w: 160, h: 180 }, 3, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(160, 180, (pen) => { pen.translate(80, 90); alarm(brush(pen, ROOM_INKS.corner)); }) }));
    const turn = patch({ x: ALARM.x - 110, y: ALARM.y - 110, w: 220, h: 220 }, 4, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      const beat = 0.5 + 0.5 * Math.sin(time * 2.2);
      glow.material.opacity = 0.16 + 0.12 * beat;
      turn.material.opacity = 0.35 + 0.45 * beat;
      // They run and run; the light they run before throws them a little on and a little back.
      map.offset.x = (Math.floor(time * 5.5) % 2) * 0.5 - (0.014 * Math.sin(time * 0.9)) / 2;
      shadows.position.y = (540 - 40 - h / 2) / 100;
    };
  },
};
