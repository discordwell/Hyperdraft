import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { ball, disc, dusk } from "./strokes.ts";

// The room with no door (2026-12-23): bare poured walls, and one place where somebody has cut through them and hung a
// brand-new fire door. It stands open, the one red thing in a grey room, and it will not stay shut.

const { deep, light } = ROOM_INKS.fire_door;

/** The doorway; the leaf hangs from its right side, open towards us. */
const WAY = { x: -760, y: 176, w: 330, h: FLOOR - 176 } as const;
const HINGE = WAY.x + WAY.w;

/** The leaf, seen flat, its hinges at its left. */
function leaf(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.fire_door), { w, h } = WAY;
  b.rect(0, 0, w, h, b.across(0, w, "#8f1f1f", "#c93029", "#dc4a3e"));
  b.rect(0, 0, w, 7, "#ff9a84");
  b.rect(w - 9, 0, 9, h, "#ffb4a0");
  // A strip of wired glass, a bar to push, a steel plate for boots, the notice, and the shop's wrapping still on its foot.
  b.round(196, 66, 82, 150, 8, "#4e0f12");
  b.round(204, 74, 66, 134, 4, b.across(204, 270, "#ff6b56", "#ffd2bb"));
  for (let k = 1; k < 9; k++) b.rect(204, 74 + k * 15, 66, 2, "#a8352c90");
  for (let k = 1; k < 5; k++) b.rect(204 + k * 13, 74, 2, 134, "#a8352c90");
  b.round(30, 276, w - 50, 30, 6, "#5a1014");
  b.round(30, 266, w - 50, 28, 12, b.shade(266, 294, "#ffffff", "#c2c5ca", "#74777d"));
  b.rect(14, h - 78, w - 30, 66, b.across(14, w - 16, "#7d8086", "#e1e3e6", "#a9acb1"));
  pen.save();
  pen.translate(104, 122);
  pen.rotate(-0.04);
  b.rect(-48, -52, 100, 118, "#6b1415");
  b.rect(-52, -56, 100, 118, "#f6efe0");
  b.rect(-40, -44, 76, 12, "#c23029");
  for (let k = 0; k < 5; k++) b.rect(-40, -20 + k * 15, k === 4 ? 44 : 76, 5, "#8b8274");
  pen.restore();
  b.shape("#ffffff2b", [0, 330], [150, 344], [210, 420], [176, h - 40], [0, h - 20]);
  b.stroke("#ffffff70", 3, [10, 338], [96, 372], [52, 420], [168, 446]);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.fire_door), random = randomSource(17);
  // Poured in one go: the boards it was poured between, their holes, and nothing else.
  b.rect(-1920, 0, 3840, 1080, "#9b9da0");
  for (let k = -7; k < 7; k++) for (let row = 0; row < 3; row++) {
    const x = k * 300 + 40, y = row * 268 - 60, v = random();
    b.rect(x + 1, y + 1, 298, 266, b.shade(y, y + 268, v > 0.6 ? "#b1b3b5" : v > 0.3 ? "#a6a8ab" : "#9c9ea1", v > 0.6 ? "#9a9c9f" : "#909295"));
    b.rect(x, y, 300, 3, "#66686c80");
    b.rect(x, y, 3, 268, "#66686c80");
    for (const [hx, hy] of [[64, 58], [236, 58], [64, 206], [236, 206]] as const) { disc(pen, x + hx, y + hy, 10, "#c9cbcd"); disc(pen, x + hx - 1, y + hy - 2, 9, ball(pen, x + hx, y + hy + 6, 10, "#3a3c40", "#606266")); }
  }
  for (let k = 0; k < 90; k++) b.oval(-1900 + random() * 3800, random() * FLOOR, 2 + random() * 5, 2 + random() * 3, "#5c5e6266");
  for (let k = 0; k < 9; k++) { const x = -1700 + random() * 3400, y = random() * 200; b.rect(x, y, 26 + random() * 60, 240 + random() * 200, b.shade(y, y + 400, "#5f616600", "#5f61662e", "#5f616600")); }
  // The hole that was cut for it: broken edges, bricks behind the skin, and the dust that fell.
  const left = WAY.x - 26, right = HINGE + 26, top = WAY.y - 26;
  const edge: (readonly [number, number])[] = [];
  const ragged = (x0: number, y0: number, x1: number, y1: number, n: number): void => { for (let k = 0; k < n; k++) edge.push([x0 + (x1 - x0) * k / n + (random() - 0.5) * 34, y0 + (y1 - y0) * k / n + (random() - 0.5) * 34]); };
  ragged(left - 34, FLOOR, left - 34, top - 40, 9);
  ragged(left - 34, top - 40, right + 34, top - 40, 8);
  ragged(right + 34, top - 40, right + 34, FLOOR, 9);
  edge.push([right + 34, FLOOR + 10], [left - 34, FLOOR + 10]);
  const hole = new Path2D(edge.map(([x, y], k) => `${k === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join("") + "Z");
  pen.lineJoin = "round";
  for (const [width, color] of [[34, "#6d6f7344"], [10, "#c3c5c7"]] as const) { pen.strokeStyle = color; pen.lineWidth = width; pen.stroke(hole); }
  b.within(hole, () => {
    b.rect(left - 90, top - 90, right - left + 180, FLOOR, "#57504e");
    for (let row = 0; row < 19; row++) for (let k = 0; k < 8; k++) b.round(left - 70 + k * 76 + (row % 2) * 38, top - 66 + row * 34, 70, 28, 4, random() > 0.5 ? "#8f7a72" : "#7f6a63");
  });
  for (let k = 0; k < 26; k++) { const u = random(), r = 5 + random() * 15; b.shape(random() > 0.5 ? "#b9bbbd" : "#84868a", [left - 90 + u * 560, FLOOR - r], [left - 90 + u * 560 + r * 1.4, FLOOR - r * 0.5], [left - 90 + u * 560 + r, FLOOR + 4], [left - 90 + u * 560 - r * 0.7, FLOOR + 4]); }
  dusk(pen, "20 21 27", { x: -590, y: 330, w: 420, h: 420 }, { top: 0.44, low: 0.38, side: 0.26, most: 0.84 });
  // Its frame, and the stairwell beyond, red to the end.
  b.rect(left, top, right - left, FLOOR - top, b.across(left, right, "#e2e4e6", "#a7a9ad"));
  b.rect(WAY.x, WAY.y, WAY.w, WAY.h, b.shade(WAY.y, FLOOR, "#ff5a3c", "#e1301f", "#8a120f"));
  b.shape("#5e0d0d", [WAY.x, WAY.y], [WAY.x + 74, WAY.y + 58], [WAY.x + 74, FLOOR - 70], [WAY.x, FLOOR]);
  b.shape("#a51d17", [HINGE, WAY.y], [HINGE - 84, WAY.y + 58], [HINGE - 84, FLOOR - 70], [HINGE, FLOOR]);
  b.shape("#7c1210", [WAY.x, WAY.y], [HINGE, WAY.y], [HINGE - 84, WAY.y + 58], [WAY.x + 74, WAY.y + 58]);
  for (let k = 0; k < 6; k++) b.shape(k % 2 === 0 ? "#6b100f" : "#430808", [WAY.x + 74 - k * 8, FLOOR - 190 + k * 30], [HINGE - 84 + k * 8, FLOOR - 190 + k * 30], [HINGE - 80 + k * 10, FLOOR - 160 + k * 30], [WAY.x + 70 - k * 10, FLOOR - 160 + k * 30]);
  b.glow(-594, 330, 230, 260, "#ff7a55b0");
  // EXIT, over it, on two chains: it was put up the same day.
  for (const x of [-690, -500]) b.stroke("#33353a", 5, [x, 0], [x, 48]);
  b.round(-744, 46, 298, 92, 12, "#1d1214");
  b.round(-736, 54, 282, 76, 8, b.shade(54, 130, "#ff5a40", "#d8261c"));
  b.text("EXIT", -595, 114, 62, "#fff3e4");
  b.glow(-595, 92, 520, 260, `${light}66`);
  b.glow(-595, 480, 620, 420, `${light}33`);
  b.rect(-1920, 600, 3840, 120, b.shade(600, FLOOR, `${deep}00`, `${deep}80`));
}

export const fire_door: Room = {
  wall,
  tints: { slab: "#83868c", seam: "#17181c", red: "#ff3a22" },
  // The same grey going on underfoot; the red of the stairwell lies across it as long as the door is open.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec3 color = slab * (.05 + .12*near);
    vec2 at = pos / vec2(4.2,3.1) + vec2(.3,.1);
    vec2 joint = abs(fract(at) - .5) / fwidth(at);
    color = mix(seam*.4, color, .4 + .6*smoothstep(.4,1.8,min(joint.x,joint.y)));
    color *= .92 + .16*sin(pos.x*1.7+sin(pos.y*2.3))*sin(pos.y*1.9);
    color += shine(pos, vec2(.008,.07)) * (.12 + .16*near);
    float down = pos.y + 6., across = (pos.x + 5.95 - .24*down) / (1.62 + .42*down);
    float way = (1. - smoothstep(.86,1.04,abs(across))) * exp(-.2*down);
    color += red * way * (.24 + .02*sin(clock*3.1));
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.4,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const { w, h } = WAY, map = picture(w, h, leaf);
    const door = patch({ x: HINGE, y: WAY.y, w, h }, 0, new THREE.MeshBasicMaterial({ map }));
    const glow = patch({ x: -1060, y: -160, w: 930, h: 560 }, 2, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      // A hand's breadth to, and open again.
      const open = 0.62 + 0.09 * (1 - Math.cos(time * 0.8)), half = w / 200;
      door.rotation.y = -open;
      door.position.x = HINGE / 100 + half * Math.cos(open);
      door.position.z = -5.78 + half * Math.sin(open);
      glow.material.opacity = 0.2 + 0.03 * Math.sin(time * 9) * Math.sin(time * 1.7);
    };
  },
};
