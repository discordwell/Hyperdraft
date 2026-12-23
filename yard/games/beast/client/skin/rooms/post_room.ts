import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk, placed } from "./strokes.ts";

// The Post Room (2026-12-23): pigeonholes over a red wall, the chute from upstairs that nobody has stopped, and what came down
// it. Under the lamp stands the one parcel that has not been called for. It has holes to breathe by, and a tail.

const { deep, light, signal } = ROOM_INKS.post_room;

/** The parcel under the lamp: the middle of its foot, its half width, how tall; the bench it stands on. */
const BOX = { x: -478, foot: 598, half: 168, tall: 250 } as const, LAMP = { x: -478, y: 178 } as const;
/** Where the tail comes out, and how long a piece of it is. */
const TAIL = { x: BOX.x + 128, y: BOX.foot - 150 } as const;

/** A parcel: kraft paper, its near side, its top, tape or string, a stamp without a picture. */
function parcel(b: Brush, x: number, foot: number, w: number, h: number, paper: readonly [string, string, string], tied: "tape" | "string", stamp: string): void {
  const l = x - w / 2, t = foot - h, d = Math.min(26, h * 0.2);
  b.shape("#1c0a0c", [l - 4, foot + 3], [l - 4, t - 2], [l + d - 2, t - d - 4], [l + w + d + 2, t - d - 4], [l + w + d + 4, foot - d], [l + w + 3, foot + 3]);
  b.rect(l, t, w, h, b.shade(t, foot, paper[0], paper[1]));
  b.shape(paper[0], [l, t], [l + d, t - d], [l + w + d, t - d], [l + w, t]);
  b.shape(paper[2], [l + w, t], [l + w + d, t - d], [l + w + d, foot - d], [l + w, foot]);
  if (tied === "tape") { b.rect(x - 11, t, 22, h * 0.36, "#f0d8a0a0"); b.shape("#fff0c0a0", [x - 11, t], [x - 11 + d, t - d], [x + 11 + d, t - d], [x + 11, t]); }
  else { b.rect(x - 2, t, 4, h, "#7c2a24"); b.rect(l, t + h * 0.45, w, 4, "#7c2a24"); }
  b.rect(l + w - Math.min(38, w * 0.3), t + 10, Math.min(26, w * 0.2), Math.min(32, h * 0.3), stamp);
}
const KRAFT = [["#d8a46a", "#a8703e", "#70442a"], ["#c8b490", "#9a8058", "#64503a"], ["#b88058", "#885438", "#583224"]] as const, STAMPS = ["#5aa0a8", "#e8dcc0", "#7a62a8", "#d8b84a"] as const;

/** Pigeonholes, most with a letter in them that has slid to one side. */
function holes(b: Brush, random: () => number): void {
  const x0 = -90, w = 92, h = 74;
  b.rect(x0 - 14, 52, 19 * w + 28, 5 * h + 22, "#2a0c10");
  b.rect(x0 - 9, 57, 19 * w + 18, 5 * h + 12, "#a85c3c");
  for (let row = 0; row < 5; row++) for (let col = 0; col < 19; col++) {
    const x = x0 + col * w, y = 62 + row * h;
    b.rect(x + 4, y + 3, w - 8, h - 7, "#1c080c");
    b.rect(x + 4, y + h - 9, w - 8, 5, "#7a3c28");
    const n = Math.floor(random() * 3.4);
    for (let k = 0; k < n; k++) { const at = x + 10 + k * 13 + random() * 8, lean = 10 + random() * 14; b.shape(["#e8dcc0", "#d8b8a0", "#b8ccd0"][(k + col) % 3]!, [at + lean, y + 14 + random() * 10], [at + lean + 6, y + 16], [at + 8, y + h - 9], [at, y + h - 9]); }
  }
}
/** The chute from upstairs, down from the right; a few things on the way. */
function chute(b: Brush, pen: Pen): void {
  const from = [1840, -40] as const, to = [420, 560] as const, a = Math.atan2(to[1] - from[1], to[0] - from[0]);
  for (const [off, c] of [[0, "#1c0a0c"], [6, "#b8c0c4"], [18, "#7c868c"], [62, "#525c64"]] as const) b.shape(c, [from[0], from[1] + off], [to[0], to[1] + off], [to[0], to[1] + 78 - off * 0.1], [from[0], from[1] + 78 - off * 0.1]);
  for (const t of [0.2, 0.46, 0.72]) { const x = from[0] + (to[0] - from[0]) * t, y = from[1] + (to[1] - from[1]) * t; b.stroke("#1c0a0c", 16, [x + 20, y + 74], [x + 20, FLOOR]); b.stroke("#6c767e", 8, [x + 20, y + 74], [x + 20, FLOOR]); }
  for (const [t, w, h, k] of [[0.16, 120, 84, 0], [0.4, 90, 96, 1], [0.66, 140, 70, 2]] as const) placed(pen, from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t + 8, a + Math.PI, 1, () => parcel(b, 0, 0, w, h, KRAFT[k], k === 1 ? "string" : "tape", STAMPS[k]!));
}
/** The heap at the foot of the chute, and what has been stacked at the left. */
function heaps(b: Brush, pen: Pen, random: () => number): void {
  for (const [x, foot, w, h, k, a] of [
    [-1800, 708, 200, 180, 0, 0], [-1590, 708, 160, 120, 1, 0], [-1790, 528, 150, 110, 2, 0.05], [-1420, 708, 150, 190, 2, 0], [-1240, 708, 180, 110, 0, 0], [-1590, 588, 120, 140, 0, -0.04], [-1230, 598, 130, 90, 1, 0.06], [-1420, 518, 110, 90, 1, 0.08], [-1040, 708, 170, 150, 1, 0],
    [120, 708, 190, 130, 0, 0.02], [330, 708, 180, 190, 2, 0], [530, 708, 210, 140, 1, -0.02], [230, 574, 130, 100, 1, 0.12], [470, 560, 150, 92, 0, -0.2], [720, 708, 150, 90, 2, 0.1],
  ] as const) placed(pen, x, foot, a, 1, () => parcel(b, 0, 0, w, h, KRAFT[k], random() > 0.5 ? "tape" : "string", STAMPS[Math.floor(random() * 4)]!));
}

/** The one under the lamp. */
function box(b: Brush, pen: Pen): void {
  const { x, foot, half, tall } = BOX, top = foot - tall;
  b.rect(x - 330, foot, 660, 24, "#1c0a0c"); b.rect(x - 326, foot + 3, 652, 16, b.shade(foot, foot + 20, "#e0a070", "#8a4c34"));
  for (const dx of [-300, 276]) b.rect(x + dx, foot + 22, 24, FLOOR - foot - 22, "#5a2c22");
  b.oval(x + 10, foot + 6, half + 34, 9, "#1c0a0c90");
  parcel(b, x, foot, half * 2, tall, ["#f0c080", "#d09450", "#8a5430"], "tape", "#5aa0a8");
  // The holes were made from outside; the long tears beside them were not.
  for (const [dx, dy] of [[-122, 158], [-92, 176], [-104, 134], [-74, 150], [-118, 192]] as const) { b.oval(x + dx, top + dy, 9, 9, "#2a1008"); b.oval(x + dx + 1, top + dy + 2, 7, 6, "#080304"); }
  pen.lineCap = "round";
  for (const [dx, dy] of [[-24, 128], [2, 118], [28, 124]] as const) { b.shape("#2a1008", [x + dx, top + dy], [x + dx + 7, top + dy + 34], [x + dx + 2, top + dy + 74], [x + dx - 5, top + dy + 32]); b.stroke("#ffe0a8", 2, [x + dx + 6, top + dy + 12], [x + dx + 8, top + dy + 36], [x + dx + 4, top + dy + 66]); }
  // String round it twice, and once more to be sure.
  for (const [ax, ay, bx, by] of [[-half, 96, half, 84], [-half, 214, half, 222]] as const) { b.stroke("#5a1c18", 8, [x + ax, top + ay], [x + bx, top + by]); b.stroke("#e85a48", 4, [x + ax, top + ay - 1], [x + bx, top + by - 1]); }
  b.oval(TAIL.x, TAIL.y, 24, 21, "#2a1008"); b.oval(TAIL.x + 1, TAIL.y + 2, 20, 17, "#080304");
}
/** The tail, from its root at 0,0 out to the right and down: rings, and a tuft at its end. */
function tail(b: Brush, pen: Pen): void {
  const way = "M0 0C40 -34 92 -20 98 26C104 72 70 96 96 128C110 146 140 142 150 122", path = new Path2D(way);
  pen.lineCap = "round";
  for (const [c, w] of [["#160a14", 32], ["#6a9a8c", 23]] as const) { pen.strokeStyle = c; pen.lineWidth = w; pen.stroke(path); }
  pen.save(); pen.setLineDash([13, 17]); pen.lineCap = "butt"; pen.strokeStyle = "#2c4c54"; pen.lineWidth = 23; pen.stroke(path); pen.restore();
  pen.strokeStyle = "#d0f0d870"; pen.lineWidth = 5; pen.save(); pen.translate(-3, -6); pen.stroke(path); pen.restore();
  b.form("#e8764a", "M-16 8C-26 -12 -12 -34 8 -46C6 -30 16 -30 24 -40C26 -20 20 4 2 14Z", 152, 122, 1, ["#160a14", 6]);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.post_room), random = randomSource(139);
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#b03a30", "#c4483a", "#7c2622"));
  for (let x = -1920; x < 1920; x += 58) { b.rect(x, 0, 4, FLOOR, "#5a161878"); b.rect(x + 4, 0, 2, FLOOR, "#ff987838"); }
  b.rect(-1920, 24, 3840, 18, b.shade(24, 42, "#e8785c", "#7c2622"));
  holes(b, random);
  heaps(b, pen, random);
  chute(b, pen);
  dusk(pen, "24 8 14", { x: BOX.x, y: 400, w: 380, h: 330 }, { top: 0.5, low: 0.38, side: 0.14, most: 0.89 });
  b.shape(b.shade(LAMP.y, 620, `${light}5c`, `${light}08`), [LAMP.x - 62, LAMP.y + 20], [LAMP.x + 62, LAMP.y + 20], [LAMP.x + 290, 620], [LAMP.x - 290, 620]);
  b.glow(BOX.x, 420, 420, 330, `${signal}34`);
  box(b, pen);
  // The lamp over the bench.
  b.stroke("#1c0a0c", 12, [LAMP.x, -10], [LAMP.x, LAMP.y - 40]);
  b.form(b.across(-90, 90, "#2f8a78", "#8ae0c0", "#1f5c54"), "M-92 20C-84 -30 -46 -48 0 -48C46 -48 84 -30 92 20Z", LAMP.x, LAMP.y, 1, ["#1c0a0c", 7]);
  b.oval(LAMP.x, LAMP.y + 20, 80, 11, light);
  b.glow(LAMP.x, LAMP.y + 36, 200, 110, `${light}58`);
  b.rect(-1920, 620, 3840, 88, b.shade(620, FLOOR, `${deep}00`, `${deep}90`));
}

export const post_room: Room = {
  wall,
  tints: { board: "#9a6450", gap: "#1a0a0c", lamp: light },
  // Boards, with the shine worn off them where the sacks are dragged.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float lane = floor(pos.x*1.15), at = pos.y*.16 + fract(lane*.37)*3.;
    float own = fract(sin(dot(vec2(floor(at+.5),lane),vec2(12.99,78.2)))*437.5), seam = min(line(fract(pos.x*1.15)-.5,.012) + line(fract(at)-.5,.0035), 1.);
    vec3 color = mix(board*(.72+.44*own), gap, .8*seam) * (.07 + .13*near);
    float drag = 1.-smoothstep(.5,1.5,abs(pos.x + 1.6 - .5*(pos.y+6.)));
    color *= 1. + .35*drag;
    color += lamp * .1 * exp(-pow((pos.x - ${(BOX.x / 100).toFixed(2)})*.34,2.)) * exp(-.42*(pos.y+6.));
    color += shine(pos, vec2(.02,.07)) * .07;
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const W = 220, H = 210, OX = 24, OY = 52, wags = patch({ x: TAIL.x - OX, y: TAIL.y - OY, w: W, h: H }, 2, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(W, H, (pen) => placed(pen, OX, OY, 0, 1, () => tail(brush(pen, ROOM_INKS.post_room), pen))) }));
    const glow = patch({ x: BOX.x - 380, y: 90, w: 760, h: 620 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      const a = 0.1 * Math.sin(time * 1.5) + 0.07 * Math.sin(time * 4.3) * Math.max(0, Math.sin(time * 0.6)), dx = W / 2 - OX, dy = H / 2 - OY;
      wags.rotation.z = -a;
      wags.position.set((TAIL.x + dx * Math.cos(a) - dy * Math.sin(a)) / 100, (540 - TAIL.y - dx * Math.sin(a) - dy * Math.cos(a)) / 100, wags.position.z);
      glow.material.opacity = 0.09 + 0.012 * Math.sin(time * 1.4);
    };
  },
};
