import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines, twitch } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { disc, dusk } from "./strokes.ts";

// Overtime (2026-12-23): an office at an hour when every window across the street has been dark for a long while. Nobody has told
// them. Under the lamp somebody has measured a very small robot from every side, and has filled the board with it: twelve heads, one for each time it came
// back as somebody new, each with a name under it, and each name crossed out (SCP-1370; until 2026-12-25 a coffee machine and its cups stood here).

const { deep, light, signal } = ROOM_INKS.night_shift;

/** The board: its middle, how wide and how tall; the table under it. */
const BOARD = { x: 640, y: 312, w: 640, h: 366 } as const, TABLE = { foot: 566 } as const;

/** Partition walls of brown wood, and over them the street, by night: a great many windows, not one of them lit. */
function office(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, "#1c2434"); b.rect(-1920, 0, 3840, 430, b.shade(0, 430, "#141c30", "#22304c"));
  pen.fillStyle = "#2c3a58"; pen.beginPath(); for (let x = -1920; x < 1920;) { const w = 240 + random() * 200, top = 40 + random() * 130; pen.rect(x, top, w - 16, 400); x += w; } pen.fill();
  pen.fillStyle = "#161e32"; pen.beginPath(); for (let x = -1900; x < 1920; x += 44) for (let y = 186; y < 420; y += 40) pen.rect(x, y, 27, 25); pen.fill();
  pen.fillStyle = "#4a5c80"; pen.beginPath(); for (let x = -1900; x < 1920; x += 44) for (let y = 186; y < 420; y += 40) if (random() > 0.7) pen.rect(x + 3, y + 3, 8, 4); pen.fill();
  // The panes' frames; the partition; a calendar with every day crossed off, coats on their hooks, still.
  for (let x = -1920; x <= 1920; x += 320) { b.rect(x - 14, 0, 28, 430, "#20120e"); b.rect(x - 9, 0, 18, 430, b.across(x - 9, x + 9, "#a87a50", "#6c4a30")); }
  for (const y of [0, 148]) { b.rect(-1920, y - 4, 3840, 24, "#20120e"); b.rect(-1920, y, 3840, 15, "#8a6242"); }
  b.rect(-1920, 420, 3840, 288, b.shade(420, FLOOR, "#9a6a44", "#7c5234", "#4c301e")); b.rect(-1920, 414, 3840, 22, "#20120e"); b.rect(-1920, 418, 3840, 13, "#c89868");
  for (let x = -1920; x < 1920; x += 160) { b.rect(x, 436, 4, 272, "#2c1a10"); b.rect(x + 4, 436, 3, 272, "#c8986840"); }
  for (const [x, c] of [[-1500, "#5c6a5c"], [-1390, "#6a5a70"], [-1290, "#7a6a4c"]] as const) { b.round(x - 6, 446, 12, 20, 4, "#20120e"); b.form(c, "M-10 0C-34 10 -44 30 -44 60L-50 190H50L44 60C44 30 34 10 10 0Z", x, 458, 1, ["#20120e", 6]); }
}
/** One of its heads as he has drawn it, by its middle: a box with a dial for a face, `n` how it was each time, and under it a line of a name with another through it. */
function head(b: Brush, pen: Pen, x: number, y: number, k: number, n: number, crossed: boolean): void {
  const ink = "#2c4a78", w = 54 * k, h = 46 * k;
  pen.strokeStyle = ink; pen.lineWidth = 4.4 * k; pen.lineJoin = "round"; pen.strokeRect(x - w / 2, y - h / 2, w, h);
  pen.beginPath(); pen.arc(x, y + 9 * k, 17 * k, Math.PI * 1.08, Math.PI * 1.92); pen.stroke();
  const a = -Math.PI / 2 + (((n * 5) % 7) / 6 - 0.5) * 1.9; b.stroke(ink, 4 * k, [x, y + 9 * k], [x + Math.cos(a) * 15 * k, y + 9 * k + Math.sin(a) * 15 * k]);
  // What it had on its head that day: horns, a crown, an aerial, a flame of tin.
  if (n % 4 === 0) for (const s of [-1, 1]) b.stroke(ink, 4 * k, [x + s * 16 * k, y - h / 2], [x + s * 27 * k, y - h / 2 - 9 * k], [x + s * 25 * k, y - h / 2 - 21 * k]);
  else if (n % 4 === 1) b.stroke(ink, 4 * k, [x - 18 * k, y - h / 2], [x - 20 * k, y - h / 2 - 17 * k], [x - 9 * k, y - h / 2 - 7 * k], [x, y - h / 2 - 20 * k], [x + 9 * k, y - h / 2 - 7 * k], [x + 20 * k, y - h / 2 - 17 * k], [x + 18 * k, y - h / 2]);
  else if (n % 4 === 2) { b.stroke(ink, 4 * k, [x, y - h / 2], [x + 4 * k, y - h / 2 - 20 * k]); pen.beginPath(); pen.arc(x + 4 * k, y - h / 2 - 24 * k, 4 * k, 0, Math.PI * 2); pen.stroke(); }
  else for (const s of [-1, 0, 1]) b.stroke(ink, 4 * k, [x + s * 12 * k, y - h / 2], [x + s * 14 * k, y - h / 2 - (s === 0 ? 20 : 13) * k]);
  const line = y + h / 2 + 17 * k; let at = x - w * 0.62; for (let word = 0; word < 3; word++) { const long = (12 + ((n * 7 + word * 5) % 14)) * k; b.stroke("#3a3440", 5 * k, [at, line], [at + long, line + (word % 2) * 2 * k]); at += long + 7 * k; }
  if (crossed) b.stroke("#d8483c", 5.4 * k, [x - w * 0.72, line + 5 * k], [x + w * 0.74, line - 6 * k]);
}
/** The board on the wall: the twelve, and at its side the whole of it once, with how tall it is. */
function board(b: Brush, pen: Pen): void {
  const { x, y, w, h } = BOARD, l = x - w / 2, t = y - h / 2, ink = "#20120e";
  b.round(l - 16, t - 16, w + 32, h + 32, 9, ink); b.round(l - 9, t - 9, w + 18, h + 18, 5, "#c89868"); b.rect(l, t, w, h, b.shade(t, t + h, "#fffaf0", "#eadfd0"));
  for (let n = 0; n < 12; n++) head(b, pen, l + 62 + (n % 4) * 104, t + 62 + Math.floor(n / 4) * 112, 0.92, n, n < 11);
  // The last one has a ring round it, and nothing yet through its name.
  pen.strokeStyle = "#d8483c"; pen.lineWidth = 5; pen.beginPath(); pen.ellipse(l + 374, t + 292, 56, 56, 0.1, 0.3, Math.PI * 2.2); pen.stroke();
  // All of it, from the front, beside a scale: it comes up to a man's shin.
  const rx = l + 540, foot = t + h - 40, blue = "#2c4a78"; pen.strokeStyle = blue; pen.lineWidth = 5; pen.strokeRect(rx - 34, foot - 132, 68, 78); pen.strokeRect(rx - 26, foot - 186, 52, 44);
  for (const s of [-1, 1]) { b.stroke(blue, 5, [rx + s * 18, foot - 54], [rx + s * 18, foot]); b.stroke(blue, 5, [rx + s * 18, foot], [rx + s * 32, foot]); b.stroke(blue, 5, [rx + s * 34, foot - 120], [rx + s * 56, foot - 146], [rx + s * 48, foot - 176]); }
  pen.beginPath(); pen.arc(rx, foot - 154, 14, Math.PI, 0); pen.stroke(); b.stroke("#d8483c", 4, [rx + 74, foot], [rx + 74, foot - 196]); for (let k = 0; k <= 7; k++) b.stroke("#d8483c", 3, [rx + 66, foot - k * 28], [rx + 82, foot - k * 28]);
  b.rect(l + 30, t + h + 2, 120, 9, "#8a6242"); b.round(l + 44, t + h - 5, 44, 9, 3, "#d8483c"); b.round(l + 96, t + h - 5, 40, 9, 3, "#2c4a78");
}
/** His table: the sheets he has filled, a rule, a tin of very small screws, and one tin hand that was left behind. */
function table(b: Brush, pen: Pen): void {
  const y = TABLE.foot, ink = "#20120e";
  for (const x of [330, 960]) { b.rect(x - 13, y, 26, FLOOR - y, ink); b.rect(x - 8, y, 16, FLOOR - y, "#8a5c3a"); }
  b.rect(300, y - 4, 700, 28, ink); b.rect(305, y, 690, 18, b.shade(y, y + 18, "#e0a870", "#a06a40"));
  for (let k = 0; k < 9; k++) b.rect(372 + ((k * 11) % 9), y - 9 - k * 6, 128, 5, k % 3 === 0 ? "#d8c4a4" : "#f6ead4");
  b.rect(536, y - 10, 190, 7, "#f0c060"); for (let k = 0; k < 18; k++) b.rect(540 + k * 10, y - 10, 2, k % 5 === 0 ? 6 : 3, ink);
  b.round(764, y - 48, 74, 45, 5, ink); b.round(769, y - 43, 64, 40, 3, b.across(769, 833, "#d8d0c8", "#8a8078")); for (let k = 0; k < 7; k++) disc(pen, 776 + k * 9, y - 47 - (k % 3) * 4, 4, "#b8b0a8");
  b.form("#a89e98", "M-6 0L-8 -26L-20 -40L-12 -46L0 -34L-2 -58H8L8 -34L20 -48L28 -42L14 -24L12 0Z", 894, y - 4, 1, [ink, 5]);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.night_shift), random = randomSource(239), x = BOARD.x + 60;
  office(b, pen, random);
  dusk(pen, "24 14 14", { x: x - 60, y: 400, w: 430, h: 280 }, { top: 0.36, low: 0.46, side: 0.14, most: 0.88 });
  // One lamp, hung low, over the table and nothing else.
  pen.save(); pen.globalCompositeOperation = "lighter"; b.shape(b.shade(90, 600, `${light}58`, `${light}08`), [x - 160, 98], [x + 20, 98], [x + 370, 590], [x - 560, 590]); pen.restore();
  b.glow(x - 60, 330, 430, 300, `${signal}30`);
  board(b, pen);
  table(b, pen);
  b.rect(x - 74, -10, 8, 60, "#20120e"); b.form(b.across(-110, 110, "#3c7a70", "#8cc8b4", "#28524c"), "M-118 40C-104 -6 -46 -20 0 -20C46 -20 104 -6 118 40Z", x - 70, 56, 1, ["#20120e", 8]); b.oval(x - 70, 98, 106, 10, light);
  b.rect(-1920, 650, 3840, 58, b.shade(650, FLOOR, `${deep}00`, `${deep}70`));
}

export const night_shift: Room = {
  wall,
  tints: { cord: "#7c5a44", dark: "#1a0f0c", lamp: signal },
  // Brown cord carpet, worn along one way: from the desks to his table and back.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float rib = .5+.5*sin(pos.x*52.), own = fract(sin(dot(floor(pos*vec2(9.,14.)),vec2(12.99,78.2)))*437.5), down = pos.y + 6.;
    vec3 color = mix(dark, cord, .45+.25*rib*(1.-.6*near)+.2*own) * (.07 + .13*near);
    float way = abs(pos.x - ${(BOARD.x / 100 - 1.6).toFixed(2)} + .1 + .32*down*down*.5); color *= 1. + .5*(1.-smoothstep(.3+.12*down,.8+.2*down,way));
    float from = pos.x - ${(BOARD.x / 100).toFixed(2)};
    color += lamp * .11 * (1.-smoothstep(2.6,4.6,length(vec2(from,down*1.3)))) * (.7+.4*own);
    vec2 ring = fract(pos/vec2(2.3,1.7)+vec2(own*0.,.3))-.5; float round_ = abs(length(ring*vec2(2.3,1.7))-.17); color *= 1. - .3*(1.-smoothstep(.012,.03,round_))*step(.5,fract(sin(dot(floor(pos/vec2(2.3,1.7)+vec2(0.,.3)),vec2(4.1,9.7)))*43.7));
    return color * (.9+.18*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    { w: 860, h: 640, at: [BOARD.x, 350], color: signal, lit: true, does: shines({ seen: 0.11, by: 0.01, every: 4.9, dips: 17 }) },
    // The uppermost sheet lifts at its corner in what comes from under the door.
    { w: 150, h: 40, at: [500, TABLE.foot - 66], hold: [140, 30], does: twitch({ turn: 0.06, every: 7.7, times: 3 }), paint(pen) { const b = brush(pen, ROOM_INKS.night_shift); b.shape("#fff8e8", [8, 24], [140, 28], [140, 33], [10, 31]); } },
  ],
};
