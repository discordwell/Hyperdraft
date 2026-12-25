import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { creep, light as shines } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, disc, dusk } from "./strokes.ts";

// The Typing Pool (2026-12-23): row on row of typewriters under their covers, everybody long gone home, and at the last desk
// a lamp turned up to the wall and still on. Six years of paper are pinned there, his mark on every other sheet. It is her desk (Her Desk, act 2): two who
// look like him read out what she wrote, so half of a page has gone from the machine twice over, and the hawk that sits on the lamp has left feathers (2026-12-25).

const { deep, light, signal } = ROOM_INKS.typing;

/** Her desk: its middle and its top; the lamp's foot, its elbow, and its head, which looks up at the wall. */
const DESK = { x: -520, y: 588, w: 560 } as const;
const LAMP = { foot: [-318, 586], elbow: [-262, 474], head: [-356, 408] } as const;
/** The middle of what the lamp lights. */
const LIT = { x: -510, y: 262 } as const;
/** His chalk. */
const PINK = "#e23aae";

/** Five days in his chalk. */
function mark(b: Brush, x: number, y: number, size: number, color: string): void {
  for (let k = 0; k < 4; k++) b.stroke(color, size * 0.13, [x + (k - 1.5) * size * 0.26, y - size * 0.4], [x + (k - 1.6) * size * 0.26, y + size * 0.4]);
  b.stroke(color, size * 0.13, [x - size * 0.62, y + size * 0.2], [x + size * 0.58, y - size * 0.24]);
}

/** One sheet pinned up, `n` what is on it: typed lines, his mark, a cage, the sole of a very big foot, how tall he stood. */
function sheet(pen: Pen, b: Brush, x: number, y: number, w: number, h: number, a: number, n: number, paper: string): void {
  pen.save();
  pen.translate(x, y);
  pen.rotate(a);
  b.rect(-w / 2 + 5, -h / 2 + 7, w, h, "#120b1e70");
  b.rect(-w / 2, -h / 2, w, h, paper);
  const ink = "#6b5a78";
  if (n === 0) mark(b, 0, 4, w * 0.62, PINK);
  else if (n === 1) { for (let k = -2; k <= 2; k++) b.rect(k * w * 0.15 - 2, -h * 0.26, 4, h * 0.56, ink); b.rect(-w * 0.36, -h * 0.3, w * 0.72, 5, ink); b.rect(-w * 0.36, h * 0.28, w * 0.72, 5, ink); }
  else if (n === 2) { b.oval(0, h * 0.1, w * 0.2, h * 0.24, ink); for (let k = 0; k < 4; k++) b.oval((k - 1.5) * w * 0.15, -h * 0.24 + Math.abs(k - 1.2) * 4, w * 0.065, h * 0.065, ink); }
  else if (n === 3) { b.rect(-w * 0.3, -h * 0.36, 4, h * 0.72, ink); for (let k = 0; k < 7; k++) b.rect(-w * 0.3, -h * 0.36 + k * h * 0.12, k % 2 === 0 ? w * 0.2 : w * 0.1, 3, ink); b.stroke(PINK, 4, [-w * 0.3, -h * 0.28], [w * 0.36, -h * 0.28]); }
  else for (let k = 0; k < 7; k++) b.rect(-w * 0.38, -h * 0.36 + k * h * 0.115, w * (0.52 + ((k * 7 + n * 3) % 5) * 0.06), 3.4, `${ink}b0`);
  disc(pen, 1, -h / 2 + 9, 5, "#e0503f");
  pen.restore();
}

/** A typewriter; `on`, its cover off and a page in it. */
function typewriter(b: Brush, x: number, y: number, k: number, on: boolean, tone: string): void {
  if (!on) { b.form(tone, "M-78 0C-82 -22 -70 -34 -64 -58C-58 -80 -34 -88 0 -88C34 -88 58 -80 64 -58C70 -34 82 -22 78 0Z", x, y, k); b.form("#ffffff14", "M-60 -58C-52 -78 -30 -84 0 -84C24 -84 44 -80 54 -68C30 -74 -20 -76 -44 -54L-56 -8H-72C-70 -28 -64 -38 -60 -58Z", x, y, k); return; }
  b.form("#2f6a5e", "M-84 0L-70 -46H70L84 0Z", x, y, k);
  b.form("#4d9684", "M-70 -46L-60 -70H60L70 -46Z", x, y, k);
  for (let row = 0; row < 3; row++) for (let n = 0; n < 9; n++) b.oval(x + (n - 4) * 14 * k + row * 3, y - (12 + row * 12) * k, 5 * k, 4 * k, "#efe6d2");
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.typing), random = randomSource(66);
  // Board to pin things on, wall to wall, over a wainscot; the night outside, high up.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#3b2f55", "#4b3c68", "#2a2040"));
  b.rect(-1920, 34, 3840, 430, b.shade(34, 464, "#5a4560", "#6b5068", "#4b3a58"));
  for (const y of [28, 460]) b.rect(-1920, y, 3840, 13, b.shade(y, y + 13, "#8a7298", "#3a2e50"));
  for (let x = -1880; x < 1920; x += 480) b.rect(x, 34, 9, 432, "#352a48");
  // Six years of it: thickest about her desk, a few strays as far as the board goes.
  for (let k = 0; k < 104; k++) {
    const near = k < 62, u = random(), v = random(), x = near ? LIT.x + (u + random() - 1) * 640 : -1880 + u * 3700, y = near ? 78 + v * 350 : 90 + v * 320;
    if (!near && Math.abs(x - LIT.x) < 420) continue;
    const w = 58 + random() * 36, far = Math.min(1, Math.abs(x - LIT.x) / 900), n = Math.floor(random() * 8);
    sheet(pen, b, x, y, w, w * (1.18 + random() * 0.24), (random() - 0.5) * 0.26, n, far > 0.5 ? "#a897ae" : random() > 0.3 ? "#e2d1ac" : "#cdb88a");
  }
  // A thread from one to the next, and where they all come together the biggest sheet: a cage, and his mark in it.
  const pins = [[-820, 128], [-700, 300], [-505, 246], [-352, 118], [-505, 246], [-300, 330], [-505, 246], [-560, 92]] as const;
  b.stroke("#e0503f", 3.4, ...pins);
  sheet(pen, b, -505, 268, 172, 208, -0.03, 1, "#f1dfb4");
  mark(b, -505, 270, 104, PINK);
  for (const [x, y] of pins) disc(pen, x, y, 6, "#e0503f");
  // The rest of the pool: desk behind desk, every machine under its cover, every chair pushed in.
  for (const [y, k, every, tone, top] of [[520, 0.62, 214, "#4b4062", "#5d4d74"], [612, 0.96, 330, "#4a3f60", "#665480"]] as const) {
    for (let x = -1900 + every * 0.4; x < 1950; x += every) if (Math.abs(x - DESK.x) > (k > 0.9 ? 400 : 380)) { typewriter(b, x, y, k, false, tone); b.round(x + 86 * k, y - 34 * k, 46 * k, 34 * k, 3, "#8b7a96"); }
    if (k < 0.9) { b.rect(-1920, y, 3840, 9, top); b.rect(-1920, y + 9, 3840, 60, "#2a2040"); } else { b.rect(-1920, y, 3840, 13, b.shade(y, y + 13, "#8c74a4", top)); b.rect(-1920, y + 13, 3840, FLOOR - y - 13, b.shade(y, FLOOR, "#3a2d52", "#1c142c")); }
  }
  for (let x = -1900 + 330 * 0.4; x < 1950; x += 330) if (Math.abs(x - DESK.x) > 400) { b.rect(x - 150, 625, 6, FLOOR - 625, "#1a1228"); b.form("#241a38", "M-50 0C-54 -40 -50 -74 -36 -80H36C50 -74 54 -40 50 0Z", x, FLOOR, 1); }
  dusk(pen, "20 13 31", { x: LIT.x, y: 280, w: 470, h: 340 }, { top: 0.36, low: 0.36, side: 0.26, most: 0.84 });
  b.glow(LIT.x, LIT.y, 560, 380, `${signal}3c`);
  b.glow(LIT.x + 20, LIT.y + 20, 330, 270, `${light}2c`);
  // Her desk, the one with nothing under a cover.
  const left = DESK.x - DESK.w / 2;
  b.rect(left, DESK.y, DESK.w, 16, b.shade(DESK.y, DESK.y + 16, "#ffe0a4", "#a3713f"));
  b.rect(left + 10, DESK.y + 16, DESK.w - 20, FLOOR - DESK.y - 16, b.shade(DESK.y, FLOOR, "#6a4636", "#2b1b24"));
  for (const x of [left + 26, left + 386]) for (let k = 0; k < 2; k++) { b.round(x, DESK.y + 26 + k * 40, 148, 34, 4, "#7d553e"); b.round(x + 56, DESK.y + 38 + k * 40, 36, 7, 3, "#e8c68a"); }
  typewriter(b, -566, DESK.y, 1.12, true, "");
  b.shape("#fff4d6", [-622, DESK.y - 78], [-512, DESK.y - 78], [-506, DESK.y - 168], [-616, DESK.y - 168]);
  for (let k = 0; k < 6; k++) b.rect(-602, DESK.y - 156 + k * 12, 82 - ((k * 29) % 34), 3.4, "#6b5a78");
  for (let k = 0; k < 17; k++) b.rect(-452 + ((k * 7) % 5) - 2, DESK.y - 8 - k * 8, 92, 7, k % 3 === 0 ? "#d9c59c" : "#fbedcd");
  b.round(-760, DESK.y - 44, 40, 44, 6, b.across(-760, -720, "#fff6e4", "#b59a86"));
  b.round(-772, DESK.y - 34, 16, 24, 8, "#c9b09a");
  // Her cardigan, over the back of the chair she got up from.
  b.form("#241a38", "M-60 0C-66 -70 -62 -118 -44 -126H44C62 -118 66 -70 60 0Z", -640, FLOOR + 30, 1);
  b.form("#7c3230", "M-84 -20C-92 -70 -84 -118 -62 -130L-50 -96L-62 -14Z M84 -20C92 -70 84 -118 62 -130L50 -96L62 -14Z", -640, FLOOR + 30, 1);
  b.form("#b5523f", "M-62 -34C-68 -90 -72 -124 -56 -132C-40 -140 -24 -142 -16 -142C-8 -130 8 -130 16 -142C24 -142 40 -140 56 -132C72 -124 68 -90 62 -34C40 -28 -40 -28 -62 -34Z", -640, FLOOR + 30, 1);
  b.stroke("#7c3230", 3, [-640, FLOOR - 100], [-640, FLOOR]);
  for (let k = 0; k < 3; k++) disc(pen, -633, FLOOR - 84 + k * 26, 3.4, "#f0c68a");
  // The lamp: two arms, and a head that throws its light up the wall.
  const [fx, fy] = LAMP.foot, [ex, ey] = LAMP.elbow, [hx, hy] = LAMP.head;
  b.round(fx - 40, fy - 12, 80, 14, 7, "#1d7a64");
  b.stroke("#0e3b34", 13, [fx, fy - 10], [ex, ey], [hx, hy]);
  b.stroke("#33a386", 7, [fx, fy - 10], [ex, ey], [hx, hy]);
  disc(pen, ex, ey, 9, "#0e3b34");
  pen.save();
  pen.translate(hx, hy);
  pen.rotate(-0.72);
  b.form("#1d7a64", "M-16 26C-22 4 -44 -16 -52 -36H52C44 -16 22 4 16 26Z", 0, 0, 1);
  b.oval(0, -36, 52, 13, "#fffbe6");
  pen.restore();
  b.glow(hx - 26, hy - 30, 110, 96, `${light}98`);
  // Three of its feathers: one across the page in the machine, one down the front of the desk, one on the floor.
  for (const [x, y, a, long] of [[-592, DESK.y - 118, 1.2, 96], [-420, DESK.y + 58, 2.5, 78], [-250, FLOOR - 10, 1.72, 88]] as const) { pen.save(); pen.translate(x, y); pen.rotate(a); b.form("#2a1610", `M0 8C${-long * 0.17} ${-long * 0.2} ${-long * 0.16} ${-long * 0.78} 0 ${-long - 5}C${long * 0.2} ${-long * 0.8} ${long * 0.2} ${-long * 0.24} 0 8Z`, 0, 0, 1); b.form("#a8744a", `M0 0C${-long * 0.12} ${-long * 0.2} ${-long * 0.12} ${-long * 0.76} 0 ${-long}C${long * 0.15} ${-long * 0.78} ${long * 0.15} ${-long * 0.24} 0 0Z`, 0, 0, 1); for (let k = 1; k < 6; k++) b.stroke("#5a3420", 4, [-long * 0.09, -long * (0.16 * k)], [long * 0.11, -long * (0.16 * k + 0.05)]); b.stroke("#f0dcb8", 2.4, [0, 16], [0, -long * 0.95]); pen.restore(); }
  b.rect(-1920, 620, 3840, 100, b.shade(620, FLOOR, `${deep}00`, `${deep}98`));
}

export const typing: Room = {
  wall,
  tints: { wood: "#6b4f5e", gap: "#1a1026", lamp: "#ffd488" },
  // Herringbone, worn pale along the way between the desks; the lamp's light comes down off the paper on it.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos * vec2(1.15,1.3), q = vec2(at.x + at.y, at.x - at.y) * .7071;
    float lane = floor(q.x*1.6), turn = mod(lane, 2.);
    float along = q.y*.8 + .5*turn, seam = min(abs(fract(q.x*1.6)-.5), 9.);
    vec2 f = vec2(fwidth(q.x*1.6), fwidth(along));
    float edge = smoothstep(.5,.5-max(.06,1.6*f.x),seam) * smoothstep(.0,.03+1.5*f.y,min(fract(along),1.-fract(along)));
    float own = fract(sin(dot(vec2(lane,floor(along)),vec2(12.99,78.2)))*437.5);
    vec3 color = mix(gap, wood*(.74+.42*own), .2+.8*edge) * (.07 + .13*near);
    color += shine(pos, vec2(.012,.06)) * (.1 + .1*near);
    float over = length(vec2(pos.x + ${(-LIT.x / 100).toFixed(2)}, (pos.y + 4.9)*1.3));
    color += lamp * .17 * exp(-over*over*.12);
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    { w: 940, h: 740, at: [LIT.x, LIT.y], color: light, lit: true, does: shines({ seen: 0.15, by: 0.015, every: 3.4 }) },
    // Her typewriter goes on by itself: the carriage a letter at a time to the left, and back.
    {
      w: 200, h: 34, at: [-540, DESK.y - 87], does: creep({ right: -52, every: 11, pushes: 13 }),
      paint(pen) { const b = brush(pen, ROOM_INKS.typing); b.round(8, 9, 184, 18, 8, b.shade(9, 27, "#4a4a58", "#15151f")); for (const x of [0, 186]) b.round(x, 5, 14, 26, 5, "#8f8fa0"); },
    },
  ],
};
