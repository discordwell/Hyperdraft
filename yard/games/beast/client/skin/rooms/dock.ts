import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk } from "./strokes.ts";
import { night } from "./yard.ts";

// The Loading Dock (2026-12-23): three steel shutters down for the night, and one of them is not: something has lifted it from
// the foot, its slats are bent, and the light that is on behind it lies out over the ground. Low things go by in the gap.

const { deep, light, signal } = ROOM_INKS.dock;

/** The three shutters: how wide, how far apart, their head and their foot; the ramp's edge they stand on. */
const WIDE = 560, EVERY = 760, HEAD = 176, FOOT = 652;
/** The one that is not shut: its middle, and its foot's line as it was lifted, from its left side to its right. */
const HIS = -506;
const LIFTED = [[-280, 640], [-236, 618], [-178, 566], [-96, 520], [-8, 498], [74, 506], [150, 548], [214, 604], [280, 634]] as const;
/** How high the shutter's foot is at `dx` from its middle. */
function lifted(dx: number): number {
  const k = LIFTED.findIndex(([x], i) => i > 0 && dx <= x), [a, b] = [LIFTED[Math.max(0, k - 1)]!, LIFTED[k < 0 ? LIFTED.length - 1 : k]!];
  return a[1] + ((b[1] - a[1]) * (dx - a[0])) / Math.max(1, b[0] - a[0]);
}

/** A shutter's slats from its head to its foot. */
function slats(b: Brush, x: number): void {
  b.rect(x - WIDE / 2, HEAD, WIDE, FOOT - HEAD, b.across(x - WIDE / 2, x + WIDE / 2, "#7fa3b2", "#94b7c4", "#6b8e9e", "#4d6d7e"));
  for (let y = HEAD + 6; y < FOOT; y += 27) { b.rect(x - WIDE / 2, y, WIDE, 7, "#c4dde455"); b.rect(x - WIDE / 2, y + 19, WIDE, 7, "#142736a0"); }
}

/** What stands round a shutter: its box over it, its rails, rubber to back a truck against, a lamp that is off. */
function bay(b: Brush, x: number): void {
  const w = WIDE / 2;
  b.round(x - w - 22, HEAD - 46, WIDE + 44, 54, 8, b.shade(HEAD - 46, HEAD + 8, "#8fb0bd", "#4b6a7a", "#26404f"));
  for (const s of [-1, 1]) {
    b.rect(x + s * (w + 9) - 13, HEAD - 6, 26, FLOOR - HEAD + 6, b.across(x + s * (w + 9) - 13, x + s * (w + 9) + 13, "#8fb0bd", "#38566a"));
    b.round(x + s * (w - 40) - 27, FOOT + 6, 54, 50, 8, "#0d1822");
    b.rect(x + s * (w - 40) - 18, FOOT + 14, 36, 5, "#2f4656");
  }
  b.form("#1b3040", "M-34 0C-30 -26 30 -26 34 0Z", x, HEAD - 52, 1);
  b.oval(x, HEAD - 52, 28, 6, "#0c1a26");
}

/** The inside, as far as one sees it under the shutter: a lit floor, stacks of boxes, a truck to lift them with. */
function inside(b: Brush): void {
  b.rect(HIS - WIDE / 2, 470, WIDE, FOOT - 470, b.shade(480, FOOT, "#ffc65a", "#ffdf8c", "#fff3c4"));
  for (const [x, w, h] of [[-250, 92, 74], [-150, 70, 118], [96, 104, 108], [206, 66, 56]] as const) { b.rect(HIS + x, FOOT - 16 - h, w, h, "#c98a3a"); b.rect(HIS + x + w / 2 - 6, FOOT - 16 - h, 12, h, "#a96c2a"); b.rect(HIS + x, FOOT - 16 - h * 0.52, w, 4, "#8a5522"); }
  b.rect(HIS - WIDE / 2, FOOT - 16, WIDE, 16, "#fff8dc");
}

/** The shutter as it was lifted: whole at its head, its slats drawn up over the gap and bent, light between the lowest. */
function bent(b: Brush, pen: Pen): void {
  const edge = Array.from({ length: 29 }, (_, k) => -280 + k * 20), line = (up: number): string => edge.map((dx, k) => `${k === 0 ? "M" : "L"}${HIS + dx} ${lifted(dx) - up}`).join("");
  const whole = new Path2D(`${line(0)}L${HIS + WIDE / 2} ${HEAD}H${HIS - WIDE / 2}Z`);
  b.within(whole, () => {
    b.rect(HIS - WIDE / 2, HEAD, WIDE, FOOT - HEAD, b.across(HIS - WIDE / 2, HIS + WIDE / 2, "#7fa3b2", "#94b7c4", "#6b8e9e", "#4d6d7e"));
    // The upper slats hang as they did; the lower the nearer they come to its foot's own line.
    pen.lineCap = "butt";
    for (const [dy, width, color] of [[3, 7, "#c4dde455"], [22, 8, "#142736a0"]] as const) {
      pen.strokeStyle = color;
      pen.lineWidth = width;
      pen.beginPath();
      for (let k = 0; k < 18; k++) { const u = k / 17; for (const [n, dx] of edge.entries()) { const y = HEAD + 6 + dy + (lifted(dx) - HEAD - 26) * u * (1 - 0.12 * u * (1 - u)); if (n === 0) pen.moveTo(HIS + dx, y); else pen.lineTo(HIS + dx, y); } }
      pen.stroke();
    }
    for (const [n, wide] of [[14, 3], [15, 5], [16, 8]] as const) { const u = n / 17; b.stroke("#ffe08a", wide, ...edge.slice(6, 23).map((dx) => [HIS + dx, HEAD + 25 + (lifted(dx) - HEAD - 26) * u * (1 - 0.12 * u * (1 - u))] as const)); }
  });
  const foot = edge.map((dx) => [HIS + dx, lifted(dx)] as const);
  b.stroke("#0d1822", 17, ...foot);
  b.stroke("#a9c6d0", 9, ...foot);
  b.stroke("#fff0b4", 3, ...foot.map(([x, y]) => [x, y + 6] as const));
  // Where it was taken hold of: three dents from under it.
  for (const dx of [-92, -8, 78]) b.form("#142736", "M-15 6C-17 -16 -9 -30 0 -30C9 -30 17 -16 15 6Z", HIS + dx, lifted(dx) - 4, 1);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.dock), random = randomSource(23);
  night(b, pen, random, 96, 52);
  // The store's long side in ribbed steel, its eaves, the ramp's edge along its foot.
  b.rect(-1920, 74, 3840, FLOOR - 74, b.shade(74, FLOOR, "#3d6072", "#4a6f80", "#274251"));
  for (let x = -1920; x < 1920; x += 40) { b.rect(x, 90, 5, FOOT - 90, "#1b303e90"); b.rect(x + 5, 90, 3, FOOT - 90, "#86a8b430"); }
  b.rect(-1920, 66, 3840, 26, b.shade(66, 92, "#a9c6d0", "#5b7c8c", "#22394a"));
  b.rect(-1920, FOOT, 3840, FLOOR - FOOT, b.shade(FOOT, FLOOR, "#7d99a3", "#40596a"));
  b.rect(-1920, FOOT, 3840, 7, "#c0d6da");
  for (let k = -1; k <= 3; k++) { const x = HIS + k * EVERY; if (k === 0 || x < -2200 || x > 2200) continue; slats(b, x); b.rect(x - WIDE / 2, FOOT - 16, WIDE, 18, "#33505f"); bay(b, x); }
  // Pallets against the wall, a cone somebody ran over, a cable's drum.
  for (let k = 0; k < 5; k++) b.rect(-176, FLOOR - 16 - k * 15, 118, 9, k % 2 === 0 ? "#7d6c4e" : "#6d6350");
  b.form("#9a5438", "M-24 0L-6 -56H6L24 0Z", 594, FLOOR - 2, 1);
  dusk(pen, "10 19 31", { x: HIS, y: 480, w: 420, h: 330 }, { top: 0.4, low: 0.44, side: 0.26, most: 0.88 });
  inside(b);
  bent(b, pen);
  bay(b, HIS);
  b.glow(HIS, 580, 470, 250, `${signal}66`);
  b.glow(HIS, 620, 260, 90, `${light}40`);
  b.shape(b.shade(FOOT, FLOOR, "#fff0b8d0", "#ffcf6a70"), [HIS - 236, FOOT], [HIS + 236, FOOT], [HIS + 292, FLOOR], [HIS - 292, FLOOR]);
}

export const dock: Room = {
  wall,
  tints: { tar: "#48616e", paint: "#c9b45a", lamp: "#ffd272" },
  // Asphalt with the lorries' lines on it and their oil; the light from under the shutter runs out over it in a fan.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float grain = fract(sin(dot(floor(pos*vec2(40.,30.)),vec2(12.99,78.23)))*43758.5), fine = 1. - smoothstep(.2,1.,fwidth(pos.y)*30.);
    float blot = sin(pos.x*1.5+sin(pos.y*1.7))*sin(pos.y*1.4+sin(pos.x*.8));
    vec3 color = tar * (.84 + .1*blot + .22*(grain-.5)*fine) * (.07 + .15*near);
    float bay = abs(abs(fract((pos.x - 1.26)/7.6 + .5) - .5)*7.6 - 3.3);
    color = mix(color, paint*(.09+.17*near), (1.-smoothstep(.07,.07+fwidth(bay)+.004,bay)) * (.65+.35*grain) * step(pos.y,.6));
    float down = pos.y + 6.2, across = (pos.x + ${(-HIS / 100).toFixed(2)}) / (2.1 + .62*down);
    float fan = (1. - smoothstep(.7,1.15,abs(across))) * exp(-.36*down);
    float feet = .72 + .28*smoothstep(-.1,.35,abs(fract(clock*.11 + .3)*3.4 - 1.7 - across));
    color += lamp * fan * .5 * feet * (.85+.3*grain*fine);
    float oil = smoothstep(.45,.75,blot);
    color += shine(pos, vec2(.02,.08)) * (.05 + .3*oil);
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const glow = patch({ x: HIS - 480, y: 300, w: 960, h: 560 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    // What goes by inside: long and low, on too many legs, dark before the light and never out of the gap.
    const w = 560, h = 160, y = FOOT - 160;
    const walk = { value: -1 }, gap = picture(w, h, (pen) => { pen.fillStyle = "#fff"; pen.beginPath(); for (let dx = -280; dx <= 280; dx += 20) pen.lineTo(dx + 280, Math.max(0, lifted(dx) + 9 - y)); pen.lineTo(w, h); pen.lineTo(0, h); pen.fill(); });
    patch({ x: HIS - w / 2, y, w, h }, 2, new THREE.ShaderMaterial({ uniforms: { walk, gap: { value: gap } }, vertexShader: plain, fragmentShader: goesBy, transparent: true, depthWrite: false }));
    return (time) => {
      const t = (time + 2) % 9.1;
      walk.value = t < 5 ? -0.35 + (t / 5) * 1.7 : -1;
      glow.material.opacity = 0.2 + 0.015 * Math.sin(time * 1.6);
    };
  },
};

const plain = "varying vec2 tex; void main(){ tex = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }";
/** A low back and eight legs under it, at `walk` across the gap. */
const goesBy = `
  varying vec2 tex;
  uniform sampler2D gap;
  uniform float walk;
  void main(){
    vec2 at = vec2((tex.x - walk)*3.5, tex.y);
    float body = smoothstep(1.,.86,length(vec2(at.x/.78, (at.y-.36)/.2)));
    float legs = 0.;
    for (int k = 0; k < 8; k++) {
      float n = float(k), foot = (n-3.5)*.23 + .07*sin(walk*60. + n*2.1), hip = (n-3.5)*.15, u = clamp(1. - at.y/.4, 0., 1.);
      legs = max(legs, smoothstep(.035,.015,abs(at.x - mix(hip, foot, u) - .09*sin(u*3.14)*sign(n-3.5))) * step(at.y,.4));
    }
    gl_FragColor = vec4(.16,.08,.04, max(body,legs) * .92 * texture2D(gap, tex).a);
    #include <colorspace_fragment>
  }`;
