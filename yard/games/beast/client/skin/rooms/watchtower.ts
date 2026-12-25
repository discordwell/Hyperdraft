import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines, spell, swing, type Part } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk, placed } from "./strokes.ts";
import { sky } from "./yard.ts";

// The Old Watchtower (2026-12-23): it stands by itself against the first of the morning, on four legs and none of them straight.
// Its searchlight is dark, since its plug hangs out of the window: whoever is on watch has needed the socket for a television.

const { deep, light, signal } = ROOM_INKS.watchtower;

/** The cabin, by its middle; its floor; the window in it. The searchlight, on its arm. */
const CABIN = { x: 665, half: 168, top: 214, foot: 404 } as const, PANE = { x: 665, half: 116, top: 252, foot: 352 } as const, DISH = { x: 412, y: 272 } as const;

/** Hills, then grass, black against what light there is. */
function land(b: Brush, pen: Pen, random: () => number): void {
  b.form("#3f7472", `M-1920 ${FLOOR}V520C-1600 430 -1300 500 -1000 470C-600 420 -300 520 100 500C500 470 900 540 1300 480C1600 440 1800 480 1920 460V${FLOOR}Z`, 0, 0, 1);
  b.form("#28504f", `M-1920 ${FLOOR}V600C-1500 540 -900 610 -400 590C200 560 700 620 1200 586C1500 566 1750 590 1920 570V${FLOOR}Z`, 0, 0, 1);
  // The fence goes over them, posts and three wires, and has not been mended.
  pen.strokeStyle = "#16302f"; pen.lineWidth = 4; pen.beginPath();
  for (const dy of [0, 34, 68]) for (let x = -1920; x <= 1920; x += 240) { const y = 508 + dy + 14 * Math.sin(x * 0.004); if (x === -1920) pen.moveTo(x, y); else pen.quadraticCurveTo(x - 120, y + 20, x, y); }
  pen.stroke();
  for (let x = -1920; x <= 1920; x += 240) placed(pen, x, 660, (random() - 0.5) * 0.2, 1, () => b.rect(-8, -166, 16, 200, "#16302f"));
  pen.fillStyle = "#16302f"; pen.beginPath();
  for (let x = -1920; x < 1920; x += 13) { const h = 18 + random() * 48, lean = (random() - 0.4) * 24; pen.moveTo(x - 5, FLOOR); pen.quadraticCurveTo(x, FLOOR - h * 0.6, x + lean, FLOOR - h); pen.quadraticCurveTo(x + 6, FLOOR - h * 0.5, x + 7, FLOOR); }
  pen.fill();
}
/** The tower: legs and crosses, a ladder with rungs gone, the cabin of old boards, its hat. */
function tower(b: Brush, pen: Pen): void {
  const { x, half, top, foot } = CABIN, ink = "#0c1a1c", wood = "#5c5a48";
  const leg = (s: number, y: number): number => x + s * (112 + ((y - foot) / (FLOOR - foot)) * 74);
  for (const [w, c] of [[17, ink], [8, wood]] as const) for (const [y0, y1] of [[foot + 10, 552], [552, 694]] as const) { b.stroke(c, w, [leg(-1, y0), y0], [leg(1, y1), y1]); b.stroke(c, w, [leg(1, y0), y0], [leg(-1, y1), y1]); b.stroke(c, w, [leg(-1, y1), y1], [leg(1, y1), y1 + 5]); }
  for (const s of [-1, 1]) { b.stroke(ink, 32, [leg(s, foot), foot], [leg(s, FLOOR), FLOOR]); b.stroke(s < 0 ? "#8a8468" : "#4a4a3e", 20, [leg(s, foot), foot], [leg(s, FLOOR), FLOOR]); }
  for (const dx of [-26, 26]) { b.stroke(ink, 14, [x + dx, foot], [x + dx * 1.1, FLOOR - 4]); b.stroke("#8a8468", 6, [x + dx, foot], [x + dx * 1.1, FLOOR - 4]); }
  for (const y of [430, 462, 494, 558, 590, 654, 686]) { b.stroke(ink, 13, [x - 28, y], [x + 28, y]); b.stroke("#a8a07c", 6, [x - 28, y], [x + 28, y]); } b.stroke(ink, 13, [x - 28, 526], [x + 10, 546]); b.stroke("#a8a07c", 6, [x - 28, 526], [x + 10, 546]);
  b.rect(x - half - 6, top, half * 2 + 12, foot - top + 6, ink);
  for (let k = 0; k < 12; k++) { const at = x - half + k * (half / 6); b.rect(at + 1.5, top, half / 6 - 3, foot - top, ["#7c7860", "#6c6852", "#88846a"][(k * 5) % 3]!); }
  b.rect(x - half - 40, foot - 4, half * 2 + 80, 26, ink); b.rect(x - half - 34, foot + 1, half * 2 + 68, 15, b.shade(foot, foot + 16, "#b0a880", "#5c5a48"));
  b.shape(ink, [x - half - 56, top + 14], [x - 40, 122], [x + 52, 116], [x + half + 52, top + 6]); b.shape("#3a4c48", [x - half - 38, top + 5], [x - 34, 132], [x + 48, 126], [x + half + 34, top - 2]);
  for (let k = 1; k < 9; k++) b.stroke("#22302e", 4, [x - 30 + k * 8, 134], [x - half - 38 + k * ((half * 2 + 72) / 9), top + 3]);
}
/** The hat on its nail, by the window's middle. */
const hat = (b: Brush, color: string | CanvasGradient): void => b.form(color, "M-34 0H34V-6H18C18 -30 10 -34 0 -34C-10 -34 -18 -30 -18 -6H-34Z", PANE.x + 74, PANE.top + 42, 1);
/** The boards behind it all, by the gaps between them. */
function gaps(b: Brush, color: string): void { for (let dx = -90; dx < PANE.half; dx += 29) b.rect(PANE.x + dx, PANE.top, 3, PANE.foot - PANE.top, color); }
/** What stands on the sill, dark against the light: a small television, seen from behind and turned to the hat, and two mugs. */
function onSill(b: Brush, pen: Pen): void {
  const { x, foot } = PANE, tv = x - 34, ink = "#4a2014";
  for (const s of [-1, 1]) b.stroke(ink, 4, [tv + 10 + s * 4, foot - 60], [tv + 10 + s * 30, foot - 94]);
  for (const dx of [-36, 30]) b.rect(tv + dx, foot - 8, 10, 8, ink);
  b.round(tv - 44, foot - 60, 72, 53, 8, ink);
  b.round(tv - 37, foot - 53, 50, 39, 6, "#6e3620");
  for (const dy of [-46, -38, -30]) b.rect(tv - 29, foot + dy, 34, 4, "#32140c");
  // The front of its case, and past it the edge of what it shows.
  b.form("#eafaff", "M46 -63Q59 -36 46 -10Z", tv, foot, 1);
  b.form(ink, "M16 -65L43 -70Q49 -71 49 -65V-8Q49 -3 43 -3L16 -6Z", tv, foot, 1);
  // Its cable, to the one socket there is.
  pen.strokeStyle = ink; pen.lineWidth = 5; pen.beginPath(); pen.moveTo(tv - 30, foot - 18); pen.bezierCurveTo(tv - 48, foot + 4, x - 101, foot + 6, x - 101, foot - 34); pen.stroke();
  b.round(x - 111, foot - 50, 20, 24, 3, "#f4e8c8"); b.round(x - 107, foot - 45, 12, 14, 3, ink);
  for (const dx of [54, 88]) { b.rect(x + dx - 11, foot - 25, 22, 25, ink); pen.lineWidth = 5; pen.beginPath(); pen.arc(x + dx + 12, foot - 13, 8, -1.4, 1.4); pen.stroke(); }
}
/** The window: warm, with a television in it, two mugs, somebody's hat on its nail; and a plug out over the sill. */
function pane(b: Brush, pen: Pen): void {
  const { x, half, top, foot } = PANE, ink = "#0c1a1c";
  b.rect(x - half - 10, top - 10, half * 2 + 20, foot - top + 20, ink);
  b.rect(x - half, top, half * 2, foot - top, b.shade(top, foot, "#ffd67c", "#f5ae4e", "#c86a34"));
  b.within(new Path2D(`M${x - half} ${top}H${x + half}V${foot}H${x - half}Z`), () => {
    b.glow(x - 20, top + 10, 120, 60, "#fff4c0a0");
    gaps(b, "#8a401c60");
    hat(b, "#5c2c18");
    onSill(b, pen);
  });
  b.rect(x - half - 22, foot + 2, half * 2 + 44, 13, ink); b.rect(x - half - 17, foot + 4, half * 2 + 34, 6, "#c8b88a");
}
/** What the television throws on the boards before it and on the hat; what stands between keeps its dark. */
const thrown = (color: string, seen: number, by: number, late: number): Part => {
  const { x, half, top, foot } = PANE, left = x - 30, w = x + half - left, from = { x: x + 18, y: foot - 36 };
  return {
    w, h: foot - top, at: [left + w / 2, (top + foot) / 2],
    does: spell({ every: 17, from: 8.4, to: 17 }, shines({ seen, by, every: 4.3, late })),
    paint(pen) {
      const b = brush(pen, ROOM_INKS.watchtower), g = pen.createRadialGradient(from.x, from.y, 10, from.x, from.y, 150);
      pen.translate(-left, -top);
      for (const [at, a] of [[0, 1], [0.35, 0.85], [0.7, 0.4], [1, 0]] as const) g.addColorStop(at, `rgb(${color} / ${a})`);
      b.rect(left, top, w, foot - top, g);
      gaps(b, "#0c2a4470");
      hat(b, b.across(-34, 30, `rgb(${color})`, "#5c2c18"));
      pen.globalCompositeOperation = "destination-out";
      b.rect(left, top, 50, foot - top, b.across(left, left + 50, "#000", "#0000"));
      onSill(b, pen);
    },
  };
};
/** The searchlight: its yoke on the end of the arm, its dish turned to the field, black; the cable from it goes nowhere. */
function searchlight(b: Brush, pen: Pen): void {
  const { x, y } = DISH, ink = "#0c1a1c";
  b.stroke(ink, 24, [CABIN.x - CABIN.half, 372], [x + 14, 372], [x + 14, y + 40]); b.stroke("#6c7a70", 12, [CABIN.x - CABIN.half, 372], [x + 14, 372], [x + 14, y + 40]);
  b.form(ink, "M-40 -74C-6 -84 66 -58 74 -26V26C66 58 -6 84 -40 74Z", x, y, 1); b.form(b.shade(-70, 70, "#a0b0a4", "#5c6c64", "#2c3a36"), "M-34 -66C-4 -74 60 -50 67 -23V23C60 50 -4 74 -34 66Z", x, y, 1);
  b.oval(x - 38, y, 25, 80, ink); b.oval(x - 40, y, 18, 70, "#1e3434"); b.stroke("#5c8480", 5, [x - 48, y - 34], [x - 44, y - 50]);
  for (const [w, c] of [[11, ink], [5, "#c8483a"]] as const) { pen.strokeStyle = c; pen.lineWidth = w; pen.lineCap = "round"; pen.beginPath(); pen.moveTo(x + 66, y + 6); pen.bezierCurveTo(x + 116, y + 90, x + 40, y + 190, x + 74, y + 232); pen.stroke(); }
}
/** The plug, its cable's end at 0,0. */
const plug = (b: Brush): void => { b.stroke("#0c1a1c", 11, [0, 0], [0, 18]); b.round(-19, 14, 38, 36, 9, "#0c1a1c"); b.round(-14, 18, 28, 27, 6, "#e8e0c8"); for (const dx of [-9, 4]) b.rect(dx, 48, 6, 17, "#f0c860"); };

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.watchtower), random = randomSource(199), { x } = PANE;
  sky(b, pen, random, 540, 120, "#153a44", "#2f7478", "#7ab49c", "#d8d890");
  for (const [cx, y, w] of [[-1300, 190, 420], [-420, 120, 300], [60, 250, 360], [1250, 170, 460], [-900, 330, 380]] as const) { b.oval(cx, y, w, 13, "#0f2c3440"); b.oval(cx + w * 0.3, y + 17, w * 0.6, 9, "#0f2c3440"); }
  land(b, pen, random);
  dusk(pen, "9 24 28", { x, y: 360, w: 420, h: 330 }, { top: 0.4, low: 0.34, side: 0.18, most: 0.84 });
  tower(b, pen);
  searchlight(b, pen);
  b.rect(CABIN.x - CABIN.half, CABIN.top, CABIN.half * 2, CABIN.foot - CABIN.top, "#0c1a1c70");
  b.glow(x, 300, 300, 190, `${signal}60`);
  pane(b, pen);
  b.rect(-1920, 640, 3840, 68, b.shade(640, FLOOR, `${deep}00`, `${deep}80`));
}

export const watchtower: Room = {
  wall,
  tints: { grass: "#5c8a72", dark: "#0a1a1a", lamp: signal, morning: light },
  // Long grass, wet, lying one way; a path trodden to the ladder.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float down = pos.y + 6., slant = pos.x + .35*pos.y;
    float tuft = fract(sin(dot(floor(vec2(slant*24., pos.y*7. + 2.*sin(slant*2.3))),vec2(12.99,78.2)))*437.5);
    vec3 color = mix(dark, grass, .35+.6*tuft) * (.07 + .13*near);
    float way = abs(pos.x - ${(CABIN.x / 100).toFixed(2)} + .22*down*down*.4);
    color = mix(color, (dark*.5+grass*.4) * (.09+.11*near), .75*(1.-smoothstep(.5+.1*down,.9+.16*down,way)));
    color += morning * .035 * exp(-.35*down) * tuft + lamp * .06 * exp(-pow((pos.x-${(CABIN.x / 100).toFixed(2)})*.4,2.)) * exp(-.5*down);
    return color * (.88+.2*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    { w: 60, h: 90, at: [DISH.x + 74, DISH.y + 226], hold: [30, 4], fine: 2, does: spell({ every: 17, from: 0.4, to: 8.4 }, swing({ by: 0.12, every: 4 })), paint: (pen) => placed(pen, 30, 4, 0, 1, () => plug(brush(pen, ROOM_INKS.watchtower))) },
    thrown("150 220 255", 0.55, 0.35, 0),
    thrown("96 112 230", 0.45, 0.35, 0.5),
    { w: 600, h: 400, at: [PANE.x, PANE.top + 50], color: signal, lit: true, does: shines({ seen: 0.14, by: 0.02, every: 5.7 }) },
  ],
};
