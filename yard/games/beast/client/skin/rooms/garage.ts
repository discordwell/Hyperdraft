import { ROOM_INKS, brush, type Brush, type Pen } from "../brush.ts";
import { light as shines, type Part } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk } from "./strokes.ts";

// SCP-1471 (2026-12-24): the staff's garage under the Offices, by night, and empty but for the last car. It was on its way out
// and stands across its lane, its lamp on and its door open, and nobody is in it. Asked for so: a deep place, so that its seven
// steps are seen at a glance, and nothing in it has a face; so the car is seen from its side. Beam after beam, pillar after
// pillar and bay after bay go off to one far end, and it comes down the lane under the lamps (from-far.ts).

const { light, signal } = ROOM_INKS.garage;

/** Where all its lines go; the lens is as high over the floor as `k` px are where a thing is `k` near. `X` across and `Y` down are in such heights, the floor at 1. */
const VP = { x: 980, y: 640 } as const, at = (X: number, Y: number, k: number): readonly [number, number] => [VP.x + X * k, VP.y + Y * k];
/** How near the nth row of pillars is: evenly one behind another. */
const NEAR = 337, STEP = 0.42, row = (n: number): number => NEAR / (1 + STEP * n);
const ROWS = 15, UP = -1.9, BEAM = 0.27, THICK = 0.055;
/** Its side walls, its pillars' inner sides and how wide they are, the lane's middle and its two lines. */
const LEFT = -11.5, RIGHT = 8.4, PILLARS = { left: -6.6, right: 4.1, wide: 0.62 } as const, LANE = -4.5, EDGE = 1.9;

function pillar(b: Brush, side: 1 | -1, n: number): void {
  const k = row(n), off = row(n + THICK / STEP), inner = side < 0 ? PILLARS.left : PILLARS.right, outer = inner + side * PILLARS.wide;
  const [x0, x1] = [at(inner, 0, k)[0], at(outer, 0, k)[0]] as const, l = Math.min(x0, x1), w = Math.abs(x1 - x0);
  const y = (Y: number, near = k): number => Math.min(FLOOR + 2, VP.y + Y * near), far = at(inner, 0, off)[0];
  // Its side to the lane has the lamps' light, its face to us less.
  const lit = side < 0 ? "#a9c4b8" : "#5d7a74", sideOf = (Y0: number, Y1: number, color: string): void => b.shape(color, [x0, y(Y0)], [far, y(Y0, off)], [far, y(Y1, off)], [x0, y(Y1)]);
  b.rect(l, y(UP), w, y(1) - y(UP), b.across(l, l + w, "#3b524e", "#4d6963", "#425a55"));
  sideOf(UP, 1, lit);
  // The red a driver sees in time, its white line, and what bumpers have left of it.
  b.rect(l, y(-0.02), w, y(1) - y(-0.02), b.across(l, l + w, "#7c3024", "#98402f", "#833427"));
  sideOf(-0.02, 1, side < 0 ? "#d8715a" : "#83382b");
  b.rect(l, y(-0.1), w, y(-0.02) - y(-0.1), "#b9c9bd");
  sideOf(-0.1, -0.02, side < 0 ? "#f2fff2" : "#8fa39a");
  if (n < 6) for (let j = 0; j < 4; j++) b.rect(l + w * (0.12 + 0.2 * ((j * 7 + n * 3) % 4)), y(0.32 + 0.11 * j), w * 0.24, Math.max(1, k * 0.022), "#5a2018a0");
}

/** One bay of its ceiling, from its beam back to the next, and the lamp in it. */
function bay(b: Brush, n: number, dead: boolean): void {
  const k = row(n), off = row(n + 1), under = row(n + THICK / STEP);
  b.shape("#2a3f3c", at(LEFT, UP, k), at(RIGHT, UP, k), at(RIGHT, UP, off), at(LEFT, UP, off));
  const [lx, ly] = at(LANE, UP, (k + off) / 2);
  b.glow(lx, ly, 3.4 * k, 0.5 * k, dead ? `${light}10` : `${light}80`);
  // The lamp: a tube in its tray, along the lane.
  const [near, far] = [row(n + 0.24), row(n + 0.72)], tray = (w: number, Y: number, color: string): void => b.shape(color, at(LANE - w, Y, near), at(LANE + w, Y, near), at(LANE + w, Y, far), at(LANE - w, Y, far));
  tray(0.3, UP + 0.1, "#16221f");
  tray(0.17, UP + 0.13, dead ? "#4a5f59" : "#fafff4");
  // The beam: its under side has the light, its face to us none.
  b.shape("#4e6a63", at(LEFT, UP + BEAM, k), at(RIGHT, UP + BEAM, k), at(RIGHT, UP + BEAM, under), at(LEFT, UP + BEAM, under));
  const [x0, y0] = at(LEFT, UP, k), [x1, y1] = at(RIGHT, UP + BEAM, k);
  b.rect(x0, y0, x1 - x0, y1 - y0, b.shade(y0, y1, "#1b2a28", "#2b3f3b"));
  b.rect(x0, y1 - Math.max(1, 0.03 * k), x1 - x0, Math.max(1, 0.03 * k), "#6d8a81");
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.garage), END = row(ROWS);
  b.rect(-1920, 0, 3840, 1080, "#1a2927");
  // Its floor, as the rest of it goes on from here in `floor`, its two walls, and its far end, with the way out in it.
  b.rect(-1920, VP.y, 3840, FLOOR - VP.y + 4, b.shade(VP.y, FLOOR, "#5f7d74", "#2f4541"));
  b.shape(b.across(-1920, at(LEFT, 0, END)[0], "#1c2b29", "#4a645d"), at(LEFT, UP, 700), at(LEFT, UP, END), at(LEFT, 1, END), at(LEFT, 1, 700));
  b.shape(b.across(at(RIGHT, 0, END)[0], 1920, "#4a645d", "#1c2b29"), at(RIGHT, UP, END), at(RIGHT, UP, 700), at(RIGHT, 1, 700), at(RIGHT, 1, END));
  const [ex, ey] = at(LEFT, UP, END), [fx, fy] = at(RIGHT, 1, END);
  b.rect(ex, ey, fx - ex, fy - ey, b.shade(ey, fy, "#54716a", "#7c9b90"));
  const [wx, wy] = at(-2.9, -1.1, END), [vx] = at(2.9, 0, END);
  b.rect(wx, wy, vx - wx, fy - wy, b.shade(wy, fy, "#a9c9bc", "#7f9f93"));
  // The lane's two lines and its bays', on the far piece of the floor.
  for (const X of [LANE - EDGE, LANE + EDGE]) b.shape("#c9dccf", at(X - 0.06, 1, END), at(X + 0.06, 1, END), at(X + 0.06, 1, 72), at(X - 0.06, 1, 72));
  // Pipes along its left wall.
  for (const [Y, w, c] of [[-1.25, 0.07, "#6b8780"], [-1.05, 0.04, "#8a4a3a"]] as const) b.shape(c, at(LEFT + 0.1, Y - w, 600), at(LEFT + 0.1, Y - w, END), at(LEFT + 0.1, Y + w, END), at(LEFT + 0.1, Y + w, 600));
  for (let n = ROWS - 1; n >= -1; n--) {
    bay(b, n, n === 4);
    for (const side of [-1, 1] as const) pillar(b, side, n);
  }
  // One red pipe under the beams, all the way.
  b.shape(b.shade(0, VP.y, "#5a261e", "#8a4636"), at(-1.3, UP + BEAM + 0.02, 640), at(-1.22, UP + BEAM + 0.02, 640), at(-1.22, UP + BEAM + 0.02, END), at(-1.3, UP + BEAM + 0.02, END));
  dusk(pen, "6 15 14", [{ x: VP.x - 120, y: VP.y - 40, w: 620, h: 250 }, { x: 120, y: 330, w: 520, h: 300, full: 0.75 }], { top: 0.42, low: 0.24, side: 0.2, most: 0.84 });
  b.glow(VP.x, VP.y - 20, 520, 190, `${light}30`);
}

/** The car, from its side, `CAR.w` by `CAR.h`, its nose to the left. Asked for so: nothing here has a face, and a car's front is one. */
const CAR = { x: 1176, foot: 776, w: 640, h: 236 } as const, NOSE = 90, GROUND = 226;
function car(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.garage), ink = "#0a1210", paint = (top: number, low: number): CanvasGradient => b.shade(top, low, "#c9cfb4", "#8f9a86", "#4c5a52");
  const wheel = (x: number): void => {
    b.oval(x, -38, 39, 39, ink); b.oval(x, -38, 25, 25, "#97a59a"); b.oval(x, -38, 20, 20, "#3f4d47");
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU + 0.3; b.stroke("#97a59a", 5, [x, -38], [x + 20 * Math.cos(a), -38 + 20 * Math.sin(a)]); }
    b.oval(x, -38, 6, 6, "#d0dace");
  };
  pen.save();
  pen.translate(NOSE, GROUND);
  b.oval(270, -2, 262, 9, "#050a09c0");
  // Its body, and the dark under its arches.
  b.form(paint(-200, -30), "M12 -60C8 -92 18 -108 58 -116L166 -131C198 -174 230 -196 276 -199L390 -199C440 -197 470 -166 494 -132C522 -126 536 -112 536 -84L534 -46C534 -34 526 -28 512 -28L28 -28C14 -28 12 -42 12 -60Z", 0, 0, 1, [ink, 9]);
  for (const x of [110, 434]) { pen.fillStyle = ink; pen.beginPath(); pen.arc(x, -38, 47, Math.PI, TAU); pen.fill(); b.rect(x - 47, -39, 94, 14, ink); }
  // Its two windows, and through them the light in its roof.
  const lit = b.shade(-190, -130, "#fff0c0", "#e8a85a");
  b.form(lit, "M306 -187L388 -187C426 -185 448 -162 464 -132L306 -132Z", 0, 0, 1, [ink, 5]);
  b.form("#a8642e", "M330 -132L334 -148C336 -152 340 -153 346 -153L434 -149C442 -148 446 -144 448 -132Z", 0, 0, 1);
  // Where its door was: all of the inside, the seat drawn back, the wheel, the belt still out over the sill.
  b.form(lit, "M184 -132C208 -170 236 -186 272 -187L294 -187L294 -46L184 -46Z", 0, 0, 1, [ink, 6]);
  b.rect(187, -132, 104, 84, b.shade(-132, -48, "#e8a85a", "#8a4a24"));
  b.rect(214, -66, 70, 18, "#4a2614"); b.form(b.across(212, 292, "#c98444", "#8a5024"), "M212 -84C212 -92 218 -94 226 -94L286 -90L286 -66L214 -66Z", 0, 0, 1);
  b.form(b.across(252, 294, "#c98444", "#7a4420"), "M252 -90L266 -148C268 -154 272 -156 278 -156L294 -156L294 -72L256 -72Z", 0, 0, 1);
  for (const x of [276, 287]) b.stroke("#4a2614", 3, [x, -156], [x + 1, -164]);
  b.round(268, -178, 27, 15, 5, "#a8642e");
  // His phone, still up in its holder, and on.
  b.stroke(ink, 4, [200, -122], [198, -134]); b.shape(ink, [187, -158], [205, -161], [209, -135], [191, -132]); b.shape("#dff6ff", [190, -155], [203, -157], [206, -138], [193, -136]);
  b.stroke(ink, 6, [206, -138], [220, -98]); b.stroke(ink, 5, [190, -112], [213, -118]);
  b.stroke("#2a1610", 5, [290, -150], [284, -96], [262, -52], [246, -30], [252, -12]); b.rect(246, -16, 12, 9, "#d8d0b0");
  b.rect(184, -50, 112, 8, "#c9cfb4");
  b.stroke(ink, 3, [300, -186], [300, -44]); b.rect(312, -112, 22, 6, ink); b.stroke("#e8ecd2", 3, [60, -112], [164, -127]); b.stroke("#e8ecd2", 3, [276, -196], [390, -196]);
  b.rect(16, -52, 506, 5, "#2e3a35"); b.round(500, -112, 34, 18, 6, "#a8382a"); b.round(10, -104, 26, 20, 8, "#fff6d0");
  wheel(110); wheel(434);
  // The door, open toward us: its free side nearer, so taller.
  b.shape(ink, [188, -140], [92, -156], [86, -20], [188, -40]);
  b.shape(b.shade(-150, -26, "#8f9a86", "#4c5a52"), [184, -135], [97, -149], [91, -27], [184, -44]);
  b.shape("#d89a58", [184, -128], [160, -132], [158, -52], [184, -48]);
  b.stroke(ink, 9, [184, -136], [126, -205], [96, -206], [96, -150]); b.shape("#9ec4b450", [180, -136], [124, -200], [100, -201], [100, -149]);
  b.round(104, -128, 26, 7, 3, ink);
  pen.restore();
}

export const garage: Room = {
  // From the beam over the lane, clear of where it stands far off.
  name: [560, 236],
  wall,
  tints: { slab: "#7f9a90", dark: "#0a1413", lamp: light, white: "#dcebe0", warm: signal },
  // The same floor: under `VP` as the wall has it, its lines, its bays and the lamps' light on it. The feet of what stands on the
  // wall's px go on down in the wall's own colours.
  floor: `vec3 foot(float x){ return texture2D(reflection, vec2(.5 + x/3840., 1. - 703./1080.)).rgb; }
  float bell(float x){ return exp(-x*x); }
  vec3 ground(vec2 pos, float near, float grit){
    float away = 5. - pos.y; vec2 px = vec2(pos.x*1080./away, 540. + 1814.4/away);
    float k = px.y - ${VP.y}., X = (px.x - ${VP.x}.)/k, n = (${NEAR}./k - 1.)/${STEP}, fx = fwidth(X), fn = fwidth(n);
    float bay = abs(n - floor(n + .5)), left = step(X, ${(LANE - EDGE).toFixed(2)}), right = step(3.9, X);
    float pool = bell((X - ${LANE.toFixed(1)})/2.1)*(.3 + .7*bell((.5 - bay)/.24));
    vec3 color = slab*(.035 + .012*sin(X*2.3 + sin(n*3.1))*sin(n*2.7));
    color += slab*lamp*.27*pool;
    color *= 1. - .45*(1. - smoothstep(.0, .012 + fn, bay))*(1. - left)*(1. - right);
    float lines = (1. - smoothstep(.05, .05 + fx, abs(abs(X - ${LANE.toFixed(1)}) - ${EDGE.toFixed(1)}))) + (left + right)*(1. - smoothstep(.012, .012 + fn, bay));
    // An arrow in the lane, every other bay: this way.
    float back = fract(n*.5 + .25)*2. - .5, wide = back > .55 ? .1 : 1.2*(back - .2);
    lines += .8*step(.2, back)*step(back, .86)*(1. - smoothstep(wide, wide + fx, abs(X - ${LANE.toFixed(1)})));
    color = mix(color, white*(.1 + .34*pool), min(lines, 1.)*.8);
    // The car's lamp before it over the lane, and the light out of its door.
    float ahead = (${CAR.x - CAR.w / 2 + 96}. - px.x)/420., low = (px.y - ${CAR.foot - 4}.)/(12. + 46.*max(ahead, 0.));
    color += warm*.26*smoothstep(0., .06, ahead)*exp(-1.5*ahead)*bell(low);
    color += warm*.2*bell((px.x - ${CAR.x - 20}.)/130.)*bell((px.y - ${CAR.foot + 16}.)/26.);
    float under = (px.x - ${CAR.x + 40}.)/250.;
    color *= 1. - .75*bell(under*under)*bell((px.y - ${CAR.foot}.)/9.);
    // Its left wall and its pillars, down to where they stand.
    color = mix(color, foot(px.x)*(1. - .3*smoothstep(${FLOOR}., 860., px.y)), smoothstep(0., fx, ${LEFT.toFixed(1)} - X));
    for (int i = 10; i >= -1; i--) {
      float at = ${NEAR}./(1. + ${STEP}*float(i)), off = ${NEAR}./(1. + ${STEP}*float(i) + ${THICK});
      for (int s = 0; s < 2; s++) {
        float inner = s == 0 ? ${PILLARS.left.toFixed(1)} : ${PILLARS.right.toFixed(1)}, dir = s == 0 ? -1. : 1.;
        float a = ${VP.x}. + (inner + dir*${PILLARS.wide})*at, b = ${VP.x}. + inner*off, stands = min(at, (px.x - ${VP.x}.)/inner);
        float in_it = step(min(a,b), px.x)*step(px.x, max(a,b));
        color *= 1. - .5*in_it*exp(-max(k - stands, 0.)/(.09*at))*step(stands, k);
        color = mix(color, foot(px.x)*(1. - .35*(k - 60.)/at), in_it*(1. - smoothstep(stands - 1.5, stands, k)));
      }
    }
    return color * (.95+.1*grit) * (1. - .55*smoothstep(-.4,2.,pos.y));
  }`,
  moves: [
    // Its battery is going: the light in it sinks, and comes back.
    { w: CAR.w, h: CAR.h, at: [CAR.x, CAR.foot], hold: [CAR.w / 2, GROUND], foot: CAR.foot, fine: 1.6, paint: car },
    { w: 420, h: 250, at: [CAR.x - 6, CAR.foot - 110], foot: CAR.foot, color: signal, lit: true, does: shines({ seen: 0.3, by: 0.03, every: 5.2, dips: 11 }) },
    // Its front lamp, along the lane.
    { w: 900, h: 110, at: [CAR.x - CAR.w / 2 - 40, CAR.foot - 84], foot: CAR.foot, color: "#ffe9b8", lit: true, does: shines({ seen: 0.26, by: 0.02, every: 5.2, dips: 11 }) },
  ] satisfies readonly Part[],
};
