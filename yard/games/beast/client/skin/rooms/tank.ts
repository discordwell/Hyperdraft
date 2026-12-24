import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { drip, light as shines, shown, spell, steam, type Part } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk, placed } from "./strokes.ts";

// Hard to Destroy (2026-12-23): the acid tank in the yard, on its legs, split from the inside from top to foot. What did not
// kill him runs out of it, and eats the leg it runs along, and the ground.

const { deep, light, signal } = ROOM_INKS.tank;

/** The tank: its middle, half its width, where its side ends and its bowl does, and how it leans on the leg that gives. */
const TANK = { x: 962, half: 300, side: 262, bowl: 352, lean: 0.035, down: 36 } as const;
/** The split, down the side and into the bowl, by the tank's middle: its left edge and its right. */
const LEFT = [[-14, -40], [-40, 24], [-22, 78], [-64, 140], [-46, 196], [-70, 246], [-34, 300], [-4, 338]] as const;
const RIGHT = [[20, -40], [34, 30], [58, 92], [40, 150], [70, 204], [44, 258], [30, 306], [-4, 338]] as const;

function split(pen: Pen, wider: number): void {
  pen.beginPath();
  for (const [x, y] of LEFT) pen.lineTo(x - wider, y);
  for (const [x, y] of [...RIGHT].reverse()) pen.lineTo(x + wider, y);
  pen.closePath();
}

/** The legs and what braces them; the near one on the right is eaten through. */
function legs(b: Brush, pen: Pen): void {
  const y0 = 336, at = (s: number, y: number) => TANK.x + s * (196 + 70 * ((y - y0) / (FLOOR - y0)));
  pen.lineCap = "butt";
  for (const [color, width] of [["#100a1c", 13], ["#4e4470", 7]] as const) {
    pen.strokeStyle = color; pen.lineWidth = width;
    pen.beginPath();
    pen.moveTo(at(-1, 396), 396); pen.lineTo(at(1, 560), 560); pen.moveTo(at(1, 396), 396); pen.lineTo(at(-1, 560), 560);
    pen.moveTo(at(-1, 566), 566); pen.lineTo(at(1, 566), 566);
    pen.stroke();
  }
  for (const s of [-0.42, 0.42]) b.shape("#241c3c", [at(s, y0) - 9, y0], [at(s, y0) + 9, y0], [at(s, FLOOR) + 9, FLOOR], [at(s, FLOOR) - 9, FLOOR]);
  for (const s of [-1, 1]) {
    b.shape("#0d0818", [at(s, y0) - 20, y0], [at(s, y0) + 20, y0], [at(s, FLOOR) + 20, FLOOR], [at(s, FLOOR) - 20, FLOOR]);
    b.shape(b.across(at(s, y0) - 16, at(s, FLOOR) + 16, "#8a7cb8", "#4a3f70"), [at(s, y0) - 15, y0], [at(s, y0) + 15, y0], [at(s, FLOOR) + 15, FLOOR], [at(s, FLOOR) - 15, FLOOR]);
    b.round(at(s, FLOOR) - 38, FLOOR - 16, 76, 20, 4, "#2c2446");
  }
}

function tank(b: Brush, pen: Pen): void {
  const { half, side, bowl } = TANK;
  const body = (grow: number) => { pen.beginPath(); pen.moveTo(-half - grow, -80); pen.lineTo(-half - grow, side); pen.bezierCurveTo(-half * 0.86, bowl + 6 + grow, half * 0.86, bowl + 6 + grow, half + grow, side); pen.lineTo(half + grow, -80); pen.closePath(); };
  pen.fillStyle = "#0d0818"; body(6); pen.fill();
  pen.fillStyle = b.across(-half, half, "#2a2344", "#61568c", "#6e629e", "#463b6e", "#1a1430"); body(0); pen.fill();
  // Its plates, seam over seam, with their rivets.
  for (const y of [18, 140, side]) {
    b.rect(-half, y - 6, half * 2, 12, b.across(-half, half, "#372e56", "#7f73ac", "#8478b2", "#4c4176", "#211a3a"));
    b.rect(-half, y + 6, half * 2, 5, "#0d081880");
    for (let x = -half + 14; x < half; x += 27) b.round(x, y - 3, 6, 6, 3, "#1c1534b0");
  }
  for (const [x, y, h] of [[-182, 24, 110], [150, 24, 110], [-120, 146, 110], [206, 146, 110]] as const) b.rect(x, y, 4, h, "#1c1534a0");
  // Rust and old spills under the seams.
  for (const [x, y, h] of [[-236, 146, 78], [-204, 146, 44], [118, 24, 88], [236, 146, 60], [176, 268, 40]] as const) b.shape("#241a3490", [x, y], [x + 13, y], [x + 7, y + h]);
  b.glow(0, 190, 270, 260, `${signal}58`);
  // The plates' edges, bent outward along the split, bright where the light catches them.
  for (const [edge, s] of [[LEFT, -1], [RIGHT, 1]] as const) for (let k = 0; k + 1 < edge.length - 1; k++) {
    const [x0, y0] = edge[k]!, [x1, y1] = edge[k + 1]!, out = 26 + ((k * 17) % 22);
    b.shape("#0d0818", [x0 - s * 4, y0 - 4], [x0 + s * out, y0 + 16], [x1 + s * (out - 8), y1 + 8], [x1 - s * 4, y1 + 5]);
    b.shape(k % 2 === 0 ? "#b4a8dc" : "#8d80b8", [x0, y0], [x0 + s * (out - 5), y0 + 17], [x1 + s * (out - 13), y1 + 3], [x1, y1]);
    b.shape(`${signal}70`, [x0, y0], [x0 + s * 9, y0 + 6], [x1 + s * 9, y1 + 1], [x1, y1]);
  }
  split(pen, 3); pen.fillStyle = "#12200a"; pen.fill();
  split(pen, -3); pen.fillStyle = b.shade(-40, 338, "#2c4a12", "#6fae1c", signal, light); pen.fill();
}

/** What has run out: down the bowl, along the leg, over the ground's edge. */
function spill(b: Brush, pen: Pen): void {
  const x = TANK.x;
  for (const [color, grow] of [["#1c2c0a", 5], [signal, 0]] as const) {
    pen.fillStyle = color;
    pen.beginPath();
    for (const [at, y, w, h] of [[-26, 354, 13, 112], [-6, 366, 18, 196], [20, 358, 11, 72], [40, 342, 9, 126]] as const) {
      pen.moveTo(x + at - w / 2 - grow, y); pen.lineTo(x + at + w / 2 + grow, y);
      pen.lineTo(x + at + w * 0.24 + grow, y + h - w); pen.arc(x + at, y + h - w * 0.5, w * 0.55 + grow, -0.6, Math.PI + 0.6); pen.closePath();
    }
    pen.fill();
  }
  b.stroke("#f6ffd0", 4, [x - 9, 386], [x - 8, 490]);
  // Where it comes down the ground has a hole, and is lit.
  b.glow(x, FLOOR - 10, 360, 190, `${signal}50`);
  b.oval(x + 4, FLOOR + 2, 128, 13, "#0c1406");
  b.oval(x + 4, FLOOR + 3, 112, 8, signal);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.tank), random = randomSource(107);
  b.rect(-1920, 0, 3840, 1080, b.shade(0, 600, "#150f30", "#2e2258", "#5a3f7e"));
  pen.fillStyle = "#e8dcffa0";
  pen.beginPath();
  for (let k = 0; k < 240; k++) { const x = random() * 3840 - 1920, y = random() * 330, r = random() > 0.86 ? 3.4 : 2; pen.rect(x, y, r, r); }
  pen.fill();
  // Cloud, long and low; the wood behind the yard; its wall, and the wire over it, torn down where he went through.
  for (const [x, y, w] of [[-1500, 330, 760], [-420, 270, 620], [300, 372, 900], [1240, 300, 700]] as const) { b.oval(x, y, w / 2, 22, "#7a5a9a50"); b.oval(x + w * 0.12, y - 15, w / 3.4, 18, "#8d6aa850"); }
  pen.fillStyle = "#1d1638";
  pen.beginPath();
  pen.moveTo(-1920, FLOOR);
  for (let x = -1920; x < 1960; x += 46) { const h = 96 + random() * 92; pen.lineTo(x, 560); pen.lineTo(x + 23, 560 - h); pen.lineTo(x + 46, 560); }
  pen.lineTo(1960, FLOOR); pen.closePath(); pen.fill();
  b.rect(-1920, 548, 3840, FLOOR - 548, b.shade(548, FLOOR, "#4c3f70", "#2c2348"));
  b.rect(-1920, 540, 3840, 14, "#7a6ca4");
  for (let y = 578; y < FLOOR; y += 26) b.rect(-1920, y, 3840, 2, "#1c163080");
  for (let k = 0; k < 150; k++) b.rect(-1900 + random() * 3800, 554 + Math.floor(random() * 6) * 26, 3, 24, "#1c163080");
  legs(b, pen);
  dusk(pen, "14 9 28", { x: TANK.x, y: 266, w: 470, h: 330 }, { top: 0.36, low: 0.46, side: 0.14, most: 0.86 });
  placed(pen, TANK.x, TANK.down, TANK.lean, 1, () => tank(b, pen));
  spill(b, pen);
}

export const tank_yard: Room = {
  wall,
  tints: { stone: "#6a5c8c", gap: "#0d0818", acid: signal },
  // The yard's flags, broken; what runs from the tank has come between them this far.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = vec2(pos.x*.31 + .5*step(.5,fract(pos.y*.35)), pos.y*.7), cell = fract(at)-.5;
    float own = fract(sin(dot(floor(at),vec2(12.99,78.2)))*437.5);
    float seam = min(line(cell.x,.008) + line(cell.y,.02), 1.);
    vec3 color = mix(stone*(.6+.5*own), gap, .85*seam) * (.06 + .13*near) * (.8+.3*grit);
    vec2 from = vec2(pos.x - ${((TANK.x + 4) / 100).toFixed(2)}, (pos.y + 6.)*1.5);
    float far = length(from*vec2(.5,1.)), pool = 1.-smoothstep(.5,.75, far + .22*sin(pos.x*3.1+pos.y*2.)*.6);
    color += acid * (.85*pool + .16*exp(-far*.75) + .5*seam*exp(-far*1.1));
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    { w: 660, h: 560, at: [TANK.x, 220], color: signal, lit: true, does: shines({ seen: 0.13, by: 0.04, every: 5.7 }) },
    // It gathers at the lips of the split, and falls; then what lies there steams.
    ...([[-26, 464], [-6, 560], [40, 466]] as const).map(([dx, y], k): Part => ({
      w: 18, h: 36, at: [TANK.x + dx, y], hold: [9, 0], does: spell({ every: 15, from: 0.2 + k, to: 4.8 + k }, drip({ falls: FLOOR - 20 - y, every: 4.6 })),
      paint(pen) { pen.scale(0.75, 0.75); pen.fillStyle = signal; pen.beginPath(); pen.moveTo(12, 0); pen.bezierCurveTo(14, 20, 22, 26, 21, 36); pen.arc(12, 36, 9, 0, Math.PI); pen.bezierCurveTo(2, 26, 10, 20, 12, 0); pen.fill(); pen.fillStyle = "#f8ffdc"; pen.fillRect(8, 30, 4, 8); },
    })),
    ...[0, 0.5].map((late): Part => ({ w: 130, h: 120, at: [TANK.x, FLOOR - 40], color: "#b8d890", does: shown({ every: 15, from: 6.6, to: 15 }, steam({ up: 150, sways: 18, every: 6, late, seen: 0.17, grows: 0.85 })) })),
  ],
};
