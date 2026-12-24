import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk, placed } from "./strokes.ts";

// The Goods Lift (2026-12-23): its car hangs between two floors with the light on, and only goes up while enough of them push.
// They have: the plate under it is black with their hands, and somebody has propped it with what he had.

const { deep, light, signal } = ROOM_INKS.goods_lift;

/** The opening in the wall, and the car's floor in it, at about half. */
const DOOR = { x0: 22, x1: 722, top: 64 } as const, CAR = 330, MID = (DOOR.x0 + DOOR.x1) / 2;
/** Its lamp hangs on a flex. */
const LAMP = { x: MID + 20, y: 96, long: 62 } as const;

function concrete(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#7e7c78", "#8e8a84", "#5e5a58"));
  for (let x = -1920; x < 1920; x += 240) { b.rect(x, 0, 5, FLOOR, "#3c383a90"); b.rect(x + 5, 0, 3, FLOOR, "#c8c2b840"); for (const y of [90, 330, 570]) for (const dx of [40, 196]) b.oval(x + dx, y, 7, 7, "#3c383a90"); }
  for (const y of [210, 450]) b.rect(-1920, y, 3840, 4, "#3c383a70");
  for (let k = 0; k < 26; k++) { const x = -1900 + random() * 3800, y = random() * 200; b.shape("#3c383a28", [x, y], [x + 16 + random() * 26, y], [x + 12, y + 120 + random() * 300]); }
  // What has scraped along it for years, at one height.
  for (let k = 0; k < 60; k++) b.rect(-1900 + random() * 3800, 480 + random() * 70, 40 + random() * 150, 4, random() > 0.5 ? "#c9803a60" : "#2c282a60");
}
/** A hand's print: a palm and four fingers and a thumb, `a` turned. */
function print(pen: Pen, x: number, y: number, a: number, size: number): void {
  placed(pen, x, y, a, size, () => {
    pen.beginPath();
    pen.ellipse(0, 0, 12, 13, 0, 0, TAU);
    for (const [dx, dy, r, l] of [[-10, -18, 3.6, 9], [-3.4, -22, 3.8, 11], [3.8, -21, 3.7, 10], [10.6, -16, 3.3, 8]] as const) { pen.moveTo(dx + r, dy); pen.ellipse(dx, dy, r, l, dx * 0.03, 0, TAU); }
    pen.moveTo(18, 2); pen.ellipse(15, -1, 3.6, 8, 0.9, 0, TAU);
    pen.fill();
  });
}

/** The shaft under the car: its rails, the lead that hangs down in it, the props. */
function shaft(b: Brush, pen: Pen): void {
  const { x0, x1, top } = DOOR;
  b.rect(x0, top, x1 - x0, FLOOR - top, "#0a0809");
  b.rect(x0, CAR, x1 - x0, FLOOR - CAR, b.shade(CAR, FLOOR, "#141011", "#2a2322"));
  for (const x of [x0 + 74, x1 - 92]) { b.rect(x, CAR, 18, FLOOR - CAR, "#3c3431"); b.rect(x + 4, CAR, 4, FLOOR - CAR, "#8c7c70"); }
  for (let y = CAR + 70; y < FLOOR; y += 88) b.rect(x0, y, x1 - x0, 7, "#241d1c");
  for (const [c, w] of [["#050404", 13], ["#5c5048", 6]] as const) { pen.strokeStyle = c; pen.lineWidth = w; pen.lineCap = "round"; pen.beginPath(); pen.moveTo(MID - 60, CAR + 30); pen.bezierCurveTo(MID - 90, 560, MID + 40, 640, MID + 10, FLOOR); pen.stroke(); }
  // A broom, a crowbar, a chair's leg and a mop: all of them bent a little.
  for (const [x, foot, c, w] of [[x0 + 150, x0 + 116, "#c89454", 15], [MID + 70, MID + 112, "#7a8690", 12], [x1 - 150, x1 - 116, "#b87a44", 17]] as const) {
    for (const [ink, more] of [["#050404", 8], [c, 0]] as const) { pen.strokeStyle = ink; pen.lineWidth = w + more; pen.beginPath(); pen.moveTo(x, CAR + 40); pen.quadraticCurveTo((x + foot) / 2 + (foot > x ? 26 : -26), 540, foot, FLOOR - 6); pen.stroke(); }
  }
}
/** The car: slats behind, a floor on girders, and the plate under it that everybody pushes on. */
function car(b: Brush, pen: Pen, random: () => number): void {
  const { x0, x1, top } = DOOR, l = x0 + 22, r = x1 - 22;
  b.rect(l, top, r - l, CAR - top, b.shade(top, CAR, "#ffd890", "#f8b45c", "#d8843c"));
  for (let x = l; x < r; x += 47) { b.rect(x, top, 5, CAR - top, "#7a401c90"); b.rect(x + 5, top, 3, CAR - top, "#fff0c070"); }
  b.shape("#7a401c70", [l, top], [l + 66, top], [l + 66, CAR - 34], [l, CAR]); b.shape("#7a401c70", [r, top], [r - 66, top], [r - 66, CAR - 34], [r, CAR]);
  b.shape(b.shade(CAR - 36, CAR, "#a8622c", "#c87c3a"), [l + 66, CAR - 34], [r - 66, CAR - 34], [r, CAR], [l, CAR]);
  // A sack truck, with one crate on it that has been waiting.
  b.round(r - 236, CAR - 132, 118, 118, 5, "#4a2410"); b.round(r - 231, CAR - 127, 108, 108, 4, b.shade(CAR - 127, CAR - 20, "#e8a860", "#b06c34"));
  for (const dy of [30, 62]) b.rect(r - 231, CAR - 127 + dy, 108, 5, "#6a3818"); b.stroke("#6a3818", 8, [r - 224, CAR - 24], [r - 128, CAR - 122]);
  b.stroke("#3a1c0c", 10, [r - 108, CAR - 190], [r - 104, CAR - 14], [r - 238, CAR - 8]); b.oval(r - 116, CAR - 14, 17, 17, "#3a1c0c"); b.oval(r - 116, CAR - 14, 7, 7, "#e8a860");
  b.rect(l - 8, CAR, r - l + 16, 13, b.shade(CAR, CAR + 13, "#ffe8b0", "#a07448"));
  b.rect(l - 8, CAR + 13, r - l + 16, 66, "#0a0809");
  b.rect(l - 4, CAR + 13, r - l + 8, 60, b.shade(CAR + 13, CAR + 73, "#b8a894", "#8a7a6a"));
  for (const x of [l + 4, r - 16]) b.oval(x + 6, CAR + 26, 5, 5, "#3a302a");
  pen.fillStyle = "#1c1412c0";
  for (let k = 0; k < 21; k++) print(pen, l + 26 + k * 30.4 + random() * 8, CAR + 48 + random() * 12, (random() - 0.5) * 0.7, 0.72 + random() * 0.5);
}
/** The frame, its folding gate pushed to one side, the arch over it whose hand stands between two floors. */
function frame(b: Brush, pen: Pen): void {
  const { x0, x1, top } = DOOR;
  for (const [x, w] of [[x0 - 40, 40], [x1, 40]] as const) { b.rect(x - 5, top - 40, w + 10, FLOOR - top + 40, "#141012"); b.rect(x, top - 36, w, FLOOR - top + 36, b.across(x, x + w, "#d8d0c4", "#8c847a")); for (let y = top; y < FLOOR; y += 64) b.shape("#2a2424c0", [x, y], [x + w, y - 34], [x + w, y - 4], [x, y + 30]); }
  b.rect(x0 - 45, top - 46, x1 - x0 + 90, 50, "#141012"); b.rect(x0 - 40, top - 42, x1 - x0 + 80, 42, b.shade(top - 42, top, "#e0d8cc", "#7c746a"));
  pen.strokeStyle = "#141012"; pen.lineWidth = 8;
  for (const [ink, w] of [["#0c090a", 11], ["#a0968a", 5]] as const) {
    pen.strokeStyle = ink; pen.lineWidth = w; pen.beginPath();
    for (let y = top + 10; y < FLOOR - 30; y += 74) for (let k = 0; k < 3; k++) { const x = x0 + 4 + k * 22; pen.moveTo(x, y); pen.lineTo(x + 22, y + 74); pen.moveTo(x + 22, y); pen.lineTo(x, y + 74); }
    pen.stroke();
  }
  b.rect(x0 + 70, top, 9, FLOOR - top, "#a0968a");
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.goods_lift), random = randomSource(137);
  concrete(b, pen, random);
  shaft(b, pen);
  // Pallets, stood away on both sides, and nobody comes for them.
  for (const [x, n] of [[-1240, 4], [-560, 3], [1180, 5], [1620, 3]] as const) for (let k = 0; k < n; k++) { const y = FLOOR - 40 - k * 44; b.rect(x - 130 + k * 6, y, 260, 12, "#6a4c34"); b.rect(x - 130 + k * 6, y + 28, 260, 10, "#4e3626"); for (const dx of [-124, -14, 98]) b.rect(x + dx + k * 6, y + 12, 28, 16, "#3a281c"); }
  dusk(pen, "18 13 15", { x: MID, y: 190, w: 470, h: 250 }, { top: 0.48, low: 0.4, side: 0.14, most: 0.88 });
  b.glow(MID, 250, 560, 300, `${signal}38`);
  car(b, pen, random);
  b.within(new Path2D(`M-1920 0H1920V${FLOOR}H-1920Z`), () => frame(b, pen));
  // Its light comes down past the car's edge into the shaft, and out on the frame.
  b.form(b.shade(CAR + 79, FLOOR, "#0a080900", "#0a0809a0"), `M${DOOR.x0} ${CAR + 79}H${DOOR.x1}V${FLOOR}H${DOOR.x0}Z`, 0, 0, 1);
  b.rect(-1920, 620, 3840, 88, b.shade(620, FLOOR, `${deep}00`, `${deep}90`));
}

export const goods_lift: Room = {
  wall,
  tints: { stone: "#86807a", gap: "#120e10", lamp: light, paint: "#e0a83a" },
  // Poured floor, a worn line painted round where the lift comes down, tracks of trucks.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float slab = min(line(fract(pos.x*.125)-.5,.002) + line(fract(pos.y*.2+.3)-.5,.004), 1.);
    vec3 color = mix(stone*(.86+.2*grit), gap, .8*slab) * (.07 + .13*near);
    float side = min(abs(pos.x - ${((DOOR.x0 - 60) / 100).toFixed(2)}), abs(pos.x - ${((DOOR.x1 + 60) / 100).toFixed(2)})), down = pos.y + 6.;
    float worn = smoothstep(.35,.6, .5+.5*sin(pos.x*3.7+pos.y*5.1)*sin(pos.y*2.3) + .25*grit);
    color = mix(color, paint * (.07+.13*near), .7*worn*(1.-smoothstep(.07,.1,side))*(1.-smoothstep(2.1,2.2,down)));
    color *= 1. - .3*(1.-smoothstep(.05,.14,abs(abs(pos.x - ${(MID / 100).toFixed(2)} - .3*down) - .7)));
    color += lamp * .09 * exp(-pow((pos.x - ${(MID / 100).toFixed(2)})*.26,2.)) * exp(-.5*down);
    color += shine(pos, vec2(.01,.04)) * .08;
    return color * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const bulb = patch({ x: LAMP.x - 34, y: LAMP.y - 40, w: 68, h: 130 }, 1, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(68, 130, (pen) => { const b = brush(pen, ROOM_INKS.goods_lift); b.stroke("#3a1c0c", 5, [34, 0], [34, 70]); b.form("#5a3014", "M-13 -16H13L30 14H-30Z", 34, 78, 1, ["#2a1208", 4]); b.oval(34, 96, 13, 14, "#fffbe0"); }) }));
    const glow = patch({ x: LAMP.x - 300, y: -60, w: 600, h: 460 }, 1.5, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      // The car gives a little, and somebody holds it.
      const jolt = (time * 0.19) % 1, a = 0.09 * Math.sin(time * 1.9) + 0.16 * Math.exp(-5 * jolt) * Math.sin(jolt * 40), down = 65;
      bulb.rotation.z = a;
      bulb.position.set((LAMP.x + Math.sin(a) * down) / 100, (540 - LAMP.y + 40 - Math.cos(a) * down) / 100, bulb.position.z);
      glow.position.x = (LAMP.x + Math.sin(a) * 140) / 100;
      glow.material.opacity = 0.2 + 0.02 * Math.sin(time * 2.7);
    };
  },
};
