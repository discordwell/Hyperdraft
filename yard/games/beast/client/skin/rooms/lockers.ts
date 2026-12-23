import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk } from "./strokes.ts";

// The night shift's lockers (2026-12-23): a yellow row from wall to wall, every door shut and hung with a padlock, and one
// of them lit from inside. It knocks, and something goes to and fro behind its slats.

const { deep, light, signal } = ROOM_INKS.lockers;

const WIDE = 176, TOP = 96, FOOT = 664;
/** The one that knocks: its left side. */
const HIS = -648;
const SLATS = [150, 520] as const;

/** One locker; `lit`, a light is on in it. */
function locker(b: Brush, pen: Pen, x: number, tone: number, lit: boolean, n: number): void {
  const h = FOOT - TOP;
  b.rect(x, TOP, WIDE, h, "#1c1a10");
  b.round(x + 3, TOP + 3, WIDE - 6, h - 6, 6, b.across(x, x + WIDE, "#f0cb5a", "#dcae3e", "#c08f2c", "#8e6620"));
  b.round(x + 13, TOP + 14, WIDE - 26, h - 28, 5, "#5e4316");
  b.round(x + 15, TOP + 16, WIDE - 30, h - 32, 5, b.shade(TOP, FOOT, "#e7bf4d", "#cc9c34", "#a87a26"));
  b.rect(x + 15, TOP + 16, 5, h - 32, "#ffe69a88");
  for (const top of SLATS) for (let k = 0; k < 6; k++) {
    const y = top + k * 17;
    b.round(x + 38, y, WIDE - 76, 9, 4, lit ? "#fff6c0" : "#33250d");
    b.round(x + 36, y - 5, WIDE - 72, 6, 3, "#f7da7a");
  }
  // Its number, a handle, and the lock on it.
  b.round(x + WIDE / 2 - 26, 286, 52, 32, 4, "#2b2110");
  b.round(x + WIDE / 2 - 24, 288, 48, 28, 3, "#f3ead0");
  b.text(String(n), x + WIDE / 2, 311, 23, "#4a3514");
  b.round(x + WIDE - 46, 360, 16, 66, 7, b.across(x + WIDE - 46, x + WIDE - 30, "#ffffff", "#9aa0a6", "#4b5057"));
  pen.strokeStyle = "#c9ced4";
  pen.lineWidth = 6;
  pen.beginPath();
  pen.arc(x + WIDE - 38, 434, 10, Math.PI, 0);
  pen.stroke();
  b.round(x + WIDE - 54, 434, 32, 28, 6, b.shade(434, 462, "#d8dde2", "#6d737a"));
  if (tone > 0) b.rect(x + 3, TOP + 3, WIDE - 6, h - 6, `rgb(60 38 10 / ${tone})`);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.lockers), random = randomSource(8);
  b.rect(-1920, 0, 3840, 1080, "#2c2a3e");
  b.rect(-1920, 0, 3840, TOP, b.shade(0, TOP, "#4a4668", "#262338"));
  for (let k = -10; k <= 10; k++) {
    const x = HIS + k * WIDE;
    if (x < -2100 || x > 1920) continue;
    locker(b, pen, x, 0.02 + random() * 0.24, k === 0, 41 + k);
    // What the night shift left out: boots on top, a hat, a towel over a door, a net against another.
    if (k === 3) { b.round(x + 26, TOP - 44, 122, 42, 8, "#6b5a86"); b.rect(x + 26, TOP - 30, 122, 7, "#f3ead0"); }
    if (k === 5) for (const dx of [28, 92]) b.form("#3c3550", "M-22 0V-14C-22 -20 -6 -22 -4 -30V-62H22V0Z", x + dx + 10, TOP + 2, 1);
    if (k === 7) { b.form("#8fb7c9", "M-34 0H34L30 210C10 222 -14 204 -34 214Z", x + WIDE / 2, TOP + 6, 1); for (const y of [150, 172]) b.rect(x + WIDE / 2 - 32, TOP + y, 63, 9, "#f3ead0"); }
  }
  for (let k = 11; HIS + k * WIDE < 1920; k++) locker(b, pen, HIS + k * WIDE, 0.02 + random() * 0.24, false, 41 + k);
  // The plinth they stand on.
  b.rect(-1920, FOOT, 3840, FLOOR - FOOT, b.shade(FOOT, FLOOR, "#3b3752", "#1d1a2b"));
  dusk(pen, "20 16 36", { x: HIS + WIDE / 2, y: 250, w: 420, h: 330 }, { top: 0.42, low: 0.42, side: 0.26, most: 0.86 });
  b.glow(HIS + WIDE / 2, 200, 380, 260, `${light}66`);
  b.glow(HIS + WIDE / 2, 560, 300, 160, `${signal}3c`);
  b.rect(-1920, 610, 3840, 110, b.shade(610, FLOOR, `${deep}00`, `${deep}90`));
}

const slats = `
  varying vec2 tex;
  uniform sampler2D holes;
  uniform float clock;
  void main(){
    float t = clock*1.7, x = tex.x + .34*sin(t)*cos(t*.37), y = fract(tex.y*2. - .1*sin(t*2.3));
    float wing = abs(sin(clock*13.))*.7 + .3;
    vec2 at = vec2((x-.5)/(.34*wing+.06), (y-.5)/.3);
    float dark = 1. - smoothstep(.7,1.,length(at));
    vec3 color = mix(vec3(1.,.9,.5), vec3(.24,.1,.02), dark*.85);
    gl_FragColor = vec4(color, texture2D(holes, tex).a);
    #include <colorspace_fragment>
  }`;
const plain = "varying vec2 tex; void main(){ tex = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }";

export const lockers: Room = {
  wall,
  tints: { lino: "#5c5682", fleck: "#c9b26a", lamp: "#ffd35c" },
  // Speckled lino, and the bench's foot rubbed into it; bars of light from the one that is lit.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = floor(pos*vec2(22.,16.));
    float speck = step(.93, fract(sin(dot(at,vec2(12.99,78.23)))*43758.5));
    vec3 color = mix(lino, fleck, .35*speck*near) * (.09 + .15*near);
    vec2 joint = abs(fract(pos/vec2(2.9,2.3)) - .5) / fwidth(pos/vec2(2.9,2.3));
    color *= .55 + .45*smoothstep(.4,1.6,min(joint.x,joint.y));
    color += shine(pos, vec2(.004,.045)) * (.18 + .22*near);
    float down = pos.y + 6.3, across = (pos.x + ${(-(HIS + WIDE / 2) / 100).toFixed(2)}) / (.7 + .45*down);
    float bar = .4 + .6*smoothstep(.25,.6,.5+.5*cos(down*9.));
    color += lamp * bar * (1. - smoothstep(.6,1.2,abs(across))) * exp(-.55*down) * .3;
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const clock = { value: 0 }, box = { x: HIS, y: TOP, w: WIDE, h: FOOT - TOP };
    const over = (paint: (pen: Pen) => void) => picture(box.w, box.h, (pen) => { pen.translate(-box.x, -box.y); paint(pen); });
    const door = patch(box, 1, new THREE.MeshBasicMaterial({ map: over((pen) => { locker(brush(pen, ROOM_INKS.lockers), pen, HIS, 0, true, 41); }) }));
    const holes = over((pen) => { for (const top of SLATS) for (let k = 0; k < 6; k++) brush(pen, ROOM_INKS.lockers).round(HIS + 38, top + k * 17, WIDE - 76, 9, 4, "#fff"); });
    const inside = patch(box, 2, new THREE.ShaderMaterial({ uniforms: { clock, holes: { value: holes } }, vertexShader: plain, fragmentShader: slats, transparent: true, depthWrite: false }));
    const glow = patch({ x: HIS + WIDE / 2 - 420, y: -90, w: 840, h: 620 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    const at = door.position.x;
    return (time) => {
      clock.value = time;
      // Three knocks, a wait, and one.
      const t = time % 6.2, knock = [0.9, 1.16, 1.42, 4].reduce((most, k) => Math.max(most, t > k ? Math.exp(-(t - k) * 11) : 0), 0), shakes = knock * Math.sin(time * 74);
      for (const mesh of [door, inside]) { mesh.position.x = at + 0.05 * shakes; mesh.rotation.z = 0.007 * shakes; }
      glow.material.opacity = 0.19 + 0.04 * Math.sin(time * 5.3) * Math.sin(time * 1.9);
    };
  },
};
