import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk } from "./strokes.ts";

// Cell Nine (2026-12-23): one bare bulb, and days counted in chalk over every hand's breadth of the walls, but for the
// shape of somebody who stood there while they were written. He was moved out; what moved in has not touched it.

const { deep, light } = ROOM_INKS.nine;

/** Where he stood, his feet on the floor; and the bulb over him. */
const HIM = { x: -560, h: 520 } as const;
const BULB = { x: -520, long: 104 } as const;
/** Him, about his feet, 100 high: tall and narrow, in a suit, his arms down (the Grey Man of the floor's end). */
const SHAPE = "M0 -100C5 -100 6.4 -96 6.2 -92C6 -88 4.6 -85.4 2.8 -84V-81.4C5 -80 11.6 -79 13 -75C14.6 -69 15.6 -56 15.8 -46C16 -41 14.8 -39 13.4 -39.4C12.2 -40 12.2 -43 12 -46L11 -62L11.6 -24H8.6L8 -2.6C9.6 -1.6 10.6 -.6 10.4 0H1.6L1 -24H-1L-1.6 0H-10.4C-10.6 -.6 -9.6 -1.6 -8 -2.6L-8.6 -24H-11.6L-11 -62L-12 -46C-12.2 -43 -12.2 -40 -13.4 -39.4C-14.8 -39 -16 -41 -15.8 -46C-15.6 -56 -14.6 -69 -13 -75C-11.6 -79 -5 -80 -2.8 -81.4V-84C-4.6 -85.4 -6 -88 -6.2 -92C-6.4 -96 -5 -100 0 -100Z";

/** Whether a day may be written here: not where he stood. */
const free = (x: number, y: number): boolean => {
  const u = Math.abs(x - HIM.x) / HIM.h, v = (FLOOR - y) / HIM.h;
  return v > 1.04 || u > (v > 0.84 ? 0.115 : v > 0.76 ? 0.17 : v > 0.36 ? 0.21 : 0.17);
};

function bulb(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.nine), y = BULB.long;
  b.rect(-3, 0, 6, y - 26, "#0a0a0c");
  b.round(-13, y - 34, 26, 34, 6, b.across(-13, 13, "#8a7a5a", "#3d3426"));
  b.form("#fff6da", "M-12 0C-14 14 -30 22 -30 42C-30 60 -16 72 0 72C16 72 30 60 30 42C30 22 14 14 12 0Z", 0, y, 1);
  b.stroke("#ffb84a", 4, [-9, y + 30], [-4, y + 40], [0, y + 28], [4, y + 40], [9, y + 30]);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.nine), random = randomSource(9);
  // Old plaster, dark with hands and damp.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#4a4845", "#3f3d3b", "#343230"));
  for (let k = 0; k < 70; k++) { const x = -1920 + random() * 3840, y = random() * FLOOR, r = 60 + random() * 190; b.glow(x, y, r, r * 0.6, random() > 0.5 ? "#8a83761c" : "#5a6a7a18"); }
  // The days, five to a bundle, line under line; some rows by a shorter arm, some by a hand in a hurry.
  // Six sticks of chalk, each stick's strokes drawn at once: bundle by bundle they took two seconds (2026-12-23).
  const him = new Path2D(SHAPE), sticks = Array.from({ length: 6 }, (): (readonly [x0: number, y0: number, x1: number, y1: number])[] => []);
  for (let y = 6; y < FLOOR - 20;) {
    const high = 26 + random() * 16;
    let x = -1920 + random() * 40;
    while (x < 1920) {
      const lean = (random() - 0.5) * 5, stick = sticks[Math.floor(random() * sticks.length)]!, five = random() > 0.03, step = 8.4;
      if (free(x + 20, y + high / 2)) {
        for (let k = 0, days = five ? 4 : 1 + Math.floor(random() * 3); k < days; k++) stick.push([x + k * step + lean, y + random() * 3, x + k * step, y + high - random() * 4]);
        if (five) stick.push([x - 7, y + high * 0.76, x + 3 * step + 9, y + high * 0.22]);
      }
      x += 4 * step + 14 + random() * 7;
    }
    y += high + 9;
  }
  pen.strokeStyle = "#efe9dc";
  pen.lineCap = "round";
  for (const [k, strokes] of sticks.entries()) {
    pen.globalAlpha = 0.46 + k * 0.085;
    pen.lineWidth = [3.3, 2.7, 3.7, 2.9, 3.5, 3.1][k]!;
    pen.beginPath();
    for (const [x0, y0, x1, y1] of strokes) { pen.moveTo(x0, y0); pen.lineTo(x1, y1); }
    pen.stroke();
  }
  pen.globalAlpha = 1;
  // Him: clean wall, chalk dust lying thick along his edge.
  pen.save();
  pen.translate(HIM.x, FLOOR);
  pen.scale(HIM.h / 100, HIM.h / 100);
  pen.lineJoin = "round";
  for (const [width, color] of [[8, "#efe9dc12"], [4, "#efe9dc20"], [1, "#efe9dc48"]] as const) { pen.strokeStyle = color; pen.lineWidth = width; pen.stroke(him); }
  pen.fillStyle = "#1f1d1d";
  pen.fill(him);
  pen.restore();
  dusk(pen, "9 9 12", { x: BULB.x, y: 260, w: 520, h: 400 }, { top: 0.46, low: 0.38, side: 0.26, most: 0.88 });
  b.glow(BULB.x, BULB.long + 40, 620, 480, `${light}30`);
  b.glow(BULB.x, BULB.long + 40, 200, 190, `${light}70`);
  b.rect(-1920, 610, 3840, 110, b.shade(610, FLOOR, `${deep}00`, `${deep}a0`));
}

export const nine: Room = {
  wall,
  tints: { stone: "#7d7a74", crack: "#0b0b0d", lamp: "#ffe9b8" },
  // Bare cement, swept into its corners; the days have come down on to it too.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec3 color = stone * (.055 + .1*near);
    color *= .9 + .14*sin(pos.x*1.3+2.*sin(pos.y*1.1))*sin(pos.y*2.7+pos.x*.6);
    vec2 cell = vec2(fract(pos.x*1.5)*6., fract(pos.y*1.6));
    float day = step(cell.x,4.)*(1.-smoothstep(.06,.06+fwidth(pos.x)*9.,abs(fract(cell.x)-.5)))*step(.2,cell.y)*step(cell.y,.8);
    float over = length(vec2(pos.x + 5.2, (pos.y + 4.4)*1.3)), pool = exp(-over*over*.085);
    color += vec3(.8,.78,.72) * day * .13 * pool * step(.3,fract(sin(dot(floor(pos*vec2(1.5,1.6)),vec2(7.1,3.7)))*91.));
    color += lamp * .11 * pool;
    color += shine(pos, vec2(.02,.1)) * .07;
    return color * (.93+.14*grit) * (1. - .62*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const w = 80, h = 190;
    const hangs = patch({ x: BULB.x - w / 2, y: 0, w, h }, 2, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(w, h, (pen) => { pen.translate(w / 2, 0); bulb(pen); }) }));
    const glow = patch({ x: BULB.x - 520, y: -360, w: 1040, h: 1000 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    // As the light comes back from its second dip he is there, a step to the side, and is not.
    const there = { x: HIM.x + 74, y: FLOOR - HIM.h, w: 190, h: HIM.h };
    const him = patch(there, 1, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(there.w, there.h, (pen) => {
      pen.translate(there.w / 2, there.h);
      pen.scale(HIM.h / 100, HIM.h / 100);
      pen.fillStyle = "#08080a";
      pen.fill(new Path2D(SHAPE));
    }) }));
    return (time) => {
      const a = 0.035 * Math.sin(time * 1.6), t = time % 9.3;
      hangs.rotation.z = a;
      hangs.position.set((BULB.x + (h / 2) * Math.sin(a)) / 100, (540 - (h / 2) * Math.cos(a)) / 100, hangs.position.z);
      // It dips, twice, and thinks better of it.
      const dips = (t > 5 && t < 5.09) || (t > 5.22 && t < 5.36);
      glow.material.opacity = dips ? 0.05 : 0.22 + 0.015 * Math.sin(time * 11);
      hangs.material.color.setScalar(dips ? 0.55 : 1);
      him.visible = t > 5.22 && t < 5.42;
    };
  },
};
