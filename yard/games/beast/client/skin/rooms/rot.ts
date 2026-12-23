import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk } from "./strokes.ts";

// Through the Walls (2026-12-23): the records office, box file by box file, all in order. Under the reading lamp something has
// come through it that is as tall as a man: there the wall is gone to black, the shelves hang into it, and it runs.

const { deep, light, signal } = ROOM_INKS.rot;

/** The rot: its middle, and its edge about it, from the top and round by the right. */
const ROT = { x: -470, y: 330 } as const, LAMP = { x: -470, y: 58 } as const;
const EDGE = [[-10, -196], [44, -186], [70, -140], [108, -118], [100, -66], [142, -30], [122, 30], [146, 84], [112, 128], [118, 190], [74, 236], [62, 300], [8, 262], [-26, 318], [-66, 246], [-112, 222], [-106, 154], [-150, 112], [-120, 52], [-154, -4], [-112, -50], [-122, -112], [-72, -136], [-56, -186]] as const;
const SHELF = 118, TOP = 34;
/** How far a thing at x, y is drawn toward the rot, 0 far off and 1 at its edge. */
const near = (x: number, y: number): number => Math.max(0, 1 - Math.max(0, Math.hypot((x - ROT.x) / 0.72, y - ROT.y) - 190) / 190);

/** The rot's edge, blown up by `size`, as a closed line without corners. */
function edge(pen: Pen, size: number): void {
  const p = (k: number): readonly [number, number] => { const [x, y] = EDGE[(k + EDGE.length) % EDGE.length]!; return [ROT.x + x * size, ROT.y + y * size]; };
  const mid = (a: readonly [number, number], b: readonly [number, number]): readonly [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  pen.beginPath();
  pen.moveTo(...mid(p(-1), p(0)));
  for (let k = 0; k < EDGE.length; k++) pen.quadraticCurveTo(...p(k), ...mid(p(k), p(k + 1)));
  pen.closePath();
}

/** The shelves: boards that sag towards the rot, box files on them, which lean and slip where they are near. */
function shelves(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#a89a80", "#bcae92", "#8a7e68"));
  const sag = (x: number, y: number): number => 46 * near(x, y) ** 1.6;
  for (let row = 0; row < 6; row++) {
    const y = TOP + (row + 1) * SHELF;
    b.rect(-1920, y - SHELF + 14, 3840, SHELF - 14, "#5a4e40");
    let x = -1916;
    while (x < 1920) {
      const w = 24 + Math.floor(random() * 3) * 9, h = SHELF - 32 - random() * 9, at = near(x + w / 2, y - 50), lean = at * (x < ROT.x ? 0.34 : -0.34), down = sag(x + w / 2, y);
      if (random() < 0.05 && at < 0.2) { x += w * 2.4; continue; }
      const tint = random(), body = tint > 0.93 ? "#a8584a" : tint > 0.86 ? "#5f7a78" : ["#d8ccb0", "#cabd9e", "#e0d6bc"][Math.floor(random() * 3)]!;
      pen.save(); pen.translate(x + w / 2, y + down); pen.rotate(lean);
      b.rect(-w / 2, -h, w, h, "#2e261e"); b.rect(-w / 2 + 1.5, -h + 1.5, w - 3, h - 2, body);
      b.rect(-w / 2 + 5, -h + 14, w - 10, 22, "#f4ecd8"); b.rect(-w / 2 + w / 2 - 3.5, -26, 7, 7, "#2e261e");
      if (at > 0.12) b.rect(-w / 2, -h, w, h, `rgb(26 18 12 / ${(0.75 * at).toFixed(2)})`);
      pen.restore();
      x += w + (at > 0.3 ? 3 : 0.5);
    }
    pen.fillStyle = "#8c7252";
    pen.beginPath(); pen.moveTo(-1920, y);
    for (let at = -1920; at <= 1920; at += 32) pen.lineTo(at, y + sag(at, y));
    for (let at = 1920; at >= -1920; at -= 32) pen.lineTo(at, y + 14 + sag(at, y));
    pen.closePath(); pen.fill();
  }
  for (const x of [-1500, -960, 40, 580, 1120, 1660]) { b.rect(x - 3, 0, 28, FLOOR, "#2e261e"); b.rect(x, 0, 22, FLOOR, b.across(x, x + 22, "#b89a70", "#7c6446")); }
}

function rotten(b: Brush, pen: Pen): void {
  // What it has done to what is about it, and then it: brown, wet, black.
  for (const [size, color] of [[1.34, "#4a321c48"], [1.2, "#38240f80"], [1.08, "#22150cd0"]] as const) { pen.fillStyle = color; edge(pen, size); pen.fill(); }
  pen.fillStyle = "#070404"; edge(pen, 1); pen.fill();
  // Inside it goes on: ring behind ring, and each a little lighter, the way a well does.
  for (const [size, color] of [[0.8, "#120b0a"], [0.6, "#1c1210"], [0.4, "#281a17"], [0.22, "#33221e"]] as const) { pen.fillStyle = color; edge(pen, size); pen.fill(); }
  pen.strokeStyle = "#8a9a5c90"; pen.lineWidth = 5; edge(pen, 1.02); pen.stroke();
  // It runs: down the files, and over the boards.
  pen.fillStyle = "#070404";
  pen.beginPath();
  for (const [x, y, w, long] of [[-128, 100, 9, 210], [-104, 200, 13, 128], [-62, 230, 16, 120], [-22, 296, 12, 66], [34, 280, 15, 84], [72, 220, 12, 150], [116, 170, 15, 120], [138, 70, 9, 190], [-150, 0, 7, 130], [140, -40, 6, 90]] as const) {
    const at = ROT.x + x, from = ROT.y + y - 26, to = Math.min(FLOOR - 4, ROT.y + y + long);
    pen.moveTo(at - w * 0.9, from); pen.lineTo(at + w * 0.9, from); pen.lineTo(at + w * 0.34, to - w); pen.arc(at, to - w * 0.7, w * 0.62, -0.5, Math.PI + 0.5); pen.closePath();
  }
  pen.fill();
  b.oval(ROT.x - 10, FLOOR - 3, 190, 12, "#070404");
  // The light on its wet side.
  for (const [x0, y0, x1, y1] of [[-52, -180, -10, -190], [70, -132, 100, -114], [-114, -104, -76, -130], [-146, 0, -124, 44]] as const) b.stroke("#fff6d870", 5, [ROT.x + x0, ROT.y + y0], [ROT.x + x1, ROT.y + y1]);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.rot), random = randomSource(151);
  shelves(b, pen, random);
  dusk(pen, "17 14 12", { x: ROT.x, y: 310, w: 400, h: 370 }, { top: 0.52, low: 0.36, side: 0.14, most: 0.9 });
  b.glow(ROT.x, 190, 430, 300, `${light}20`);
  rotten(b, pen);
  // The reading lamp, a long one, over that bay alone.
  b.shape(b.shade(LAMP.y, 560, `${light}48`, `${light}00`), [LAMP.x - 120, LAMP.y + 14], [LAMP.x + 120, LAMP.y + 14], [LAMP.x + 330, 560], [LAMP.x - 330, 560]);
  b.stroke("#1c1612", 12, [LAMP.x - 60, -10], [LAMP.x - 60, LAMP.y - 10]); b.stroke("#1c1612", 12, [LAMP.x + 60, -10], [LAMP.x + 60, LAMP.y - 10]);
  b.form(b.across(-130, 130, "#4a6a4c", "#9ac890", "#38523c"), "M-134 16L-112 -20H112L134 16Z", LAMP.x, LAMP.y, 1, ["#1c1612", 7]);
  b.round(LAMP.x - 118, LAMP.y + 12, 236, 10, 5, light);
  b.rect(-1920, 620, 3840, 88, b.shade(620, FLOOR, `${deep}00`, `${deep}90`));
}

export const rot: Room = {
  wall,
  tints: { board: "#8c765a", gap: "#120e0a", lamp: light, black: "#050303" },
  // Boards; and what has run off the wall has come some way over them.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float lane = floor(pos.y*1.5), at = pos.x*.17 + fract(lane*.41)*3.;
    float own = fract(sin(dot(vec2(floor(at+.5),lane),vec2(12.99,78.2)))*437.5), seam = min(line(fract(pos.y*1.5)-.5,.018) + line(fract(at)-.5,.0032), 1.);
    vec3 color = mix(board*(.76+.4*own), gap, .8*seam) * (.07 + .13*near);
    float down = pos.y + 6., from = pos.x - ${(ROT.x / 100).toFixed(2)};
    color += lamp * .1 * exp(-pow(from*.34,2.)) * exp(-.42*down);
    float runs = 1.6 - 1.1*abs(from) + .5*sin(from*5.3) + .35*sin(from*11.+1.);
    float wet = 1.-smoothstep(runs-.12, runs+.05, down);
    color = mix(color, black, .93*wet) + shine(pos, vec2(.02,.06)) * (.07 + .35*wet);
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    // Drops, that take their time; and all of it, that comes and goes by a hair, as if it had breath.
    const drop = picture(20, 56, (pen) => { pen.fillStyle = "#070404"; pen.beginPath(); pen.moveTo(10, 0); pen.bezierCurveTo(12, 26, 18, 32, 17, 42); pen.arc(10, 43, 7.4, 0, Math.PI); pen.bezierCurveTo(2, 32, 8, 26, 10, 0); pen.fill(); pen.fillStyle = "#fff6d880"; pen.fillRect(6, 38, 3, 8); });
    const drops = ([[-150, 440], [140, 366], [-104, 520]] as const).map(([dx, y], k) => ({ y, k, mesh: patch({ x: ROT.x + dx - 10, y, w: 20, h: 56 }, 2 + k * 0.1, new THREE.MeshBasicMaterial({ map: drop, transparent: true, depthWrite: false })) }));
    const well = patch({ x: ROT.x - 120, y: ROT.y - 160, w: 240, h: 330 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: "#000000", transparent: true, depthWrite: false }));
    const glow = patch({ x: LAMP.x - 360, y: -40, w: 720, h: 460 }, 1.5, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      for (const { y, k, mesh } of drops) { const t = (time * 0.17 + k * 0.37) % 1, at = y + (FLOOR - 40 - y) * t * t; mesh.position.y = (540 - at) / 100; mesh.material.opacity = Math.min(1, t * 6, (1 - t) * 8); }
      const breath = Math.sin(time * 1.1);
      well.scale.set(2.4 * (1 + 0.12 * breath), 3.3 * (1 + 0.08 * breath), 1);
      well.material.opacity = 0.6 + 0.2 * breath;
      glow.material.opacity = 0.08 + (Math.sin(time * 9.1) * Math.sin(time * 1.7) > 0.9 ? -0.05 : 0);
    };
  },
};
