import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines, twitch } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, ball, disc, dusk } from "./strokes.ts";

// Surround Sound (2026-12-25): the hall where they played it noises to see what it would do. Loudspeakers from one end of the wall to the
// other, every one of them blown out, and one with the lamp on it: its cone hangs out toward the room, a brown feather as long as an arm
// stands in the hole, and the glass of the booth beside it has gone in rings (SCP-4384). Until then a typist's desk stood here.

const { deep, light, signal } = ROOM_INKS.speakers;

/** The one with the lamp on it: the middle of its great cone, and how large. */
const LIT = { x: -512, y: 286, r: 124 } as const;
/** The booth's window. */
const BOOTH = { x: -120, y: 250, w: 300, h: 218 } as const;

/** A cabinet, by its great cone's middle: `torn`, how far that has come out of it. */
function cabinet(b: Brush, pen: Pen, x: number, y: number, k: number, torn: number, turn: number): void {
  const w = 330 * k, h = 440 * k, top = y - h * 0.62;
  b.round(x - w / 2 - 7 * k, top - 7 * k, w + 14 * k, h + 14 * k, 14 * k, "#140c1c");
  b.round(x - w / 2, top, w, h, 9 * k, b.shade(top, top + h, "#5a4668", "#3c2d4c", "#241a32"));
  b.rect(x - w / 2 + 10 * k, top + 8 * k, w - 20 * k, 5 * k, "#8f78a4");
  for (const [dx, dy] of [[-1, 0], [1, 0], [-1, 1], [1, 1]] as const) disc(pen, x + dx * (w / 2 - 20 * k), top + 22 * k + dy * (h - 44 * k), 7 * k, "#a893b8");
  // The small one over it, with nothing left in its ring.
  disc(pen, x, y - 186 * k, 48 * k, "#140c1c"); disc(pen, x, y - 186 * k, 42 * k, "#7a6790"); disc(pen, x, y - 186 * k, 33 * k, "#0e0814");
  const r = LIT.r * k;
  disc(pen, x, y, r + 13 * k, "#140c1c"); disc(pen, x, y, r + 7 * k, b.shade(y - r, y + r, "#a893b8", "#5a4a6c"));
  for (let n = 0; n < 8; n++) disc(pen, x + Math.cos(n * TAU / 8 + 0.2) * (r + 1), y + Math.sin(n * TAU / 8 + 0.2) * (r + 1), 5 * k, "#241a32");
  disc(pen, x, y, r - 7 * k, "#0b0610");
  // What is left of its cone, in tongues round the rim, bent out at us.
  for (let n = 0; n < 9; n++) {
    const a = turn + n * TAU / 9, a1 = a + TAU / 9 * 0.82, long = r * (0.34 + torn * 0.3 * Math.abs(Math.sin(n * 2.3 + turn))), mid = (a + a1) / 2;
    b.shape(n % 2 ? "#6d5c80" : "#8a789e", [x + Math.cos(a) * (r - 8 * k), y + Math.sin(a) * (r - 8 * k)], [x + Math.cos(a1) * (r - 8 * k), y + Math.sin(a1) * (r - 8 * k)], [x + Math.cos(mid + 0.12) * (r - long), y + Math.sin(mid + 0.12) * (r - long)]);
  }
}
/** A flight feather, its quill at 0,0, its tip straight up: brown, barred, and ringed as water is where a drop has gone in. */
function feather(b: Brush, pen: Pen, long: number): void {
  const w = long * 0.135;
  b.form("#1c1010", `M0 10C${-w * 1.3} ${-long * 0.2} ${-w * 1.25} ${-long * 0.78} 0 ${-long - 6}C${w * 1.5} ${-long * 0.8} ${w * 1.6} ${-long * 0.24} 0 10Z`, 0, 0, 1);
  b.form(b.across(-w, w * 1.3, "#6e4628", "#a8744a", "#7c5232"), `M0 0C${-w} ${-long * 0.2} ${-w} ${-long * 0.76} 0 ${-long}C${w * 1.25} ${-long * 0.78} ${w * 1.3} ${-long * 0.24} 0 0Z`, 0, 0, 1);
  pen.strokeStyle = "#3a2214"; pen.lineWidth = long * 0.028;
  for (let k = 1; k < 7; k++) { pen.beginPath(); pen.ellipse(0, -long * 0.52, w * 0.32 * k, long * 0.075 * k, 0, 0, TAU); pen.globalAlpha = 0.8 - k * 0.1; pen.stroke(); }
  pen.globalAlpha = 1;
  b.stroke("#f0dcb8", long * 0.018, [0, 24], [0, -long * 0.96]);
}
/** The booth: a desk of faders behind glass, and the glass gone from one point, ring behind ring. */
function booth(b: Brush, pen: Pen): void {
  const { x, y, w, h } = BOOTH, l = x - w / 2, t = y - h / 2;
  b.round(l - 16, t - 16, w + 32, h + 32, 9, "#140c1c"); b.round(l - 9, t - 9, w + 18, h + 18, 6, "#7a6790"); b.rect(l, t, w, h, b.shade(t, t + h, "#22344c", "#3a5a70"));
  b.within(new Path2D(`M${l} ${t}h${w}v${h}h${-w}Z`), () => {
    b.rect(l, t + h - 62, w, 62, "#1a2434"); for (let k = 0; k < 15; k++) { const at = l + 14 + k * 20; b.rect(at, t + h - 50, 4, 38, "#0c1420"); b.round(at - 5, t + h - 48 + (k * 13) % 26, 14, 8, 2, k % 4 === 0 ? "#ff8a6c" : "#a8c0d0"); }
    // A chair with nobody in it, and headphones on the desk.
    b.round(x - 44, t + 60, 88, 96, 16, "#121c2a"); b.stroke("#0c1420", 9, [x + 74, t + h - 58], [x + 80, t + h - 92], [x + 112, t + h - 92], [x + 118, t + h - 58]);
    const from = [l + 18, y - 6] as const; pen.strokeStyle = "#dff4ff"; pen.lineCap = "round";
    for (let n = 1; n < 9; n++) { pen.lineWidth = 3.4 - n * 0.24; pen.globalAlpha = 0.95 - n * 0.075; pen.beginPath(); for (let k = 0; k <= 16; k++) { const a = -Math.PI / 2 + k / 16 * Math.PI, r = n * 32 + ((k * 7 + n * 5) % 5) * 2.4; pen.lineTo(from[0] + Math.cos(a) * r, from[1] + Math.sin(a) * r); } pen.stroke(); }
    pen.globalAlpha = 0.8; pen.lineWidth = 2; pen.beginPath(); for (let k = 0; k < 13; k++) { const a = -1.35 + k * 0.225; pen.moveTo(from[0], from[1]); pen.lineTo(from[0] + Math.cos(a) * 320, from[1] + Math.sin(a) * 320); } pen.stroke(); pen.globalAlpha = 1;
  });
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.speakers), random = randomSource(384);
  // Felt on the wall in fluted panels, a rail at the top, a skirting.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#43324f", "#54405f", "#2c2038"));
  for (let x = -1920; x < 1920; x += 40) { b.rect(x, 0, 14, FLOOR, "#1e152850"); b.rect(x + 14, 0, 3, FLOOR, "#8a749a30"); }
  b.rect(-1920, FLOOR - 34, 3840, 34, "#1c1226"); b.rect(-1920, FLOOR - 34, 3840, 5, "#7a6490");
  for (const [x, y, k, torn, turn] of [[-1760, 330, 0.92, 0.5, 0.3], [-1420, 306, 1, 1, 1.1], [-1090, 340, 0.86, 0.3, 2], [330, 330, 0.9, 0.8, 0.7], [650, 306, 1, 0.4, 1.9], [990, 336, 0.88, 1, 0.1], [1320, 310, 0.98, 0.6, 1.4], [1680, 332, 0.9, 0.9, 2.4]] as const) cabinet(b, pen, x, y, k, torn, turn);
  dusk(pen, "20 12 30", { x: LIT.x + 80, y: 290, w: 430, h: 300 }, { top: 0.4, low: 0.44, side: 0.14, most: 0.88 });
  b.glow(LIT.x, LIT.y, 520, 380, `${signal}34`);
  booth(b, pen);
  cabinet(b, pen, LIT.x, LIT.y, 1.12, 1, 0.55);
  b.glow(LIT.x - 60, LIT.y - 60, 240, 220, `${light}30`);
  disc(pen, LIT.x + 6, LIT.y + 8, 40, ball(pen, LIT.x, LIT.y, 40, "#1c1026", "#0b0610"));
  // Dust, thrown off the wall round it in rings.
  pen.strokeStyle = "#ffe9c4"; for (let n = 0; n < 6; n++) { pen.globalAlpha = 0.24 - n * 0.034; pen.lineWidth = 9 - n; pen.beginPath(); pen.ellipse(LIT.x, LIT.y, 250 + n * 46, 236 + n * 42, 0, 0, TAU); pen.stroke(); } pen.globalAlpha = 1;
  // Bits of cone and glass along the foot of the wall.
  for (let k = 0; k < 40; k++) { const x = LIT.x + (random() + random() - 0.7) * 520, y = FLOOR - 4 - random() * 9, r = 4 + random() * 12; b.shape(k % 3 === 0 ? "#dff4ff" : "#8a789e", [x, y], [x + r, y - r * 0.7], [x + r * 1.7, y + 2]); }
  b.rect(-1920, 620, 3840, 100, b.shade(620, FLOOR, `${deep}00`, `${deep}90`));
}

export const speakers: Room = {
  wall,
  tints: { wood: "#5a4666", gap: "#160e20", lamp: "#ffdfa8" },
  // Carpet tiles, and in the pile the rings go on that began on the wall.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(1.3,1.1), cell = fract(at) - .5; float own = fract(sin(dot(floor(at),vec2(12.99,78.2)))*437.5), seam = min(line(cell.x,.008) + line(cell.y,.012), 1.);
    vec3 color = mix(gap, wood, .55 + .22*own - .3*seam) * (.07 + .13*near);
    vec2 to = vec2(pos.x + ${(-LIT.x / 100).toFixed(2)}, (pos.y + 5.6)*1.5); float far = length(to);
    color += lamp * (.13 * exp(-far*far*.09) + .05 * (.5+.5*sin(far*7.5)) * exp(-far*.5));
    return color * (.9+.2*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    { w: 900, h: 740, at: [LIT.x, LIT.y], color: light, lit: true, does: shines({ seen: 0.13, by: 0.012, every: 4.3 }) },
    // The feather in the hole: it trembles, as if somebody had just spoken.
    { w: 130, h: 330, at: [LIT.x + 8, LIT.y + 12], hold: [65, 300], does: twitch({ turn: 0.05, every: 5.3, times: 9 }), paint(pen) { pen.translate(65, 290); pen.rotate(0.34); feather(brush(pen, ROOM_INKS.speakers), pen, 246); } },
  ],
};
