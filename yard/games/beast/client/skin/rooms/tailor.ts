import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines, swing } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk } from "./strokes.ts";

// Casual Friday (2026-12-25): the office of two who come to work as men (SCP-4723). Under the lamp hangs the whole of one, on one hanger: hat, suit,
// shirt and tie, a pair of gloves pinned to the cuffs and his face over the hook, with nobody in it. The chair beside it has been used to sharpen
// something on, and there is a saucer where the ashtray should be. Until then the typist's desk stood here.

const { deep, light, signal } = ROOM_INKS.tailor;
const SUIT = { x: -560 } as const, CHAIR = { x: -196 } as const;

/** A desk with a lamp off and a tray, far off. */
function desk(b: Brush, x: number, y: number, k: number, tone: string): void {
  b.rect(x - 150 * k, y, 300 * k, 12 * k, "#9a7c88"); b.rect(x - 140 * k, y + 12 * k, 280 * k, FLOOR - y - 12 * k, tone);
  b.round(x - 96 * k, y - 66 * k, 86 * k, 58 * k, 5 * k, "#2a1e30"); b.round(x - 90 * k, y - 60 * k, 74 * k, 44 * k, 3 * k, "#4a5c74"); b.rect(x - 62 * k, y - 10 * k, 18 * k, 10 * k, "#2a1e30");
  for (let n = 0; n < 4; n++) b.rect(x + 34 * k, y - 8 * k - n * 7 * k, 74 * k, 5 * k, n % 2 ? "#c8b0a8" : "#e0ccc0");
}
/** The man, as he hangs there: from the hook at 0,0 down. */
function man(b: Brush, pen: Pen): void {
  const ink = "#170c14";
  // His hat on the hook, and under it his face, as flat as a glove: two holes, a good moustache.
  pen.strokeStyle = ink; pen.lineWidth = 9; pen.beginPath(); pen.arc(0, -18, 17, Math.PI * 0.9, Math.PI * 2.3); pen.stroke();
  b.form("#f0c4a0", "M-36 30C-42 64 -34 104 -14 122C-4 130 6 130 14 122C36 102 42 62 36 30Z", 0, 0, 1, [ink, 7]);
  for (const s of [-1, 1]) b.oval(s * 15, 66, 8.5, 6, ink); b.form("#6a4430", "M0 86C-8 80 -24 84 -28 96C-16 98 -6 96 0 92C6 96 16 98 28 96C24 84 8 80 0 86Z", 0, 0, 1); b.stroke(ink, 4, [-9, 108], [9, 108]);
  b.form(b.shade(-20, 40, "#8a7a86", "#5c4c5c"), "M-44 30C-40 -8 -26 -22 0 -16C26 -22 40 -8 44 30Z", 0, 0, 1, [ink, 7]); b.form("#5c4c5c", "M-78 34C-60 22 -46 26 -44 30H44C46 26 60 22 78 34C60 46 -60 46 -78 34Z", 0, 0, 1, [ink, 7]); b.rect(-43, 14, 86, 12, "#c84a5a");
  // Shirt and tie; the jacket over them, open; trousers over the bar of the hanger.
  b.form("#5a5f86", "M-62 330L-54 552H-6L0 372L6 552H54L62 330Z", 0, 0, 1, [ink, 8]); b.stroke("#454a6e", 4, [-31, 350], [-29, 546]); b.stroke("#454a6e", 4, [31, 350], [29, 546]);
  b.form("#f2ece4", "M-40 140L0 178L40 140L52 350H-52Z", 0, 0, 1, [ink, 5]); b.form("#c84a5a", "M-9 176L9 176L13 196L20 316L0 342L-20 316L-13 196Z", 0, 0, 1, [ink, 4]); for (const y of [214, 244, 274]) b.stroke("#f0a0a0", 4, [-14, y + 12], [14, y]);
  b.form(b.across(-120, 120, "#747aa6", "#5a5f86"), "M-40 136C-72 148 -100 158 -112 176C-124 240 -128 320 -124 386L-90 388L-84 262L-80 372H-12L-24 210Z M40 136C72 148 100 158 112 176C124 240 128 320 124 386L90 388L84 262L80 372H12L24 210Z", 0, 0, 1, [ink, 8]);
  b.form("#868cba", "M-40 136L-62 196L-40 208L-14 288L-24 206Z M40 136L62 196L40 208L14 288L24 206Z", 0, 0, 1); b.rect(44, 236, 30, 9, "#f2ece4");
  for (const s of [-1, 1]) b.form("#f0c4a0", `M${s * 94} 392H${s * 122}C${s * 128} 420 ${s * 124} 440 ${s * 118} 446L${s * 112} 428L${s * 108} 450L${s * 102} 430L${s * 97} 446C${s * 90} 424 ${s * 90} 408 ${s * 94} 392Z`, 0, 0, 1, [ink, 5]);
}
/** The chair, its back in ribbons from the top down, the wool of it hanging out. */
function chair(b: Brush): void {
  const { x } = CHAIR, ink = "#170c14";
  b.stroke(ink, 15, [x, 598], [x, FLOOR - 20]); for (const dx of [-70, 70]) b.stroke(ink, 15, [x, FLOOR - 32], [x + dx, FLOOR - 6]);
  b.round(x - 84, 566, 168, 42, 18, ink); b.round(x - 77, 572, 154, 29, 14, "#a05a48");
  b.round(x - 78, 372, 156, 196, 34, ink); b.round(x - 70, 380, 140, 180, 28, b.across(x - 70, x + 70, "#c87058", "#8a4838"));
  for (const [n, set] of [[0, -46], [1, 8]] as const) for (let k = 0; k < 4; k++) { const at = x + set + k * 13, y0 = 398 + n * 30 + k * 7; b.form("#fff0dc", `M0 0C5 34 4 72 -5 ${112 - k * 9}C-10 70 -8 32 0 0Z`, at, y0, 1, [ink, 3]); }
  for (const [dx, dy, r] of [[-40, 520, 13], [-26, 531, 10], [24, 536, 12], [38, 527, 9]] as const) b.oval(x + dx, dy, r, r * 0.8, "#fff0dc");
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.tailor), random = randomSource(723);
  // Glass partitions and blinds, a paper chain from the last party along the top of them.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#54344a", "#6c4458", "#33202e"));
  for (let x = -1920; x < 1920; x += 384) { b.rect(x + 22, 54, 340, 372, "#2a1c2e"); for (let y = 60; y < 420; y += 17) b.rect(x + 26, y, 332, 11, (y / 17 | 0) % 7 === 3 ? "#8a6478" : "#74505f"); b.rect(x, 40, 22, FLOOR, "#24141e"); b.rect(x + 4, 40, 6, FLOOR, "#a87a8a50"); }
  b.rect(-1920, 432, 3840, 12, "#24141e"); b.rect(-1920, 435, 3840, 5, "#a87a8a");
  for (let x = -1900; x < 1920; x += 26) { const y = 44 + 26 * Math.abs(Math.sin(x / 190)); pen.strokeStyle = ["#e8788a", "#f0c060", "#70b8a8", "#8a8ad0"][Math.floor(random() * 4)]!; pen.lineWidth = 6; pen.beginPath(); pen.arc(x, y, 13, 0, TAU); pen.stroke(); }
  for (const [x, k] of [[-1720, 0.8], [-1340, 0.86], [-1010, 0.8], [250, 0.8], [620, 0.9], [1010, 0.84], [1400, 0.9], [1760, 0.82]] as const) desk(b, x, 566 - 20 * (1 - k), k, "#3c2634");
  dusk(pen, "28 14 24", { x: SUIT.x + 120, y: 330, w: 460, h: 330 }, { top: 0.38, low: 0.42, side: 0.16, most: 0.87 });
  b.glow(SUIT.x + 100, 320, 560, 400, `${signal}30`);
  // The rail it hangs on, on two feet.
  b.rect(SUIT.x - 210, 88, 420, 11, "#170c14"); b.rect(SUIT.x - 208, 90, 416, 6, "#d8c4b8"); for (const s of [-1, 1]) { b.rect(SUIT.x + s * 206 - 7, 88, 14, FLOOR - 92, "#170c14"); b.rect(SUIT.x + s * 206 - 3, 92, 6, FLOOR - 100, "#d8c4b8"); b.stroke("#170c14", 13, [SUIT.x + s * 206 - 46, FLOOR - 4], [SUIT.x + s * 206 + 46, FLOOR - 4]); }
  chair(b);
  // The saucer, licked clean, and a second hanger with nothing on it.
  b.oval(-370, FLOOR - 10, 56, 12, "#170c14"); b.oval(-370, FLOOR - 13, 51, 9.5, "#e8f0f4"); b.oval(-370, FLOOR - 12, 33, 5.5, "#b8c8d0");
  b.stroke("#170c14", 7, [SUIT.x + 144, 96], [SUIT.x + 144, 118]); b.stroke("#170c14", 7, [SUIT.x + 96, 144], [SUIT.x + 144, 118], [SUIT.x + 190, 146], [SUIT.x + 96, 145]);
  b.rect(-1920, 620, 3840, 100, b.shade(620, FLOOR, `${deep}00`, `${deep}98`));
}

export const tailor: Room = {
  wall,
  tints: { wood: "#74485c", gap: "#1c0e18", lamp: "#ffd8b0" },
  // Office carpet with a fleck in it.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 bit = floor(pos*vec2(22.,30.)); float own = fract(sin(dot(bit,vec2(12.99,78.2)))*437.5), fleck = step(.965,own);
    vec3 color = mix(gap, wood, .5+.24*own) * (.07 + .13*near) + lamp * fleck * .05 * (.4+near);
    vec2 to = vec2(pos.x + ${(-(SUIT.x + 110) / 100).toFixed(2)}, (pos.y + 5.2)*1.4);
    color += lamp * .17 * exp(-dot(to,to)*.1);
    return color * (.92+.16*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    { w: 940, h: 760, at: [SUIT.x + 100, 330], color: light, lit: true, does: shines({ seen: 0.13, by: 0.012, every: 5.1 }) },
    // He turns a little on his hook.
    { w: 300, h: 620, at: [SUIT.x, 96], hold: [150, 14], does: swing({ by: 0.022, every: 6.4 }), paint(pen) { pen.translate(150, 46); man(brush(pen, ROOM_INKS.tailor), pen); } },
  ],
};
