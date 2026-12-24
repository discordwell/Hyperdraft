import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines, swing } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk, placed } from "./strokes.ts";

// The Post Room (2026-12-24, asked for so): pigeonholes over a red wall, the chute from upstairs that nobody has stopped, and what
// came down it. Under the lamp lies the one parcel that has not been called for, in brown paper and string, and it has the
// exact shape of a rifle.

const { deep, light, signal } = ROOM_INKS.post_room;

/** The bench under the lamp, right of the cage and short of the first figure: its middle, its top, half its length. */
const BENCH = { x: -352, foot: 598, half: 262 } as const, LAMP = { x: -352, y: 178 } as const;
/** The rifle in its paper, about the bench's middle, its muzzle to the right; and where its label is tied on. */
const RIFLE = "M-236 -84L-214 -104L-150 -96L-112 -110L-84 -112L-80 -126L-66 -128L-62 -152L26 -152L30 -128L44 -124L48 -112L132 -106L136 -100L190 -98L194 -106L234 -104L236 -80L194 -78L190 -84L136 -82L130 -72L40 -66L36 -56L52 -14L16 -2L-8 -58L-34 -58L-44 -8L-78 -14L-72 -62L-112 -66L-160 -48L-206 -2L-234 -10Z";
const LABEL = { x: BENCH.x + 92, y: BENCH.foot - 64 } as const;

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

/** The bench, and what lies on it. */
function wrapped(b: Brush, pen: Pen): void {
  const { x, foot, half } = BENCH, ink = "#1c0a0c", twine = (points: readonly (readonly [number, number])[]): void => { b.stroke("#5a1c18", 8, ...points); b.stroke("#ff7a5c", 4, ...points.map(([px, py]) => [px, py - 1] as const)); };
  b.rect(x - half, foot, 2 * half, 24, ink); b.rect(x - half + 4, foot + 3, 2 * half - 8, 16, b.shade(foot, foot + 20, "#e0a070", "#8a4c34"));
  for (const dx of [-half + 30, half - 54]) b.rect(x + dx, foot + 22, 24, FLOOR - foot - 22, "#5a2c22");
  b.oval(x + 6, foot + 5, half - 40, 8, "#1c0a0c90");
  placed(pen, x, foot + 2, 0, 1, () => {
    b.form(b.shade(-152, 0, "#ffd699", "#dca05c", "#9a6236"), RIFLE, 0, 0, 1, [ink, 9]);
    b.within(new Path2D(RIFLE), () => {
      // The paper goes round every part of it: folds, a strip of tape down its length, the light on its upper edges.
      for (const [x0, y0, x1, y1] of [[-150, -96, -160, -48], [-112, -110, -112, -66], [-62, -128, 30, -128], [-80, -112, 48, -112], [48, -112, 40, -66], [132, -106, 130, -72], [-72, -62, 36, -58], [194, -106, 194, -78], [-206, -98, -190, -14]] as const) { b.stroke("#7a4826", 4, [x0, y0], [x1, y1]); b.stroke("#fff0cc80", 3, [x0 + 4, y0 + 2], [x1 + 4, y1 + 2]); }
      for (const [d, c] of [["M-58 -128L-30 -112L-6 -128L20 -112", "#8a542e70"], ["M-108 -90L-60 -76L-20 -96L30 -80", "#8a542e60"], ["M-226 -60L-190 -72L-170 -56", "#8a542e60"], ["M52 -98L84 -84L126 -96", "#8a542e60"], ["M-2 -50L22 -36L44 -30", "#8a542e60"]] as const) b.form("#0000", d, 0, 0, 1, [c, 5]);
      b.stroke("#fff0cc90", 6, [-214, -98], [-150, -90], [-110, -104], [-84, -106]); b.stroke("#fff0cc90", 6, [48, -106], [132, -100], [190, -92]);
    });
    // String: along it, and round it wherever there is something to go round.
    twine([[-222, -52], [-160, -70], [-72, -88], [40, -90], [132, -90], [226, -92]]);
    for (const [x0, y0, x1, y1] of [[-186, -102, -180, -26], [-96, -112, -94, -66], [-18, -153, -16, -58], [88, -110, 86, -68], [212, -106, 212, -78]] as const) twine([[x0, y0], [x1, y1]]);
    // The knot, in a bow.
    for (const s of [-1, 1]) b.form("#0000", `M${-17} -90C${-17 + s * 14} -122 ${-17 + s * 46} -120 ${-17 + s * 40} -100C${-17 + s * 34} -88 ${-17 + s * 12} -88 -17 -90Z`, 0, 0, 1, ["#5a1c18", 8]);
    for (const s of [-1, 1]) b.form("#0000", `M${-17} -90C${-17 + s * 14} -122 ${-17 + s * 46} -120 ${-17 + s * 40} -100C${-17 + s * 34} -88 ${-17 + s * 12} -88 -17 -90Z`, 0, 0, 1, ["#ff7a5c", 4]);
    b.oval(-17, -90, 8, 7, "#e85a48");
    // Two stamps.
    for (const [dx, dy, c] of [[-146, -86, "#5aa0a8"], [-222, -46, "#7a62a8"]] as const) { b.shape("#fff4dc", [dx - 2, dy - 2], [dx + 26, dy - 5], [dx + 28, dy + 20], [dx, dy + 23]); b.shape(c, [dx + 3, dy + 2], [dx + 22, dy], [dx + 24, dy + 16], [dx + 4, dy + 18]); }
  });
}
/** Its label, from the string it hangs by. */
function label(b: Brush): void {
  b.stroke("#ff7a5c", 4, [0, 0], [3, 20]);
  b.form("#fff4dc", "M-8 26L4 16L18 24L24 78L-6 82Z", 0, 0, 1, ["#1c0a0c", 5]);
  b.oval(5, 27, 4, 4, "#1c0a0c");
  for (const [k, long] of [[0, 18], [1, 22], [2, 13]] as const) b.stroke("#6b4a44", 3, [-1 + k, 44 + k * 11], [-1 + k + long, 42 + k * 11]);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.post_room), random = randomSource(139);
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#b03a30", "#c4483a", "#7c2622"));
  for (let x = -1920; x < 1920; x += 58) { b.rect(x, 0, 4, FLOOR, "#5a161878"); b.rect(x + 4, 0, 2, FLOOR, "#ff987838"); }
  b.rect(-1920, 24, 3840, 18, b.shade(24, 42, "#e8785c", "#7c2622"));
  holes(b, random);
  heaps(b, pen, random);
  chute(b, pen);
  dusk(pen, "24 8 14", { x: BENCH.x, y: 400, w: 380, h: 330 }, { top: 0.5, low: 0.38, side: 0.14, most: 0.89 });
  b.shape(b.shade(LAMP.y, 620, `${light}5c`, `${light}08`), [LAMP.x - 62, LAMP.y + 20], [LAMP.x + 62, LAMP.y + 20], [LAMP.x + 290, 620], [LAMP.x - 290, 620]);
  b.glow(BENCH.x, 420, 420, 330, `${signal}34`);
  wrapped(b, pen);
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
    float drag = 1.-smoothstep(.5,1.5,abs(pos.x - .6 - .5*(pos.y+6.)));
    color *= 1. + .35*drag;
    color += lamp * .1 * exp(-pow((pos.x - ${(BENCH.x / 100).toFixed(2)})*.34,2.)) * exp(-.42*(pos.y+6.));
    color += shine(pos, vec2(.02,.07)) * .07;
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    { w: 80, h: 100, at: [LABEL.x, LABEL.y], hold: [40, 6], fine: 1.4, does: swing({ by: 0.09, every: 4.6 }), paint: (pen) => placed(pen, 40, 6, 0, 1, () => label(brush(pen, ROOM_INKS.post_room))) },
    { w: 760, h: 620, at: [BENCH.x, 400], color: signal, lit: true, does: shines({ seen: 0.09, by: 0.012, every: 4.5 }) },
  ],
};
