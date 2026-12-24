import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { ball, disc, dusk, placed } from "./strokes.ts";

// The showers (2026-12-23): white tiles from wall to wall and one shower on, and wet grey hands have gone up the tiles from
// the floor to its tap. The hands of this room come up through the plugholes; somebody turned that water on.

const { deep, steel, light } = ROOM_INKS.showers;

const TILE = 58;
/** How far apart the showers stand, and the one that is on: nothing of the fight stands before it. */
const EVERY = 470, ON = -600;
/** Where a shower's water leaves it, down the wall; and where its tap is. */
const ROSE = 148, TAP = { x: 128, y: 330 } as const;
/** The water of the one that is on, from its rose to the floor. */
const WATER = { x: ON - 190, y: ROSE - 4, w: 380, h: FLOOR - ROSE + 30 } as const;

const CHROME = ["#ffffff", "#c6d3e6", "#6f7f9e", "#2f3b58"];

function shower(b: Brush, pen: Pen, x: number, on: boolean): void {
  b.rect(x + 8, 40, 22, 78, "#1c274466");
  b.rect(x - 11, 30, 22, 84, b.across(x - 11, x + 11, "#8d9bb8", "#ffffff", "#8494b4", "#3d4a6a"));
  b.oval(x + 8, ROSE - 4, 84, 20, "#1c274455");
  b.form(b.shade(100, ROSE, "#f4f8ff", "#9aa8c6", "#5a6888"), `M-16 0C-20 22 -72 20 -78 40H78C72 20 20 22 16 0Z`, x, 104, 1);
  b.oval(x, ROSE - 3, 78, 11, b.across(x - 78, x + 78, "#cfdaec", "#ffffff", "#7887a8", "#3b4766"));
  b.oval(x, ROSE - 1, 66, 7, on ? "#ffffff" : "#35415f");
  // Its tap: a wheel of four arms on a round plate, and the pipe up to the rose.
  const tx = x + TAP.x, ty = TAP.y;
  b.rect(tx - 7, 54, 14, ty - 54, b.across(tx - 7, tx + 7, "#aab7d0", "#ffffff", "#7a89a8", "#3d4a6a"));
  disc(pen, tx + 7, ty + 9, 38, "#1c274455");
  disc(pen, tx, ty, 36, ball(pen, tx, ty, 36, ...CHROME));
  placed(pen, tx, ty, on ? 0.6 : 0, 1, () => {
    for (let k = 0; k < 4; k++) { pen.rotate(Math.PI / 2); b.round(-8, 8, 16, 42, 8, b.across(-8, 8, "#ffffff", "#a9b7d1", "#52607f")); }
  });
  disc(pen, tx, ty, 13, ball(pen, tx, ty, 13, "#ffffff", on ? "#58b9ff" : "#93a3c4", on ? "#1b5aa8" : "#46536f"));
}

/** A wet grey hand laid flat on the tiles, its fingers up: `side` 1 a right one, -1 a left. */
function print(pen: Pen, x: number, y: number, a: number, side: number, strong: number): void {
  const b = brush(pen, ROOM_INKS.showers);
  placed(pen, x, y, a, 0.92, () => {
    pen.scale(side, 1);
    pen.globalAlpha = strong;
    const ink = "#3b4967";
    b.form(ink, "M-26 -6C-30 14 -22 38 -4 40C16 42 28 24 27 2C26 -14 -22 -20 -26 -6Z", 0, 0, 1);
    for (const [fx, fy, turn, long] of [[-20, -30, -0.2, 21], [-6, -40, -0.05, 25], [9, -39, 0.08, 23], [23, -28, 0.24, 18], [-37, 6, -0.95, 17]] as const) placed(pen, fx, fy, turn, 1, () => {
      b.oval(0, 6, 7, long * 0.62, ink);
      b.oval(0, -long * 0.62, 7.4, 8.4, ink);
    });
    // What ran down from it.
    for (const [dx, long] of [[-10, 74], [13, 46]] as const) b.round(dx, 26, 5, long, 3, b.shade(26, 26 + long, `${ink}cc`, `${ink}00`));
  });
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.showers), random = randomSource(31);
  b.rect(-1920, 0, 3840, 1080, "#8797b6");
  for (let row = 0; row * TILE < FLOOR + TILE; row++) for (let k = -34; k < 34; k++) {
    const x = k * TILE, y = row * TILE - 20, blue = row === 7, v = random();
    b.round(x + 2, y + 2, TILE - 4, TILE - 4, 5, blue ? (v > 0.5 ? "#4a6bc0" : "#3f5fb2") : v > 0.93 ? "#c3cfe2" : v > 0.6 ? "#eef3fb" : v > 0.25 ? "#e6edf8" : "#dae4f2");
    b.round(x + 6, y + 6, TILE - 14, 5, 3, blue ? "#9db7ff66" : "#ffffffd0");
    b.rect(x + 4, y + TILE - 9, TILE - 8, 5, "#7f92b62e");
  }
  // One is broken, and one is gone.
  b.stroke("#6e7d9c", 3, [1024, 170], [1040, 186], [1036, 202], [1058, 216]);
  b.rect(14 * TILE + 2, 2 * TILE - 18, TILE - 4, TILE - 4, "#6b7793");
  b.rect(14 * TILE + 2, 2 * TILE - 18, TILE - 4, 9, "#3d4865");
  // The pipe they all hang from.
  b.rect(-1920, 34, 3840, 26, "#1c274440");
  b.rect(-1920, 16, 3840, 28, b.shade(16, 44, "#dfe8f6", "#ffffff", "#8d9bb8", "#46536f"));
  for (let k = -3; k <= 5; k++) shower(b, pen, ON + k * EVERY, k === 0);
  for (const [x, y, a, side, strong] of [[-150, 664, -0.5, 1, 0.82], [-276, 604, -0.6, -1, 0.78], [-196, 512, -0.4, 1, 0.72], [-328, 462, -0.5, -1, 0.66], [-262, 366, -0.55, 1, 0.6], [-384, 318, -0.75, -1, 0.56]] as const) print(pen, x, y, a, side, strong);
  dusk(pen, "17 22 48", { x: ON + 40, y: 250, w: 470, h: 360 }, { top: 0.44, low: 0.44, side: 0.26, most: 0.88 });
  b.glow(ON, 150, 360, 260, `${light}22`);
  b.rect(-1920, 600, 3840, 120, b.shade(600, FLOOR, `${deep}00`, `${deep}70`));
  b.rect(-1920, FLOOR - 10, 3840, 10, `${steel}50`);
}

const falling = `
  varying vec2 tex;
  uniform float clock;
  float rnd(float n){ return fract(sin(n*127.1)*43758.5453); }
  void main(){
    float down = 1. - tex.y, across = (tex.x - .5) / (.34 + .16*down);
    float lane = floor((across + 1.) * 17.), in_lane = fract((across + 1.) * 17.) - .5;
    float seed = rnd(lane), run = fract(down*(1.1+.5*seed) - clock*(1.5+.7*seed) + seed*7.);
    float drop = smoothstep(.42,.05,abs(in_lane)) * (.35 + .65*smoothstep(.0,.5,run)*smoothstep(1.,.75,run));
    float side = 1. - smoothstep(.72,1.,abs(across));
    float mist = .16 + .5*smoothstep(.8,1.,down)*(1.-smoothstep(.3,1.4,abs(across)));
    float a = side*(drop*.62 + .1) + mist*(1. - smoothstep(.6,1.5,abs(across)));
    gl_FragColor = vec4(vec3(.86,.94,1.), a * smoothstep(0.,.03,down) * smoothstep(1.,.95,down) * .85);
    #include <colorspace_fragment>
  }`;
const plain = "varying vec2 tex; void main(){ tex = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }";

export const showers: Room = {
  wall,
  tints: { tile: "#8c9cc4", grout: "#232c4c", lamp: "#dbeaff" },
  // Small tiles under a film of water, that runs to a plughole below the one that is on.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos * 3.2, cell = abs(fract(at) - .5), f = fwidth(at);
    float joint = smoothstep(.5,.5-max(.07,1.2*max(f.x,f.y)),max(cell.x,cell.y));
    vec3 color = mix(grout, tile, joint * (1. - .6*smoothstep(.3,1.,max(f.x,f.y)))) * (.075 + .1*near);
    vec2 hole = vec2(pos.x + ${-ON / 100}., (pos.y + 4.7) * 1.9);
    float far = length(hole), ring = sin(far*9. - clock*5.) * exp(-far*.7);
    color += shine(pos + vec2(.05,.12)*ring, vec2(.003,.02)) * (.24 + .22*near);
    color += lamp * (.2*exp(-far*far*.35) + .07*max(0.,ring));
    float grate = step(.28, abs(fract(far*5.) - .5));
    color = mix(color, grout*.12*(1.+2.*grate), 1. - smoothstep(.42,.46,far));
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.7,2.,pos.y));
  }`,
  lives({ patch, soft }) {
    const clock = { value: 0 };
    patch(WATER, 1, new THREE.ShaderMaterial({ uniforms: { clock }, vertexShader: plain, fragmentShader: falling, transparent: true, depthWrite: false }));
    const steam = [[-820, 0], [-430, 0.45], [120, 0.75]].map(([x, late]) => ({ x: x!, late: late!, mesh: patch({ x: x! - 190, y: 60, w: 380, h: 260 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false })) }));
    return (time) => {
      clock.value = time;
      for (const { x, late, mesh } of steam) {
        const u = (time / 13 + late + 0.35) % 1;
        mesh.position.set((x + 70 * Math.sin(u * 4 + late * 9)) / 100, (540 - 380 + 300 * u) / 100, mesh.position.z);
        mesh.scale.set(2.8 + 3 * u, 1.6 + 1.6 * u, 1);
        mesh.material.opacity = 0.16 * Math.sin(Math.PI * u);
      }
    };
  },
};
