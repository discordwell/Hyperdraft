import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";

// The laundry (2026-12-23): two rows of dryers from wall to wall, and one of them lit and going round with a moth in it.
// "Every dryer in the laundry is still going round, and moths are coming out of all of them."

const { deep, steel, light, signal } = ROOM_INKS.laundry;
const TAU = Math.PI * 2;

/** The dryers: how far apart, their two rows' middles, and how wide a door is from its middle. */
const EVERY = 364, ROWS = [246, 572] as const, DOOR = 138;
/** The one that is on: its door's middle. Nothing of the fight stands before it. */
const ON = { x: -455, y: ROWS[0] } as const;

const round = (pen: Pen, x: number, y: number, r: number, fill: string | CanvasGradient): void => { pen.fillStyle = fill; pen.beginPath(); pen.arc(x, y, r, 0, TAU); pen.fill(); };
/** Light on a round thing, from up and left of its middle. */
function ball(pen: Pen, x: number, y: number, r: number, ...colors: readonly string[]): CanvasGradient {
  const g = pen.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.05, x, y, r);
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
  return g;
}

/** A sock, a shirt's arm, a towel: something soft in a drum, `a` round from its top. */
function washing(pen: Pen, a: number, far: number, size: number, color: string, dark: string): void {
  pen.save();
  pen.rotate(a);
  pen.translate(0, far);
  pen.fillStyle = dark;
  pen.beginPath();
  pen.ellipse(3, 5, size, size * 0.62, 0.2, 0, TAU);
  pen.fill();
  pen.fillStyle = color;
  pen.beginPath();
  pen.moveTo(-size, 4);
  pen.bezierCurveTo(-size * 0.9, -size * 0.8, -size * 0.1, -size * 0.7, size * 0.2, -size * 0.42);
  pen.bezierCurveTo(size * 0.7, -size * 0.9, size * 1.25, -size * 0.1, size * 0.8, size * 0.28);
  pen.bezierCurveTo(size * 0.3, size * 0.75, -size * 0.6, size * 0.7, -size, 4);
  pen.fill();
  pen.restore();
}

/** What goes round in the one that is on, about its middle, `r` wide: the washing, and a moth dark against the light. */
function drum(pen: Pen, r: number): void {
  const fire = pen.createRadialGradient(0, 0, r * 0.08, 0, 0, r);
  for (const [at, c] of [[0, "#fff0b8"], [0.38, "#ffc65e"], [0.74, "#e9842f"], [1, "#8d3f1c"]] as const) fire.addColorStop(at, c);
  round(pen, 0, 0, r, fire);
  pen.fillStyle = "#7d3516aa";
  for (let k = 0; k < 24; k++) for (const far of [0.93, 0.83]) { const a = (k + (far < 0.9 ? 0.5 : 0)) * TAU / 24; pen.beginPath(); pen.arc(Math.cos(a) * r * far, Math.sin(a) * r * far, r * 0.026, 0, TAU); pen.fill(); }
  const k = r / 110;
  washing(pen, 0.5, 66 * k, 36 * k, "#f7f3df", "#7c451f");
  washing(pen, -0.5, 70 * k, 33 * k, "#4d8f86", "#5a2f18");
  washing(pen, 1.5, 72 * k, 28 * k, "#c9543a", "#5a2010");
  washing(pen, 3.9, 76 * k, 25 * k, "#f7f3df", "#8a4c22");
  // The moth: four wings and a body, as it stands in the fight.
  pen.save();
  pen.translate(-6 * k, -30 * k);
  pen.rotate(-0.35);
  pen.fillStyle = "#4a1f10";
  for (const side of [-1, 1]) {
    pen.beginPath();
    pen.moveTo(0, 6 * k);
    pen.bezierCurveTo(side * 10 * k, -44 * k, side * 48 * k, -52 * k, side * 47 * k, -20 * k);
    pen.bezierCurveTo(side * 46 * k, 0, side * 22 * k, 10 * k, 0, 8 * k);
    pen.fill();
    pen.beginPath();
    pen.ellipse(side * 23 * k, 18 * k, 21 * k, 13 * k, side * 0.45, 0, TAU);
    pen.fill();
  }
  pen.beginPath();
  pen.ellipse(0, 7 * k, 8 * k, 25 * k, 0, 0, TAU);
  pen.fill();
  pen.restore();
}

/** One dryer about its door's middle. `on`: its light is on. */
function dryer(pen: Pen, x: number, y: number, on: boolean, tone: number): void {
  const b = brush(pen, ROOM_INKS.laundry), w = EVERY - 12, top = y - 168, h = 316;
  b.round(x - w / 2 - 3, top - 2, w + 6, h + 8, 20, "#0b211f");
  b.round(x - w / 2, top, w, h, 18, b.shade(top, top + h, "#c4e6cd", "#8fc3ab", "#5e9a87", "#3f7468"));
  b.round(x - w / 2 + 5, top + 4, w - 10, 7, 4, "#f3fff0b0");
  pen.fillStyle = `rgb(10 40 38 / ${tone})`;
  pen.beginPath();
  pen.roundRect(x - w / 2, top, w, h, 18);
  pen.fill();
  // Its strip of knobs: a lamp, a dial, the slot for a coin.
  round(pen, x - 140, top + 34, 9, on ? signal : "#2f5a50");
  if (on) b.glow(x - 140, top + 34, 46, 46, `${signal}cc`);
  round(pen, x + 138, top + 36, 17, "#24473f");
  round(pen, x + 136, top + 33, 15, ball(pen, x + 136, top + 33, 15, "#fbfff4", "#b9cdbf", "#5c776c"));
  b.stroke("#24473f", 4, [x + 136, top + 33], [x + (on ? 145 : 136), top + (on ? 25 : 21)]);
  b.round(x - 118, top + 28, 34, 9, 4, "#24473f");
  // The door: its shadow, a chrome ring, the rubber, the glass.
  round(pen, x + 7, y + 13, DOOR + 7, "#0f2f2a80");
  round(pen, x, y, DOOR, ball(pen, x, y, DOOR, "#ffffff", "#dbe9e2", "#8ba59d", "#3c5a53"));
  round(pen, x, y, DOOR - 15, "#dfeee6");
  round(pen, x, y, DOOR - 18, ball(pen, x + 20, y + 40, DOOR, "#7f9c92", "#4e6b63", "#2a453f"));
  round(pen, x, y, DOOR - 27, "#0a1b1b");
  b.round(x + DOOR - 24, y - 26, 30, 52, 10, b.across(x + DOOR - 24, x + DOOR + 6, "#f6fff8", "#7e988f"));
  if (on) return;
  const g = pen.createRadialGradient(x, y + 40, 10, x, y, DOOR - 27);
  g.addColorStop(0, "#29514d");
  g.addColorStop(1, "#0a1b1b");
  round(pen, x, y, DOOR - 29, g);
}

/** The glass of a door before what is in it: a bright bow up on the left, a faint one down on the right. */
function glass(pen: Pen, x: number, y: number, r: number): void {
  pen.lineCap = "round";
  for (const [far, from, to, width, color] of [[0.82, 3.5, 4.5, 11, "#ffffff8c"], [0.82, 4.68, 4.84, 11, "#ffffff70"], [0.86, 0.5, 1.2, 6, "#d6fff02e"]] as const) {
    pen.beginPath();
    pen.arc(x, y, r * far, from, to);
    pen.strokeStyle = color;
    pen.lineWidth = width;
    pen.stroke();
  }
}

/** A sheet over the line from `left`, its foot in soft folds. */
function sheet(pen: Pen, left: number, top: number, w: number, h: number, warm: number): void {
  const b = brush(pen, ROOM_INKS.laundry), folds = Math.round(w / 74), step = w / folds;
  const foot = (x: number): number => top + h + 10 * Math.sin((x - left) / step * Math.PI + warm * 5);
  const cloth = new Path2D(`M${left} ${top}${Array.from({ length: folds * 2 + 1 }, (_, k) => { const x = left + k * step / 2; return `L${x} ${foot(x)}`; }).join("")}L${left + w} ${top - 4}Z`);
  pen.fillStyle = "#0a252166";
  pen.save();
  pen.translate(20, 16);
  pen.fill(cloth);
  pen.restore();
  b.within(cloth, () => {
    b.rect(left, top - 12, w, h + 40, b.shade(top, top + h, "#ffffff", "#eef4e4", "#c3d8cb"));
    for (let k = 0; k < folds; k++) {
      const x = left + k * step;
      b.rect(x, top - 12, step, h + 40, b.across(x, x + step, "#4e8a7d00", "#4e8a7d3d", "#ffffff40", "#4e8a7d1c"));
    }
    b.rect(left, top + h - 34, w, 5, "#7fb3a566");
  });
  for (const x of [left + 26, left + w / 2, left + w - 26]) b.round(x - 5, top - 20, 11, 38, 4, b.across(x - 5, x + 6, "#f0c68a", "#a66d35"));
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.laundry), random = randomSource(41);
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#1c423d", steel, deep));
  for (let k = -6; k <= 6; k++) for (const [row, y] of ROWS.entries()) {
    const x = ON.x + (k + 1) * EVERY - EVERY, on = x === ON.x && y === ON.y;
    dryer(pen, x, y, on, on ? 0 : 0.06 + 0.12 * random() + row * 0.2);
    if (on) continue;
    pen.save();
    pen.translate(x, y);
    pen.beginPath();
    pen.arc(0, 0, DOOR - 29, 0, TAU);
    pen.clip();
    for (let n = 0; n < 3; n++) washing(pen, (random() - 0.5) * 1.5, 62 + random() * 14, 34 + random() * 12, ["#7fa79b", "#58857c", "#8d9a7e", "#4c6f72"][Math.floor(random() * 4)]!, "#0d2624");
    pen.restore();
    glass(pen, x, y, DOOR - 27);
  }
  // The one that is on, and what its light does to those beside it.
  pen.save();
  pen.translate(ON.x, ON.y);
  drum(pen, DOOR - 27);
  pen.restore();
  glass(pen, ON.x, ON.y, DOOR - 27);
  b.glow(ON.x, ON.y, 560, 430, "#ff9a3c5c");
  b.glow(ON.x, ON.y, 230, 230, "#ffb95a66");
  // A fat pipe along the top takes the steam away, and the line with the sheets hangs under it.
  b.rect(-1920, 0, 3840, 60, b.shade(0, 60, "#0d2926", "#123530"));
  b.rect(-1920, 12, 3840, 42, b.shade(12, 54, "#e4f4ea", "#93b5a9", "#48695f", "#274840"));
  for (let x = -1900; x < 1920; x += 46) b.rect(x, 12, 5, 42, "#1b3a3466");
  pen.strokeStyle = "#e9e3c6";
  pen.lineWidth = 5;
  pen.beginPath();
  pen.moveTo(-1920, 74);
  pen.quadraticCurveTo(-1400, 120, -900, 70);
  pen.moveTo(330, 70);
  pen.quadraticCurveTo(1000, 124, 1920, 76);
  pen.stroke();
  sheet(pen, -1500, 100, 300, 250, 0.2);
  sheet(pen, 560, 92, 330, 262, 0.6);
  sheet(pen, 930, 102, 250, 208, 0.1);
  sheet(pen, 1420, 98, 330, 270, 0.8);
  // Lit from above; what stands before it stands before the dark.
  b.glow(-200, 40, 1700, 330, `${light}2e`);
  b.rect(-1920, 330, 3840, 390, b.shade(330, FLOOR, `${deep}00`, `${deep}a8`, `${deep}d8`));
  for (const side of [-1, 1]) b.rect(side < 0 ? -1920 : 1220, 0, 700, 1080, side < 0 ? b.across(-1920, -1220, `${deep}d0`, `${deep}00`) : b.across(1220, 1920, `${deep}00`, `${deep}d0`));
}

export const laundry: Room = {
  wall,
  tints: { dark: "#0c2723", pale: "#2f6157", lamp: "#ffa64a" },
  // Lino in squares, still wet: the row of doors stands in it upside down.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = vec2(pos.x, pos.y) / vec2(1.05,.86);
    vec2 f = fwidth(at) * 1.2 + .001, w = abs(fract(at * .5) * 2. - 1.) - .5;
    vec2 s = clamp(w / f, -1., 1.);
    vec3 color = mix(dark, pale, .5 + .5 * s.x * s.y) * (.42 + .5 * near);
    color += shine(pos, vec2(.003,.022)) * (.2 + .26 * near);
    float over = length(vec2(pos.x + 4.2, (pos.y + 4.4) * 1.5));
    color += lamp * .16 * exp(-over * over * .12);
    return color * (.93 + .14 * grit) * (1. - .55 * smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const r = DOOR - 27, box = { x: ON.x - r, y: ON.y - r, w: 2 * r, h: 2 * r };
    const turning = patch(box, 1, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(256, 256, (pen) => { pen.translate(128, 128); drum(pen, 126); }) }));
    patch(box, 2, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(256, 256, (pen) => { pen.translate(128, 128); glass(pen, 0, 0, 126); }) }));
    const warm = patch({ x: ON.x - 430, y: ON.y - 330, w: 860, h: 660 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    const steam = [[-760, 0], [-60, 0.37], [250, 0.7]].map(([x, late]) => ({ x: x!, late: late!, mesh: patch({ x: x! - 190, y: 60, w: 380, h: 260 }, 4, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false })) }));
    return (time) => {
      turning.rotation.z = -time * 0.9;
      warm.material.opacity = 0.16 + 0.05 * Math.sin(time * 2.1);
      for (const { x, late, mesh } of steam) {
        const u = (time / 11 + late + 0.3) % 1;
        mesh.position.set((x + 60 * Math.sin(u * 5 + late * 9)) / 100, (540 - 330 + 260 * u) / 100, mesh.position.z);
        mesh.scale.set(2.2 + 2.6 * u, 1.5 + 1.5 * u, 1);
        mesh.material.opacity = 0.2 * Math.sin(Math.PI * u);
      }
    };
  },
};
