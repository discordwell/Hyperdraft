import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { disc, dusk, placed } from "./strokes.ts";

// The toy store as SCP-1048 has set it up (2026-12-23), seen from a bear's height: the sewing machine goes up to the
// ceiling. Under its needle lies the next bear, sewn as far as the neck out of a night guard's sleeve, a glove and a sock.
// The jacket hangs behind, with the pieces cut out of it.

const { deep, light, signal } = ROOM_INKS.bench;

/** The bench's top, and where the needle comes down on it: the machine is drawn with its head at the left, and stands turned round, its needle at `AT`, between the two that fight him. */
const TOP = 604, NEEDLE = -604, AT = 664;
const CLOTH = ["#5d78b8", "#3e5690", "#273a68"] as const;

/** Paper with stars on it, a rail, and the boards below: a store for toys. */
function paper(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#565c96", "#6a70a8", "#4a4f86"));
  for (let x = -1920; x < 1920; x += 160) b.rect(x, 0, 80, FLOOR, "#ffffff0b");
  pen.fillStyle = "#c9cdf270";
  pen.beginPath();
  for (let x = -1880, k = 0; x < 1920; x += 80, k++) for (let y = 50 + (k % 2) * 60; y < 540; y += 120) for (let n = 0; n < 10; n++) { const r = n % 2 === 0 ? 11 : 4.6, a = (n * Math.PI) / 5 - Math.PI / 2; if (n === 0) pen.moveTo(x + r * Math.cos(a), y + r * Math.sin(a)); else pen.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); }
  pen.fill();
  // Rolls of cloth stood against it, and what has been used of them.
  for (const [x, h, w, c, d] of [[-690, 470, 92, "#c9694e", "#6e2f2a"], [-580, 540, 84, "#d9a84a", "#7a5520"], [-470, 420, 96, "#5f9a86", "#2b5348"], [1570, 440, 88, "#a45f92", "#532a4c"]] as const) {
    b.rect(x - w / 2, FLOOR - h, w, h, b.across(x - w / 2, x + w / 2, d, c, c, d));
    b.oval(x, FLOOR - h, w / 2, 13, "#f0e2c4"); b.oval(x, FLOOR - h, w / 5, 5, "#6b5238");
    b.shape(b.across(x, x + w, c, d), [x + w * 0.2, FLOOR - h + 6], [x + w / 2 + 26 + random() * 20, FLOOR - h + 60], [x + w / 2 + 18, FLOOR - 40], [x + w * 0.2, FLOOR - 20]);
  }
}

/** A night guard's jacket on its hook, one sleeve gone at the shoulder and a round piece out of its back. */
function jacket(b: Brush, x: number, y: number): void {
  b.stroke("#2b2f55", 8, [x, y - 78], [x, y - 40]);
  b.stroke("#c9a05a", 9, [x - 96, y + 4], [x, y - 42], [x + 96, y + 4]);
  const cloth = b.across(-170, 170, CLOTH[2], CLOTH[1], CLOTH[0], CLOTH[1]);
  b.form(cloth, "M-34 -30C-70 -22 -104 -8 -126 10L-120 70L-108 76L-112 400C-60 416 60 416 112 400L108 90C130 160 150 240 158 330L206 318C204 200 176 70 128 8C104 -8 70 -22 34 -30C14 -14 -14 -14 -34 -30Z", x, y, 1);
  // Cut, not torn: a clean edge all round, chalk still along it.
  b.form("#2c315c", "M-62 150C-62 96 62 96 62 150C62 178 48 196 34 206C60 224 70 262 58 300C36 330 -36 330 -58 300C-70 262 -60 224 -34 206C-48 196 -62 178 -62 150Z", x, y, 1, ["#eef0ff", 5]);
  b.stroke("#eef0ff", 4, [x - 126, y + 12], [x - 119, y + 70], [x - 108, y + 78]);
  b.rect(x + 150, y + 286, 48, 12, "#ffcf5a");
  b.rect(x - 112, y + 372, 224, 14, CLOTH[2]);
}

/** The machine: its bed on the bench, the pillar, the arm over to the needle, the wheel. */
function machine(b: Brush, pen: Pen): void {
  const red = b.shade(20, TOP, "#ff8a6a", "#d8432f", "#a32a24", "#6a171c"), edge = ["#3a0d14", 14] as const;
  // The wheel first, behind the pillar.
  for (const [r, c] of [[118, "#2a1420"], [106, "#d9b45c"], [84, "#7a5a24"], [72, "#3a1c24"]] as const) disc(pen, 306, 206, r, c);
  for (let k = 0; k < 5; k++) { const a = k * 1.2566 + 0.4; b.stroke("#d9b45c", 16, [306, 206], [306 + 78 * Math.cos(a), 206 + 78 * Math.sin(a)]); }
  disc(pen, 306, 206, 24, "#ffe6a0");
  b.form(red, `M-716 84C-716 44 -690 34 -650 34H150C224 34 262 82 262 150V470C262 520 280 548 316 560V${TOP}H-20V560C34 548 60 512 60 452V262C60 226 40 210 4 210H-420C-470 210 -492 232 -492 268V300C-492 318 -500 326 -516 326H-690C-708 326 -716 316 -716 298Z`, 0, 0, 1, edge);
  b.form("#ffb59a", "M-690 66C-660 50 -400 54 120 54C180 56 214 80 226 116C196 86 160 78 110 76C-300 74 -600 76 -690 90Z", 0, 0, 1);
  b.form("#ffffff24", "M-700 100H-672V300H-700ZM206 170H232V470H206Z", 0, 0, 1);
  // Gold leaves along the arm and up the pillar, worn at the middle.
  for (let k = 0; k < 9; k++) { const x = -430 + k * 58; b.form("#f2cf74", "M0 0C10 -18 34 -20 46 -6C32 2 14 6 0 0Z", x, 142 + (k % 2) * 6, 1); b.form("#f2cf74", "M0 0C10 18 34 20 46 6C32 -2 14 -6 0 0Z", x, 150 + (k % 2) * 6, 1); }
  b.stroke("#f2cf74", 5, [-450, 184], [0, 184], [60, 200], [88, 240], [88, 520]);
  b.stroke("#f2cf74", 5, [-450, 102], [130, 102], [186, 130], [204, 180], [204, 520]);
  b.round(-330, TOP - 46, 690, 46, 12, b.shade(TOP - 46, TOP, "#d8432f", "#6a171c"));
  // What the thread runs by: a spool, a hook, the disc that holds it.
  b.rect(-300, -8, 12, 44, "#e9d9a0");
  b.rect(-338, 26, 88, 12, "#8a6a30"); b.rect(-330, -40, 72, 66, b.across(-330, -258, "#f0559a", "#ff9ac8", "#b82a70")); b.rect(-338, -52, 88, 12, "#8a6a30");
  b.stroke("#ff8ac0", 4, [-330, 0], [-470, 24], [-640, 30], [-648, 150], [NEEDLE, 218], [NEEDLE, 330]);
  disc(pen, -648, 152, 22, "#f6e6b0"); disc(pen, -648, 152, 9, "#7a5a24");
}

/** What is drawn about `NEEDLE`, turned round to `AT`. */
function turned(pen: Pen, draw: () => void): void {
  pen.save();
  pen.translate(AT + NEEDLE, 0);
  pen.scale(-1, 1);
  draw();
  pen.restore();
}

/** The needle's bar, its foot, and the small lamp on the head that lights the work. */
function needle(b: Brush): void {
  b.rect(NEEDLE - 13, 322, 26, 104, b.across(NEEDLE - 13, NEEDLE + 13, "#7d8896", "#ffffff", "#7d8896"));
  b.rect(NEEDLE - 21, 408, 42, 26, "#aeb8c4");
  b.shape("#f4f8ff", [NEEDLE - 6, 432], [NEEDLE + 6, 432], [NEEDLE, 540]);
  b.rect(NEEDLE + 52, 322, 16, 176, b.across(NEEDLE + 52, NEEDLE + 68, "#6b7684", "#d9e2ec", "#6b7684"));
  b.form("#c2ccd8", "M52 496H72V520C40 524 4 524 -40 534L-44 526C-10 514 30 516 52 510Z", NEEDLE, 0, 1);
}

/** The next bear, on its back: a body, both legs, one arm, and no more yet. */
function bear(b: Brush, pen: Pen): void {
  const y = TOP;
  const cloth = b.shade(y - 130, y, "#8fa8e6", "#5d78b8", "#33497f");
  // A leg out of a sock, a leg out of the sleeve with its cuff's gold band, an arm that is a glove.
  b.form(b.shade(y - 92, y, "#f6efe0", "#cbbfa8"), "M-300 -8C-330 -20 -330 -78 -298 -86C-262 -92 -206 -84 -160 -78L-150 -4Z", NEEDLE + 60, y, 1, ["#2a2036", 7]);
  for (const x of [-250, -218]) b.rect(NEEDLE + 60 + x, y - 86, 15, 80, "#d8433a");
  b.form(cloth, "M-190 -6C-206 -80 -150 -138 -60 -140C40 -144 104 -112 110 -62C114 -20 90 -2 50 0H-150C-170 0 -186 0 -190 -6Z", NEEDLE + 60, y, 1, ["#1c2444", 7]);
  b.form(cloth, "M-120 -40C-190 -64 -250 -58 -274 -34C-292 -12 -270 6 -230 4L-110 0Z", NEEDLE + 60, y, 1, ["#1c2444", 6]);
  b.form("#ffcf5a", "M-226 -54L-206 -56L-196 2L-216 4Z", NEEDLE + 60, y, 1);
  b.form(b.shade(y - 200, y - 60, "#e9b06a", "#a8662c"), "M10 -112C24 -150 40 -176 64 -196C72 -204 84 -198 80 -186L70 -160L98 -182C108 -188 116 -178 110 -170L90 -146L122 -156C132 -158 136 -146 128 -140L98 -122C90 -104 70 -88 46 -84Z", NEEDLE + 60, y, 1, ["#3a2010", 6]);
  // The patch on its belly, half its stitches in, in the thread that is on the machine.
  for (let k = 0; k < 9; k++) b.stroke("#ff7ab8", 5, [NEEDLE - 76 + k * 17, y - 96 - 10 * Math.sin(k / 2.6)], [NEEDLE - 70 + k * 17, y - 74 - 10 * Math.sin(k / 2.6)]);
  // Its neck, open, and what goes in there.
  for (const [dx, dy, r] of [[150, -46, 30], [176, -26, 26], [200, -14, 18], [150, -18, 24], [226, -10, 12]] as const) disc(pen, NEEDLE + dx + 14, y + dy, r, "#fffaf0");
  for (const [dx, dy, r] of [[146, -54, 14], [178, -34, 12]] as const) disc(pen, NEEDLE + dx + 14, y + dy, r, "#e2d8c8");
}

/** What else lies on the bench: shears, pins, buttons in a jar. */
function things(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, TOP, 3840, 22, b.shade(TOP, TOP + 22, "#e9b878", "#a8713a"));
  b.rect(-1920, TOP + 22, 3840, FLOOR - TOP - 22, b.shade(TOP + 22, FLOOR, "#4c2c22", "#2a1818"));
  for (let x = -1880; x < 1920; x += 380) { b.round(x, TOP + 36, 350, 60, 8, "#6b4030"); b.round(x + 140, TOP + 54, 70, 16, 8, "#d9b45c"); }
  placed(pen, 1010, TOP - 6, 0, 1, () => {
    b.rect(-52, -150, 104, 150, "#bcd6e63c");
    for (let k = 0; k < 34; k++) disc(pen, -40 + random() * 80, -10 - random() * 96, 9 + random() * 6, ["#ff8f4a", "#5fc0a8", "#f4e6c0", "#d8433a", "#8a7ad0"][k % 5]!);
    b.rect(-52, -150, 8, 150, "#f0faff70"); b.rect(-58, -166, 116, 20, "#d9b45c");
  });
  placed(pen, 1220, TOP - 12, -0.1, 1, () => { for (const s of [1, -1]) { b.stroke("#c9d3de", 15, [0, 0], [150, s * 17]); pen.strokeStyle = "#d8433a"; pen.lineWidth = 13; pen.beginPath(); pen.ellipse(-62, s * 21, 40, 17, s * -0.2, 0, Math.PI * 2); pen.stroke(); } });
}

export const bench: Room = {
  wall(pen) {
    const b = brush(pen, ROOM_INKS.bench), random = randomSource(1048);
    paper(b, pen, random);
    jacket(b, 1290, 150);
    things(b, pen, random);
    turned(pen, () => machine(b, pen));
    dusk(pen, "23 14 32", { x: AT, y: 470, w: 380, h: 290 }, { top: 0.4, low: 0.4, side: 0.26, most: 0.86 });
    b.glow(AT - 20, 520, 480, 320, `${signal}58`);
    b.shape(b.shade(330, TOP, `${light}d0`, `${light}18`), [AT + 6, 326], [AT + 56, 326], [AT + 270, TOP], [AT - 230, TOP]);
    b.rect(AT - 340, TOP, 660, 18, b.across(AT - 340, AT + 320, `${light}00`, `${light}d0`, `${light}00`));
    turned(pen, () => { bear(b, pen); needle(b); });
    b.round(AT + 4, 312, 62, 26, 9, "#fff6d8");
    b.glow(AT + 34, 340, 190, 150, `${light}70`);
    b.rect(-1920, 640, 3840, 80, b.shade(640, FLOOR, `${deep}00`, `${deep}90`));
  },
  tints: { board: "#8a5a3c", gap: "#1c1016", lamp: light },
  // Boards from the bench toward us, scraps of cloth and thread swept off it lying about.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float at = pos.x / 1.15, f = fwidth(at) + .001, edge = min(fract(at), 1.-fract(at)) / (f + .01);
    float own = fract(sin(floor(at)*91.7)*437.5);
    vec3 color = mix(gap, board*(.75+.4*own), smoothstep(.2,1.2,edge)) * (.1 + .17*near);
    vec2 cell = floor(pos*vec2(.8,1.1)), spot = fract(pos*vec2(.8,1.1)) - .5;
    float pick = fract(sin(dot(cell,vec2(12.9,78.2)))*437.5);
    vec3 dyed = pick < .33 ? vec3(.10,.17,.42) : pick < .66 ? vec3(.62,.12,.10) : vec3(.70,.42,.10);
    float scrap = step(.72, fract(pick*7.3)) * step(max(abs(spot.x + (pick-.5)*.5)*1.3, abs(spot.y)*2.4), .15 + .06*pick);
    color = mix(color, dyed*(.16+.24*near), scrap);
    float from = pos.x - ${(AT / 100).toFixed(2)}; color += lamp * .16 * exp(-from*from*.12) * exp(-(pos.y+6.)*.5);
    color += shine(pos, vec2(.01,.06)) * .1;
    return color * (.92+.16*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, soft }) {
    const glow = patch({ x: AT - 350, y: 260, w: 700, h: 520 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => { glow.material.opacity = 0.15 + 0.02 * Math.sin(time * 1.9); };
  },
};
