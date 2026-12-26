import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines, twitch } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk, placed } from "./strokes.ts";

// The Post Room (2026-12-23): pigeonholes over a red wall, the chute from upstairs that nobody has stopped, and what came down
// it. Under the lamp stands the one parcel that has not been called for: brown paper and string, in the exact shape of a small
// robot (2026-12-24). Now and then it tries its arm.

const { deep, light, signal } = ROOM_INKS.post_room;

/** The parcel under the lamp: the middle of its foot, its half width; the bench it stands on. */
const BOX = { x: -546, foot: 598, half: 168 } as const, LAMP = { x: -546, y: 178 } as const;
/** The shoulder of the arm it tries. */
const SHOULDER = { x: BOX.x + 74, y: BOX.foot - 158 } as const;

/** A parcel: kraft paper, its near side, its top, tape or string, a stamp without a picture. */
function parcel(b: Brush, x: number, foot: number, w: number, h: number, paper: readonly [string, string, string], tied: "tape" | "string", stamp: string): void {
  const l = x - w / 2, t = foot - h, d = Math.min(26, h * 0.2);
  b.shape("#1c0a0c", [l - 4, foot + 3], [l - 4, t - 2], [l + d - 2, t - d - 4], [l + w + d + 2, t - d - 4], [l + w + d + 4, foot - d], [l + w + 3, foot + 3]);
  b.rect(l, t, w, h, b.shade(t, foot, paper[0], paper[1]));
  b.shape(paper[0], [l, t], [l + d, t - d], [l + w + d, t - d], [l + w, t]);
  b.shape(paper[2], [l + w, t], [l + w + d, t - d], [l + w + d, foot - d], [l + w, foot]);
  if (tied === "tape") { b.rect(x - 11, t, 22, h * 0.36, "#f0d8a0a0"); b.shape("#fff0c0a0", [x - 11, t], [x - 11 + d, t - d], [x + 11 + d, t - d], [x + 11, t]); }
  else { b.rect(x - 2, t, 4, h, "#7c2a24"); b.rect(l, t + h * 0.45, w, 4, "#7c2a24"); }
  b.rect(l + w - Math.min(38, w * 0.3), t + 10, Math.min(26, w * 0.2), Math.min(32, h * 0.3), stamp);
}
const KRAFT = [["#d8a46a", "#a8703e", "#70442a"], ["#c8b490", "#9a8058", "#64503a"], ["#b88058", "#885438", "#583224"]] as const, STAMPS = ["#5aa0a8", "#e8dcc0", "#7a62a8", "#d8b84a"] as const;

/** Pigeonholes, most with a letter in them that has slid to one side. */
function holes(b: Brush, random: () => number): void {
  const x0 = -90, w = 92, h = 74;
  b.rect(x0 - 14, 52, 19 * w + 28, 5 * h + 22, "#2a0c10");
  b.rect(x0 - 9, 57, 19 * w + 18, 5 * h + 12, "#a85c3c");
  for (let row = 0; row < 5; row++) for (let col = 0; col < 19; col++) {
    const x = x0 + col * w, y = 62 + row * h;
    b.rect(x + 4, y + 3, w - 8, h - 7, "#1c080c");
    b.rect(x + 4, y + h - 9, w - 8, 5, "#7a3c28");
    const n = Math.floor(random() * 3.4);
    for (let k = 0; k < n; k++) { const at = x + 10 + k * 13 + random() * 8, lean = 10 + random() * 14; b.shape(["#e8dcc0", "#d8b8a0", "#b8ccd0"][(k + col) % 3]!, [at + lean, y + 14 + random() * 10], [at + lean + 6, y + 16], [at + 8, y + h - 9], [at, y + h - 9]); }
  }
}
/** The chute from upstairs, down from the right; a few things on the way. */
function chute(b: Brush, pen: Pen): void {
  const from = [1840, -40] as const, to = [420, 560] as const, a = Math.atan2(to[1] - from[1], to[0] - from[0]);
  for (const [off, c] of [[0, "#1c0a0c"], [6, "#b8c0c4"], [18, "#7c868c"], [62, "#525c64"]] as const) b.shape(c, [from[0], from[1] + off], [to[0], to[1] + off], [to[0], to[1] + 78 - off * 0.1], [from[0], from[1] + 78 - off * 0.1]);
  for (const t of [0.2, 0.46, 0.72]) { const x = from[0] + (to[0] - from[0]) * t, y = from[1] + (to[1] - from[1]) * t; b.stroke("#1c0a0c", 16, [x + 20, y + 74], [x + 20, FLOOR]); b.stroke("#6c767e", 8, [x + 20, y + 74], [x + 20, FLOOR]); }
  for (const [t, w, h, k] of [[0.16, 120, 84, 0], [0.4, 90, 96, 1], [0.66, 140, 70, 2]] as const) placed(pen, from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t + 8, a + Math.PI, 1, () => parcel(b, 0, 0, w, h, KRAFT[k], k === 1 ? "string" : "tape", STAMPS[k]!));
}
/** The heap at the foot of the chute, and what has been stacked at the left. */
function heaps(b: Brush, pen: Pen, random: () => number): void {
  for (const [x, foot, w, h, k, a] of [
    [-1800, 708, 200, 180, 0, 0], [-1590, 708, 160, 120, 1, 0], [-1790, 528, 150, 110, 2, 0.05], [-1420, 708, 150, 190, 2, 0], [-1240, 708, 180, 110, 0, 0], [-1590, 588, 120, 140, 0, -0.04], [-1230, 598, 130, 90, 1, 0.06], [-1420, 518, 110, 90, 1, 0.08], [-1040, 708, 170, 150, 1, 0],
    [120, 708, 190, 130, 0, 0.02], [330, 708, 180, 190, 2, 0], [530, 708, 210, 140, 1, -0.02], [230, 574, 130, 100, 1, 0.12], [470, 560, 150, 92, 0, -0.2], [720, 708, 150, 90, 2, 0.1],
  ] as const) placed(pen, x, foot, a, 1, () => parcel(b, 0, 0, w, h, KRAFT[k], random() > 0.5 ? "tape" : "string", STAMPS[Math.floor(random() * 4)]!));
}

/** Kraft paper pulled tight round a part of it: the paper, its lit side, a fold or two. */
function wrapped(b: Brush, way: string, x: number, y: number, folds: readonly (readonly [number, number, number, number])[] = []): void {
  b.form(b.across(-90, 90, "#f2c484", "#d09450", "#8f5830"), way, x, y, 1, ["#1c0a0c", 7]);
  for (const [ax, ay, bx, by] of folds) { b.stroke("#8a5430", 4, [x + ax, y + ay], [x + bx, y + by]); b.stroke("#ffdca4", 2, [x + ax + 3, y + ay + 2], [x + bx + 3, y + by + 2]); }
}
/** String, tied tight. */
function tied(b: Brush, ...points: readonly (readonly [number, number])[]): void { b.stroke("#5a1c18", 8, ...points); b.stroke("#e85a48", 4, ...points); }
/** An arm of it from the shoulder at 0,0, held out and up, and the pincer at its end, every bit of it wrapped. */
function arm(b: Brush): void {
  wrapped(b, "M-6 -14L62 -46L74 -20L6 16Z", 0, 0, [[18, -14, 40, -30]]);
  wrapped(b, "M58 -30C52 -58 66 -84 94 -92L104 -78C92 -72 86 -62 88 -52C98 -52 106 -58 110 -70L124 -62C122 -34 100 -14 74 -12Z", 0, 0, [[72, -30, 82, -44]]);
  tied(b, [54, -46], [70, -12]);
}

/** The one under the lamp: a head like a box, set on crooked, a body like a bigger one, two short legs. Nobody has asked what is in it. */
function box(b: Brush, pen: Pen): void {
  const { x, foot, half } = BOX;
  b.rect(x - 330, foot, 660, 24, "#1c0a0c"); b.rect(x - 326, foot + 3, 652, 16, b.shade(foot, foot + 20, "#e0a070", "#8a4c34"));
  for (const dx of [-300, 276]) b.rect(x + dx, foot + 22, 24, FLOOR - foot - 22, "#5a2c22");
  b.oval(x + 6, foot + 6, half - 20, 9, "#1c0a0c90");
  wrapped(b, "M-26 -58H26L30 -4C30 2 44 0 46 6H-32Z", x - 44, foot - 2, [[-10, -40, -4, -14]]);
  wrapped(b, "M-26 -58H26L30 -4C30 2 50 -2 54 6H-32Z", x + 44, foot - 2, [[4, -44, 8, -18]]);
  placed(pen, x - 78, foot - 150, 0.5, 1, () => { pen.scale(-1, 1); arm(b); });
  wrapped(b, "M-84 -76C-40 -84 40 -84 84 -74L78 62C40 72 -40 72 -78 64Z", x, foot - 118, [[-60, -56, -34, -40], [58, 40, 34, 24], [-66, 44, -40, 34]]);
  // Its chest: something round is under the paper there.
  pen.strokeStyle = "#a86c38"; pen.lineWidth = 5; pen.beginPath(); pen.arc(x, foot - 118, 34, 0, Math.PI * 2); pen.stroke();
  tied(b, [x - 82, foot - 120], [x - 34, foot - 112], [x + 34, foot - 116], [x + 81, foot - 124]); tied(b, [x - 2, foot - 196], [x + 3, foot - 118], [x, foot - 50]);
  b.oval(x + 1, foot - 116, 9, 8, "#e85a48"); tied(b, [x + 2, foot - 118], [x + 22, foot - 138], [x + 32, foot - 126], [x + 4, foot - 116]); tied(b, [x, foot - 118], [x - 20, foot - 140], [x - 30, foot - 126], [x - 2, foot - 116]);
  placed(pen, x + 8, foot - 196, 0.12, 1, () => {
    wrapped(b, "M-14 -16H14V10H-14Z", 0, 0);
    wrapped(b, "M-62 -92C-20 -98 24 -98 62 -92L60 -16C24 -10 -24 -10 -58 -16Z", 0, 0, [[-46, -78, -26, -64], [46, -30, 28, -40]]);
    b.rect(18, -84, 32, 38, "#5aa0a8"); b.rect(22, -80, 24, 30, "#c8e8e4");
  });
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.post_room), random = randomSource(139);
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#b03a30", "#c4483a", "#7c2622"));
  for (let x = -1920; x < 1920; x += 58) { b.rect(x, 0, 4, FLOOR, "#5a161878"); b.rect(x + 4, 0, 2, FLOOR, "#ff987838"); }
  b.rect(-1920, 24, 3840, 18, b.shade(24, 42, "#e8785c", "#7c2622"));
  holes(b, random);
  heaps(b, pen, random);
  chute(b, pen);
  dusk(pen, "24 8 14", { x: BOX.x, y: 400, w: 380, h: 330 }, { top: 0.5, low: 0.38, side: 0.14, most: 0.89 });
  b.shape(b.shade(LAMP.y, 620, `${light}5c`, `${light}08`), [LAMP.x - 62, LAMP.y + 20], [LAMP.x + 62, LAMP.y + 20], [LAMP.x + 290, 620], [LAMP.x - 290, 620]);
  b.glow(BOX.x, 420, 420, 330, `${signal}34`);
  box(b, pen);
  // The lamp over the bench.
  b.stroke("#1c0a0c", 12, [LAMP.x, -10], [LAMP.x, LAMP.y - 40]);
  b.form(b.across(-90, 90, "#2f8a78", "#8ae0c0", "#1f5c54"), "M-92 20C-84 -30 -46 -48 0 -48C46 -48 84 -30 92 20Z", LAMP.x, LAMP.y, 1, ["#1c0a0c", 7]);
  b.oval(LAMP.x, LAMP.y + 20, 80, 11, light);
  b.glow(LAMP.x, LAMP.y + 36, 200, 110, `${light}58`);
  b.rect(-1920, 620, 3840, 88, b.shade(620, FLOOR, `${deep}00`, `${deep}90`));
}

export const post_room: Room = {
  wall,
  tints: { board: "#9a6450", gap: "#1a0a0c", lamp: light },
  // Boards, with the shine worn off them where the sacks are dragged.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float lane = floor(pos.x*1.15), at = pos.y*.16 + fract(lane*.37)*3.;
    float own = fract(sin(dot(vec2(floor(at+.5),lane),vec2(12.99,78.2)))*437.5), seam = min(line(fract(pos.x*1.15)-.5,.012) + line(fract(at)-.5,.0035), 1.);
    vec3 color = mix(board*(.72+.44*own), gap, .8*seam) * (.07 + .13*near);
    float drag = 1.-smoothstep(.5,1.5,abs(pos.x + 1.6 - .5*(pos.y+6.)));
    color *= 1. + .35*drag;
    color += lamp * .1 * exp(-pow((pos.x - ${(BOX.x / 100).toFixed(2)})*.34,2.)) * exp(-.42*(pos.y+6.));
    color += shine(pos, vec2(.02,.07)) * .07;
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    { w: 160, h: 150, at: [SHOULDER.x, SHOULDER.y], hold: [20, 120], does: twitch({ turn: 0.16, every: 7, times: 3, about: true }), paint: (pen) => placed(pen, 20, 120, 0, 1, () => arm(brush(pen, ROOM_INKS.post_room))) },
    { w: 760, h: 620, at: [BOX.x, 400], color: signal, lit: true, does: shines({ seen: 0.09, by: 0.012, every: 4.5 }) },
  ],
};
