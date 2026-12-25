import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { drip, light as shines, type Part } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk } from "./strokes.ts";

// The Drains (2026-12-23): the lowest place on the block, where all its pipes come down and stand in what they brought. The
// Site Security sleeps here, for nobody looks for him: his bed is up on crates out of the wet, his boots are hung up by their
// laces, and his lantern is still lit, for he only meant to shut his eyes. What he fished out of the grating stands at the
// bed's foot: coins, and something has bitten into the largest (2026-12-24).

const { deep, light, signal } = ROOM_INKS.drains;

/** The lantern on its valve; how far up the walls the water has been, and where it stands. */
const LAMP = { x: -500, y: 300 } as const, TIDE = 520, WATER = 672;
/** The pipes: each one's middle and how wide it is. Between two of them there is room for a bed. */
const PIPES = [[-1790, 210], [-1500, 260], [-1220, 170], [-950, 250], [-130, 230], [160, 170], [440, 280], [760, 180], [1040, 240], [1340, 170], [1640, 270], [1900, 170]] as const;

/** One of them, from the ceiling into the water: collars bolted round it, and light on the side toward the lantern. */
function pipe(b: Brush, pen: Pen, x: number, w: number, random: () => number): void {
  const left = x - w / 2, near = Math.exp(-(((x - LAMP.x) / 620) ** 2)), warm = x < LAMP.x;
  const round = ["#173a38", "#4d8078", "#78aca0", "#3a6a64", "#12302f"];
  b.rect(left + 16, 0, w + 14, WATER, "#04101070");
  b.rect(left, 0, w, WATER + 6, b.across(left, left + w, ...round));
  if (near > 0.1) { const a = Math.round(near * 190).toString(16).padStart(2, "0"); b.rect(left, 0, w, WATER, warm ? b.across(left, left + w, "#ff9a3c00", "#ff9a3c00", `#ffb45c${a}`, `#ffe2a4${a}`) : b.across(left, left + w, `#ffe2a4${a}`, `#ffb45c${a}`, "#ff9a3c00", "#ff9a3c00")); }
  const first = 60 + random() * 90;
  for (let y = first; y < WATER - 60; y += 236) {
    b.rect(left - 6, y + 46, w + 12, 12, "#04101080");
    b.round(left - 16, y, w + 32, 46, 8, b.across(left - 16, left + w + 16, ...(near > 0.1 ? (warm ? ["#1b4642", "#5f958b", "#8fc0b0", "#e8b878", "#ffdfa0"] : ["#ffdfa0", "#e8b878", "#8fc0b0", "#5f958b", "#1b4642"]) : ["#1b4642", "#6ba196", "#9accbc", "#4d8078", "#173a38"])));
    b.rect(left - 14, y + 21, w + 28, 4, "#0b2423b0");
    pen.fillStyle = "#0f2e2c";
    pen.beginPath();
    for (let bolt = left - 2; bolt < left + w; bolt += 34) for (const dy of [11, 35]) { pen.moveTo(bolt + 7, y + dy); pen.arc(bolt, y + dy, 6, 0, Math.PI * 2); }
    pen.fill();
  }
  // Slime as high as the water has stood, rust under a collar.
  b.rect(left, TIDE, w, WATER - TIDE, b.shade(TIDE, WATER, "#0d2a2400", "#16382ca0", "#0a2220"));
  const rust = left + 20 + random() * (w - 70);
  b.rect(rust, first + 46, 22 + random() * 24, 150, b.shade(first + 46, first + 196, "#8a4a2488", "#8a4a2400"));
}

/** What the guard has here: a bed on crates, his boots, his cap, something hot. */
function camp(b: Brush, pen: Pen): void {
  const x0 = -772, x1 = -292, bed = 546;
  // Two crates and a door laid over them.
  for (const x of [x0 + 26, x1 - 146]) {
    b.rect(x, bed + 26, 120, WATER - bed, b.shade(bed, WATER, "#b9803e", "#6b4424", "#2b1e14"));
    for (const y of [bed + 62, bed + 98]) b.rect(x, y, 120, 5, "#38230f");
    for (const dx of [0, 108]) b.rect(x + dx, bed + 26, 12, WATER - bed, "#d9a05c70");
  }
  b.rect(x0 + 146, bed + 26, x1 - x0 - 292, WATER - bed, "#050f0fd0");
  b.rect(x0, bed + 10, x1 - x0, 20, b.shade(bed + 10, bed + 30, "#f0c07a", "#7c5128"));
  // The mattress, with somebody's length pressed into it, a pillow, and the blanket thrown back.
  b.form(b.shade(bed - 30, bed + 12, "#fff0cc", "#c9a878"), `M${x0 + 8} ${bed + 12}V${bed - 16}C${x0 + 60} ${bed - 28} ${x0 + 90} ${bed - 4} ${x0 + 170} ${bed - 6}C${x0 + 260} ${bed - 4} ${x0 + 330} ${bed - 8} ${x1 - 8} ${bed - 20}V${bed + 12}Z`, 0, 0, 1);
  b.form(b.shade(bed - 66, bed - 8, "#ffffff", "#dcc7a2"), `M${x0 + 12} ${bed - 16}C${x0 - 4} ${bed - 62} ${x0 + 26} ${bed - 64} ${x0 + 60} ${bed - 54}C${x0 + 100} ${bed - 62} ${x0 + 122} ${bed - 46} ${x0 + 112} ${bed - 14}C${x0 + 80} ${bed - 4} ${x0 + 40} ${bed - 6} ${x0 + 12} ${bed - 16}Z`, 0, 0, 1);
  b.stroke("#b99c70", 3, [x0 + 40, bed - 40], [x0 + 62, bed - 30], [x0 + 88, bed - 40]);
  b.form(b.shade(bed - 60, bed + 90, "#e0563c", "#a8322c", "#5a1a20"), `M${x1 - 190} ${bed - 12}C${x1 - 170} ${bed - 58} ${x1 - 120} ${bed - 40} ${x1 - 88} ${bed - 60}C${x1 - 50} ${bed - 66} ${x1 - 20} ${bed - 44} ${x1 + 4} ${bed - 22}V${bed + 14}C${x1 - 30} ${bed + 30} ${x1 - 40} ${bed + 90} ${x1 - 66} ${bed + 96}C${x1 - 96} ${bed + 100} ${x1 - 112} ${bed + 70} ${x1 - 150} ${bed + 74}C${x1 - 178} ${bed + 70} ${x1 - 176} ${bed + 20} ${x1 - 190} ${bed - 12}Z`, 0, 0, 1);
  b.stroke("#ffb08a", 5, [x1 - 168, bed + 58], [x1 - 112, bed + 58], [x1 - 66, bed + 82], [x1 - 48, bed + 52], [x1 - 28, bed + 20]);
  b.stroke("#7a2024", 4, [x1 - 150, bed - 20], [x1 - 110, bed + 4], [x1 - 96, bed + 50]);
  // Boots by their laces off the pipe behind, drying.
  b.stroke("#e8cf9a", 3, [-690, 214], [-706, 300], [-700, 330]);
  b.stroke("#e8cf9a", 3, [-690, 214], [-660, 306], [-652, 346]);
  for (const [x, y, a] of [[-704, 330, 0.1], [-652, 346, -0.14]] as const) {
    pen.save();
    pen.translate(x, y);
    pen.rotate(a);
    b.form("#1d1712", "M-20 -4H18L20 44C42 50 52 58 50 72H-24C-20 40 -22 20 -20 -4Z", 0, 0, 1);
    b.form("#6b4e34", "M12 0H18L20 44C42 50 52 58 50 64C36 58 20 58 12 52Z", 0, 0, 1);
    b.rect(-25, 70, 76, 8, "#c9935a");
    pen.restore();
  }
  // Coins at the bed's foot: five in a pile, and one on its edge against it, with a bite out of it.
  for (let k = 0; k < 5; k++) { const x = x1 - 30 + (k % 2) * 5; b.round(x - 33, bed - 22 - k * 13, 66, 14, 5, "#4a2a0c"); b.round(x - 31, bed - 21 - k * 13, 62, 11, 4, b.across(x - 31, x + 31, "#fff0b0", "#e8b040", "#8a5a1c")); }
  pen.save();
  pen.translate(x1 - 106, bed - 56);
  pen.rotate(-0.12);
  const bitten = "M-12 -47A48 48 0 1 0 47 -8Q36 -4 32 -14Q20 -12 20 -24Q6 -24 8 -36Q-6 -36 -12 -47Z";
  b.form("#4a2a0c", bitten, 7, 5, 1);
  b.form(b.shade(-48, 48, "#fff4bc", "#f0bc48", "#a86c20"), bitten, 0, 0, 1, ["#4a2a0c", 5]);
  b.form("#0000", "M-14 -34A35 35 0 1 0 34 4", 0, 0, 1, ["#a86c20", 4]);
  b.text("5", -9, 22, 44, "#a86c20");
  pen.restore();
}

/** The lantern, and the valve it hangs from. */
function lantern(b: Brush): void {
  const { x, y } = LAMP;
  b.rect(-830, 196, 580, 26, b.shade(196, 222, "#a9d0bc", "#4d8078", "#143432"));
  for (const at of [-792, -262]) b.round(at - 14, 186, 28, 46, 5, b.shade(186, 232, "#c4e2cc", "#4d8078", "#143432"));
  b.stroke("#2c1410", 5, [x, 222], [x, y - 62]);
  b.stroke("#d9a860", 5, [x - 44, y + 30], [x - 48, y - 30], [x, y - 64], [x + 48, y - 30], [x + 44, y + 30]);
  b.round(x - 34, y - 48, 68, 20, 6, "#7c4a2a");
  b.round(x - 38, y + 36, 76, 24, 6, b.across(x - 38, x + 38, "#7c4a2a", "#e0a45c", "#5a3018"));
  b.form(b.shade(y - 30, y + 38, "#ffe6a4", "#fffbe8", "#ffc65e"), "M-26 -30H26C42 -8 42 16 28 38H-28C-42 16 -42 -8 -26 -30Z", x, y, 1);
  b.form("#ffffff", "M0 -14C10 0 12 10 8 22C4 30 -4 30 -8 22C-12 10 -6 0 0 -14Z", x, y, 1);
  for (const dx of [-30, 30]) b.stroke("#7c4a2a", 4, [x + dx * 0.86, y - 30], [x + dx * 1.24, y + 4], [x + dx * 0.94, y + 38]);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.drains), random = randomSource(31);
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#0d2b2b", "#12393a", "#071a1b"));
  // Behind them, other pipes, further in.
  for (let x = -1880; x < 1920; x += 118) b.rect(x, 0, 46 + random() * 30, WATER, b.across(x, x + 60, "#0f2f2f", "#1f4f4c", "#0c2626"));
  b.glow(LAMP.x, LAMP.y + 60, 460, 420, `${signal}80`);
  for (const [x, w] of PIPES) pipe(b, pen, x, w, random);
  dusk(pen, "5 17 19", { x: LAMP.x, y: 350, w: 470, h: 360 }, { top: 0.32, low: 0.4, side: 0.28, most: 0.86 });
  camp(b, pen);
  lantern(b);
  b.glow(LAMP.x, LAMP.y, 560, 430, `${signal}48`);
  b.glow(LAMP.x, LAMP.y, 190, 180, `${light}90`);
  // The water's edge along it all: what stands in it, upside down for a hand's breadth.
  b.rect(-1920, WATER, 3840, FLOOR - WATER + 6, b.shade(WATER, FLOOR, "#0a2224", "#04100f"));
  b.rect(-1920, WATER - 2, 3840, 4, "#5f958b70");
  b.rect(-770, WATER - 2, 480, 5, "#ffd9948c");
  b.glow(LAMP.x, WATER + 20, 330, 40, `${signal}70`);
  b.rect(-1920, 580, 3840, 92, b.shade(580, WATER, `${deep}00`, `${deep}70`));
}

export const drains: Room = {
  wall,
  tints: { water: "#0e2c2c", slick: "#5fa090", lamp: "#ffab4c" },
  // Black water, ankle deep, wall to wall: it gives everything back, longer and broken, and a drop lands in it now and then.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float swell = .5*sin(pos.x*1.1 + clock*.7 + 1.6*sin(pos.y*.9)) + .3*sin(pos.y*5.2 - clock*1.3 + pos.x*.8) + .2*sin(pos.y*11. + pos.x*2.3 + clock*1.9);
    float rings = 0.;
    vec3 drop[3];
    drop[0] = vec3(-2.9,-4.1,0.); drop[1] = vec3(3.7,-2.6,.37); drop[2] = vec3(9.6,-3.8,.71);
    for (int k = 0; k < 3; k++) { float t = fract(clock*.23 + drop[k].z), d = length((pos - drop[k].xy)*vec2(1.,2.3)), at = t*3.4; rings += sin((d - at)*15.) * exp(-abs(d - at)*4.) * (1.-t); }
    vec3 color = water * (.1 + .16*near) + slick * .012 * swell;
    color += shine(pos + vec2(.02*swell + .05*rings, .05*swell + .08*rings), vec2(.004,.016)) * (.42 + .34*near);
    float off = abs(pos.x + 5. + .16*swell + .1*rings), down = pos.y + 6.;
    float streak = exp(-off*off/(.12+.05*down)) * (.55 + .45*smoothstep(-.25,.5,swell)) * exp(-.34*down);
    color += lamp * (.62*streak + .06*exp(-off*off*.12)*exp(-.3*down));
    color += slick * .05 * max(rings,0.);
    return color * (.96+.08*grit) * (1. - .55*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    { w: 840, h: 700, at: [LAMP.x, LAMP.y + 10], color: signal, lit: true, does: shines({ seen: 0.17, by: 0.02, every: 3.7 }) },
    // Off a collar into the water, over and over.
    ...[[-812, 296, 0], [-276, 232, 0.55]].map(([x, from, late]): Part => ({ w: 6, h: 26, at: [x!, from!], hold: [3, 0], color: "#d8fff0", does: drip({ falls: WATER - from!, every: 5.4, late: late! }) })),
  ],
};
