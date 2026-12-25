import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { knocks, light as shines, seldom } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, disc, dusk } from "./strokes.ts";

// Knock, Knock (2026-12-24, asked for so): the block's own steel door, beaten in at the middle from the other side, with their
// light through its cracks. It gives a little at each knock.

const { deep, light, signal } = ROOM_INKS.rammed_door;

/** The doorway, right of the cage and short of the first figure: its middle, half its width, its top. */
const WAY = { x: -330, half: 190, top: 150 } as const, HIGH = FLOOR - WAY.top;
/** Where the ram comes through, down from the door's top; how far the door is bent about it. */
const HIT = { x: 0, y: 268 } as const, BENT = { w: 142, h: 166 } as const;
/** Once in so many seconds, that many times. */
const EVERY = 17, TIMES = 3;

/** The block's wall: brick under green paint, and a yellow line to the height of a hand. */
function brick(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#64807f", "#728d8a", "#4d6462"));
  pen.fillStyle = "#24393a70";
  for (let y = 0, row = 0; y < 420; y += 42, row++) { pen.fillRect(-1920, y, 3840, 3); for (let x = -1920 + (row % 2) * 46; x < 1920; x += 92) pen.fillRect(x, y, 3, 42); }
  b.rect(-1920, 420, 3840, FLOOR - 420, b.shade(420, FLOOR, "#3d5659", "#293d41"));
  b.rect(-1920, 412, 3840, 12, "#d8c56a");
  for (let k = 0; k < 14; k++) { const x = -1900 + random() * 3800; b.rect(x, 430 + random() * 180, 40 + random() * 110, 3, "#1a292c80"); }
}

/** Its frame, let into the brick, and what is behind the door: their lamps. */
function frame(b: Brush, pen: Pen): void {
  const { x, half, top } = WAY, l = x - half, w = 2 * half;
  b.rect(l - 30, top - 56, w + 84, FLOOR - top + 56, "#0a121480");
  b.rect(l - 46, top - 62, w + 92, FLOOR - top + 62, "#101a1d");
  b.rect(l - 40, top - 56, w + 80, FLOOR - top + 56, b.across(l - 40, l + w + 40, "#a9bcbe", "#7a8f92", "#48595e"));
  b.rect(l - 6, top - 6, w + 12, FLOOR - top + 6, "#101a1d");
  b.rect(l, top, w, FLOOR - top, light);
  for (const dx of [-half - 23, half + 23]) for (let y = top + 20; y < FLOOR - 20; y += 72) { disc(pen, x + dx + 1, y + 2, 8, "#101a1d90"); disc(pen, x + dx, y, 7, "#c9d8d8"); }
  b.rect(l - 40, top - 56, w + 80, 6, "#d5e2e0");
  b.text("D", x, top - 12, 44, "#18262a");
}

/** One point of the ring the door is bent in, `r` of the way out to where it is flat again. */
const RING = [1, 0.84, 1.08, 0.9, 1.02, 0.86, 1.1, 0.88, 1.04, 0.82, 1, 0.92] as const;
const bent = (k: number, r: number): readonly [number, number] => { const n = ((k % 12) + 12) % 12, a = (n / 12) * TAU, out = r * RING[n]!; return [HIT.x + Math.cos(a) * BENT.w * out, HIT.y + Math.sin(a) * BENT.h * out]; };
const at = ([x, y]: readonly [number, number]): string => `${x.toFixed(1)} ${y.toFixed(1)}`;
/** The cracks: from the ram's mark out, each by three points of the ring and as wide as it is there. */
const CRACKS = [[1.5, 0.98, 15], [4.6, 0.86, 13], [6.6, 1.02, 14], [8.4, 0.78, 10], [10.6, 0.98, 15]] as const;

/** The leaves' edges where they are sprung apart, the left one's and the right one's, downwards. */
const BETWEEN = [["-7 96", "-20 180", "-32 246", "-26 300", "-13 372", "-4 470"], ["6 120", "16 190", "30 250", "31 306", "16 366", "6 452"]] as const;
/** Its two leaves about the door's top middle, sprung apart where the ram comes through. */
function leaves(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.rammed_door), { half } = WAY;
  const steel = b.across(-half, half, "#a4b9bc", "#7f9699", "#627a7f", "#4a6065");
  // What a crack is cut through, both leaves; the way between them is widest at the ram's mark.
  for (const [side, d] of [[-1, `M${-half} 0H-3L${BETWEEN[0].join("L")}L-2 ${HIGH}H${-half}Z`], [1, `M${half} 0H4L${BETWEEN[1].join("L")}L4 ${HIGH}H${half}Z`]] as const) {
    b.form(steel, d, 0, 0, 1, ["#101a1d", 5]);
    b.within(new Path2D(d), () => {
      // Its panels, pressed into it, over and under the mark; the plate for boots at its foot.
      for (const [y, h] of [[26, 88], [HIGH - 128, 50]] as const) { b.round(side < 0 ? -half + 24 : 30, y, half - 54, h, 8, "#22343860"); b.round(side < 0 ? -half + 28 : 34, y + 5, half - 60, h - 6, 7, "#8ba2a5a0"); }
      b.rect(-half, HIGH - 56, 2 * half, 56, b.shade(HIGH - 56, HIGH, "#54696e", "#33464b"));
      for (let k = -6; k < 7; k++) b.shape(`${signal}d0`, [k * 34, HIGH - 18], [k * 34 + 17, HIGH - 18], [k * 34 + 5, HIGH], [k * 34 - 12, HIGH]);
      // Bent towards us: a ring of flat faces round the mark, lit from over them and dark under it.
      for (let k = 0; k < 12; k++) for (const [r0, r1, more] of [[0.52, 1, 0], [0.2, 0.52, 0.16]] as const) {
        const a = ((k + 0.5) / 12) * TAU, lit = -Math.sin(a) * 0.62 - Math.cos(a) * 0.3 + (k % 2 === 0 ? 0.12 : -0.12) + more;
        b.shape(lit > 0 ? `rgb(232 246 240 / ${Math.min(0.55, lit).toFixed(2)})` : `rgb(10 20 24 / ${Math.min(0.72, -lit).toFixed(2)})`, bent(k, r0), bent(k, r1), bent(k + 1, r1), bent(k + 1, r0));
      }
      for (let k = 0; k < 12; k++) b.stroke("#0f1b1f90", 3, bent(k, 0.2), bent(k, 0.52), bent(k, 1));
      // The ram's own mark: twice, one beside the other.
      for (const [dx, dy] of [[-26, 10], [16, -8]] as const) { pen.strokeStyle = "#0f1b1fb0"; pen.lineWidth = 7; pen.beginPath(); pen.arc(HIT.x + dx, HIT.y + dy, 46, 0, TAU); pen.stroke(); }
    });
    // Hinges, and rivets down the outer edge.
    for (const y of [70, HIGH - 170]) b.round(side < 0 ? -half - 8 : half - 44, y, 52, 34, 6, "#33464b");
    for (let y = 26; y < HIGH - 70; y += 54) { disc(pen, side * (half - 13) + 1, y + 2, 6, "#0f1b1f90"); disc(pen, side * (half - 13), y, 5, "#d5e2e0"); }
  }
  // Torn open along the bends.
  for (const [k, long, wide] of CRACKS) {
    const a = (k / 12) * TAU, [x0, y0] = [HIT.x + Math.cos(a) * 26, HIT.y + Math.sin(a) * 40], [x1, y1] = [HIT.x + Math.cos(a + 0.12) * BENT.w * long * 0.55, HIT.y + Math.sin(a + 0.12) * BENT.h * long * 0.55], [x2, y2] = [HIT.x + Math.cos(a) * BENT.w * long, HIT.y + Math.sin(a) * BENT.h * long];
    const nx = -Math.sin(a) * wide * 0.5, ny = Math.cos(a) * wide * 0.5;
    const d = `M${at([x0 + nx, y0 + ny])}L${at([x1 + nx * 1.1, y1 + ny * 1.1])}L${at([x2, y2])}L${at([x1 - nx * 0.7, y1 - ny * 0.7])}L${at([x0 - nx, y0 - ny])}Z`;
    b.form(light, d, 0, 0, 1, ["#101a1d", 7]);
    b.form(light, d, 0, 0, 1);
  }
  // They all run into the way between the leaves.
  b.form(light, `M-1 60L${BETWEEN[0].join("L")}L0 ${HIGH - 40}L${BETWEEN[1].toReversed().join("L")}Z`, 0, 0, 1);
}

/** What comes through: light about the mark, and in beams from the way between the leaves down to the floor. */
function through(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.rammed_door);
  b.glow(0, HIT.y, 230, 240, `${light}68`);
  b.glow(0, HIT.y, 90, 130, "#ffffffb0");
  for (const [x0, x1, y0, y1] of [[-300, -190, 240, 300], [-90, 30, 250, 330], [120, 250, 236, 306]] as const) b.shape(b.shade(y0, HIGH, `${light}90`, `${light}00`), [-14, y0], [14, y1], [x1, HIGH], [x0, HIGH]);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.rammed_door), random = randomSource(3);
  brick(b, pen, random);
  dusk(pen, "12 20 23", { x: WAY.x, y: 400, w: 470, h: 380 }, { top: 0.42, low: 0.42, side: 0.26, most: 0.87 });
  frame(b, pen);
  b.rect(-1920, 640, 3840, 80, b.shade(640, FLOOR, `${deep}00`, `${deep}80`));
}

const BOX = { w: 640, h: HIGH, hold: [320, HIT.y] } as const;
export const rammed_door: Room = {
  wall,
  tints: { lino: "#6d8784", gap: "#121c1f", lamp: light },
  // Lino in two greens, and across it the light from between the leaves.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(1.5,1.1), f = fwidth(at) + .001;
    vec2 edge = min(fract(at), 1.-fract(at)) / (f + .006);
    float check = mod(floor(at.x)+floor(at.y),2.);
    vec3 color = mix(gap, lino*(.78+.3*check), smoothstep(.2,1.2,min(edge.x,edge.y))) * (.1 + .16*near);
    float deepin = pos.y + 6., from = pos.x + ${(-WAY.x / 100).toFixed(2)};
    color += lamp * .16 * exp(-from*from*.12) * exp(-deepin*.5);
    float beam = exp(-pow(from/(.12+.16*deepin),2.)) + .6*exp(-pow((from-2.-deepin*.7)/(.2+.2*deepin),2.)) + .6*exp(-pow((from+2.1+deepin*.7)/(.2+.2*deepin),2.));
    color += lamp * .3 * beam * exp(-deepin*.55);
    color += shine(pos, vec2(.012,.05)) * .13;
    return color * (.92+.16*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    { ...BOX, w: 2 * WAY.half + 20, hold: [WAY.half + 10, HIT.y], at: [WAY.x, WAY.top + HIT.y], does: seldom(EVERY, knocks({ times: TIMES, wide: 0.022, tall: 0.016 })), paint(pen) { pen.translate(WAY.half + 10, 0); leaves(pen); } },
    { ...BOX, at: [WAY.x, WAY.top + HIT.y], lit: true, does: seldom(EVERY, knocks({ times: TIMES, seen: 0.42, flares: 0.34, wide: 0.03 })), paint(pen) { pen.translate(320, 0); through(pen); } },
    { w: 900, h: 760, at: [WAY.x, 420], color: light, lit: true, does: shines({ seen: 0.13, by: 0.02, every: 3.9 }) },
  ],
};
