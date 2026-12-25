import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk } from "./strokes.ts";

// O5 (2026-12-23): the lift that goes up for nobody but her: a panel by its doors knows her hand. Black marble with gold in it, a sun of brass over the doors, red cloth inside.
// It stands open for her, and is packed already: nine pieces of luggage, a hatbox, and the plant off her desk.

const { deep, light, signal } = ROOM_INKS.brass_lift;

/** The lift: its middle, half its width, the lintel. */
const LIFT = { x: -470, half: 186, top: 214 } as const, SUN = 156;

/** Marble, in slabs laid so that each is its neighbour's mirror; a thin line of brass at every joint. */
function marble(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#34323e", "#2a2834", "#191822"));
  const w = 240, veins = Array.from({ length: 9 }, () => { const y = random() * 660, up = 60 + random() * 190; return [y, up, 40 + random() * 60, random()] as const; });
  for (const [width, color] of [[13, "#8a7a6830"], [4.5, "#d8b87890"], [1.8, "#fff0c8a0"]] as const) {
    pen.strokeStyle = color; pen.lineWidth = width; pen.beginPath();
    for (let k = 0; k < 16; k++) { const x = -1920 + k * w, s = k % 2 ? -1 : 1, o = k % 2 ? w : 0; for (const [y, up, bend, more] of veins) { if (width > 10 && more < 0.4) continue; pen.moveTo(x + o, y); pen.bezierCurveTo(x + o + s * 70, y - bend, x + o + s * 130, y - up + bend, x + o + s * w, y - up); if (more > 0.5) { pen.moveTo(x + o + s * 110, y - up * 0.52); pen.quadraticCurveTo(x + o + s * 150, y - up * 0.2, x + o + s * 172, y + bend * 0.6); } } }
    pen.stroke();
  }
  for (let x = -1920; x <= 1920; x += w) { b.rect(x - 4, 0, 8, FLOOR, "#0c0a10"); b.rect(x - 2, 0, 4, FLOOR, "#c89a4c"); }
  // Brass along its head and its foot, in steps.
  for (const [y, h] of [[0, 34], [44, 9], [60, 5], [616, 5], [628, 9], [646, 62]] as const) b.rect(-1920, y, 3840, h, b.shade(y, y + h, "#f0cc80", "#a8742c"));
  b.rect(-1920, 34, 3840, 5, "#0c0a10"); b.rect(-1920, 641, 3840, 5, "#0c0a10");
}
/** Lamps along the wall, tall fans of glass; they are out. */
function fans(b: Brush, pen: Pen): void {
  for (const x of [-1560, 250, 730, 1210, 1690]) {
    for (let k = -3; k <= 3; k++) { const a = k * 0.2; pen.save(); pen.translate(x, 336); pen.rotate(a); b.shape("#0c0a10", [-10, 0], [10, 0], [21, -132 + Math.abs(k) * 14], [0, -150 + Math.abs(k) * 14], [-21, -132 + Math.abs(k) * 14]); b.shape(k % 2 ? "#7c6c68" : "#948078", [-6, -4], [6, -4], [16, -130 + Math.abs(k) * 14], [0, -142 + Math.abs(k) * 14], [-16, -130 + Math.abs(k) * 14]); pen.restore(); }
    b.shape("#0c0a10", [x - 34, 322], [x + 34, 322], [x + 12, 392], [x - 12, 392]); b.shape("#c89a4c", [x - 27, 327], [x + 27, 327], [x + 8, 386], [x - 8, 386]);
  }
}
/** The car: red cloth in buttons, a rail, a mirror's lower edge, its lamp; and all she means to take. */
function car(b: Brush, pen: Pen): void {
  const { x, half, top } = LIFT, back = 628, ink = "#1c0c10";
  b.rect(x - half, top, half * 2, back - top, b.shade(top, back, "#ff8a6a", "#e0503c", "#98242c"));
  b.within(new Path2D(`M${x - half} ${top}H${x + half}V${back}H${x - half}Z`), () => {
    pen.strokeStyle = "#80202880"; pen.lineWidth = 4; pen.beginPath();
    for (let k = -5; k <= 8; k++) { pen.moveTo(x - half + k * 47, top); pen.lineTo(x - half + k * 47 + 210, back); pen.moveTo(x + half - k * 47, top); pen.lineTo(x + half - k * 47 - 210, back); }
    pen.stroke();
  });
  b.rect(x - half, back, half * 2, FLOOR - back, b.shade(back, FLOOR, "#58141e", "#a83038"));
  b.rect(x - half, 452, half * 2, 17, ink); b.rect(x - half, 455, half * 2, 9, "#f0cc80");
  b.round(x - 104, top + 8, 208, 20, 9, "#ffffff"); b.shape(b.shade(top + 20, 560, `${light}70`, `${light}00`), [x - 104, top + 26], [x + 104, top + 26], [x + 186, 560], [x - 186, 560]);
  // Luggage, the large ones at the foot; straps, corners, a handle to each.
  const bag = (l: number, y: number, w: number, h: number, c: string, dark: string): void => {
    b.stroke(ink, 15, [l + w / 2 - 24, y], [l + w / 2 - 20, y - 14], [l + w / 2 + 20, y - 14], [l + w / 2 + 24, y]); b.stroke("#d8a860", 6, [l + w / 2 - 24, y], [l + w / 2 - 20, y - 14], [l + w / 2 + 20, y - 14], [l + w / 2 + 24, y]);
    b.round(l - 6, y - 6, w + 12, h + 10, 14, ink); b.round(l, y, w, h - 2, 9, b.shade(y, y + h, c, dark));
    for (const at of [0.22, 0.72]) { b.rect(l + w * at, y, 13, h - 2, "#3a1c14"); b.round(l + w * at - 3, y + h * 0.36, 19, 15, 3, "#f0cc80"); }
    for (const s of [0, 1]) { b.round(l + s * (w - 17), y, 17, 17, 6, "#f0cc80"); b.round(l + s * (w - 17), y + h - 19, 17, 17, 6, "#f0cc80"); }
  };
  bag(x - 172, 600, 186, 102, "#4c7a80", "#234048"); bag(x + 30, 616, 142, 86, "#d89048", "#8a4c20");
  bag(x - 160, 512, 128, 76, "#c8a060", "#7c5828"); bag(x - 18, 530, 172, 72, "#8a5078", "#4a2444");
  bag(x - 130, 446, 104, 56, "#5a8a5c", "#2c4c34"); bag(x + 14, 464, 120, 54, "#4c7a80", "#234048"); bag(x + 24, 404, 86, 48, "#d89048", "#8a4c20");
  // A hatbox, striped; the plant, tied up for the road.
  b.round(x - 122, 374, 84, 62, 8, ink); b.round(x - 116, 380, 72, 52, 5, "#f8ecd8"); for (let k = 0; k < 4; k++) b.rect(x - 108 + k * 18, 380, 8, 52, "#d84a5c"); b.round(x - 127, 366, 94, 19, 6, ink); b.round(x - 121, 370, 82, 10, 4, "#d84a5c");
  b.form("#3c8a54", "M0 0C-14 -30 -44 -40 -58 -30C-44 -56 -14 -50 -4 -30C-14 -62 -34 -76 -52 -78C-22 -90 -2 -66 2 -40C2 -76 18 -96 38 -100C24 -76 20 -56 10 -32C22 -54 42 -60 60 -50C38 -46 16 -30 8 0Z", x + 68, 366, 1, [ink, 7]); b.form("#c86a44", "M-24 -8H24L17 32H-17Z", x + 68, 362, 1, [ink, 7]);
}
/** What stands round it: jambs in steps, the lintel, a half sun of brass with its rays; the doors drawn back into the wall. */
function portal(b: Brush, pen: Pen): void {
  const { x, half, top } = LIFT, ink = "#0c0a10";
  // The sun, over the lintel: rays, long and short by turns.
  for (const [grow, dim] of [[7, true], [0, false]] as const) for (let k = 0; k <= 16; k++) { const a = Math.PI * (k / 16), long = (k % 2 ? 0.76 : 1) * (SUN + 34), c = -Math.cos(a), s = -Math.sin(a), n = 8 + grow, y = top - 40, r = long + grow; b.shape(dim ? ink : k % 2 ? "#a8742c" : "#f0cc80", [x + c * 52 - s * n * 0.5, y + s * 52 + c * n * 0.5], [x + c * r - s * n * 1.5, y + s * r + c * n * 1.5], [x + c * r + s * n * 1.5, y + s * r - c * n * 1.5], [x + c * 52 + s * n * 0.5, y + s * 52 - c * n * 0.5]); }
  pen.fillStyle = ink; pen.beginPath(); pen.arc(x, top - 36, 62, Math.PI, TAU); pen.fill(); pen.fillStyle = b.shade(top - 92, top - 36, "#ffe8ac", "#c88c38"); pen.beginPath(); pen.arc(x, top - 38, 53, Math.PI, TAU); pen.fill();
  for (const [k, w] of [[0, 78], [1, 52], [2, 26]] as const) for (const s of [-1, 1]) { const l = s < 0 ? x - half - w : x + half + w - 26, y = top - 40 + (2 - k) * 13; b.rect(l - 3, y, 32, FLOOR - y, ink); b.rect(l, y + 3, 26, FLOOR - y - 3, b.across(l, l + 26, "#f0cc80", k === 1 ? "#8a5c24" : "#b8843c", "#8a5c24")); }
  b.rect(x - half - 88, top - 42, half * 2 + 176, 44, ink); b.rect(x - half - 82, top - 36, half * 2 + 164, 32, b.shade(top - 36, top - 4, "#ffe8ac", "#c89040", "#8a5c24"));
  for (const s of [-1, 1]) { const l = s < 0 ? x - half : x + half - 24; b.rect(l, top, 24, FLOOR - top, "#2c1a0c"); b.rect(s < 0 ? l : l + 6, top, 18, FLOOR - top, b.across(l, l + 24, "#d8a850", "#fff0c0", "#a8742c")); }
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.brass_lift), random = randomSource(223), { x } = LIFT;
  marble(b, pen, random);
  fans(b, pen);
  dusk(pen, "15 11 18", { x, y: 380, w: 420, h: 370 }, { top: 0.44, low: 0.4, side: 0.14, most: 0.87 });
  b.glow(x, 420, 470, 380, `${signal}30`);
  car(b, pen);
  portal(b, pen);
  // The panel by the doors that takes her hand: a lit glass with a hand on it.
  b.round(x + 296, 430, 46, 78, 8, "#0c0a10"); b.round(x + 301, 435, 36, 68, 5, "#f0cc80"); b.round(x + 305, 440, 28, 46, 3, "#0c1a20"); b.glow(x + 319, 462, 40, 46, `${signal}58`); for (const [dx, up] of [[-7, 11], [-2.5, 14], [2.5, 13.4], [7, 10]] as const) b.stroke(signal, 3.4, [x + 319 + dx, 466], [x + 319 + dx * 1.15, 466 - up]); b.oval(x + 319, 470, 9, 8, signal); b.stroke(signal, 3.4, [x + 312, 472], [x + 306.5, 464]); b.oval(x + 319, 494, 3.4, 3.4, signal);
  b.rect(-1920, 650, LIFT.x - LIFT.half - 80 + 1920, 58, b.shade(650, FLOOR, `${deep}00`, `${deep}80`)); b.rect(LIFT.x + LIFT.half + 80, 650, 1920 - LIFT.x - LIFT.half - 80, 58, b.shade(650, FLOOR, `${deep}00`, `${deep}80`));
}

export const brass_lift: Room = {
  // On the lintel.
  name: [LIFT.x, 190],
  wall,
  tints: { black: "#3a3848", pale: "#b8a488", brass: "#d8a850", lamp: signal },
  // Black marble and pale, in rays from the lift's door, polished; a brass line between.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 to = vec2(pos.x - ${(LIFT.x / 100).toFixed(2)}, pos.y + 8.2); float turn = atan(to.x,to.y)*5.1, far = length(to)*.62;
    float odd = mod(floor(turn)+floor(far),2.), edge = min(abs(fract(turn)-.5),9.); float seam = max(1.-smoothstep(.0,.016,.5-edge), 1.-smoothstep(.0,.012,.5-abs(fract(far)-.5)));
    vec3 color = mix(mix(black, pale, .55*odd), brass, .7*seam) * (.06 + .12*near);
    float down = pos.y + 6., from = to.x / (1.+.24*down);
    color += lamp * .17 * (1.-smoothstep(1.4,2.1,abs(from))) * exp(-.36*down) * (.6+.5*odd);
    color += shine(pos, vec2(.004,.016)) * .26;
    return color * (.97+.06*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    // It has been told to wait: its light dips, and comes up again.
    { w: 800, h: 680, at: [LIFT.x, 440], color: signal, lit: true, does: shines({ seen: 0.125, by: 0.008, every: 4, dips: 9 }) },
    { w: 340, h: 150, at: [LIFT.x, LIFT.top + 25], color: light, lit: true, does: shines({ seen: 0.33, by: 0.02, every: 4, dips: 9 }) },
  ],
};
