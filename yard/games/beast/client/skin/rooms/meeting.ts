import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { disc, dusk } from "./strokes.ts";

// The Meeting (2026-12-23): a long table with nobody left at it, and the slide still up. Its line ran off the foot of the
// screen, so whoever was talking went on in marker, down the wall. "It's been going since the doors opened."

const { deep, light, signal } = ROOM_INKS.meeting;

/** The screen the slide is on; the projector that puts it there, under the ceiling. */
const SCREEN = { x: -770, y: 112, w: 520, h: 300 } as const;
const BEAMER = { x: -52, y: 74 } as const;
/** The table's edge and its foot, and how far apart its chairs are. */
const TABLE = { top: 604, edge: 628 } as const, EVERY = 236;

/** The slide: columns that shrink, and the line over them that falls. */
function slide(b: Brush): void {
  const { x, y, w, h } = SCREEN;
  b.rect(x, y, w, h, b.shade(y, y + h, "#f7f9ff", "#e4eaff", "#c9d2f6"));
  for (let k = 1; k < 5; k++) b.rect(x + 46, y + h - 34 - k * 48, w - 72, 2, "#9aa4d266");
  b.rect(x + 44, y + 30, 5, h - 62, "#5a5f94");
  b.rect(x + 44, y + h - 36, w - 70, 5, "#5a5f94");
  for (const [k, high] of [204, 176, 158, 121, 96, 58, 27, 9].entries()) b.rect(x + 68 + k * 53, y + h - 36 - high, 33, high, k % 2 === 0 ? "#8d93d0" : "#a9aee0");
  b.stroke(signal, 9, [x + 66, y + 44], [x + 128, y + 62], [x + 180, y + 58], [x + 236, y + 104], [x + 292, y + 122], [x + 348, y + 178], [x + 402, y + 200], [x + 458, y + 262], [x + 492, y + h - 4]);
}

/** One chair behind the table, its back to the wall: mesh in a frame. */
function chair(b: Brush, x: number, turned: number, tone: string, rim: string): void {
  b.form(tone, `M${-62 + turned} 200C-74 120 -72 30 -56 10C-40 -6 40 -6 56 10C72 30 74 120 ${62 + turned} 200Z`, x, 426, 1, [rim, 7]);
  b.form("#0d0b20", "M-46 150C-54 100 -53 42 -42 28C-30 18 30 18 42 28C53 42 54 100 46 150Z", x, 426, 1);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.meeting), random = randomSource(52), foot = SCREEN.y + SCREEN.h;
  // Panels of dark felt, wall to wall, and a night with the town's lights in it past the blinds.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#37336a", "#474183", "#2a2650"));
  for (let x = -1920; x < 1920; x += 240) { b.rect(x, 40, 4, FLOOR, "#1d1a3c"); b.rect(x + 4, 40, 3, FLOOR, "#6a63a840"); }
  b.rect(-1920, 0, 3840, 40, b.shade(0, 40, "#1a1734", "#2b2756"));
  b.rect(-1920, 40, 3840, 6, "#6f69ad");
  for (const x of [280, 860, 1440]) {
    b.rect(x - 14, 92, 508, 336, "#1b1838");
    b.rect(x, 106, 480, 308, b.shade(106, 414, "#2a2466", "#6a52b0", "#d07ca0"));
    for (let k = 0; k < 9; k++) { const w = 34 + random() * 40, h = 50 + random() * 130, at = x + k * 53; b.rect(at, 414 - h, w, h, "#15122f"); for (let n = 0; n < 5; n++) if (random() > 0.45) b.rect(at + 6 + (n % 2) * 14, 414 - h + 10 + n * 15, 7, 6, "#ffcf7a"); }
    for (let y = 100; y < 236; y += 17) b.rect(x - 6, y, 492, 8, "#2b2658");
    b.rect(x - 6, 236, 492, 13, "#3b3570");
    b.rect(x + 236, 106, 8, 308, "#1b1838");
  }
  // What was said before the slide: sheet after sheet off the flip chart, taped up all the way round.
  for (const [k, x] of [-1760, -1590, -1420, -1250, -1080, -910, -168, 16].entries()) {
    const y = 128 + (k % 3) * 9, w = 132, h = 186;
    b.rect(x + 6, y + 8, w, h, "#12102a88");
    b.rect(x, y, w, h, "#b9b9dc");
    b.rect(x + 48, y - 9, 36, 17, "#e2cf8f99");
    const u = (n: number): number => x + 14 + n * 21, v = (n: number): number => y + 28 + n * 9;
    if (k % 2 === 0) b.stroke("#63629a", 5, [u(0), v(2)], [u(1), v(4)], [u(2), v(3)], [u(3), v(9)], [u(4), v(11)], [u(5), v(16)]);
    else for (let n = 0; n < 5; n++) b.rect(u(0), v(n * 3.4), 100 - ((n * 37 + k * 13) % 52), 6, "#6f6ea6");
  }
  // The screen out of its case, its own light round it, and what somebody drew on from where it ends.
  b.glow(SCREEN.x + SCREEN.w / 2, 270, 640, 470, "#8b95ff55");
  b.round(SCREEN.x - 26, SCREEN.y - 46, SCREEN.w + 52, 34, 12, b.shade(66, 100, "#d7dbf2", "#6a6c98"));
  b.rect(SCREEN.x - 10, SCREEN.y - 16, SCREEN.w + 20, SCREEN.h + 28, "#0d0b1e");
  slide(b);
  b.round(SCREEN.x - 14, foot + 8, SCREEN.w + 28, 14, 7, "#8f93bd");
  // Everybody's chair, as they left it; the table's long edge, and at every place a sheet and a cup.
  for (let k = -8; k <= 8; k++) if (k !== -1) chair(b, k * EVERY + (random() - 0.5) * 44, (random() - 0.5) * 34, "#211d45", "#4a4486");
  b.rect(-1920, TABLE.top - 14, 3840, TABLE.edge - TABLE.top + 14, b.shade(TABLE.top - 14, TABLE.edge, "#4b3a63", "#7d6493"));
  for (let k = -8; k <= 8; k++) {
    const x = k * EVERY + 34;
    b.shape("#c9c9ea", [x - 88, TABLE.top + 8], [x - 74, TABLE.top - 9], [x - 14, TABLE.top - 9], [x - 18, TABLE.top + 8]);
    if (k % 3 !== 0) { b.round(x + 24, TABLE.top - 34, 30, 40, 6, "#d9d6ee"); b.round(x + 50, TABLE.top - 26, 14, 20, 7, "#d9d6ee"); b.round(x + 53, TABLE.top - 22, 7, 12, 4, "#4b3a63"); }
  }
  b.rect(-1920, TABLE.edge, 3840, 7, "#b49cc4");
  b.rect(-1920, TABLE.edge + 7, 3840, FLOOR - TABLE.edge - 7, b.shade(TABLE.edge, FLOOR, "#33264a", "#120e22"));
  // What somebody drew on from where the slide ends, his chair pushed out of the way: down the wall, and over the table's edge.
  const marker = [[-278, foot + 2], [-262, foot + 30], [-236, foot + 48], [-226, foot + 84], [-192, foot + 108], [-184, foot + 146], [-152, foot + 172], [-146, TABLE.top - 12], [-140, TABLE.edge + 4], [-118, 652], [-112, FLOOR - 8]] as const;
  b.stroke("#4a1030", 15, ...marker);
  b.stroke(signal, 10, ...marker);
  // The slide's light along the table under it.
  b.shape(b.shade(TABLE.top - 14, TABLE.edge + 7, "#eef1ff10", "#eef1ffc0"), [SCREEN.x + 30, TABLE.top - 14], [SCREEN.x + SCREEN.w - 30, TABLE.top - 14], [SCREEN.x + SCREEN.w + 40, TABLE.edge + 7], [SCREEN.x - 40, TABLE.edge + 7]);
  dusk(pen, "16 13 38", { x: SCREEN.x + SCREEN.w / 2 + 70, y: 330, w: 470, h: 390 }, { top: 0.34, low: 0.44, side: 0.26, most: 0.86 });
  // The projector, and its beam over the dark between.
  b.shape("#dfe5ff14", [BEAMER.x - 24, BEAMER.y], [SCREEN.x, SCREEN.y], [SCREEN.x, foot], [BEAMER.x - 24, BEAMER.y + 14]);
  b.shape("#dfe5ff12", [BEAMER.x - 24, BEAMER.y], [SCREEN.x + SCREEN.w, SCREEN.y], [SCREEN.x + SCREEN.w, foot], [BEAMER.x - 24, BEAMER.y + 14]);
  b.rect(BEAMER.x + 24, 0, 10, 58, "#0c0a1c");
  b.round(BEAMER.x - 26, 54, 118, 46, 9, b.shade(54, 100, "#8f8cb8", "#38345e"));
  disc(pen, BEAMER.x - 24, BEAMER.y + 6, 12, "#dfe5ff");
  b.glow(BEAMER.x - 24, BEAMER.y + 6, 60, 46, `${light}70`);
  b.rect(-1920, 640, 3840, 80, b.shade(640, FLOOR, `${deep}00`, `${deep}90`));
}

export const meeting: Room = {
  wall,
  tints: { pile: "#4d4784", joint: "#1c1938", lamp: "#cfd8ff" },
  // Carpet in squares, every other one laid across; the slide's light lies on it.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(1.45,1.1), cell = floor(at);
    float turn = mod(cell.x + cell.y, 2.), along = mix(pos.x, pos.y, turn) * 46.;
    float nap = .9 + .2*sin(along) * (1. - smoothstep(.4,2.,fwidth(along)));
    vec2 edge = min(fract(at), 1.-fract(at)) / (fwidth(at) + .012);
    vec3 color = mix(joint, pile*(.74+.3*turn)*nap, smoothstep(.4,1.4,min(edge.x,edge.y))) * (.12 + .2*near);
    color += shine(pos, vec2(.03,.12)) * .1;
    float over = length(vec2(pos.x + ${(-(SCREEN.x + SCREEN.w / 2) / 100).toFixed(2)}, (pos.y + 4.9)*1.25));
    color += lamp * .2 * exp(-over*over*.1);
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, soft }) {
    // On to the next slide, which is the same one: dark for a blink, and there it is again.
    const { x, y, w, h } = SCREEN;
    const dark = patch({ x, y, w, h }, 1, new THREE.MeshBasicMaterial({ color: "#1b1838", transparent: true, depthWrite: false }));
    const spill = patch({ x: x - 260, y: y - 200, w: w + 520, h: h + 420 }, 2, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      const t = time % 7.4, off = t > 6.9 && t < 7.06 ? 1 : t >= 7.06 ? Math.max(0, 1 - (t - 7.06) / 0.2) * 0.4 : 0;
      dark.material.opacity = 0.9 * off;
      spill.material.opacity = (0.13 + 0.012 * Math.sin(time * 9)) * (1 - 0.8 * off);
    };
  },
};
