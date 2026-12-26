import { ROOM_INKS, brush, type Brush, type Pen } from "../brush.ts";
import { light as shines, orbit, steam } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk, placed } from "./strokes.ts";

// Nets (2026-12-23): the top of the stairs, where the guards keep them. Each net has its own two nails and its own shape painted
// behind it, so that one sees which are out. Two are out. The largest is still there; a lamp has been left on over it, and under
// it lie white feathers (2026-12-24). One more is on its way down.

const { deep, light, signal } = ROOM_INKS.shadow_board;

/** The nets: the middle of the hoop, its radius, whether it is out. */
const NETS = [[-1760, 292, 84, 0], [-1440, 270, 70, 0], [-1150, 300, 92, 0], [-540, 344, 184, 0], [20, 276, 78, 1], [310, 304, 96, 0], [600, 268, 68, 0], [870, 298, 90, 1], [1160, 276, 76, 0], [1440, 304, 96, 0], [1740, 274, 72, 0]] as const;
const BIG = NETS[3], TURN = -0.86, LAMP = -640;

/** What a net is made of, its hoop's middle at 0,0: the hoop, seen aslant; the bag, which hangs from it; how far its handle goes up. */
const hoop = (r: number): Path2D => { const x = Math.cos(TURN) * r, y = Math.sin(TURN) * r, arc = `A${r} ${r * 0.36} ${(TURN * 360) / TAU} 0 1`; return new Path2D(`M${-x} ${-y}${arc} ${x} ${y}${arc} ${-x} ${-y}Z`); };
const bag = (r: number): Path2D => { const c = Math.cos(TURN) * r, s = Math.sin(TURN) * r; return new Path2D(`M${c} ${s}C${r * 1.02} ${r * 0.1} ${r * 0.72} ${r * 1.4} ${r * 0.14} ${r * 1.78}C${-r * 0.2} ${r * 1.98} ${-r * 0.8} ${r * 1.5} ${-c} ${-s}C${-r * 0.9} ${r * 0.1} ${r * 0.1} ${-r * 1.02} ${c} ${s}Z`); };
const long = (r: number): number => r * 1.02 + 170;
function net(b: Brush, pen: Pen, x: number, y: number, r: number, out: boolean): void {
  const big = r > 150, thick = big ? 1.7 : 1, paint = out ? "#fff0dc" : "#c8a890";
  // The painted one: always there.
  placed(pen, x + 8, y + 9, 0, 1, () => { pen.lineJoin = pen.lineCap = "round"; pen.strokeStyle = pen.fillStyle = paint; pen.lineWidth = 24; for (const p of [bag(r), hoop(r)]) { pen.stroke(p); pen.fill(p); } b.stroke(paint, 26 * thick, [Math.cos(TURN) * r, Math.sin(TURN) * r], [Math.cos(TURN) * (r + long(r)), Math.sin(TURN) * (r + long(r))]); });
  for (const at of [r + 40, r + long(r) - 44]) b.oval(x + Math.cos(TURN) * at + 10, y + Math.sin(TURN) * at + 18 * thick, 8, 8, "#4a1c12");
  if (out) return;
  placed(pen, x, y, 0, 1, () => {
    const sack = bag(r), ring = hoop(r);
    pen.fillStyle = "#5c4a4460"; pen.fill(sack);
    // Its mesh hangs in rings, each lower and narrower, and in long threads between them.
    pen.save(); pen.clip(sack);
    for (const [w, c] of [[big ? 6 : 5, "#24140ea0"], [big ? 3 : 2.4, "#fff4dc"]] as const) {
      pen.strokeStyle = c; pen.lineWidth = w; pen.beginPath(); const n = big ? 9 : 6;
      for (let k = 1; k <= n; k++) { const t = k / n; for (let a = 0; a <= 12; a++) { const u = Math.PI * (a / 12), px = Math.cos(u) * r * (0.92 - 0.6 * t) + r * 0.1 * t, py = Math.sin(TURN) * Math.cos(u) * r * (1 - t) * 1.1 + r * 1.62 * t + Math.sin(u) * r * 0.3; if (a) pen.lineTo(px, py); else pen.moveTo(px, py); } }
      for (let k = 0; k <= n + 2; k++) { const u = Math.PI * (k / (n + 2)), px = Math.cos(u) * r, py = Math.sin(TURN) * Math.cos(u) * r; pen.moveTo(px, py); pen.bezierCurveTo(px * 1.1 + r * 0.1, py + r * 0.7, px * 0.7 + r * 0.1, r * 1.3, r * 0.06, r * 1.8); }
      pen.stroke();
    }
    pen.restore();
    pen.strokeStyle = "#24140e"; pen.lineWidth = 4; pen.stroke(sack); pen.fillStyle = "#3a1c1480"; pen.fill(ring);
    const end = (d: number): readonly [number, number] => [Math.cos(TURN) * d, Math.sin(TURN) * d];
    b.stroke("#24140e", 22 * thick, end(r), end(r + long(r))); b.stroke("#d89a58", 13 * thick, end(r), end(r + long(r))); b.stroke("#ffdca0", 3 * thick, end(r + 8), end(r + long(r) - 60)); b.stroke("#2c4a50", 14 * thick, end(r + long(r) - 54), end(r + long(r)));
    for (const [w, c] of [[17 * thick, "#24140e"], [9 * thick, "#b8c8c8"], [3 * thick, "#ffffff"]] as const) { pen.strokeStyle = c; pen.lineWidth = w; pen.stroke(ring); }
    b.stroke("#24140e", 34 * thick, end(r - 2), end(r + 20)); b.stroke("#d84a34", 23 * thick, end(r - 2), end(r + 20));
  });
}

/** A feather, its quill's end at 0,0, `s` times its size. */
function feather(b: Brush, pen: Pen, x: number, y: number, a: number, s: number): void {
  placed(pen, x, y, a, s, () => {
    b.form("#fffdf4", "M4 0C14 -20 48 -30 86 -14C78 -8 80 -6 70 -2C72 2 60 6 54 5C36 14 14 10 4 0Z", 0, 0, 1, ["#24140e", 5]);
    b.stroke("#c8b49c", 3, [-14, 5], [20, -3], [66, -10]);
    b.stroke("#c8b49c", 2, [34, -5], [44, -17]); b.stroke("#c8b49c", 2, [40, -6], [48, 4]);
  });
}
/** Where they lie: along the skirting's foot, fewer the farther off, and two still in the mesh. */
const FEATHERS = [[-868, 700, -0.1, 0.8], [-742, 704, 0.3, 1], [-690, 694, -0.5, 0.9], [-560, 703, 0.05, 1.15], [-470, 698, -0.35, 0.85], [-352, 704, 0.2, 1], [-212, 702, -0.15, 0.9], [-30, 704, 0.25, 0.8], [186, 702, -0.3, 0.9], [-560, 520, 0.9, 0.9], [-486, 598, 2.3, 0.8]] as const;

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.shadow_board);
  // The board: pegholes, in panels, with a lip; under it the landing's own wall and a skirting.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#e87848", "#d86238", "#983c24"));
  pen.fillStyle = "#7c2c1a"; pen.beginPath();
  for (let y = 60; y < 640; y += 40) for (let x = -1900; x < 1920; x += 40) pen.rect(x - 3, y - 3, 6, 6);
  pen.fill();
  for (let x = -1800; x < 1920; x += 640) { b.rect(x - 5, 0, 10, 650, "#7c2c1a"); b.rect(x + 5, 0, 4, 650, "#ffb088"); }
  b.rect(-1920, 0, 3840, 26, "#24140e"); b.rect(-1920, 6, 3840, 13, "#f0b070"); b.rect(-1920, 650, 3840, 58, "#24140e"); b.rect(-1920, 656, 3840, 48, b.shade(656, 704, "#c88850", "#7c4826"));
  for (const [x, y, r, out] of NETS) if (r !== BIG[2]) net(b, pen, x, y, r, out === 1);
  dusk(pen, "30 11 10", { x: BIG[0] + 40, y: 370, w: 400, h: 340 }, { top: 0.48, low: 0.38, side: 0.13, most: 0.87 });
  // A lamp on a bent arm, over the large one alone.
  const x = LAMP;
  b.shape(b.shade(60, 620, `${light}50`, `${light}00`), [x - 80, 66], [x + 80, 66], [x + 350, 620], [x - 350, 620]);
  b.glow(x, 200, 400, 300, `${signal}34`);
  net(b, pen, BIG[0], BIG[1], BIG[2], false);
  pen.strokeStyle = "#24140e"; pen.lineWidth = 15; pen.beginPath(); pen.moveTo(x + 140, 10); pen.bezierCurveTo(x + 140, 70, x + 60, 10, x, 34); pen.stroke(); pen.strokeStyle = "#e8b868"; pen.lineWidth = 6; pen.stroke();
  b.form(b.across(-90, 90, "#2c4a50", "#6c9a98", "#1c3034"), "M-96 30C-84 -14 -40 -26 0 -26C40 -26 84 -14 96 30Z", x, 40, 1, ["#24140e", 8]); b.oval(x, 72, 84, 9, light);
  b.rect(-1920, 640, 3840, 68, b.shade(640, FLOOR, `${deep}00`, `${deep}80`));
  for (const [fx, fy, a, s] of FEATHERS) feather(b, pen, fx, fy, a, s);
}

export const shadow_board: Room = {
  wall,
  tints: { mat: "#6a5a54", gap: "#1a0c0a", lamp: signal, edge: "#e8b868" },
  // The landing: ribbed rubber; and the last step's brass edge, right across, where he has come up.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float rib = abs(fract(pos.x*3.2)-.5), own = fract(sin(dot(floor(pos/vec2(3.,2.2)),vec2(12.99,78.2)))*437.5);
    vec3 color = mix(gap, mat*(.85+.2*own), smoothstep(.1,.2,rib)) * (.07 + .13*near);
    float down = pos.y + 6., from = pos.x - ${(BIG[0] / 100).toFixed(2)};
    color += lamp * .11 * exp(-pow(from*.33,2.)) * exp(-.4*down) * smoothstep(.1,.2,rib);
    float step_ = abs(pos.y + .1); color = mix(color, edge*.1*(1.+.6*sin(pos.x*31.)*.3), 1.-smoothstep(.1,.13,step_)); color *= 1. - .45*(1.-smoothstep(.0,.5,abs(pos.y-.45)));
    color += shine(pos, vec2(.03,.06)) * .08;
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    { w: 112, h: 60, at: [BIG[0] + 150, FLOOR - 446], hold: [20, 40], does: steam({ up: -430, sways: 46, every: 9, late: 0, seen: 1, grows: 0 }), paint: (pen) => feather(brush(pen, ROOM_INKS.shadow_board), pen, 20, 40, 0.15, 0.9) },
    { w: 760, h: 620, at: [LAMP, 310], color: signal, lit: true, does: shines({ seen: 0.12, by: 0.012, every: 3.9 }) },
    { w: 16, h: 16, at: [LAMP, 112], color: "#fffbe8", lit: true, does: orbit({ across: 74, deep: 26, every: 6.3, strays: 14 }) },
  ],
};
