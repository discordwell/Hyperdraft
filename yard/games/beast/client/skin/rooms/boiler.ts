import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";

// The boiler room (2026-12-23): the boiler has a face. Two gauges look out over a grate full of fire, which grins, and the
// fire throws the grate's bars across the floor. Two night guards have barricaded themselves in with it.

const { deep, steel, light, signal } = ROOM_INKS.boiler;
const TAU = Math.PI * 2;

/** The boiler's middle, across; its gauges; and its grate, with the box a patch lays over it. */
const AT = -345, EYES = [-137, 137] as const, EYE = { y: 206, r: 74 } as const;
const GRIN = { x: AT - 300, y: 330, w: 600, h: 250 } as const;
const grin = (grow = 0): string => `M${AT - 278 - grow} ${352 - grow}Q${AT} ${446 - grow} ${AT + 278 + grow} ${352 - grow}Q${AT + 262 + grow} ${560 + grow} ${AT} ${566 + grow}Q${AT - 262 - grow} ${560 + grow} ${AT - 278 - grow} ${352 - grow}Z`;

const disc = (pen: Pen, x: number, y: number, r: number, fill: string | CanvasGradient): void => { pen.fillStyle = fill; pen.beginPath(); pen.arc(x, y, r, 0, TAU); pen.fill(); };
function ball(pen: Pen, x: number, y: number, r: number, ...colors: readonly string[]): CanvasGradient {
  const g = pen.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.05, x, y, r);
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
  return g;
}

/** Iron, and brass, from the lit side of a round thing to its dark one. */
const IRON = ["#8d5a47", "#5b3a36", "#33242a", "#1a1319"], COPPER = ["#ffcf94", "#c97a45", "#7c3b26", "#35160f"];

/** A pipe lying along the wall, or standing up on it, with a flange every so often. */
function pipe(b: Brush, x: number, y: number, long: number, thick: number, inks: readonly string[], up = false): void {
  if (up) {
    b.rect(x + 9, y, thick, long, "#12070799");
    b.rect(x, y, thick, long, b.across(x, x + thick, ...inks));
    for (let at = y + 40; at < y + long; at += 190) b.round(x - 9, at, thick + 18, 26, 6, b.across(x - 9, x + thick + 9, ...inks));
    return;
  }
  b.rect(x, y + 12, long, thick, "#12070799");
  b.rect(x, y, long, thick, b.shade(y, y + thick, inks[1]!, inks[0]!, inks[1]!, inks[2]!, inks[3]!));
  for (let at = x + 120; at < x + long; at += 330) b.round(at, y - 9, 28, thick + 18, 6, b.shade(y - 9, y + thick + 9, inks[1]!, inks[0]!, inks[2]!, inks[3]!));
}

/** A wheel that opens a pipe. */
function wheel(pen: Pen, x: number, y: number, r: number, ink = "#a8321f"): void {
  pen.lineCap = "round";
  for (const [off, color] of [[7, "#14080799"], [0, ink]] as const) {
    pen.strokeStyle = color;
    pen.lineWidth = r * 0.24;
    pen.beginPath();
    pen.arc(x + off, y + off, r, 0, TAU);
    pen.stroke();
    pen.lineWidth = r * 0.16;
    for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3 + 0.3; pen.beginPath(); pen.moveTo(x + off - Math.cos(a) * r, y + off - Math.sin(a) * r); pen.lineTo(x + off + Math.cos(a) * r, y + off + Math.sin(a) * r); pen.stroke(); }
  }
  pen.strokeStyle = "#ff8f5e90";
  pen.lineWidth = r * 0.07;
  pen.beginPath();
  pen.arc(x, y, r * 1.04, 2.2, 4.2);
  pen.stroke();
  disc(pen, x, y, r * 0.24, ball(pen, x, y, r * 0.24, "#ffc08a", "#8c2c1b"));
}

/** A gauge's face without its needle. */
function gauge(pen: Pen, x: number, y: number, r: number): void {
  disc(pen, x + 6, y + 12, r * 1.18, "#0d060799");
  disc(pen, x, y, r * 1.16, ball(pen, x, y, r * 1.16, ...COPPER));
  disc(pen, x, y, r, "#3a1c12");
  disc(pen, x, y, r * 0.94, ball(pen, x, y, r * 0.94, "#fff6da", "#f4dca6", "#c99a5e"));
  for (let k = 0; k <= 10; k++) {
    const a = 2.35 + k * 0.458, near = k % 5 === 0 ? 0.62 : 0.72;
    pen.strokeStyle = k > 7 ? "#c23a1f" : "#41261a";
    pen.lineWidth = k % 5 === 0 ? 7 : 4;
    pen.beginPath();
    pen.moveTo(x + Math.cos(a) * r * near, y + Math.sin(a) * r * near);
    pen.lineTo(x + Math.cos(a) * r * 0.84, y + Math.sin(a) * r * 0.84);
    pen.stroke();
  }
}
/** Its needle, pointing up from the middle of a picture `r` each way. */
function needle(pen: Pen, r: number): void {
  pen.fillStyle = "#241310";
  pen.beginPath();
  pen.moveTo(-r * 0.1, r * 0.24);
  pen.lineTo(0, -r * 0.7);
  pen.lineTo(r * 0.1, r * 0.24);
  pen.fill();
  disc(pen, 0, 0, r * 0.3, "#241310");
  disc(pen, -r * 0.09, -r * 0.1, r * 0.09, "#fff2d0");
}
/** Where the two needles rest, in turns from straight up: a little inward, both on whoever stands before it. */
const REST = [2.05, 1.72] as const;

/** The grate's bars and its lip, over the fire. */
function bars(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.boiler);
  b.within(new Path2D(grin()), () => {
    for (let x = AT - 268; x < AT + 280; x += 54) b.rect(x - 9, 330, 19, 250, b.across(x - 9, x + 10, "#120a0c", "#2b1a1a", "#120a0c"));
    b.rect(AT - 300, 466, 600, 15, b.shade(466, 481, "#3a211c", "#120a0c"));
  });
  pen.lineJoin = "round";
  for (const [width, color] of [[34, "#170d10"], [24, "#4b2f2c"], [8, "#9a5f45"]] as const) {
    pen.strokeStyle = color;
    pen.lineWidth = width;
    pen.stroke(new Path2D(grin(12)));
  }
}

function boiler(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.boiler), left = AT - 400, wide = 800;
  pipe(b, AT - 66, -40, 160, 132, IRON, true);
  b.round(left + 26, 52, wide, 690, 210, "#0d0607aa");
  b.round(left, 34, wide, 700, 210, b.across(left, left + wide, "#5a3a37", "#6d4640", "#4a3034", "#2c1f27", "#181218"));
  b.round(left + 26, 58, wide - 52, 650, 186, b.shade(58, FLOOR, "#7a5048", "#4d3134", "#33222a", "#221820"));
  // Rivets all along its edge, each with a bit of light.
  for (let k = 0; k < 44; k++) {
    const a = k * TAU / 44, x = AT + Math.sign(Math.cos(a)) * Math.min(1, Math.abs(Math.cos(a)) ** 0.62) * (wide / 2 - 13), y = 384 + Math.sign(Math.sin(a)) * Math.min(1, Math.abs(Math.sin(a)) ** 0.62) * 337;
    disc(pen, x, y, 9, "#1a1116");
    disc(pen, x - 1.5, y - 2, 6.5, ball(pen, x - 1.5, y - 2, 6.5, "#d99871", "#5b3a36"));
  }
  for (const side of EYES) {
    gauge(pen, AT + side, EYE.y, EYE.r);
  }
  wheel(pen, AT, 312, 38, "#8a4a31");
}

function fire(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.boiler), random = randomSource(7);
  b.within(new Path2D(grin()), () => {
    b.rect(AT - 300, 330, 600, 250, b.shade(340, 570, "#7a1a0a", "#d9481a", "#f58a2c", "#ffd074"));
    for (let k = 0; k < 13; k++) {
      const x = AT - 290 + k * 48, tall = 90 + random() * 100, w = 44 + random() * 26;
      b.form(k % 2 === 0 ? "#f9812a" : "#ffc658", `M${-w} 0C${-w} ${-tall * 0.5} ${-w * 0.1} ${-tall * 0.5} ${w * 0.1} ${-tall}C${w * 0.3} ${-tall * 0.6} ${w} ${-tall * 0.5} ${w} 0Z`, x, 572, 1);
    }
  });
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.boiler), random = randomSource(23);
  // Brick, warm where the fire reaches it.
  b.rect(-1920, 0, 3840, 1080, "#2b120d");
  for (let row = 0; row < 20; row++) for (let k = -20; k < 20; k++) {
    const x = k * 104 + (row % 2) * 52, y = row * 37;
    const v = random();
    b.round(x + 3, y + 3, 98, 31, 4, v > 0.86 ? "#8b482e" : v > 0.5 ? "#7a3c27" : v > 0.18 ? "#6d3422" : "#592819");
    b.rect(x + 6, y + 4, 90, 3, "#e08a5a30");
  }
  b.rect(-1920, 0, 3840, 190, b.shade(0, 190, "#150807f2", "#15080700"));
  b.glow(AT, 440, 1250, 560, "#ff7a2c4a");
  // The pipes: a copper pair to the right, a fat iron one under the ceiling, one that comes down at each side.
  pipe(b, -1920, 34, 3840, 92, IRON);
  pipe(b, AT + 300, 206, 1700, 50, COPPER);
  pipe(b, AT + 300, 286, 1165, 50, COPPER);
  pipe(b, 1090, 300, FLOOR - 300, 50, ["#c97a45", "#96502f", "#5e2c1d", "#2a120d"], true);
  pipe(b, -1920, 236, 1300, 58, COPPER);
  pipe(b, 1420, 110, FLOOR - 110, 96, IRON, true);
  pipe(b, -1240, 110, FLOOR - 110, 80, IRON, true);
  wheel(pen, 430, 232, 54);
  wheel(pen, -1010, 262, 46);
  gauge(pen, 800, 226, 58);
  pen.save();
  pen.translate(800, 226);
  pen.rotate(-0.7);
  needle(pen, 58);
  pen.restore();
  boiler(pen);
  fire(pen);
  bars(pen);
  for (const [i, side] of EYES.entries()) {
    pen.save();
    pen.translate(AT + side, EYE.y);
    pen.rotate(REST[i]!);
    needle(pen, EYE.r);
    pen.restore();
  }
  b.glow(AT, 470, 520, 250, `${light}70`);
  b.glow(AT, 700, 900, 120, `${signal}40`);
  // What the guards have piled against the door: a desk on its end, chairs, a crate, dark before the wall.
  for (const [x, y, w, h, a] of [[1290, 470, 210, 236, 0], [1330, 372, 260, 34, -0.12], [1480, 420, 60, 300, 0.2], [1180, 610, 150, 96, 0], [1380, 300, 26, 130, 0.35]] as const) {
    pen.save();
    pen.translate(x + w / 2, y + h / 2);
    pen.rotate(a);
    b.round(-w / 2, -h / 2, w, h, 6, b.across(-w / 2, w / 2, "#4b2419", "#2b130f", "#1f0d0b"));
    b.rect(-w / 2 + 4, -h / 2, 5, h, "#b35d3860");
    pen.restore();
  }
  b.rect(-1920, 560, 3840, 160, b.shade(560, FLOOR, `${deep}00`, `${deep}8c`));
  for (const side of [-1, 1]) b.rect(side < 0 ? -1920 : 1000, 0, 920, 1080, side < 0 ? b.across(-1920, -1000, `${deep}e0`, `${deep}00`) : b.across(1000, 1920, `${deep}00`, `${deep}e0`));
}

const flames = `
  varying vec2 tex;
  uniform sampler2D mouth;
  uniform float clock;
  void main(){
    float x = tex.x * 6., y = tex.y, t = clock;
    float high = .44 + .13*sin(x*2.3+t*2.1) + .1*sin(x*5.1-t*3.3) + .06*sin(x*11.+t*5.7);
    float heat = 1. - smoothstep(high-.42, high+.12, y + .05*sin(x*9.+y*14.-t*6.));
    vec3 color = mix(vec3(.24,.012,.004), vec3(.95,.13,.012), smoothstep(0.,.45,heat));
    color = mix(color, vec3(1.,.46,.05), smoothstep(.35,.75,heat));
    color = mix(color, vec3(1.,.86,.36), smoothstep(.72,1.,heat));
    gl_FragColor = vec4(color, texture2D(mouth, tex).a);
    #include <colorspace_fragment>
  }`;
const plain = "varying vec2 tex; void main(){ tex = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }";

export const boiler_room: Room = {
  wall,
  tints: { iron: "#3a1c14", edge: "#120706", blaze: "#ff7a26" },
  // Iron plates; the fire lies across them in the shadow of the grate's bars.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 grid = pos / vec2(2.3,1.6);
    vec2 seam = abs(fract(grid + .5) - .5) / fwidth(grid);
    vec3 color = iron * (.34 + .5*near);
    vec2 stud = fract(pos*vec2(5.,5.) + vec2(floor(pos.y*5.)*.5,0.)) - .5;
    color *= 1. + .35 * (1. - smoothstep(.12,.3,length(stud*vec2(1.,1.7)))) * (.3+.7*near);
    color = mix(edge*.6, color, .35+.65*smoothstep(.4,1.8,min(seam.x,seam.y)));
    color += shine(pos, vec2(.004,.05)) * (.12+.16*near);
    float down = pos.y + 7.4, slope = (pos.x + 3.45) / down;
    float reach = (1. - smoothstep(1.05,1.75,abs(slope))) * exp(-.17*(down-1.4));
    float gap = .5 + .5*cos(slope*21.);
    color += blaze * reach * (.1 + .5*smoothstep(.12,.7,gap)) * (.9+.1*sin(clock*5.1)*sin(clock*2.3));
    return color * (.92+.16*grit) * (1. - .6*smoothstep(-.4,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const clock = { value: 0 };
    const over = (paint: (pen: Pen) => void) => picture(GRIN.w, GRIN.h, (pen) => { pen.translate(-GRIN.x, -GRIN.y); paint(pen); });
    const mouth = over((pen) => { pen.fillStyle = "#fff"; pen.fill(new Path2D(grin())); });
    patch(GRIN, 1, new THREE.ShaderMaterial({ uniforms: { clock, mouth: { value: mouth } }, vertexShader: plain, fragmentShader: flames, transparent: true, depthWrite: false }));
    patch(GRIN, 2, new THREE.MeshBasicMaterial({ map: over(bars), transparent: true, depthWrite: false }));
    const glow = patch({ x: AT - 760, y: 150, w: 1520, h: 660 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    // Steam at a joint of the fat pipe, now and then.
    const steam = patch({ x: 170, y: 40, w: 300, h: 200 }, 4, new THREE.MeshBasicMaterial({ map: soft, color: "#ffd9b8", transparent: true, depthWrite: false }));
    return (time) => {
      clock.value = time;
      glow.material.opacity = 0.17 + 0.035 * Math.sin(time * 5.1) * Math.sin(time * 2.3);
      const u = (time / 7) % 1;
      steam.material.opacity = u < 0.6 ? 0.3 * Math.sin(Math.PI * u / 0.6) : 0;
      steam.scale.set(1.4 + 3 * u, 1 + 1.8 * u, 1);
      steam.position.y = (540 - 150 + 90 * u) / 100;
    };
  },
};
