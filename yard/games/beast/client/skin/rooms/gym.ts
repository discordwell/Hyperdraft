import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk } from "./strokes.ts";

// The gym (2026-12-23): bars up every wall, ropes from the ceiling, a floor with lines on it, and a hoop with a left shoe
// stuck in its net. The rest of the shoes are down here, still hopping.

const { deep, light, signal } = ROOM_INKS.gym;

/** The hoop: its ring's middle, and its board. */
const RING = { x: -560, y: 300 } as const;
const BOARD = { x: RING.x - 165, y: 78, w: 330, h: 206 } as const;
/** The ropes that hang free, how long each is, and when in its swing each is. */
const ROPES = [{ x: -160, long: 330, late: 0 }, { x: 830, long: 372, late: 1.9 }] as const;
const WOOD = ["#f6cf8a", "#d9a254", "#a86f30", "#6b421b"] as const;

/** Bars up the wall between two posts. */
function bars(b: Brush, x: number, w: number): void {
  b.rect(x + 14, 44, w, FLOOR - 44, "#0c1a1450");
  for (let y = 70; y < 660; y += 52) {
    b.rect(x, y + 13, w, 9, "#0c1a1470");
    b.round(x, y, w, 17, 8, b.shade(y, y + 17, ...WOOD));
  }
  for (const px of [x - 14, x + w / 2 - 13, x + w - 12]) {
    b.rect(px + 26, 40, 9, FLOOR - 40, "#0c1a1470");
    b.rect(px, 40, 26, FLOOR - 40, b.across(px, px + 26, ...WOOD));
  }
}

/** A rope about where it hangs from, straight down, a knot at its end. */
function rope(pen: Pen, long: number): void {
  const b = brush(pen, ROOM_INKS.gym);
  b.rect(-10, 0, 20, long, b.across(-10, 10, "#fdeec2", "#d3b77c", "#8a6b38"));
  for (let y = 4; y < long - 10; y += 15) b.stroke("#7a5b2c90", 4, [-9, y + 9], [9, y]);
  b.round(-20, long - 8, 40, 46, 16, b.across(-20, 20, "#fdeec2", "#d3b77c", "#7a5b2c"));
  b.stroke("#7a5b2c90", 5, [-16, long + 14], [0, long + 4], [16, long + 16]);
  for (const dx of [-9, 0, 9]) b.stroke("#e2c88f", 6, [dx, long + 36], [dx * 1.5, long + 62]);
}

function hoop(b: Brush, pen: Pen): void {
  const { x, y, w, h } = BOARD;
  // What holds it off the bars, its board, and the box to aim at.
  for (const dx of [-90, 90]) b.rect(RING.x + dx - 9, 0, 18, y + 20, b.across(RING.x + dx - 9, RING.x + dx + 9, "#8fa69a", "#33453d"));
  b.round(x + 14, y + 18, w, h, 20, "#0c1a1470");
  b.round(x, y, w, h, 20, "#33453d");
  b.round(x + 7, y + 7, w - 14, h - 14, 15, b.shade(y, y + h, "#fffef6", "#dfe6d2"));
  pen.strokeStyle = signal;
  pen.lineWidth = 11;
  pen.strokeRect(RING.x - 56, y + 74, 112, 92);
  // The shoe, stuck heel up, and the net round it.
  b.round(RING.x - 30, y + h - 20, 60, 34, 6, "#c9442a");
  pen.save();
  pen.translate(RING.x + 2, RING.y + 40);
  pen.rotate(-0.95);
  b.form("#2459c4", "M-48 -8C-52 -24 -36 -30 -16 -34C-4 -38 2 -48 10 -54L38 -50C42 -34 42 -18 40 -8Z", 0, 14, 1.7);
  b.form("#ffffff50", "M-43 -14C-44 -24 -32 -27 -14 -30L-8 -26C-20 -20 -36 -22 -43 -14Z", 0, 14, 1.7);
  b.form("#fff8e8", "M-51 -10H42V0H-48C-52 -2 -53 -6 -51 -10Z", 0, 14, 1.7);
  for (const [lx, ly] of [[-8, -35], [0, -41], [7, -48]] as const) b.stroke("#fff8e8", 6, [(lx - 5) * 1.7, 14 + (ly - 2) * 1.7], [(lx + 9) * 1.7, 14 + (ly + 7) * 1.7]);
  pen.restore();
  const { x: cx, y: cy } = RING, foot = cy + 132;
  for (let k = 0; k <= 8; k++) {
    const u = k / 4 - 1, v = Math.min(1, Math.max(-1, u + 0.25)), q = Math.min(1, Math.max(-1, u - 0.25));
    b.stroke("#fffdf2d0", 3.4, [cx + u * 82, cy + 8], [cx + v * 66, cy + 50], [cx + u * 54, cy + 90], [cx + v * 46, foot]);
    b.stroke("#fffdf2d0", 3.4, [cx + u * 82, cy + 8], [cx + q * 66, cy + 50], [cx + u * 54, cy + 90], [cx + q * 46, foot]);
  }
  pen.lineWidth = 13;
  for (const [ink, off] of [["#8c2412", 5], ["#ff6b35", 0]] as const) { pen.strokeStyle = ink; pen.beginPath(); pen.ellipse(cx, cy + off, 88, 17, 0, 0, 7); pen.stroke(); }
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.gym), random = randomSource(3);
  // Gloss paint: green to the shoulder, cream over it, and high windows with the night in them.
  b.rect(-1920, 0, 3840, 1080, "#2f7a55");
  b.rect(-1920, 0, 3840, 330, b.shade(0, 330, "#8fa67c", "#b4c08e"));
  b.rect(-1920, 330, 3840, 378, b.shade(330, FLOOR, "#3f9468", "#256446"));
  b.rect(-1920, 322, 3840, 14, "#f0c14a");
  for (let k = 0; k < 60; k++) { const y = 340 + random() * 340, x = -1900 + random() * 3800; b.stroke("#1f553c60", 4, [x, y], [x + 20 + random() * 50, y - 4 + random() * 8]); }
  for (const x of [-1860, -1380, -230, 270, 960, 1440]) bars(b, x, 430);
  dusk(pen, "11 24 20", { x: RING.x, y: 250, w: 500, h: 340 }, { top: 0.4, low: 0.42, side: 0.26, most: 0.86 });
  hoop(b, pen);
  // A lamp in a cage over it.
  b.rect(RING.x - 70, 0, 140, 16, "#26332c");
  b.oval(RING.x, 20, 62, 12, "#fffbe0");
  b.glow(RING.x, 60, 560, 330, `${light}2a`);
  b.rect(-1920, 600, 3840, 120, b.shade(600, FLOOR, `${deep}00`, `${deep}90`));
}

export const gym: Room = {
  wall,
  tints: { board: "#c98a3e", gap: "#3a2412", white: "#f2ecd2", blue: "#3d7fd0", lamp: "#ffe9a8" },
  // Sprung boards, varnished, with the lines of three games on them.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float row = pos.y*2.6, lane = floor(row), along = pos.x*.3 + fract(lane*.43)*5.;
    float seam = smoothstep(0.,1.4,(.5-abs(fract(row)-.5))/fwidth(row));
    vec3 color = mix(gap, board*(.78+.44*fract(lane*.39+floor(along)*.31)), .4+.6*seam);
    vec2 key = vec2(pos.x + 5.6, pos.y + 6.);
    color = mix(color, white, .8*line(length(key*vec2(1.,1.3)) - 4.3, .06));
    color = mix(color, blue, .8*line(length(vec2(pos.x - 3.4, (pos.y + 2.6)*1.3)) - 2.2, .06));
    color = mix(color, white, .8*line(pos.y + 1.5, .045));
    float over = length(vec2(pos.x + 5.2, (pos.y + 4.4)*1.3));
    color *= .1 + .08*near + .24*exp(-over*over*.07);
    color += shine(pos, vec2(.004,.05)) * (.14 + .18*near);
    return color * (.95+.1*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture }) {
    const ropes = ROPES.map(({ x, long, late }) => {
      const h = long + 70, mesh = patch({ x: x - 40, y: 0, w: 80, h }, 6, new THREE.MeshBasicMaterial({ color: "#b9bda6", transparent: true, depthWrite: false, map: picture(80, h, (pen) => { pen.translate(40, 0); rope(pen, long); }) }));
      return { x, h, late, mesh };
    });
    return (time) => {
      for (const { x, h, late, mesh } of ropes) {
        const a = 0.07 * Math.sin(time * 1.05 + late + 0.6);
        mesh.rotation.z = a;
        mesh.position.set((x + (h / 2) * Math.sin(a)) / 100, (540 - (h / 2) * Math.cos(a)) / 100, mesh.position.z);
      }
    };
  },
};
