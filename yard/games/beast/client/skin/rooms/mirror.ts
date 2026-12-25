import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines, steam } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk } from "./strokes.ts";

// The Mirror (2026-12-23): the block's end, black tiles, and a tall mirror that somebody has hung there for no good reason. The
// room is not in it. What is in it is a cell, its bars, and on the bunk the Beast in his hoodie, his back to us.
// Its light falls out over the floor, and so do its bars.

const { deep, light, signal } = ROOM_INKS.mirror;

/** The glass: its middle, half its width, its top and its foot. */
const GLASS = { x: 665, half: 162, top: 170, foot: 664 } as const;
const HALF = GLASS.half, SHOULDER = GLASS.top + GLASS.half;
const glass = (grow: number): string => `M${GLASS.x - HALF - grow} ${GLASS.foot + grow}V${SHOULDER}A${HALF + grow} ${HALF + grow} 0 0 1 ${GLASS.x + HALF + grow} ${SHOULDER}V${GLASS.foot + grow}Z`;

/** Black tiles, on their points; what shines on one is the mirror. */
function tiles(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, "#8a94a4");
  const w = 64, h = 44;
  for (const [pick, color] of [[0, "#2c3240"], [1, "#353c4c"], [2, "#262b38"]] as const) {
    pen.fillStyle = color; pen.beginPath();
    for (let row = 0; row * h < FLOOR + h; row++) for (let x = -1920 + (row % 2) * w; x < 1960; x += w * 2) if (Math.abs(row * 7 + Math.round(x / w) * 5) % 3 === pick) { const y = row * h; pen.moveTo(x, y - h + 2.5); pen.lineTo(x + w - 3.5, y); pen.lineTo(x, y + h - 2.5); pen.lineTo(x - w + 3.5, y); pen.closePath(); }
    pen.fill();
  }
  // Each has a cut edge toward the light.
  for (let row = 0; row * h < FLOOR + h; row++) for (let x = -1920 + (row % 2) * w; x < 1960; x += w * 2) {
    const y = row * h, dx = GLASS.x - x, near = Math.exp(-((dx / 620) ** 2));
    if (near < 0.08) continue;
    const s = Math.sign(dx) || 1, a = Math.round(200 * near * (0.6 + 0.4 * random())).toString(16).padStart(2, "0");
    b.shape(`#c8e4ff${a}`, [x + s * (w - 6), y], [x, y - h + 5], [x, y - h + 13], [x + s * (w - 18), y]);
    b.shape(`#c8e4ff${Math.round(70 * near).toString(16).padStart(2, "0")}`, [x + s * (w - 6), y], [x, y + h - 5], [x, y + h - 13], [x + s * (w - 18), y]);
  }
}
/** The Beast, by the middle of where he sits: all back, his hood on it, no neck, his hair and his horns. */
function sitter(b: Brush): void {
  const fur = "#a3632c", tuft = "#d99a54", cloth = b.across(-112, 112, "#0e5f6a", "#1d9a9a", "#0f6a72"), ink = "#0b2c34", hair = "#4a2614", horn = "#efe2c0";
  const under = "M-104 4L-114 -14L-104 -20L-110 -36H110L104 -20L114 -14L104 4Z";
  b.form(fur, under, 0, 0, 1);
  // His elbows are out past him, his sleeves up over them.
  for (const s of [-1, 1]) { b.form(fur, `M${s * 98} -52L${s * 126} -44L${s * 120} -30L${s * 130} -20L${s * 118} -8L${s * 96} -8Z`, 0, 0, 1); b.form(cloth, `M${s * 70} -112C${s * 112} -104 ${s * 128} -76 ${s * 128} -44C${s * 116} -36 ${s * 100} -38 ${s * 92} -44Z`, 0, 0, 1, [ink, 4]); }
  b.form(cloth, "M-100 -16C-116 -66 -100 -118 -46 -128H46C100 -118 116 -66 100 -16C60 -6 -60 -6 -100 -16Z", 0, 0, 1, [ink, 4]);
  b.stroke("#0b2c3480", 4, [-88, -26], [-40, -20], [0, -18], [40, -20], [88, -26]);
  b.stroke("#7fe4dc60", 5, [-84, -92], [-96, -66], [-96, -40]);
  for (const s of [-1, 1]) {
    b.form(horn, `M${s * 54} -176C${s * 78} -170 ${s * 98} -180 ${s * 96} -212C${s * 88} -200 ${s * 78} -196 ${s * 52} -198Z`, 0, 0, 1, ["#6a5a3c", 3.5]);
    b.oval(s * 66, -150, 12, 13, fur);
  }
  b.form(fur, "M-60 -120L-70 -132L-61 -140L-66 -152C-64 -196 64 -196 66 -152L61 -140L70 -132L60 -120Z", 0, 0, 1);
  for (const [x, y] of [[-50, -138], [-22, -132], [8, -134], [38, -138]] as const) b.stroke(tuft, 4, [x, y], [x - 3, y + 12], [x + 2, y + 18]);
  // Short at the nape, and swept up over the top.
  b.form(hair, "M-64 -154C-58 -140 -32 -142 0 -139C32 -142 58 -140 64 -154C70 -184 52 -206 20 -207C-2 -214 -48 -210 -62 -184Z", 0, 0, 1, ["#24110a", 3.5]);
  for (const [x0, x1] of [[-46, -34], [-18, -6], [12, 24], [40, 46]] as const) b.stroke("#7c4526", 4, [x0, -150], [x0 - 4, -174], [x1, -198]);
  // His hood lies on his shoulders, under all that.
  b.form(b.shade(-140, -84, "#2fb3ae", "#157a7e"), "M-64 -122C-66 -76 66 -76 64 -122C48 -138 -48 -138 -64 -122Z", 0, 0, 1, [ink, 4]);
}
function inside(b: Brush): void {
  const { x, top, foot } = GLASS, back = 566;
  b.rect(x - HALF, top, HALF * 2, foot - top, b.shade(top, back, "#f4fbff", "#c0dcf8", "#7c9cc8"));
  // The cell: its back wall's stones, its high window, its bunk, its floor.
  for (let row = 0; row < 9; row++) { b.rect(x - HALF, top + 24 + row * 46, HALF * 2, 2.5, "#4a689a60"); for (let k = 0; k < 5; k++) b.rect(x - HALF + (row % 2) * 40 + k * 80, top + 24 + row * 46, 2.5, 46, "#4a689a60"); }
  b.rect(x - HALF, back, HALF * 2, foot - back, b.shade(back, foot, "#4a689a", "#8cacd8"));
  b.rect(x - HALF, 510, HALF * 2, 20, "#2a3f68"); b.rect(x - HALF, 510, HALF * 2, 5, "#e8f4ff"); b.rect(x - HALF, 530, HALF * 2, 36, "#3a548480");
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.mirror), random = randomSource(179), { x, top, foot } = GLASS;
  tiles(b, pen, random);
  dusk(pen, "11 13 22", { x, y: 400, w: 380, h: 340 }, { top: 0.52, low: 0.36, side: 0.12, most: 0.88 });
  b.glow(x, 400, 470, 400, `${light}2c`);
  // Its frame: brass, with more leaves on it than it needs.
  b.form("#140c14", glass(48), 0, 0, 1);
  b.form(b.across(x - HALF - 42, x + HALF + 42, "#f0c488", "#a86c3c", "#e0a868", "#fff0c8", "#b87c48", "#6c3c28"), glass(42), 0, 0, 1);
  b.form("#140c14", glass(12), 0, 0, 1); b.form("#f4d09a", glass(7), 0, 0, 1);
  const leaf = "M0 0C-16 -16 -14 -40 0 -54C14 -40 16 -16 0 0Z";
  for (let k = 0; k <= 12; k++) { const a = Math.PI * (k / 12), r = HALF + 34; pen.save(); pen.translate(x - Math.cos(a) * r, SHOULDER - Math.sin(a) * r); pen.rotate(a - Math.PI / 2); b.form("#ffe4b0", leaf, 0, 8, k === 6 ? 1.3 : 0.8, ["#4a2418", 5]); pen.restore(); }
  for (const s of [-1, 1]) for (let y = SHOULDER + 56; y < foot; y += 56) { pen.save(); pen.translate(x + s * (HALF + 26), y); pen.rotate(s * 0.35); b.form("#f0c488", leaf, 0, 20, 0.7, ["#4a2418", 5]); pen.restore(); }
  b.within(new Path2D(glass(0)), () => {
    inside(b);
    pen.save(); pen.translate(x - 4, 516); pen.scale(1.16, 1.16); sitter(b); pen.restore();
    // The bars are on his side of the glass.
    for (let k = -2; k <= 2; k++) { b.rect(x + k * 66 - 9, top, 18, foot - top, "#0c1020"); b.rect(x + k * 66 - 5, top, 5, foot - top, "#6c88b8"); }
    for (const y of [252, 596]) { b.rect(x - HALF, y, HALF * 2, 18, "#0c1020"); b.rect(x - HALF, y + 4, HALF * 2, 5, "#6c88b8"); }
    b.shape("#ffffff38", [x - 162, 420], [x + 20, 160], [x + 74, 160], [x - 162, 500]); b.shape("#ffffff28", [x - 162, 540], [x + 104, 160], [x + 122, 160], [x - 162, 566]);
  });
  b.rect(-1920, 640, 3840, 68, b.shade(640, FLOOR, `${deep}00`, `${deep}80`));
}

export const mirror: Room = {
  wall,
  tints: { tile: "#5a6478", gap: "#0b0d16", lamp: light },
  // Black and pale squares. The mirror's light lies on them, and the bars' shadows in it, wider the nearer they come.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(1.2,.94), cell = fract(at)-.5;
    float odd = mod(floor(at.x)+floor(at.y),2.), seam = min(line(cell.x,.008) + line(cell.y,.014), 1.);
    vec3 color = mix(mix(tile, gap, .72*odd), gap, .7*seam) * (.07 + .13*near);
    float down = pos.y + 6., from = (pos.x - ${(GLASS.x / 100).toFixed(2)}) / (1.+.34*down);
    float bar = abs(fract(from/.66+.5)-.5)*.66, soft_ = .02+.012*down;
    float lit = (1.-smoothstep(1.5,1.62+.03*down,abs(from))) * smoothstep(.1,.1+soft_*3.,bar) * exp(-.24*down);
    color += lamp * (.05 + .3*mix(.5,.12,odd)) * lit;
    color += shine(pos, vec2(.008,.03)) * .16;
    return color * (.94+.1*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    // A gleam that goes over the glass, slowly.
    { w: 120, h: 400, at: [GLASS.x - 90, 410], color: "#ffffff", lit: true, does: steam({ up: 0, right: 180, sways: 0, every: 10, late: 0.1, seen: 0.22, grows: 0 }) },
    { w: 760, h: 640, at: [GLASS.x, 400], color: light, lit: true, does: shines({ seen: 0.1, by: 0.015, every: 7 }) },
  ],
};
