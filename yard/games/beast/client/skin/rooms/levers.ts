import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk, placed } from "./strokes.ts";

// The Machine Room (2026-12-23): a lever for every hatch in the place, and over each its own hatch in this wall. A lead goes
// from handle to handle and pulls them down one after another, from the left; now it has the next one, that is lit, and that
// one gives a little. Nobody has a hand on it.

const { deep, light, signal } = ROOM_INKS.levers;

/** One lever's place, and the lit one's; where they turn, how long they are, how a pulled one leans and one at rest. */
const STEP = 164, AT = 864, FIRST = AT - 18 * STEP, FOOT = 446, LONG = 206, PULLED = -0.66, REST = 0.17;
/** A hatch over a lever: how wide and high, and its hinge. */
const HATCH = { w: 104, h: 84, hinge: 162 } as const;
/** What they are painted; the lit one is the first. */
const PAINTS = [["#b8fff0", "#38c8b4", "#126860"], ["#fff6e0", "#d8c8a4", "#7a6a50"], ["#a8c8ff", "#4a78d0", "#1c3270"], ["#b8fff0", "#38c8b4", "#126860"], ["#4a4650", "#2a2832", "#16141c"]] as const;
/** The top of a lever that leans by `a`, where the lead is tied. */
const top = (x: number, a: number): readonly [x: number, y: number] => [x + Math.sin(a) * (LONG - 46), FOOT - Math.cos(a) * (LONG - 46)];

/** A lever that stands upright on 0,0. */
function lever(b: Brush, paint: readonly string[]): void {
  b.shape("#160a0c", [-13, 0], [-9, -LONG + 58], [9, -LONG + 58], [13, 0]);
  b.shape(b.across(-10, 10, ...paint), [-9, 0], [-6, -LONG + 60], [6, -LONG + 60], [9, 0]);
  // The catch, by the handle; the handle, bare from all the hands.
  b.stroke("#160a0c", 9, [12, -LONG + 96], [17, -LONG + 58], [16, -LONG + 18]);
  b.stroke("#b0a4a0", 5, [12, -LONG + 96], [17, -LONG + 58], [16, -LONG + 18]);
  b.round(-11, -LONG - 3, 22, 66, 10, "#160a0c");
  b.round(-8, -LONG, 16, 60, 8, b.across(-8, 8, "#a39a98", "#fff8f2", "#7e706e"));
}
/** The lead where it goes round a handle: three turns. */
function turns(b: Brush): void {
  for (const y of [-LONG + 38, -LONG + 46, -LONG + 54]) { b.stroke("#1c0e0e", 10, [-12, y + 3], [12, y - 3]); b.stroke("#e8dfc4", 6, [-12, y + 3], [12, y - 3]); }
}
/** The lead between two handles, hanging. */
function lead(pen: Pen, [x0, y0]: readonly [number, number], [x1, y1]: readonly [number, number], sag: number): void {
  for (const [color, width] of [["#1c0e0e", 10], ["#cfc6ac", 6]] as const) {
    pen.strokeStyle = color; pen.lineWidth = width; pen.lineCap = "round";
    pen.beginPath(); pen.moveTo(x0, y0); pen.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1); pen.stroke();
  }
}
/** A hatch's lid, from its hinge at 0,0 up. */
function lid(b: Brush, w: number, h: number): void {
  b.round(-w / 2, -h, w, h, 6, "#160a0c");
  b.round(-w / 2 + 3, -h + 3, w - 6, h - 6, 4, b.shade(-h, 0, "#f0dfc0", "#c8b08c", "#9a8060"));
  b.stroke("#8a6e50", 5, [-w / 2 + 12, -h + 12], [w / 2 - 12, -12]);
  b.round(-16, -h + 8, 32, 9, 4, "#4a3428");
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.levers), random = randomSource(101);
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FOOT, "#a05a48", "#b86c54", "#7e4436"));
  for (let x = -1920; x < 1920; x += 41) { b.rect(x, 0, 3, FOOT, "#4a201a80"); b.rect(x + 3, 0, 2, FOOT, "#ffd8b830"); }
  b.rect(-1920, 24, 3840, 22, b.shade(24, 46, "#d89a7c", "#7a4434"));
  for (let k = 0, x = FIRST; x < 1980; k++, x += STEP) {
    const pulled = x < AT, { w, h, hinge } = HATCH;
    b.round(x - w / 2 - 11, hinge - h - 11, w + 22, h + 22, 9, "#2a100e");
    b.round(x - w / 2 - 8, hinge - h - 8, w + 16, h + 16, 7, b.shade(hinge - h, hinge + 10, "#d2a486", "#7e5040"));
    b.round(x - w / 2, hinge - h, w, h, 5, b.shade(hinge - h, hinge, "#080203", "#1c0a0a"));
    if (pulled) {
      // Down it hangs, and what was behind it has run out under it.
      b.shape("#1c0a08a0", [x - w / 2 + 12, hinge], [x + w / 2 + 12, hinge], [x + w / 2 + 16, hinge + 82], [x - w / 2 + 16, hinge + 82]);
      placed(pen, x, hinge + 2, 0, 1, () => { b.shape("#160a0c", [-w / 2, 0], [w / 2, 0], [w / 2 + 5, 74], [-w / 2 - 5, 74]); b.shape(b.shade(0, 74, "#8e7a66", "#d8c4a4"), [-w / 2 + 3, 2], [w / 2 - 3, 2], [w / 2 + 1, 70], [-w / 2 - 1, 70]); b.round(-16, 52, 32, 9, 4, "#4a3428"); });
    } else if (x > AT) placed(pen, x, hinge, 0, 1, () => lid(b, w, h));
    for (const side of [-1, 1]) b.rect(x + side * 30 - 7, hinge - 3, 14, 9, "#3a1a14");
  }
  // The frame they stand in, all along; under it iron, riveted.
  b.rect(-1920, FOOT - 24, 3840, 300, "#160a0a");
  b.rect(-1920, FOOT - 20, 3840, 30, b.shade(FOOT - 20, FOOT + 10, "#a08478", "#4e3832"));
  b.rect(-1920, FOOT + 14, 3840, 260, b.shade(FOOT + 14, FLOOR, "#46282a", "#221214"));
  for (let x = FIRST - STEP / 2; x < 1980; x += STEP) { b.rect(x - 3, FOOT + 14, 6, 260, "#160a0a"); b.rect(x + 3, FOOT + 14, 2, 260, "#8c605840"); for (let y = FOOT + 34; y < FLOOR; y += 52) b.round(x + 12, y, 7, 7, 3, "#80584e80"); }
  dusk(pen, "22 9 12", { x: AT, y: 250, w: 320, h: 250 }, { top: 0.5, low: 0.42, side: 0.14, most: 0.9 });
  // The levers stand before the dark's edge, but have their own share of it by where they stand.
  const all: number[] = [];
  for (let x = FIRST; x < 1980; x += STEP) all.push(x);
  for (const [k, x] of all.entries()) {
    b.rect(x - 34, FOOT - 14, 68, 16, "#0c0506");
    if (x === AT) continue;
    placed(pen, x, FOOT, x < AT ? PULLED + (random() - 0.5) * 0.05 : REST, 1, () => {
      lever(b, PAINTS[(k + 2) % PAINTS.length]!);
      if (x < AT) turns(b);
      const far = Math.min(0.68, Math.abs(x - AT) / 620);
      b.shape(`rgb(22 9 12 / ${far.toFixed(2)})`, [-15, 2], [-15, -LONG - 5], [22, -LONG - 5], [22, 2]);
    });
  }
  pen.globalAlpha = 0.55;
  for (const x of all) if (x < AT - STEP * 0.5) { const from = top(x - STEP, PULLED), to = top(x, PULLED); lead(pen, from, to, 40 + ((x * 7) % 30)); }
  pen.globalAlpha = 1;
  b.glow(AT, 250, 420, 320, `${light}2c`);
  b.rect(-1920, 610, 3840, 98, b.shade(610, FLOOR, `${deep}00`, `${deep}90`));
}

export const levers: Room = {
  wall,
  tints: { iron: "#7c5650", gap: "#140808", lamp: light },
  // Iron plates with a raised grain, and the lamp's light on them.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 plate = fract(vec2(pos.x*.42 + .5*step(.5,fract(pos.y*.4)), pos.y*.8)) - .5;
    vec2 cell = pos*4.; float turn = mod(floor(cell.x)+floor(cell.y), 2.); vec2 q = fract(cell)-.5;
    q = turn > .5 ? q : q.yx;
    float grain = 1.-smoothstep(.0,.14, length(q*vec2(.38,1.7))-.12);
    float seam = min(line(plate.x,.006) + line(plate.y,.012), 1.);
    vec3 color = iron * (.05 + .13*near) * (.84+.3*grain*near);
    color = mix(color, gap, .8*seam);
    color += lamp * .06 * exp(-pow((pos.x - ${(AT / 100).toFixed(2)})*.3,2.)) * exp(-.45*(pos.y+6.)) * (.7+.6*grain);
    color += shine(pos, vec2(.03,.05)) * .1;
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const paper = (w: number, h: number, draw: (b: Brush, pen: Pen) => void) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(w, h, (pen) => draw(brush(pen, ROOM_INKS.levers), pen)) });
    const { w, h, hinge } = HATCH;
    const cover = patch({ x: AT - w / 2, y: hinge - h, w, h }, 1, paper(w, h, (b, pen) => placed(pen, w / 2, h, 0, 1, () => lid(b, w, h))));
    const size = LONG + 12, bar = patch({ x: AT - 32, y: FOOT - size, w: 64, h: size }, 3, paper(64, size, (b, pen) => placed(pen, 32, size, 0, 1, () => { lever(b, PAINTS[0]); turns(b); })));
    const taut = patch({ x: AT - STEP, y: 300, w: 100, h: 9 }, 2, paper(100, 9, (b) => { b.rect(0, 0, 100, 9, "#1c0e0e"); b.rect(0, 2, 100, 5, "#e8dfc4"); }));
    const pool = patch({ x: AT - 250, y: 90, w: 500, h: 420 }, 1.5, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.1 }));
    const tied = top(AT - STEP, PULLED);
    return (time) => {
      // Three pulls, each further than the last; then it slips back.
      const t = (time * 0.22) % 1, pull = t < 0.8 ? (Math.floor(t * 3.75) + Math.min(1, ((t * 3.75) % 1) * 5)) / 3 : 1 - (t - 0.8) / 0.2;
      const a = REST - 0.4 * pull + 0.006 * Math.sin(time * 41) * pull, [x, y] = top(AT, a);
      bar.rotation.z = -a;
      bar.position.set((AT + Math.sin(a) * (size / 2)) / 100, (540 - FOOT + Math.cos(a) * (size / 2)) / 100, bar.position.z);
      const dx = x - tied[0], dy = y - tied[1], long = Math.hypot(dx, dy);
      taut.scale.x = long / 100;
      taut.rotation.z = -Math.atan2(dy, dx);
      taut.position.set((tied[0] + dx / 2) / 100, (540 - tied[1] - dy / 2) / 100, taut.position.z);
      const open = 1 - 0.42 * pull;
      cover.scale.y = (h * open) / 100;
      cover.position.y = (540 - hinge + (h * open) / 2) / 100;
      pool.material.opacity = 0.08 + 0.03 * pull;
    };
  },
};
