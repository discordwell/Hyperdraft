import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, disc, dusk } from "./strokes.ts";

// Lab Four (2026-12-23): two shelves of tanks from wall to wall, and in the foot of every one the same small round hole. In one
// the lamp is on yet, for there is water in it still, and it runs out. For the last of them, which was bigger by then, that
// tank is burst from top to foot, and so is the duct over it.

const { deep, light, signal } = ROOM_INKS.lab;

/** The tanks: how far apart, how wide and tall, and the two shelves they stand on. */
const EVERY = 268, WIDE = 216, TALL = 252, SHELVES = [352, 664] as const;
/** The one that is lit: its middle and its shelf; how far down the water is; its hole. */
const LIT = { x: -512, foot: SHELVES[0], water: 178 } as const;
const HOLE = { dx: 30, up: 46, r: 21 } as const;
const DUCT = { y: 14, h: 62 } as const;

/** The hole somebody small made, neat as a coin's: its cut edge catches what light there is. */
function hole(pen: Pen, x: number, y: number, edge: string): void {
  disc(pen, x, y, HOLE.r + 4, edge);
  disc(pen, x + 1.5, y + 2, HOLE.r, "#04090c");
}

/** A tank on its shelf: its foot with the lamp in it, the glass, its lid. */
function tank(b: Brush, pen: Pen, x: number, foot: number, lit: boolean): void {
  const left = x - WIDE / 2, top = foot - TALL;
  b.round(left - 10, foot - 24, WIDE + 20, 24, 6, b.shade(foot - 24, foot, "#7fa0a4", "#33535c"));
  b.round(left - 8, top - 14, WIDE + 16, 24, 8, b.shade(top - 14, top + 10, "#a9c4c4", "#476a72"));
  b.rect(left, top + 10, WIDE, TALL - 34, lit ? "#1d5a4a" : b.across(left, left + WIDE, "#1d3d46", "#10262e", "#17333b"));
  b.rect(left + 14, top + 20, 9, TALL - 60, "#cfeef048");
  b.rect(left + 30, top + 20, 4, TALL - 60, "#cfeef034");
  b.rect(left, top + 10, 4, TALL - 34, "#9cc4c690");
  b.rect(left + WIDE - 4, top + 10, 4, TALL - 34, "#9cc4c690");
  b.shape("#cfeef014", [left + 90, top + 10], [left + 150, top + 10], [left + 84, foot - 24], [left + 24, foot - 24]);
  if (!lit) hole(pen, x + (foot === LIT.foot ? HOLE.dx : -HOLE.dx - 14), foot - HOLE.up, "#8fb4b4");
}

/** The lit one's glass with the water in it: brightest at the lamp under it. */
function water(b: Brush, pen: Pen): void {
  const left = LIT.x - WIDE / 2, foot = LIT.foot - 24, top = LIT.water;
  b.rect(left, top, WIDE, foot - top, b.shade(top, foot, "#4fcf83", "#86f59c", "#d8ffcf"));
  b.rect(left, LIT.foot - TALL + 10, WIDE, top - LIT.foot + TALL - 10, b.shade(LIT.foot - TALL, top, "#123b38", "#2c7a5e"));
  b.oval(LIT.x, top, WIDE / 2, 7, "#c9ffcb");
  for (const [dx, dy, r] of [[-70, 60, 6], [-58, 38, 4], [-22, 84, 5], [58, 54, 6], [74, 26, 4], [-86, 100, 4]] as const) { disc(pen, LIT.x + dx, top + dy, r, "#eaffe4a0"); disc(pen, LIT.x + dx + 1, top + dy + 1, r * 0.6, "#5fd98a"); }
  // The marks of small wet hands, going up the glass to where the water was.
  for (const [dx, y, a] of [[-64, 158, -0.4], [-30, 140, 0.1], [-50, 118, -0.2]] as const) { disc(pen, LIT.x + dx, y, 8, "#a6e8c266"); for (let k = 0; k < 4; k++) { const t = a - 2.3 + k * 0.5; b.stroke("#a6e8c266", 4, [LIT.x + dx + Math.cos(t) * 9, y + Math.sin(t) * 9], [LIT.x + dx + Math.cos(t) * 17, y + Math.sin(t) * 17]); } }
}

/** What runs from the hole: out in a bow, down past the shelf and the wall to the floor. */
const STREAM = `M${LIT.x + HOLE.dx - 7} ${LIT.foot - HOLE.up + 4}C${LIT.x + HOLE.dx + 6} ${LIT.foot - 40} ${LIT.x + HOLE.dx + 13} ${LIT.foot - 6} ${LIT.x + HOLE.dx + 14} ${LIT.foot + 40}L${LIT.x + HOLE.dx + 13} ${FLOOR}H${LIT.x + HOLE.dx + 27}L${LIT.x + HOLE.dx + 25} ${LIT.foot + 40}C${LIT.x + HOLE.dx + 25} ${LIT.foot - 12} ${LIT.x + HOLE.dx + 20} ${LIT.foot - 50} ${LIT.x + HOLE.dx + 7} ${LIT.foot - HOLE.up - 6}Z`;

/** The lit tank as the last one left it: the glass out from top to foot, the lamp in its foot still on. */
function burst(b: Brush, pen: Pen): void {
  const left = LIT.x - WIDE / 2, right = LIT.x + WIDE / 2, top = LIT.foot - TALL + 10, foot = LIT.foot - 24;
  b.rect(left, top, WIDE, foot - top, b.shade(top, foot, "#0a1d1f", "#143d34", "#5fd884"));
  const shard = b.shade(top, foot, "#3a7a72", "#7fe0a0", "#e0ffd6");
  b.shape(shard, [left, top], [left + 62, top], [left + 30, top + 48], [left + 44, top + 96], [left + 14, top + 140], [left + 34, top + 176], [left, foot]);
  b.shape(shard, [right, top], [right - 34, top], [right - 20, top + 40], [right - 46, top + 78], [right - 12, top + 122], [right - 40, top + 168], [right - 58, foot], [right, foot]);
  b.shape(shard, [left + 34, foot], [left + 62, foot - 52], [left + 80, foot - 16], [left + 112, foot - 34], [left + 128, foot]);
  // The lid, thrown back on one hinge.
  pen.save();
  pen.translate(left + 6, top - 4);
  pen.rotate(-0.62);
  b.round(-8, -14, WIDE + 16, 24, 8, b.shade(-14, 10, "#a9c4c4", "#476a72"));
  pen.restore();
}

/** The duct under the ceiling. `after` it went through there: beaten out from inside all the way along, and open at its end. */
function duct(b: Brush, pen: Pen, after: boolean): void {
  const { y, h } = DUCT;
  b.rect(-1920, y, 3840, h, b.shade(y, y + h, "#a8bfc4", "#5f7f8a", "#2f4b56"));
  for (let x = -1800; x < 1920; x += 240) { b.rect(x, y - 5, 18, h + 10, "#24404b"); b.rect(x + 3, y - 5, 4, h + 10, "#b9d2d4"); }
  for (let x = -1690; x < 1920; x += 480) for (let k = 0; k < 6; k++) b.rect(x + k * 14, y + 14, 7, h - 28, "#122730");
  if (!after) return;
  for (const [x, w, d] of [[-1500, 150, 26], [-1180, 170, 34], [-880, 170, 44], [330, 160, 30], [640, 140, 22]] as const) {
    b.form("#4b6b76", `M${-w} 0C${-w * 0.5} 4 ${-w * 0.4} ${d} 0 ${d}C${w * 0.4} ${d} ${w * 0.5} 4 ${w} 0Z`, x, y + h - 2, 1);
    b.form("#9db9bd", `M${-w * 0.5} ${d * 0.5}C${-w * 0.3} ${d * 0.96} ${-w * 0.2} ${d} 0 ${d}`, x, y + h - 2, 1);
  }
  // Where it came out: a length of it is gone, and its underside hangs by one corner, beaten round from within.
  b.rect(-372, y - 6, 300, h + 12, "#04090c");
  for (const [x, w] of [[-384, 16], [-76, 16]] as const) b.rect(x, y - 8, w, h + 16, b.across(x, x + w, "#c9dcdc", "#53737d"));
  pen.save();
  pen.translate(-84, y + h + 2);
  pen.rotate(1.19);
  b.form("#0a181e90", "M10 -6L286 4C300 6 300 60 288 70L22 74C6 70 2 4 10 -6Z", 16, 0, 1);
  b.form(b.shade(0, 72, "#c9dcdc", "#7f9fa6", "#3f5d68"), "M0 -4L120 -10C150 -26 190 -24 214 -6L276 2C288 6 288 58 278 66L206 62C180 82 146 80 122 64L12 70C0 66 -4 4 0 -4Z", 0, 0, 1);
  b.form("#e4f0ee90", "M120 -4C148 -18 188 -16 212 0C186 -8 146 -10 120 -4Z", 0, 2, 1);
  for (const x of [16, 262]) for (const at of [10, 52]) disc(pen, x, at, 4, "#24404b");
  pen.restore();
}

function wall(pen: Pen, after: boolean): void {
  const b = brush(pen, ROOM_INKS.lab), random = randomSource(4);
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#274b57", "#2f5863", "#17323c"));
  // Tiles behind it all, and pipes from shelf to shelf.
  for (let x = -1920; x < 1920; x += 67) b.rect(x, 0, 2, FLOOR, "#12272f80");
  for (let y = 26; y < FLOOR; y += 58) b.rect(-1920, y, 3840, 2, "#12272f80");
  for (let x = LIT.x - EVERY * 5 + EVERY / 2; x < 1920; x += EVERY * 2) { b.rect(x - 8, 60, 16, FLOOR - 60, b.across(x - 8, x + 8, "#87a5a8", "#2b4750")); }
  for (const [row, foot] of SHELVES.entries()) {
    b.rect(-1920, foot, 3840, 16, b.shade(foot, foot + 16, "#a4bcbd", "#4d6b74"));
    b.rect(-1920, foot + 16, 3840, 20, "#0c1d24b0");
    for (let k = -6; k <= 9; k++) {
      const x = LIT.x + k * EVERY, lit = k === 0 && row === 0;
      if (x < -2050 || x > 2050) continue;
      tank(b, pen, x, foot, lit);
      if (lit) continue;
      // What ran out of it, long dry; and on some the lid left off.
      const at = x + (row === 0 ? HOLE.dx : -HOLE.dx - 14);
      b.rect(at - 5, foot - HOLE.up + HOLE.r, 10, HOLE.up - HOLE.r + 16, "#8fb4b42a");
      if (row === 0) b.rect(at - 9, foot + 16, 18, 50 + random() * 60, "#0c1d2470");
    }
  }
  duct(b, pen, after);
  dusk(pen, "9 21 29", { x: LIT.x, y: 290, w: 400, h: 330 }, { top: 0.42, low: 0.42, side: 0.26, most: 0.88 });
  b.glow(LIT.x, 270, 620, 430, `${signal}4a`);
  if (after) burst(b, pen);
  else {
    water(b, pen);
    pen.fillStyle = b.shade(LIT.foot - HOLE.up, FLOOR, "#eafff0", "#a4ffb4", "#a4ffb488");
    pen.fill(new Path2D(STREAM));
    hole(pen, LIT.x + HOLE.dx, LIT.foot - HOLE.up, "#f2fff0");
    b.form("#d9ffdc", "M-20 6C-12 -4 8 -8 18 4C24 14 26 24 26 34H12C10 26 4 22 -6 20C-14 18 -20 14 -20 6Z", LIT.x + HOLE.dx, LIT.foot - HOLE.up, 1);
  }
  b.glow(LIT.x, LIT.foot - 40, 210, 120, `${light}66`);
  b.rect(-1920, 610, 3840, 110, b.shade(610, FLOOR, `${deep}00`, `${deep}98`));
}

const of = (after: boolean): Room => ({
  wall: (pen) => wall(pen, after),
  tints: { tile: "#3f6a72", joint: "#0c1c22", lamp: "#7dffa0" },
  // Small square tiles, wet; what runs out of the one that is lit lies on them and spreads in rings.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(.62,.5), f = fwidth(at) + .001;
    vec2 edge = min(fract(at), 1.-fract(at)) / (f + .02);
    float own = fract(sin(dot(floor(at),vec2(12.99,78.2)))*437.5);
    vec3 color = mix(joint, tile*(.8+.3*own), smoothstep(.3,1.3,min(edge.x,edge.y))) * (.1 + .17*near);
    vec2 off = pos - vec2(${((LIT.x + HOLE.dx + 20) / 100).toFixed(2)}, -5.1);
    float from = length(off*vec2(1.,1.9)), ring = sin(from*17. - clock*7.) * exp(-from*1.1);
    float pool = 1. - smoothstep(1.5,2.5,from + .35*sin(pos.x*2.3) + .25*sin(pos.y*4.1+1.));
    color += shine(pos + vec2(.03,.05)*ring*${after ? "0." : "1."}, vec2(.004,.02)) * (.1 + .4*pool) * (.6 + .5*near);
    color += lamp * (.12*pool + .16*exp(-from*from*.09)) * .8;
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const glow = patch({ x: LIT.x - 420, y: LIT.foot - 470, w: 840, h: 760 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    if (after) return (time) => { glow.material.opacity = 0.16 + 0.05 * Math.sin(time * 1.7) * Math.sin(time * 11); };
    // The water runs: bright places going down the stream, and bubbles up through what is left.
    const run = [0, 0.5].map((late) => ({ late, mesh: patch({ x: LIT.x + HOLE.dx + 10, y: 0, w: 20, h: 90 }, 2, new THREE.MeshBasicMaterial({ map: soft, color: "#ffffff", transparent: true, depthWrite: false })) }));
    const dot = picture(32, 32, (pen) => { disc(pen, 16, 16, 14, "#eaffe4"); disc(pen, 17, 17, 10, "#6fe096"); pen.strokeStyle = "#ffffff"; pen.lineWidth = 2; pen.beginPath(); pen.arc(16, 16, 9, 3.4, 3.4 + TAU / 5); pen.stroke(); });
    const up = [[-40, 9, 0], [-80, 6, 0.37], [66, 8, 0.7]].map(([dx, r, late]) => ({ dx: dx!, late: late!, mesh: patch({ x: LIT.x + dx! - r!, y: 0, w: 2 * r!, h: 2 * r! }, 3, new THREE.MeshBasicMaterial({ map: dot, transparent: true, depthWrite: false })) }));
    const place = (mesh: THREE.Mesh, x: number, y: number): void => void mesh.position.set(x / 100, (540 - y) / 100, mesh.position.z);
    return (time) => {
      glow.material.opacity = 0.17 + 0.02 * Math.sin(time * 1.7);
      for (const { late, mesh } of run) { const u = (time * 1.5 + late) % 1; place(mesh, LIT.x + HOLE.dx + 20, LIT.foot + 10 + u * u * (FLOOR - LIT.foot - 50)); mesh.material.opacity = 0.75 * Math.sin(Math.PI * u); }
      for (const { dx, late, mesh } of up) { const u = (time / 3.1 + late) % 1; place(mesh, LIT.x + dx + 4 * Math.sin(u * 19), LIT.foot - 34 - u * (LIT.foot - 40 - LIT.water)); mesh.material.opacity = Math.min(1, 6 * u, 8 * (1 - u)); }
    };
  },
});
export const lab: Room = of(false);
export const lab_last: Room = of(true);
