import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk } from "./strokes.ts";

// Loose Wheels (2026-12-23): the end of the block, where the night guards have their office: tall doors under a half-round
// window, and behind them it is as bright as day. The desk in there has two places and nobody at either, no chairs, and two
// pairs of wheels have gone from it to here. The doors have not stopped swinging.

const { deep, light, signal } = ROOM_INKS.swing_doors;

/** The way through, and the half-round window over it: its middle and how wide and tall it is. */
const WAY = { x: -780, w: 500, y: 286 } as const, MID = WAY.x + WAY.w / 2, FAN = { y: 262, rx: 276, ry: 226 } as const;
/** Where the office's floor meets its wall, and its desk's top. */
const BACK = 520, DESK = 446;
/** The two pairs of wheels, from the desk to the door's sill. */
const TRACKS = [[-660, -716], [-436, -392]] as const;

/** One leaf, flat, its hinges at its left. */
const LEAF = { w: WAY.w / 2, h: FLOOR - WAY.y } as const;
function leaf(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.swing_doors), { w, h } = LEAF;
  b.rect(0, 0, w, h, b.across(0, w, "#5a2b56", "#7d3f70", "#94507c"));
  b.rect(0, 0, w, 6, "#d996a8");
  b.rect(w - 8, 0, 8, h, "#ffd9cc");
  b.rect(24, 34, w - 56, 150, "#4a2148");
  b.rect(32, 42, w - 72, 134, b.across(32, w - 40, "#ffc6b8", "#fff4ec"));
  for (const x of [32 + (w - 72) / 3, 32 + (2 * (w - 72)) / 3]) b.rect(x - 3, 42, 6, 134, "#4a2148");
  b.round(w - 48, 212, 20, 74, 8, b.across(w - 48, w - 28, "#fff0c8", "#c98f4a"));
  // The plate for trolleys, and what trolleys have done to it.
  b.rect(8, h - 108, w - 22, 92, b.shade(h - 108, h - 16, "#ffe4b8", "#c08a54", "#74492f"));
  for (const [x, y, r] of [[52, h - 74, 46], [110, h - 50, 62], [30, h - 38, 70]] as const) b.stroke("#6b3f2c90", 3, [x, y], [x + r, y - 5]);
}

/** The office, as much of it as one sees from the block. */
function office(b: Brush, pen: Pen): void {
  const { x, w, y } = WAY;
  b.rect(x, y, w, FLOOR - y, b.shade(y, BACK, "#fffdf8", "#ffe9df", "#ffd3c6"));
  // Its floor, as polished as nothing else down here.
  b.rect(x, BACK, w, FLOOR - BACK, b.shade(BACK, FLOOR, "#e9a99f", "#ffd9cb", "#fff0e6"));
  // Pigeonholes over the desk, a shelf of files.
  for (let k = 0; k < 12; k++) { const at = x + 30 + k * 38; b.rect(at, y + 14, 31, 56, "#e8a79c"); b.rect(at + 4, y + 30 + ((k * 7) % 12), 23, 40 - ((k * 7) % 12), k % 3 === 0 ? "#fff8ee" : "#ffdccb"); }
  // The desk: a lamp, two mugs, two lots of work left as it was, and two dark places for knees with nothing in them.
  b.rect(x + 16, DESK + 14, w - 32, BACK - DESK + 6, "#b5615f");
  for (const [at] of TRACKS) b.rect(at - 58, DESK + 14, 116, BACK - DESK + 6, "#6f2f48");
  b.rect(x + 8, DESK, w - 16, 18, b.shade(DESK, DESK + 18, "#c97a6a", "#7d3a46"));
  const [[one], [two]] = TRACKS;
  b.stroke("#7d3a56", 6, [one - 66, DESK], [one - 74, DESK - 46], [one - 34, DESK - 78]);
  b.form("#7d3a56", "M-34 12C-30 -14 -12 -26 0 -26C12 -26 30 -14 34 12Z", one - 24, DESK - 72, 1);
  b.round(one + 42, DESK - 27, 22, 27, 4, "#a34a5c");
  for (let k = 0; k < 7; k++) b.rect(two + 24 - (k % 3) * 5, DESK - 13 - k * 12, 74, 10, k % 2 === 0 ? "#c97a7a" : "#a34a5c");
  b.round(two - 66, DESK - 22, 22, 22, 4, "#7d3a56");
  for (const [at] of TRACKS) b.shape("#fffdf8", [at - 34, DESK], [at + 30, DESK], [at + 38, DESK - 8], [at - 26, DESK - 8]);
  // Four wheels to a chair, side by side, out over the shine.
  pen.lineCap = "round";
  for (const [from, to] of TRACKS) for (const off of [-24, 24]) {
    pen.strokeStyle = "#a8576a";
    pen.lineWidth = 6;
    pen.beginPath();
    pen.moveTo(from + off * 0.7, BACK + 4);
    pen.bezierCurveTo(from + off * 0.8 + (from < MID ? 70 : -60), BACK + 60, to + off - (from < MID ? 30 : -30), BACK + 110, to + off * 1.6, FLOOR);
    pen.stroke();
  }
}

/** The half-round window: panes like a fan's ribs. */
function fan(b: Brush, pen: Pen): void {
  const half = (grow: number): void => { pen.beginPath(); pen.ellipse(MID, FAN.y, FAN.rx + grow, FAN.ry + grow, 0, Math.PI, TAU); pen.closePath(); };
  half(34);
  pen.fillStyle = b.shade(FAN.y - FAN.ry - 34, FAN.y, "#c08aa6", "#7d4a74");
  pen.fill();
  half(12);
  pen.fillStyle = "#3d1c3e";
  pen.fill();
  half(0);
  const sky = pen.createRadialGradient(MID, FAN.y, 20, MID, FAN.y, FAN.rx);
  for (const [at, c] of [[0, "#ffffff"], [0.55, "#fff0e6"], [1, "#ffc4b6"]] as const) sky.addColorStop(at, c);
  pen.fillStyle = sky;
  pen.fill();
  pen.strokeStyle = "#54284f";
  pen.lineWidth = 11;
  pen.beginPath();
  for (let k = 1; k < 7; k++) { const a = Math.PI + (k / 7) * Math.PI; pen.moveTo(MID + Math.cos(a) * 78, FAN.y + Math.sin(a) * 66); pen.lineTo(MID + Math.cos(a) * FAN.rx, FAN.y + Math.sin(a) * FAN.ry); }
  pen.moveTo(MID - 78, FAN.y);
  pen.ellipse(MID, FAN.y, 78, 66, 0, Math.PI, TAU);
  pen.stroke();
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.swing_doors), random = randomSource(29);
  // Plaster painted plum over panels, a rail at the height of a chair's back all the way along, rubbed bare by chairs.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#7b4a76", "#6a3c68", "#43203f"));
  b.rect(-1920, 0, 3840, 46, b.shade(0, 46, "#3a1b3a", "#8d5b86"));
  for (let x = MID - 1590; x < 1920; x += 318) {
    if (Math.abs(x + 159 - MID) < 320) continue;
    b.rect(x + 20, 86, 278, 366, "#40203f70");
    b.rect(x + 26, 92, 272, 360, b.shade(92, 452, "#6f4169", "#7f4d78"));
    b.rect(x + 26, 446, 272, 6, "#c08aa666");
    b.rect(x + 20, 528, 278, 160, "#40203f70");
    b.rect(x + 26, 534, 272, 154, "#5f3459");
  }
  b.rect(-1920, 478, 3840, 30, b.shade(478, 508, "#d8a6b4", "#8a5470", "#4a2446"));
  pen.fillStyle = "#e9c4c066";
  for (let k = 0; k < 60; k++) pen.fillRect(-1920 + random() * 3840, 484 + random() * 16, 40 + random() * 130, 3);
  dusk(pen, "27 13 34", { x: MID, y: 320, w: 470, h: 400 }, { top: 0.34, low: 0.44, side: 0.26, most: 0.86 });
  b.glow(MID, 300, 760, 520, `${signal}58`);
  b.rect(-1920, 610, 3840, 110, b.shade(610, FLOOR, `${deep}00`, `${deep}90`));
  // The door's surround, the office in it, the window over it.
  b.rect(WAY.x - 40, FAN.y, WAY.w + 80, FLOOR - FAN.y, b.across(WAY.x - 40, WAY.x + WAY.w + 40, "#c490a8", "#7d4a74", "#c490a8"));
  b.rect(WAY.x - 14, FAN.y + 10, WAY.w + 28, FLOOR - FAN.y, "#3d1c3e");
  office(b, pen);
  fan(b, pen);
  b.rect(WAY.x - 48, FAN.y - 6, WAY.w + 96, 32, b.shade(FAN.y - 6, FAN.y + 26, "#f0c4c4", "#9a6486", "#54284f"));
  b.glow(MID, 230, 420, 330, `${light}30`);
}

export const swing_doors: Room = {
  wall,
  tints: { tile: "#7a4f78", joint: "#1c0f24", lamp: "#ffd6c8", mark: "#1a0d20" },
  // Long boards of lino. The door's light lies out over it as wide as the doors let it, and in it the wheels' two pairs of
  // tracks come on toward us, and go apart.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec3 color = tile * (.06 + .13*near);
    color *= .9 + .12*sin(pos.x*2.1+sin(pos.y*1.7))*sin(pos.y*1.3);
    color = mix(color, joint*.3, .7*line(fract(pos.x/2.4+.2)-.5,.004));
    float down = pos.y + 6., across = (pos.x + ${(-MID / 100).toFixed(2)}) / (2.5 + .62*down);
    float swing = .06*sin(clock*2.1);
    float way = (1. - smoothstep(.84 + swing, 1.02 + swing, abs(across))) * exp(-.24*down);
    float fold = 1. - .35*smoothstep(.02,.0,abs(abs(across)-.5));
    float tracks = 0.;
    for (int k = 0; k < 2; k++) {
      float s = k == 0 ? -1. : 1., mid = ${(MID / 100).toFixed(2)} + s*(1.62 + .3*down + .16*down*down) + (k == 0 ? -.24 : .0);
      for (int j = 0; j < 2; j++) tracks += 1. - smoothstep(.03, .06 + fwidth(pos.x), abs(pos.x - mid - (float(j)-.5)*(.76+.1*down)));
    }
    color += lamp * way * .34 * fold;
    color = mix(color, mark*.35, min(tracks,1.) * (.25 + .6*way) * step(0.,down));
    color += shine(pos, vec2(.006,.035)) * (.12 + .16*near);
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const { w, h } = LEAF, map = picture(w, h, leaf), half = w / 200;
    const leaves = [-1, 1].map((side) => ({ side, mesh: patch({ x: side < 0 ? WAY.x : WAY.x + WAY.w - w, y: WAY.y, w, h }, 1, new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide })) }));
    const glow = patch({ x: MID - 560, y: -130, w: 1120, h: 860 }, 2, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      for (const { side, mesh } of leaves) {
        // Thrown open toward us, past the way itself so that one sees in; each swings at its own pace and never quite stops.
        const open = 1.98 + 0.16 * Math.sin(time * (side < 0 ? 2.1 : 1.8) + (side < 0 ? 0 : 0.9)), hinge = side < 0 ? WAY.x : WAY.x + WAY.w;
        mesh.rotation.y = side < 0 ? -open : Math.PI + open;
        mesh.position.x = hinge / 100 - side * half * Math.cos(open);
        mesh.position.z = -5.77 + half * Math.sin(open);
      }
      glow.material.opacity = 0.13 + 0.015 * Math.sin(time * 2.1);
    };
  },
};
