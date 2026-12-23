import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { disc, dusk } from "./strokes.ts";
import { night } from "./yard.ts";

// The Storm Drains (2026-12-23): the concrete channel out by the motor pool. A car is in the great drain, nose first, its hazard
// lights still going; its grate lies bent beside it, and there are long wet hands all over the rim. Now and then it is pulled
// a little further in.

const { deep, signal } = ROOM_INKS.storm_drains;

/** The great drain: its middle and its mouth. On a phone the first thing's plate comes a hand's breadth right of its lights, which blink. */
const DRAIN = { x: -600, y: 408, r: 236 } as const;
/** The car's own middle in it, and how it leans. */
const CAR = { x: DRAIN.x + 6, y: 424, a: -0.2 } as const;
/** Its hazard lights, by its own middle. */
const HAZARD = [[-140, 22], [140, 22]] as const;

/** The back of a small car, its nose down the drain. */
function car(b: Brush, pen: Pen): void {
  pen.save();
  pen.translate(CAR.x, CAR.y);
  pen.rotate(CAR.a);
  // Its wheels first, off the ground both.
  for (const s of [-1, 1]) { b.round(s * 118 - 28, 62, 56, 88, 16, "#0a1018"); b.round(s * 118 - 28 + (s < 0 ? 8 : 34), 70, 12, 72, 6, "#2c3a46"); }
  b.form("#1b3440", "M-128 -36C-120 -118 -104 -146 -84 -152C-40 -162 40 -162 84 -152C104 -146 120 -118 128 -36Z", 0, 0, 1);
  b.form("#6fb0a8", "M-122 -36C-114 -112 -98 -138 -80 -144C-40 -154 40 -154 80 -144C98 -138 114 -112 122 -36Z", 0, 0, 1);
  b.form("#0b1c26", "M-94 -46C-88 -98 -78 -118 -66 -122C-34 -130 34 -130 66 -122C78 -118 88 -98 94 -46Z", 0, 0, 1);
  b.form("#cfeef030", "M-60 -52L-30 -124H8L-24 -52Z", 0, 0, 1);
  b.round(-166, -44, 332, 142, 34, "#1b3440");
  b.round(-160, -38, 320, 128, 30, b.shade(-38, 90, "#9ad6c8", "#5c9c98", "#2f5f68"));
  b.rect(-150, -4, 300, 4, "#2a5560");
  b.round(-42, 14, 84, 30, 4, "#dfe6d8");
  b.round(-172, 66, 344, 32, 14, b.shade(66, 98, "#b9cdd2", "#5b7480", "#2a3c48"));
  for (const [x, y] of HAZARD) { b.round(x - 22, y - 26, 44, 52, 9, "#3a1512"); b.round(x - 18, y - 22, 36, 20, 5, "#ffb03c"); b.round(x - 18, y + 2, 36, 20, 5, "#c2382c"); }
  pen.restore();
}

/** A long wet hand's print, its fingers `a` from upright. */
function print(b: Brush, x: number, y: number, a: number, k: number, color: string): void {
  const at = (r: number, t: number): readonly [number, number] => [x + r * k * Math.sin(a + t), y - r * k * Math.cos(a + t)];
  b.oval(x, y, 15 * k, 15 * k, color);
  for (const [t, r] of [[-0.62, 62], [-0.28, 78], [0.04, 82], [0.34, 72], [1.1, 44]] as const) b.stroke(color, 8 * k, at(12, t), at(r * 0.55, t * 0.96), at(r, t * 0.86));
}

/** One of the smaller mouths, its grate still in it. */
function mouth(b: Brush, pen: Pen, x: number, y: number, r: number): void {
  disc(pen, x, y, r + 26, "#5d7c8a");
  disc(pen, x, y, r + 8, "#24404f");
  disc(pen, x, y, r, "#050b12");
  pen.strokeStyle = "#6f8f9c";
  pen.lineWidth = 9;
  pen.beginPath();
  for (let k = -3; k <= 3; k++) { const dx = k * r * 0.27, h = Math.sqrt(r * r - dx * dx); pen.moveTo(x + dx, y - h); pen.lineTo(x + dx, y + h); }
  pen.stroke();
  b.rect(x - 9, y + r, 18, FLOOR - y - r, "#0f202c90");
}

/** The great drain's own grate, off and leaned against the wall: a ring seen from the side, its bars bent out from behind. */
function grate(b: Brush, pen: Pen, x: number, y: number, r: number): void {
  pen.save();
  pen.translate(x, y);
  pen.rotate(0.12);
  pen.scale(0.46, 1);
  for (const [color, wide, off] of [["#0a1620", 22, 14], ["#5f7f8c", 18, 0]] as const) {
    pen.strokeStyle = color;
    pen.lineWidth = wide;
    pen.beginPath();
    pen.arc(off, 0, r, 0, Math.PI * 2);
    for (let k = -3; k <= 3; k++) { const dx = k * r * 0.27, h = Math.sqrt(r * r - dx * dx), out = 96 - Math.abs(k) * 17; pen.moveTo(off + dx, -h); pen.quadraticCurveTo(off + dx + out, 10, off + dx, h); }
    pen.stroke();
  }
  pen.restore();
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.storm_drains), random = randomSource(19), { x, y, r } = DRAIN;
  night(b, pen, random, 132, 84);
  // The channel's side: poured in lifts, stained where the water comes over it.
  b.rect(-1920, 118, 3840, FLOOR - 118, b.shade(118, FLOOR, "#5b7b89", "#486675", "#26414f"));
  b.rect(-1920, 112, 3840, 16, "#93b2bd");
  for (let at = 230; at < FLOOR; at += 118) { b.rect(-1920, at, 3840, 4, "#22394780"); b.rect(-1920, at + 4, 3840, 3, "#93b2bd30"); }
  for (let at = -1860; at < 1920; at += 410) b.rect(at, 128, 4, FLOOR - 128, "#22394780");
  for (let k = 0; k < 40; k++) { const at = -1900 + random() * 3800, w = 14 + random() * 46, long = 90 + random() * 300; b.rect(at, 128, w, long, b.shade(128, 128 + long, "#1b303d70", "#1b303d00")); }
  // A rail along the top of it, broken where the car came through.
  for (let at = -1900; at < 1920; at += 118) if (Math.abs(at - x) > 190) b.rect(at, 34, 8, 80, "#7c9ba7");
  for (const top of [34, 72]) { b.rect(-1920, top, x - 170 + 1920, 7, "#8fadb8"); b.rect(x + 200, top, 1920 - x - 200, 7, "#8fadb8"); b.stroke("#8fadb8", 7, [x - 172, top + 3], [x - 120, top + 26], [x - 104, top + 70]); b.stroke("#8fadb8", 7, [x + 202, top + 3], [x + 160, top + 20], [x + 150, top + 58]); }
  for (const [at, my, mr] of [[-1330, 470, 128], [330, 452, 138], [1010, 470, 128], [1650, 452, 138]] as const) mouth(b, pen, at, my, mr);
  dusk(pen, "10 19 30", { x, y: 380, w: 420, h: 400 }, { top: 0.38, low: 0.42, side: 0.26, most: 0.88 });
  b.glow(x, y, 520, 430, "#ff9a3c34");
  // Two tracks down the wall into it.
  for (const s of [-1, 1]) b.shape("#13232ec0", [x + s * 112 - 17, 120], [x + s * 112 + 17, 120], [x + s * 124 + 20, y - 120], [x + s * 124 - 18, y - 120]);
  grate(b, pen, x + r + 128, FLOOR - 172, 178);
  disc(pen, x, y, r + 44, b.shade(y - r, y + r, "#a9c3c9", "#6f8d99", "#3f5b69"));
  disc(pen, x, y, r + 14, "#1d3543");
  disc(pen, x, y, r, "#04090f");
  car(b, pen);
  // Hands: on the rim, on the wall about it, and on the car.
  const wet = "#0f2430b0", mud = "#cfe0dc9c";
  for (const [a, far, k] of [[-2.5, 8, 1], [-2.02, 14, 1.1], [-1.2, 6, 1.05], [-0.72, 12, 1.1], [-0.2, 6, 1], [0.42, 8, 1.05], [2.7, 10, 1.05], [3.24, 6, 1.1]] as const) print(b, x + Math.cos(a) * (r + far), y + Math.sin(a) * (r + far), a + Math.PI / 2, k, wet);
  for (const [px, py, a, k] of [[-102, 470, 0.3, 0.7], [70, 420, -0.5, 0.72], [-10, 330, 0.1, 0.62]] as const) print(b, x + px, py, a, k, mud);
  // What little water there is runs out under it.
  b.shape(b.shade(y + r - 30, FLOOR, "#5d8c98", "#a9d6d8"), [x - 60, y + r - 24], [x + 66, y + r - 26], [x + 88, FLOOR], [x - 84, FLOOR]);
  for (const [hx, hy] of HAZARD) { const c = Math.cos(CAR.a), s = Math.sin(CAR.a); b.glow(CAR.x + hx * c - (hy - 12) * s, CAR.y + hx * s + (hy - 12) * c, 170, 150, `${signal}a0`); }
  b.rect(-1920, 640, 3840, 80, b.shade(640, FLOOR, `${deep}00`, `${deep}70`));
}

export const storm_drains: Room = {
  wall,
  tints: { bed: "#48626e", slime: "#2c4a44", lamp: "#ffa03c" },
  // The channel's bed, a gutter down its middle with water in it, silt to either side.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float bend = .5*sin(pos.x*.45+.8), deepest = 1. - smoothstep(.5,1.5,abs(pos.y + 3.5 + bend));
    float blot = sin(pos.x*1.9+sin(pos.y*2.7))*sin(pos.y*2.3+sin(pos.x*1.3));
    vec3 color = mix(bed*(.86+.14*blot), slime, .55*(1.-deepest)*smoothstep(.1,.7,blot)) * (.08 + .15*near);
    float seam = line(fract(pos.x/4.1+.37)-.5,.004);
    color *= 1. - .5*seam*(1.-deepest);
    float run = sin(pos.x*3.1 - clock*1.9 + 2.*sin(pos.y*5.))*.5 + sin(pos.x*7.3 - clock*3.1)*.3;
    float water = max(deepest, 1. - smoothstep(.5,1.1,length(vec2(pos.x + ${(-DRAIN.x / 100).toFixed(2)}, (pos.y+5.3)*.9))));
    color = mix(color, color*.45, water);
    color += shine(pos + vec2(.012,.05)*run*water, vec2(.006,.03)) * (.06 + .5*water);
    float over = length(vec2(pos.x + ${(-DRAIN.x / 100).toFixed(2)}, (pos.y + 5.)*1.3));
    color += lamp * (.45+.55*step(.5,fract(clock*.62+.25))) * .15 * exp(-over*over*.12) * (.6+.7*water);
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    // The car, over the painted one, for when it is pulled; its two lights, on and off as somebody left them.
    const w = 440, h = 420;
    const drawn = patch({ x: CAR.x - w / 2, y: CAR.y - h / 2, w, h }, 1, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(w, h, (pen) => { pen.translate(w / 2 - CAR.x, h / 2 - CAR.y); car(brush(pen, ROOM_INKS.storm_drains), pen); }) }));
    const still = drawn.position.clone(), c = Math.cos(CAR.a), s = Math.sin(CAR.a);
    const lights = HAZARD.map(([hx, hy]) => { const x = CAR.x + hx * c - (hy - 12) * s, y = CAR.y + hx * s + (hy - 12) * c; return { on: patch({ x: x - 190, y: y - 170, w: 380, h: 340 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })), off: patch({ x: x - 24, y: y - 18, w: 48, h: 36 }, 2, new THREE.MeshBasicMaterial({ map: soft, color: "#3a1512", transparent: true, depthWrite: false })) }; });
    return (time) => {
      const lit = (time * 0.62 + 0.25) % 1, on = lit < 0.5 ? Math.min(1, lit * 14) : Math.max(0, 1 - (lit - 0.5) * 9);
      for (const l of lights) { l.on.material.opacity = 0.5 * on; l.off.material.opacity = 0.95 * (1 - on); }
      const t = time % 9.5, tug = t > 6 && t < 7.4 ? Math.exp(-(t - 6) * 2.6) * Math.sin((t - 6) * 21) : 0;
      drawn.position.set(still.x + 0.02 * tug, still.y - 0.045 * Math.abs(tug), still.z);
      drawn.rotation.z = 0.02 * tug;
    };
  },
};
