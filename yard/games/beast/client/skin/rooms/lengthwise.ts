import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk, placed } from "./strokes.ts";

// Two Chairs (2026-12-23): the block seen from its end, all of its length, so that everything in the room goes off to one far
// light over everybody's heads. Two lanes are taped down the middle, a pair of wheels has been down each, many times; and far
// down there was paper across them, between two mops, for whoever comes first. It is torn: they are here, each at its lane's end.

const { deep, light, signal } = ROOM_INKS.lengthwise;

/** Where all its lines go, and how wide and tall the way is here, at the picture's own wall: its left and right, its foot. */
const VP = { x: 440, y: 232 } as const, NEAR = { x0: -700, x1: 1580, top: -420, foot: FLOOR } as const;
/** A place in the passage: `u` from its left wall to its right, `v` from its ceiling to its floor, `far` 1 here and nearer 0 the further off. */
const at = (u: number, v: number, far: number): readonly [number, number] => [VP.x + (NEAR.x0 + (NEAR.x1 - NEAR.x0) * u - VP.x) * far, VP.y + (NEAR.top + (NEAR.foot - NEAR.top) * v - VP.y) * far];
/** How far off the nth cell's edge is. */
const depth = (n: number): number => 1 / (1 + 0.42 * n);
const CELLS = 30, END = depth(CELLS);
/** How far down it the paper was. */
const LINE = 0.4;

function passage(b: Brush, pen: Pen): void {
  const quad = (color: string | CanvasGradient, a: readonly [number, number], c: readonly [number, number], d: readonly [number, number], e: readonly [number, number]): void => b.shape(color, a, c, d, e);
  // Its ceiling, floor and two walls, going off into the light.
  quad(b.shade(0, VP.y, "#6d4a48", "#d9a898"), at(0, 0, 1), at(1, 0, 1), at(1, 0, END), at(0, 0, END));
  quad(b.shade(VP.y, FLOOR, "#ffe9d2", "#c98f80", "#7a4a4a"), at(0, 1, END), at(1, 1, END), at(1, 1, 1), at(0, 1, 1));
  for (const u of [0, 1] as const) {
    const ink = (...c: string[]): CanvasGradient => (u === 0 ? b.across(at(0, 0, 1)[0], at(0, 0, END)[0], ...c) : b.across(at(1, 0, END)[0], at(1, 0, 1)[0], ...[...c].reverse()));
    quad(ink("#8a6a5c", "#e0bfa4", "#fff0da"), at(u, 0, 1), at(u, 0, END), at(u, 0.52, END), at(u, 0.52, 1));
    quad(ink("#7c3f42", "#d87c70", "#ffc4ac"), at(u, 0.52, 1), at(u, 0.52, END), at(u, 1, END), at(u, 1, 1));
    quad(ink("#4a2228", "#a04a4c", "#e89a88"), at(u, 0.505, 1), at(u, 0.505, END), at(u, 0.53, END), at(u, 0.53, 1));
    // Cell after cell down it.
    for (const [part, color] of [[[0, 1], "#3a1c24"], [[0.1, 0.9], "#241016"]] as const) {
      pen.fillStyle = color;
      pen.globalAlpha = part[0] === 0 ? 0.9 : 0.85;
      pen.beginPath();
      for (let n = 0; n < CELLS - 1; n++) {
        const [near, off] = [depth(n + 0.22 + part[0] * 0.55), depth(n + 0.22 + part[1] * 0.55)], top = 0.34 + part[0] * 0.2;
        [at(u, top, near), at(u, top, off), at(u, 1, off), at(u, 1, near)].forEach(([x, y], k) => (k === 0 ? pen.moveTo(x, y) : pen.lineTo(x, y)));
        pen.closePath();
      }
      pen.fill();
      pen.globalAlpha = 1;
    }
  }
  // Its lamps, one behind another along the ceiling.
  pen.fillStyle = "#fffaf0";
  pen.beginPath();
  for (let n = 0; n < CELLS - 1; n++) { [at(0.44, 0, depth(n + 0.15)), at(0.56, 0, depth(n + 0.15)), at(0.56, 0, depth(n + 0.62)), at(0.44, 0, depth(n + 0.62))].forEach(([x, y], k) => (k === 0 ? pen.moveTo(x, y) : pen.lineTo(x, y))); pen.closePath(); }
  pen.fill();
  // The lanes: white tape in pieces, laid by hand; between them what the wheels have left.
  pen.fillStyle = "#fff6e4";
  pen.beginPath();
  for (const u of [0.255, 0.5, 0.745]) for (let n = 0; n < 46; n++) { const [near, off] = [depth(n * 0.6), depth(n * 0.6 + 0.4)], w = 0.007; [at(u - w, 1, near), at(u + w, 1, near), at(u + w, 1, off), at(u - w, 1, off)].forEach(([x, y], k) => (k === 0 ? pen.moveTo(x, y) : pen.lineTo(x, y))); pen.closePath(); }
  pen.fill();
  for (const lane of [0.377, 0.623]) for (const off of [-0.03, 0.03]) b.stroke("#4a222890", 5, ...Array.from({ length: 30 }, (_, k) => at(lane + off + 0.022 * Math.sin(k * 0.9 + lane * 20), 1, depth(k * 0.8))));
  // Its far end: a window, so far off that it is only light.
  const [x0, y0] = at(0, 0, END), [x1, y1] = at(1, 1, END);
  b.rect(x0, y0, x1 - x0, y1 - y0, "#fffdf6");
}

/** One of the two mops the paper was tied to: head up in its bucket. */
function mop(b: Brush, x: number, foot: number, s: 1 | -1): void {
  b.stroke("#5a2c22", 13, [x, foot - 40], [x + s * 10, foot - 262]);
  b.stroke("#e8b078", 6, [x - 2, foot - 40], [x + s * 10 - 2, foot - 262]);
  const top = foot - 268, tx = x + s * 10;
  for (let k = -4; k <= 4; k++) b.stroke(k % 2 === 0 ? "#fff6e4" : "#d9c0a8", 10, [tx, top], [tx + k * 9, top - 34 + Math.abs(k) * 5], [tx + k * 14, top + 14 + (k % 3) * 7]);
  b.form(b.across(x - 46, x + 46, "#2f6f78", "#6fc0c0", "#1c4650"), "M-44 -62H44L34 0H-34Z", x, foot, 1);
  b.rect(x - 48, foot - 68, 96, 10, "#a9e0dc");
}

/** Where the two stand, and where on them the paper was tied. */
const FOOT = VP.y + (FLOOR - VP.y) * LINE, MOPS = [at(0.23, 1, LINE)[0], at(0.77, 1, LINE)[0]] as const, SIZE = 0.62, TIED = FOOT - 196 * SIZE;

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.lengthwise), random = randomSource(59);
  // The wall the way opens in: the same cream over the same salmon, a skirting, nothing on it.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#b89a88", "#a88474"));
  b.rect(-1920, 322, 3840, FLOOR - 322, b.shade(322, FLOOR, "#b4655c", "#8a464a"));
  b.rect(-1920, 312, 3840, 18, b.shade(312, 330, "#e8a08c", "#5c2a30"));
  b.rect(-1920, 676, 3840, 32, "#5c2a30");
  for (let k = 0; k < 50; k++) { const x = -1900 + random() * 3800, y = 20 + random() * 620; b.oval(x, y, 8 + random() * 34, 3 + random() * 12, random() > 0.5 ? "#5c2a3018" : "#ffe9d21c"); }
  // Trolley scars at the height of a trolley.
  for (let k = 0; k < 24; k++) { const x = NEAR.x1 + 60 + random() * 1700, y = 520 + random() * 60; b.stroke("#e8a08c60", 3, [x, y], [x + 40 + random() * 160, y + (random() - 0.5) * 10]); }
  pen.save();
  pen.beginPath();
  pen.rect(NEAR.x0, 0, NEAR.x1 - NEAR.x0, FLOOR);
  pen.clip();
  passage(b, pen);
  pen.restore();
  for (const x of [NEAR.x0 - 30, NEAR.x1]) b.rect(x, 0, 30, FLOOR, b.across(x, x + 30, "#7a4a44", "#4a2a2c", "#2c161a"));
  // Only its far end is lit: near us it is as dark as the rest, for heads and numbers stand there.
  dusk(pen, "33 17 22", { x: VP.x, y: VP.y + 20, w: 430, h: 190 }, { top: 0.6, low: 0.26, side: 0.12, most: 0.88 });
  b.glow(VP.x, VP.y, 460, 260, `${signal}38`);
  b.glow(VP.x, VP.y, 170, 120, `${light}70`);
  for (const [k, x] of MOPS.entries()) placed(pen, x, FOOT, 0, SIZE, () => mop(b, 0, 0, k === 0 ? -1 : 1));
  b.rect(-1920, 620, 3840, 88, b.shade(620, FLOOR, `${deep}00`, `${deep}68`));
}

export const lengthwise: Room = {
  wall,
  tints: { lino: "#8f625c", dark: "#1c0f14", lamp: "#ffdcc0", tape: "#fff2dc" },
  // The same lino; the two lanes come out of the passage and end here, in a tangle of wheel marks.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec3 color = lino * (.06 + .13*near);
    color *= .91 + .11*sin(pos.x*1.9+sin(pos.y*1.4))*sin(pos.y*1.6);
    color = mix(color, dark*.4, .6*line(fract(pos.x/3.4+.4)-.5,.003));
    float down = pos.y + 6., spread = 1. + .11*down;
    float across = (pos.x + ${(-VP.x / 100).toFixed(2)}) / spread, way = (1. - smoothstep(4.6,8.,abs(across))) * exp(-.25*down);
    color += lamp * way * .09;
    float lanes = 0.;
    for (int k = -1; k < 2; k++) lanes += 1. - smoothstep(.05,.05+fwidth(across)*1.2,abs(across - float(k)*5.6));
    color = mix(color, tape*(.1+.16*way), min(lanes,1.) * step(.3,fract(down*.62)) * (1.-smoothstep(1.9,2.1,down)));
    float marks = 0.;
    for (int k = 0; k < 2; k++) { float s = k == 0 ? -1. : 1.; for (int j = 0; j < 2; j++) { float bend = s*2.8 + (float(j)-.5)*1.1 + .5*sin(down*1.3 + s*1.1)*smoothstep(1.2,3.4,down) + .26*down*down*.12*s; marks += 1. - smoothstep(.025,.05+fwidth(across),abs(across - bend)); } }
    color = mix(color, dark*.35, min(marks,1.) * .55 * (1.-smoothstep(3.6,5.,down)));
    color += shine(pos, vec2(.006,.04)) * (.12 + .14*near);
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const glow = patch({ x: VP.x - 420, y: VP.y - 260, w: 840, h: 520 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    // Something goes over the way, far down it, and comes back: a chair on its own.
    const chair = patch({ x: VP.x - 15, y: VP.y + (FLOOR - VP.y) * END - 42, w: 30, h: 42 }, 2, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(64, 88, (pen) => { const b = brush(pen, ROOM_INKS.lengthwise), ink = "#4a2026"; b.round(14, 2, 36, 40, 9, ink); b.rect(29, 40, 6, 14, ink); b.round(8, 48, 48, 11, 5, ink); b.rect(29, 58, 6, 16, ink); b.stroke(ink, 5, [10, 80], [32, 72], [54, 80]); for (const x of [10, 32, 54]) b.oval(x, 82, 5, 5, ink); }) }));
    // The paper's two ends, still in the draught of whoever went through it.
    const w = 200 * SIZE, h = 190 * SIZE, ends = [1, -1].map((s, k) => ({ s, x: MOPS[k]!, mesh: patch({ x: 0, y: 0, w, h }, 3, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(200, 190, (pen) => {
      if (s < 0) { pen.translate(200, 0); pen.scale(-1, 1); }
      const b = brush(pen, ROOM_INKS.lengthwise);
      b.form(b.across(0, 200, "#fff6e4", "#ffffff", "#e8cdb8"), "M4 8C50 18 82 30 104 58C124 84 122 118 142 146L160 138L166 158L184 152L176 184C138 186 112 160 102 128C94 100 74 74 4 58Z", 0, 0, 1);
      b.stroke("#c9a894", 3, [8, 34], [60, 48], [100, 84], [118, 128], [150, 160]);
      for (const [x, y] of [[44, 26], [84, 48], [108, 92], [128, 140]] as const) b.stroke("#c9a89480", 2, [x - 12, y + 24], [x + 10, y]);
    }) })) }));
    return (time) => {
      glow.material.opacity = 0.16 + 0.015 * Math.sin(time * 5.3) * Math.sin(time * 1.3);
      const t = (time % 12) / 12, over = t < 0.3 ? t / 0.3 : t > 0.5 && t < 0.8 ? 1 - (t - 0.5) / 0.3 : t < 0.5 ? 1 : 0, x = VP.x - 60 + 120 * over;
      chair.position.x = x / 100;
      for (const { s, x: from, mesh } of ends) {
        const a = s * (0.05 * Math.sin(time * 1.9 + s) + 0.03 * Math.sin(time * 4.3)), c = Math.cos(a), n = Math.sin(a), half = w / 2, drop = h / 2 - 28 * SIZE;
        mesh.rotation.z = -a;
        mesh.position.x = (from + s * half * c - drop * n) / 100;
        mesh.position.y = (540 - TIED - drop * c - s * half * n) / 100;
      }
    };
  },
};
