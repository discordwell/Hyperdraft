import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk, placed } from "./strokes.ts";

// One to One (2026-12-23): the machine goes on behind this wall, wheel in wheel. What it has made comes out by its hatch, dressed
// for the block: there hangs the next one's overall, the Beast's own but for what it got wrong. It has three arms and a leg over.

const { deep, light, signal } = ROOM_INKS.clockworks;

/** The hatch: its middle, half its width, its top and its sill; the hook in it. */
const HATCH = { x: 676, half: 172, top: 96, sill: 500 } as const, HOOK = { x: 676, y: 150 } as const;
/** The wheel that turns. */
const TURNS = { x: -486, y: 262, r: 176, teeth: 20 } as const;

/** A wheel of `teeth`, its rim, its spokes and its hub; `cold`: how dark. */
function wheel(pen: Pen, r: number, teeth: number, spokes: number, colors: readonly [ink: string, face: string, edge: string]): void {
  const [ink, face, edge] = colors, body = (grow: number): void => {
    pen.beginPath();
    for (let k = 0; k < teeth; k++) { const a = (k / teeth) * TAU, s = TAU / teeth; for (const [f, d] of [[0, 0], [0.18, 1], [0.46, 1], [0.64, 0]] as const) { const rr = r - 16 + d * 24 + grow; pen.lineTo(Math.cos(a + f * s) * rr, Math.sin(a + f * s) * rr); } }
    pen.closePath();
  };
  pen.fillStyle = ink; body(6); pen.fill();
  const g = pen.createLinearGradient(-r, -r, r, r); g.addColorStop(0, edge); g.addColorStop(0.45, face); g.addColorStop(1, ink);
  pen.fillStyle = g; body(0); pen.fill();
  pen.fillStyle = ink; pen.beginPath(); pen.arc(0, 0, r * 0.74, 0, TAU); pen.fill();
  for (const [c, w] of [[ink, r * 0.22], [face, r * 0.15]] as const) { pen.strokeStyle = c; pen.lineWidth = w; pen.beginPath(); for (let k = 0; k < spokes; k++) { const a = (k / spokes) * TAU + 0.3; pen.moveTo(0, 0); pen.lineTo(Math.cos(a) * r * 0.76, Math.sin(a) * r * 0.76); } pen.stroke(); }
  for (const [rr, c] of [[0.26, ink], [0.21, face], [0.07, ink]] as const) { pen.fillStyle = c; pen.beginPath(); pen.arc(0, 0, r * rr, 0, TAU); pen.fill(); }
}
const BRASS = ["#0a1610", "#9a7a3c", "#e8cc80"] as const, IRON = ["#0a1610", "#3f6152", "#7ea48e"] as const, COPPER = ["#0a1610", "#8a5434", "#d89a6c"] as const;

function machine(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#12261c", "#183226", "#0c1a14"));
  // Behind a frame of girders, wheels: large ones far back, small ones before them.
  for (const [x, y, r, teeth, spokes, of] of [[-1640, 180, 260, 30, 6, IRON], [-1180, 380, 220, 26, 5, BRASS], [-900, 90, 150, 18, 4, COPPER], [-140, 420, 210, 24, 6, IRON], [130, 120, 170, 20, 5, BRASS], [1090, 300, 250, 28, 6, IRON], [1430, 90, 150, 18, 5, COPPER], [1660, 420, 230, 26, 6, BRASS], [-1400, 600, 110, 14, 4, COPPER], [330, 470, 120, 14, 4, COPPER], [1330, 560, 120, 14, 4, BRASS]] as const) placed(pen, x, y, random() * 2, 1, () => wheel(pen, r, teeth, spokes, of));
  // Pipes, and the enamelled plates bolted over it all.
  for (const [y, w] of [[610, 34], [660, 20]] as const) { b.rect(-1920, y - 4, 3840, w + 8, "#0a1610"); b.rect(-1920, y, 3840, w, b.shade(y, y + w, "#d89a6c", "#8a5434", "#4a2818")); for (let x = -1860; x < 1920; x += 310) b.round(x, y - 8, 30, w + 16, 5, "#a86a44"); }
  for (const x of [-1430, -690, 390, 962, 1540]) { b.rect(x - 5, 0, 54, FLOOR, "#0a1610"); b.rect(x, 0, 44, FLOOR, b.across(x, x + 44, "#5c8a72", "#2f5442")); for (let y = 26; y < FLOOR; y += 62) { b.oval(x + 10, y, 4.5, 4.5, "#0f2018"); b.oval(x + 34, y, 4.5, 4.5, "#0f2018"); } }
  b.rect(-1920, 0, 3840, 40, "#0a1610"); b.rect(-1920, 0, 3840, 34, b.shade(0, 34, "#3f6a56", "#5c8a72")); b.rect(-1920, 30, 3840, 5, "#d8b868");
}

/** The hatch: brass round it, rounded at its top, rubber strips pushed aside, a rail along which the hooks come. */
function hatch(b: Brush, pen: Pen): void {
  const { x, half, top, sill } = HATCH;
  const arch = (grow: number): string => `M${x - half - grow} ${sill + grow * 0.4}V${top + 74}C${x - half - grow} ${top - grow} ${x + half + grow} ${top - grow} ${x + half + grow} ${top + 74}V${sill + grow * 0.4}Z`;
  b.form("#0a1610", arch(40), 0, 0, 1);
  b.form(b.across(x - half - 34, x + half + 34, "#f0d48a", "#b08a44", "#7a5a28"), arch(33), 0, 0, 1);
  b.form("#0a1610", arch(7), 0, 0, 1);
  b.form(b.shade(top, sill, "#fff2c0", "#ffd27c", "#c8843c"), arch(0), 0, 0, 1);
  for (let k = 0; k < 11; k++) { const a = Math.PI + (k / 10) * Math.PI, rx = half + 19, ry = 62; b.oval(x + Math.cos(a) * rx, top + 76 + Math.sin(a) * ry * 1.12, 5, 5, "#5a4018"); }
  for (const y of [260, 340, 420]) for (const s of [-1, 1]) b.oval(x + s * (half + 19), y, 5, 5, "#5a4018");
  b.within(new Path2D(arch(0)), () => {
    // Steam and lamps, far in; the rail comes from there, with the hooks that have nothing on them yet.
    b.shape("#b8742c80", [x - half, sill], [x + half, sill], [x + half * 0.5, sill - 66], [x - half * 0.5, sill - 66]);
    for (let k = 0; k < 4; k++) b.rect(x - half * 0.5 + 6 + k * 46, 190, 5, sill - 256, "#e0a45070");
    b.rect(x - half, HOOK.y - 26, half * 2, 11, "#6a4a1c"); b.rect(x - half, HOOK.y - 26, half * 2, 3, "#fff0c0");
    for (const dx of [-118, 118]) b.stroke("#6a4a1c", 6, [x + dx, HOOK.y - 16], [x + dx, HOOK.y + 6], [x + dx + 13, HOOK.y + 12], [x + dx + 17, HOOK.y]);
    for (const [s, n] of [[-1, 2], [1, 2]] as const) for (let k = 0; k < n; k++) { const at = x + s * (half - 14 - k * 25); b.shape(k % 2 === 0 ? "#2f5442" : "#3f6a56", [at - 14, top - 20], [at + 14, top - 20], [at + 13 + s * 8, sill], [at - 13 + s * 8, sill]); }
  });
  b.rect(x - half - 46, sill, half * 2 + 92, 24, "#0a1610"); b.rect(x - half - 42, sill + 3, half * 2 + 84, 15, b.shade(sill, sill + 18, "#fff0c0", "#b08a44"));
}

/** The overall on its hanger, by the hook at 0,0: teal, zipped, the chalk on the wrong side, an arm in the middle and a leg over. */
function overall(b: Brush, pen: Pen): void {
  const ink = "#0a1c1a", cloth = b.shade(30, 330, "#5fcab0", "#2f9a86", "#1c6a5e");
  pen.lineCap = "round"; pen.lineJoin = "round";
  b.stroke("#5a4018", 8, [0, -6], [10, 4], [4, 18], [0, 26]);
  b.stroke("#5a4018", 9, [-58, 54], [0, 26], [58, 54]);
  // The arm at the back first, for it comes out between the other two.
  b.form(cloth, "M44 60C92 54 126 26 134 -8L166 6C162 58 126 104 70 116Z", 0, 0, 1, [ink, 7]); b.form("#17584e", "M130 -14L172 4L166 22L126 4Z", 0, 0, 1, [ink, 5]);
  // Three legs.
  for (const [a, z] of [["M-60 196L-66 322L-26 326L-10 220Z", 1], ["M-20 214L-22 330L20 330L22 214Z", 0.9], ["M12 220L28 326L68 320L60 196Z", 1]] as const) { void z; b.form(cloth, a, 0, 0, 1, [ink, 7]); }
  for (const [x0, x1, y] of [[-67, -25, 316], [-23, 21, 322], [27, 69, 314]] as const) b.round(x0, y, x1 - x0, 14, 4, "#17584e");
  b.form(cloth, "M-62 48C-34 34 34 34 62 48L66 120L62 224L-62 224L-66 120Z", 0, 0, 1, [ink, 7]);
  // His two arms, hanging; the left one is much too long.
  b.form(cloth, "M-60 48C-96 58 -106 110 -108 262L-74 264C-72 180 -62 132 -52 112Z", 0, 0, 1, [ink, 7]); b.round(-112, 256, 42, 14, 4, "#17584e");
  b.form(cloth, "M60 48C90 60 98 96 100 172L68 174C66 140 60 122 52 112Z", 0, 0, 1, [ink, 7]); b.round(64, 166, 40, 13, 4, "#17584e");
  b.form("#17584e", "M-34 40C-20 60 20 60 34 40L26 32C14 44 -14 44 -26 32Z", 0, 0, 1, [ink, 5]);
  // The zip goes round a corner. The chalk he has over his heart is on the other side, and one too many.
  b.stroke(ink, 7, [0, 56], [2, 120], [20, 150], [16, 220]); b.stroke("#d8e8d8", 2.5, [0, 58], [2, 120], [20, 150], [16, 218]);
  b.shape("#f0d8a4", [24, 78], [58, 74], [60, 98], [26, 102]);
  for (let k = 0; k < 5; k++) b.stroke("#e8389c", 4, [29 + k * 6, 82], [28 + k * 6, 96]); b.stroke("#e8389c", 4, [25, 94], [58, 80]);
  b.stroke("#b8ffe870", 5, [-52, 60], [-56, 120], [-52, 190]);
}

/** What came out before it: wet feet over the sill and down the plates, and no two of them from the same pair. */
function steps(pen: Pen): void {
  pen.fillStyle = "#e8b85c90";
  for (const [x, y, a, n] of [[HATCH.x - 70, 548, 0.3, 3], [HATCH.x + 34, 566, -0.2, 5], [HATCH.x - 104, 636, 0.5, 2], [HATCH.x + 70, 650, -0.4, 7]] as const) placed(pen, x, y, a, 1, () => {
    pen.beginPath(); pen.ellipse(0, 0, 17, 24, 0, 0, TAU);
    for (let k = 0; k < n; k++) { const dx = (k - (n - 1) / 2) * (38 / Math.max(3, n)); pen.moveTo(dx + 6, 32 - Math.abs(dx) * 0.2); pen.arc(dx, 32 - Math.abs(dx) * 0.2, 6, 0, TAU); }
    pen.fill();
  });
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.clockworks), random = randomSource(149);
  machine(b, pen, random);
  dusk(pen, "5 15 11", { x: HATCH.x, y: 290, w: 350, h: 320 }, { top: 0.54, low: 0.34, side: 0.12, most: 0.9 });
  b.glow(HATCH.x, 300, 440, 360, `${signal}30`);
  hatch(b, pen);
  steps(pen);
  b.rect(-1920, 610, 3840, 98, b.shade(610, FLOOR, `${deep}00`, `${deep}a0`));
}

export const clockworks: Room = {
  wall,
  tints: { iron: "#4c7060", gap: "#06120c", lamp: light },
  // Gratings over the works, and the hatch's light on them.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 plate = fract(vec2(pos.x*.36, pos.y*.62)) - .5, bars = fract(vec2(pos.x*3.2, pos.y*1.4)) - .5;
    float seam = min(line(plate.x,.008) + line(plate.y,.014), 1.), hole = smoothstep(.16,.26,abs(bars.x))*smoothstep(.1,.2,abs(bars.y))*near;
    vec3 color = iron * (.07 + .13*near) * (.86+.24*grit) * (1. - .55*hole);
    color = mix(color, gap, .85*seam);
    color += lamp * .1 * exp(-pow((pos.x - ${(HATCH.x / 100).toFixed(2)})*.32,2.)) * exp(-.45*(pos.y+6.)) * (1.-.5*hole);
    color += shine(pos, vec2(.02,.04)) * .1;
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const ink = (w: number, h: number, draw: (b: Brush, pen: Pen) => void) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(w, h, (pen) => draw(brush(pen, ROOM_INKS.clockworks), pen)) });
    const side = TURNS.r * 2 + 40, turns = patch({ x: TURNS.x - side / 2, y: TURNS.y - side / 2, w: side, h: side }, 1, ink(side, side, (_, pen) => placed(pen, side / 2, side / 2, 0, 1, () => { wheel(pen, TURNS.r, TURNS.teeth, 5, BRASS); pen.fillStyle = "#050f0b9c"; pen.beginPath(); pen.arc(0, 0, TURNS.r + 14, 0, TAU); pen.fill(); })));
    const W = 320, H = 370, hangs = patch({ x: HOOK.x - 140, y: HOOK.y - 26, w: W, h: H }, 2, ink(W, H, (b, pen) => placed(pen, 140, 26, 0, 1, () => overall(b, pen))));
    const glow = patch({ x: HATCH.x - 380, y: 0, w: 760, h: 620 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      // The wheel goes by a tooth at a time.
      const t = time * 0.9, tooth = Math.floor(t) + Math.min(1, (t % 1) * 5);
      turns.rotation.z = (tooth * TAU) / TURNS.teeth;
      const a = 0.045 * Math.sin(time * 1.3) + 0.03 * Math.exp(-6 * (t % 1)) * Math.sin((t % 1) * 30), dx = W / 2 - 140, dy = H / 2 - 26;
      hangs.rotation.z = a;
      hangs.position.set((HOOK.x + dx * Math.cos(a) + dy * Math.sin(a)) / 100, (540 - HOOK.y + dx * Math.sin(a) - dy * Math.cos(a)) / 100, hangs.position.z);
      glow.material.opacity = 0.1 + 0.02 * Math.exp(-6 * (t % 1));
    };
  },
};
