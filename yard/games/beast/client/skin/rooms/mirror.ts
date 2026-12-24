import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk } from "./strokes.ts";

// The Mirror (2026-12-23): the block's end, black tiles, and a tall mirror that somebody has hung there for no good reason. The
// room is not in it. What is in it is a cell, its bars, and on the bunk somebody large and shaggy with a bow, his back to us.
// Its light falls out over the floor, and so do its bars.

const { deep, light, signal } = ROOM_INKS.mirror;

/** The glass: its middle, half its width, its top and its foot. */
const GLASS = { x: 665, half: 162, top: 170, foot: 664 } as const;
const HALF = GLASS.half, SHOULDER = GLASS.top + GLASS.half;
const glass = (grow: number): string => `M${GLASS.x - HALF - grow} ${GLASS.foot + grow}V${SHOULDER}A${HALF + grow} ${HALF + grow} 0 0 1 ${GLASS.x + HALF + grow} ${SHOULDER}V${GLASS.foot + grow}Z`;

/** Black tiles, on their points; what shines on one is the mirror. */
function tiles(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, "#8a94a4");
  const w = 64, h = 44;
  for (const [pick, color] of [[0, "#2c3240"], [1, "#353c4c"], [2, "#262b38"]] as const) {
    pen.fillStyle = color; pen.beginPath();
    for (let row = 0; row * h < FLOOR + h; row++) for (let x = -1920 + (row % 2) * w; x < 1960; x += w * 2) if (Math.abs(row * 7 + Math.round(x / w) * 5) % 3 === pick) { const y = row * h; pen.moveTo(x, y - h + 2.5); pen.lineTo(x + w - 3.5, y); pen.lineTo(x, y + h - 2.5); pen.lineTo(x - w + 3.5, y); pen.closePath(); }
    pen.fill();
  }
  // Each has a cut edge toward the light.
  for (let row = 0; row * h < FLOOR + h; row++) for (let x = -1920 + (row % 2) * w; x < 1960; x += w * 2) {
    const y = row * h, dx = GLASS.x - x, near = Math.exp(-((dx / 620) ** 2));
    if (near < 0.08) continue;
    const s = Math.sign(dx) || 1, a = Math.round(200 * near * (0.6 + 0.4 * random())).toString(16).padStart(2, "0");
    b.shape(`#c8e4ff${a}`, [x + s * (w - 6), y], [x, y - h + 5], [x, y - h + 13], [x + s * (w - 18), y]);
    b.shape(`#c8e4ff${Math.round(70 * near).toString(16).padStart(2, "0")}`, [x + s * (w - 6), y], [x, y + h - 5], [x, y + h - 13], [x + s * (w - 18), y]);
  }
}
/** Him, by the middle of where he sits: all back, no neck, and the bow. */
function sitter(b: Brush): void {
  const fur = "M-104 0C-112 -20 -118 -44 -112 -70L-128 -66L-114 -92L-126 -98L-106 -118L-112 -134L-90 -142L-90 -164L-68 -160L-62 -184L-42 -172L-28 -194L-12 -178L8 -196L20 -176L42 -186L48 -164L70 -164L72 -142L94 -134L88 -116L110 -100L98 -88L118 -66L104 -66C112 -42 108 -20 100 0Z";
  b.form("#5c1c4e", fur, 0, 0, 1);
  for (const [x, y] of [[-70, -70], [-30, -110], [16, -84], [54, -116], [70, -52], [-46, -34], [20, -36], [-6, -146]] as const) b.stroke("#a8468a", 6, [x, y], [x - 7, y + 20], [x + 3, y + 32]);
  b.form(signal, "M0 0C-20 -34 -62 -36 -56 -4C-62 24 -20 26 0 0C20 26 62 24 56 -4C62 -36 20 -34 0 0Z", 44, -184, 1, ["#3a0f34", 5]); b.oval(44, -186, 13, 15, "#3a0f34"); b.oval(44, -186, 9, 11, signal);
}
function inside(b: Brush): void {
  const { x, top, foot } = GLASS, back = 566;
  b.rect(x - HALF, top, HALF * 2, foot - top, b.shade(top, back, "#f4fbff", "#c0dcf8", "#7c9cc8"));
  // The cell: its back wall's stones, its high window, its bunk, its floor.
  for (let row = 0; row < 9; row++) { b.rect(x - HALF, top + 24 + row * 46, HALF * 2, 2.5, "#4a689a60"); for (let k = 0; k < 5; k++) b.rect(x - HALF + (row % 2) * 40 + k * 80, top + 24 + row * 46, 2.5, 46, "#4a689a60"); }
  b.rect(x - HALF, back, HALF * 2, foot - back, b.shade(back, foot, "#4a689a", "#8cacd8"));
  b.rect(x - HALF, 510, HALF * 2, 20, "#2a3f68"); b.rect(x - HALF, 510, HALF * 2, 5, "#e8f4ff"); b.rect(x - HALF, 530, HALF * 2, 36, "#3a548480");
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.mirror), random = randomSource(179), { x, top, foot } = GLASS;
  tiles(b, pen, random);
  dusk(pen, "11 13 22", { x, y: 400, w: 380, h: 340 }, { top: 0.52, low: 0.36, side: 0.12, most: 0.88 });
  b.glow(x, 400, 470, 400, `${light}2c`);
  // Its frame: brass, with more leaves on it than it needs.
  b.form("#140c14", glass(48), 0, 0, 1);
  b.form(b.across(x - HALF - 42, x + HALF + 42, "#f0c488", "#a86c3c", "#e0a868", "#fff0c8", "#b87c48", "#6c3c28"), glass(42), 0, 0, 1);
  b.form("#140c14", glass(12), 0, 0, 1); b.form("#f4d09a", glass(7), 0, 0, 1);
  const leaf = "M0 0C-16 -16 -14 -40 0 -54C14 -40 16 -16 0 0Z";
  for (let k = 0; k <= 12; k++) { const a = Math.PI * (k / 12), r = HALF + 34; pen.save(); pen.translate(x - Math.cos(a) * r, SHOULDER - Math.sin(a) * r); pen.rotate(a - Math.PI / 2); b.form("#ffe4b0", leaf, 0, 8, k === 6 ? 1.3 : 0.8, ["#4a2418", 5]); pen.restore(); }
  for (const s of [-1, 1]) for (let y = SHOULDER + 56; y < foot; y += 56) { pen.save(); pen.translate(x + s * (HALF + 26), y); pen.rotate(s * 0.35); b.form("#f0c488", leaf, 0, 20, 0.7, ["#4a2418", 5]); pen.restore(); }
  b.within(new Path2D(glass(0)), () => {
    inside(b);
    pen.save(); pen.translate(x - 4, 516); pen.scale(1.16, 1.16); sitter(b); pen.restore();
    // The bars are on his side of the glass.
    for (let k = -2; k <= 2; k++) { b.rect(x + k * 66 - 9, top, 18, foot - top, "#0c1020"); b.rect(x + k * 66 - 5, top, 5, foot - top, "#6c88b8"); }
    for (const y of [252, 596]) { b.rect(x - HALF, y, HALF * 2, 18, "#0c1020"); b.rect(x - HALF, y + 4, HALF * 2, 5, "#6c88b8"); }
    b.shape("#ffffff38", [x - 162, 420], [x + 20, 160], [x + 74, 160], [x - 162, 500]); b.shape("#ffffff28", [x - 162, 540], [x + 104, 160], [x + 122, 160], [x - 162, 566]);
  });
  b.rect(-1920, 640, 3840, 68, b.shade(640, FLOOR, `${deep}00`, `${deep}80`));
}

export const mirror: Room = {
  wall,
  tints: { tile: "#5a6478", gap: "#0b0d16", lamp: light },
  // Black and pale squares. The mirror's light lies on them, and the bars' shadows in it, wider the nearer they come.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(1.2,.94), cell = fract(at)-.5;
    float odd = mod(floor(at.x)+floor(at.y),2.), seam = min(line(cell.x,.008) + line(cell.y,.014), 1.);
    vec3 color = mix(mix(tile, gap, .72*odd), gap, .7*seam) * (.07 + .13*near);
    float down = pos.y + 6., from = (pos.x - ${(GLASS.x / 100).toFixed(2)}) / (1.+.34*down);
    float bar = abs(fract(from/.66+.5)-.5)*.66, soft_ = .02+.012*down;
    float lit = (1.-smoothstep(1.5,1.62+.03*down,abs(from))) * smoothstep(.1,.1+soft_*3.,bar) * exp(-.24*down);
    color += lamp * (.05 + .3*mix(.5,.12,odd)) * lit;
    color += shine(pos, vec2(.008,.03)) * .16;
    return color * (.94+.1*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, soft }) {
    // A gleam that goes over the glass, slowly.
    const gleam = patch({ x: GLASS.x - 60, y: 210, w: 120, h: 400 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: "#ffffff", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    const glow = patch({ x: GLASS.x - 380, y: 80, w: 760, h: 640 }, 2, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      const t = (time * 0.1 + 0.1) % 1;
      gleam.position.x = (GLASS.x - 90 + 180 * t) / 100;
      gleam.material.opacity = 0.22 * Math.sin(t * Math.PI);
      glow.material.opacity = 0.1 + 0.015 * Math.sin(time * 0.9);
    };
  },
};
