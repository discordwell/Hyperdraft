import * as THREE from "three";
import { paintedTexture } from "../../../../packages/shell/src/cinema/painted-texture.ts";
import { PLACES, ROOM_INKS, brush, litBy, placeInks, randomSource, roomNamed, type Inks } from "./brush.ts";
import { containment } from "./containment.ts";
import { afraid, failing } from "./fear.ts";
import { greatDoor } from "./great-door.ts";
import { CONTAINMENT } from "./drawn-room.ts";
import { makeRoom, standingWall, vertex } from "./room.ts";
import { ROOMS } from "./rooms/index.ts";
import { steelBehind } from "./steel-behind.ts";
import { PASSER, lampAt, openingOf, passerAt, passerPath, type OnWall } from "./lives.ts";

/**
 * The wall's texture's share of its full 3840 by 1080 on a phone (the YARD kit, beast stage 2, 2026-12-19): a phone's
 * stage is at most 2048 buffer px across (the shell's 3D caps), and it sees about half the wall, so 2560 by 720 still gives
 * it a texture pixel for every buffer pixel, at 7.4 MB where the full one takes 16.6.
 */
export const PHONE_WALL = 2 / 3;

/** Whether the page is laid out for a phone now (the shell's app root says its form). */
const onPhone = (): boolean => typeof document !== "undefined" && document.querySelector('[data-form="phone"]') !== null;

/** Has a pen go by a wall's own px on a canvas `k` of its 3840 by 1080: across from its middle, down from its top. */
const byTheWall = (pen: CanvasRenderingContext2D, k: number): void => pen.setTransform(k, 0, 0, k, 1920 * k, 0);

/** A wall as a texture, a smaller one on a phone. */
function wallTexture(paint: (pen: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const k = onPhone() ? PHONE_WALL : 1;
  return paintedTexture(Math.round(3840 * k), Math.round(1080 * k), (pen) => {
    byTheWall(pen, k);
    paint(pen);
  });
}

/** What the sign over the wall's door says: the place's name, that he is on air, or no sign at all. */
type Sign = "place" | "on air" | "none";

/** The sign over the wall's door: how wide and tall, and how far up from the door's middle, in the wall's px; the door's middle is `DOOR` down. */
const SIGN = { w: 316, h: 65, up: 326 }, DOOR = 483;
function signOver({ rect, text }: ReturnType<typeof brush>, { deep, steel }: Inks, says: string, onAir = false): void {
  rect(-SIGN.w / 2, -SIGN.up, SIGN.w, SIGN.h, deep);
  rect(-146, -318, 292, 48, onAir ? "#c23125" : steel);
  text(says, 0, -281, 35, "#fff5d8");
}

/** A sign with another name on it, to hang over the wall's own; `at`: its middle, in the wall's px. */
function hungSign(palette: Inks, says: string, [x, y]: readonly [number, number]): THREE.Mesh {
  const map = paintedTexture(SIGN.w * 2, SIGN.h * 2, (paint) => {
    paint.scale(2, 2);
    paint.translate(SIGN.w / 2, SIGN.up);
    signOver(brush(paint, palette), palette, says);
  });
  map.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(SIGN.w / 100, SIGN.h / 100), new THREE.MeshBasicMaterial({ map }));
  // The wall is 100 px to a unit, its middle at the stage's.
  mesh.position.set(x / 100, (540 - y) / 100, -5.79);
  return mesh;
}

/** Hangs up the name a scene says (StageScene.scenery `sign`), and takes it down with it. */
function nameHangs(root: THREE.Group, palette: Inks, at: readonly [number, number] = [0, DOOR - SIGN.up + SIGN.h / 2]): (scenery?: Readonly<Record<string, string | number>>) => void {
  let hung: { readonly says: string; readonly mesh: THREE.Mesh } | null = null;
  return (scenery) => {
    const says = scenery?.["sign"];
    if (typeof says === "string" && hung?.says !== says) {
      hung?.mesh.removeFromParent();
      hung = { says, mesh: hungSign(palette, says, at) };
      root.add(hung.mesh);
    }
    if (hung !== null) hung.mesh.visible = says !== undefined;
  };
}

/** The wall of a place, `k` of its 3840 by 1080, to paint with at once: nothing paints it again. */
export function paintedWall(backdrop: string, sign: Sign, k: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(3840 * k);
  canvas.height = Math.round(1080 * k);
  const paint = canvas.getContext("2d")!;
  byTheWall(paint, k);
  const room = roomNamed(backdrop);
  if (room === null) paintWall(paint, backdrop, sign);
  else ROOMS[room].wall(paint);
  return canvas;
}

function paintWall(paint: CanvasRenderingContext2D, backdrop: string, sign: Sign): void {
  const palette = placeInks(backdrop);
  const { deep, steel, light, signal, label } = palette;
  const outside = palette === PLACES[2];
  const offices = palette === PLACES[1];
  const random = randomSource([...backdrop].reduce((sum, char) => sum * 31 + char.charCodeAt(0) | 0, 17));
  const tau = Math.PI * 2;
  const { rect, shade, glow, text, caution } = brush(paint, palette);
  rect(-1920, 0, 3840, 1080, shade(0, 735, deep, steel, outside ? "#ee856b" : deep));
  if (outside) {
    for (let star = 0; star < 520; star++) rect(random() * 3840 - 1920, random() * 400, 2, 2, "#fff9");
    glow(470, 216, 330, 330, "#ffe4c538");
    paint.beginPath();
    paint.arc(470, 216, 76, 0, tau);
    paint.fillStyle = "#ffefd6";
    paint.fill();
    for (let left = -1920; left < 1920; left += 83) {
      const top = 320 + random() * 190;
      rect(left, top, 84, 400, "#1d3046");
      rect(left + 31, top - 42, 3, 42, deep);
      for (let pane = 0; pane < 12; pane++) rect(left + 10 + pane % 3 * 22, top + 15 + Math.floor(pane / 3) * 26, 14, 7, random() > 0.7 ? "#ffc385" : steel);
    }
  } else {
    for (let left = -1920; left < 1920; left += 120) {
      rect(left, 0, 117, 730, shade(0, 660, deep, steel, deep));
      rect(left, 0, 2, 650, "#ffffff18");
    }
    for (const top of [93, 115, 144, 181]) {
      rect(-1920, top, 3840, 18, shade(top, top + 18, deep, steel, deep));
      for (let left = -1900; left < 1920; left += 178) rect(left, top - 2, 9, 22, "#08111f");
    }
  }
  for (const side of [-1, 1]) {
    for (let bay = 0; bay < 4; bay++) {
      const center = side * (565 + bay * 430);
      const edge = center - 198;
      const roof = outside ? 424 : 254;
      rect(edge, roof, 396, 490, deep);
      rect(edge + 14, roof + 12, 368, 456, shade(roof, 719, steel, deep, "#020c1c"));
      const tint = random() > 0.74 ? signal : light;
      if (outside) {
        for (let wire = 0; wire < 10; wire++) rect(edge, 360 + wire * 7, 396, 2, deep);
        rect(edge, 324, 11, 150, deep);
      } else {
        for (let post = 0; post <= 6; post++) rect(edge + post * 66, 188, 6, 66, deep);
        rect(edge, 188, 396, 6, deep);
        rect(edge, 214, 396, 3, deep);
      }
      if (offices) {
        for (let pane = 0; pane < 4; pane++) {
          const left = edge + 23 + pane * 89;
          const lit = random() > 0.42;
          rect(left, 277, 82, 305, shade(277, 582, lit ? "#ffd39a" : steel, lit ? "#ad7065" : deep, deep));
          for (let slat = 0; slat < 13; slat++) rect(left, 279 + slat * 13, 82, 5, "#19152e88");
          rect(left + 9, 498, 55, 37, deep);
          rect(left + 32, 534, 6, 21, deep);
          rect(left, 554, 83, 33, deep);
        }
      } else {
        const lintel = roof + 64;
        rect(edge + 32, lintel, 332, 330, shade(lintel, 708, steel, deep, "#040f1b"));
        glow(center, lintel, 235, 205, tint + "55");
        for (let bar = 0; bar < 11; bar++) {
          const left = edge + 40 + bar * 31;
          rect(left, lintel, 13, 391, deep);
          rect(left, lintel, 2, 350, tint + "65");
        }
        rect(edge + 29, lintel + 134, 338, 14, deep);
        rect(center - 69, lintel - 10, 138, 6, tint);
        const n = bay * 2 + (side === 1 ? 2 : 1);
        // No door is number 05: that is read as somebody's name (content/her-name.ts).
        text(`0${n < 5 ? n : n + 1}`, edge + 54, lintel - 21, 31, "#cdf4fa99");
      }
      const pillar = center + side * 211;
      rect(pillar - 29, roof - 30, 58, 516, "#060e1a");
      rect(pillar - 19, roof - 28, 38, 505, steel);
      rect(pillar - 14, roof - 25, 28, 490, deep);
      rect(pillar - 4, roof + 13, 8, 103, tint);
      glow(pillar, roof + 64, 61, 138, tint + "66");
      caution(pillar - 23, 623, 46, 13);
      rect(edge, 643, 396, 80, deep);
      rect(edge, 644, 396, 4, steel);
      for (const offset of [-128, 128]) {
        rect(center + offset - 35, 684, 70, 5, light);
        glow(center + offset, 684, 104, 38, light + "58");
      }
    }
  }
  paint.save();
  paint.translate(0, DOOR);
  function arc(radius: number, width: number, color: string, start = 0, end = tau) {
    paint.beginPath();
    paint.arc(0, 0, radius, start, end);
    paint.strokeStyle = color;
    paint.lineWidth = width;
    paint.stroke();
  }
  glow(0, -70, 610, 488, light + "49");
  arc(155, 310, "#060e19");
  arc(292, 21, steel);
  arc(300, 2, light + "66");
  arc(257, 27, steel);
  for (let segment = 0; segment < 80; segment++) {
    const angle = tau * segment / 80;
    arc(292, segment % 5 === 0 ? 20 : 9, deep, angle, angle + 0.014);
    if (segment % 5 === 0) arc(276, 7, segment % 20 === 0 ? signal : light, angle + 0.03, angle + 0.36);
    arc(253, 10, "#08182a", angle, angle + 0.031);
  }
  paint.save();
  paint.beginPath();
  paint.arc(0, 0, 235, 0, tau);
  paint.clip();
  rect(-240, -240, 480, 480, shade(-235, 230, deep, steel, deep));
  for (let row = -222; row < 240; row += 38) {
    rect(-240, row, 480, 4, "#020b1866");
    rect(-240, row + 4, 480, 2, "#d4faff13");
  }
  // How deep it lies: the cells two floors down, the offices one. An 02 was read as O5 in the wet floor (2026-12-25).
  text(["−2", "−1", "0"][PLACES.indexOf(palette)] ?? "", 0, 31, 174, "#cef7ff40");
  rect(-8, -240, 16, 480, deep);
  rect(-2, -240, 4, 480, light);
  glow(0, 0, 80, 340, light + "64");
  paint.restore();
  for (const side of [-1, 1]) {
    for (const top of [-140, -40, 60]) {
      const left = side * 292 - 57;
      rect(left, top, 114, 87, "#071523");
      rect(left + 6, top + 6, 102, 68, shade(top, top + 74, steel, deep));
      rect(left + 9, top + 8, 96, 3, "#bbfaff55");
      caution(left + 29, top + 31, 56, 16);
    }
  }
  if (sign !== "none") signOver(brush(paint, palette), palette, sign === "on air" ? "●  ON AIR" : label, sign === "on air");
  paint.restore();
  rect(-1920, 518, 3840, 210, shade(518, 728, deep + "00", deep + "ac"));
  glow(0, 686, 1780, 135, light + "39");
}

function cyclorama(backdrop: string, title: boolean) {
  const texture = wallTexture((paint) => paintWall(paint, backdrop, title ? "on air" : "place"));
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** The cells that live, from the wall's middle out: on the title both sides, in a fight his own alone, since the other has the plates of what is loose before it. */
const CELLS = { title: [[-1, 0], [1, 0], [-1, 1], [1, 1]], fight: [[-1, 0], [-1, 1]] } as const;
/** The sign over the title's door (`paintedWall`), and the dot on it. */
const ON_AIR = { sign: { x: -146, y: 165, w: 292, h: 48 }, dot: { x: -101, y: 180, w: 18, h: 18 } } as const;

/**
 * What lives on the wall while nobody does anything (lives.ts): dark laid over a cell as its lamp stutters, and over the
 * title's sign as it does; somebody who goes by behind the bars. At the time 0 of a stage held still it is as it was painted.
 */
function wallLives(backdrop: string, title: boolean, plane: THREE.PlaneGeometry): { readonly root: THREE.Group; animate(time: number): void } {
  const root = new THREE.Group(), offices = placeInks(backdrop) === PLACES[1];
  const over = ({ x, y, w, h }: OnWall, near: number, material: THREE.MeshBasicMaterial): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> => {
    const mesh = new THREE.Mesh(plane, material);
    mesh.scale.set(w / 100, h / 100, 1);
    mesh.position.set((x + w / 2) / 100, (540 - y - h / 2) / 100, -5.8 + near);
    mesh.visible = false;
    root.add(mesh);
    return mesh;
  };
  const dark = (map: THREE.Texture | null, more: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({ color: "#02060e", transparent: true, depthWrite: false, map, ...more });
  const dims: { readonly mesh: ReturnType<typeof over>; readonly at: (t: number) => number }[] = [];
  const cells = CELLS[title ? "title" : "fight"], holes = cells.map(([side, bay]) => openingOf(backdrop, side, bay));
  const round = paintedTexture(64, 64, (paint) => {
    const g = paint.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (const [at, a] of [[0, 0.94], [0.4, 0.88], [0.7, 0.5], [1, 0]] as const) g.addColorStop(at, `rgb(255 255 255 / ${a})`);
    paint.fillStyle = g;
    paint.fillRect(0, 0, 64, 64);
  });
  holes.forEach((o, i) => {
    const room = offices ? { x: o.x - o.w * 0.12, y: o.y - o.h * 0.17, w: o.w * 1.24, h: o.h * 1.34 } : { x: o.x - o.w * 0.35, y: o.y - 190, w: o.w * 1.7, h: 520 };
    dims.push({ mesh: over(room, 0.02, dark(round)), at: (t) => 1 - lampAt(i + 11, t, i === 0 || i === 3) });
  });
  if (title) {
    dims.push({ mesh: over(ON_AIR.sign, 0.02, dark(null, { color: "#1a0a10" })), at: (t) => 0.8 * (1 - lampAt(90, t, true)) });
    dims.push({ mesh: over(ON_AIR.dot, 0.03, dark(round, { color: "#6d1712" })), at: (t) => 0.5 - 0.5 * Math.cos(t * 2.3) });
  }
  // He is drawn between the bars, which stand before him, and in the offices behind the panes; the picture of him goes by in the opening.
  const { w, h } = holes[0]!, high = h * PASSER.h, broad = h * PASSER.w;
  const he = paintedTexture(160, 300, (paint) => {
    paint.fillStyle = "#fff";
    paint.filter = "blur(2px)";
    paint.translate(5, 5);
    paint.fill(new Path2D(passerPath(150, 300)));
  });
  he.repeat.set(w / broad, h / high);
  const between = paintedTexture(w, h, (paint) => {
    paint.fillStyle = "#fff";
    paint.fillRect(0, 0, w, h);
    paint.fillStyle = "#2a2a2a";
    if (offices) for (let pane = 1; pane < 4; pane++) paint.fillRect(pane * 89 - 7, 0, 7, h);
    else {
      for (let bar = 0; bar < 11; bar++) paint.fillRect(bar * 31, 0, 13, h);
      paint.fillRect(0, 134, w, 14);
    }
    // No edge of the opening is seen on him: he comes out of the dark at its sides, and his feet are lost in it.
    paint.globalCompositeOperation = "multiply";
    const sides = paint.createLinearGradient(0, 0, w, 0), foot = paint.createLinearGradient(0, h * 0.6, 0, h);
    for (const [at, c] of [[0, "#000"], [0.12, "#fff"], [0.88, "#fff"], [1, "#000"]] as const) sides.addColorStop(at, c);
    for (const [at, c] of [[0, "#fff"], [0.9, "#000"]] as const) foot.addColorStop(at, c);
    for (const shade of [sides, foot]) {
      paint.fillStyle = shade;
      paint.fillRect(0, 0, w, h);
    }
  });
  const passers = holes.map((o) => over(o, 0.01, dark(he, { alphaMap: between, opacity: 0.86 })));
  return {
    root,
    animate(time) {
      for (const { mesh, at } of dims) {
        const deep = time === 0 ? 0 : at(time);
        mesh.visible = deep > 0.01;
        mesh.material.opacity = deep;
      }
      const now = time === 0 ? null : passerAt(5, time, holes.length);
      passers.forEach((mesh, i) => { mesh.visible = now?.cell === i; });
      if (now !== null) he.offset.set(1 - (now.across * (w + broad)) / broad, -0.02 * now.up);
    },
  };
}

const deck = `
  varying vec3 point;
  uniform vec3 lightTint, signalTint;
  uniform sampler2D reflection;
  uniform float clock;
  float line(float dist, float width){
    return 1. - smoothstep(width, width + max(fwidth(dist), .001), abs(dist));
  }
  void main(){
    vec2 pos = point.xz;
    float grit = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.005837))));
    float depth = 1. - smoothstep(-6.,2.,pos.y);
    vec2 grid = pos / vec2(1.6,1.15);
    vec2 tile = abs(fract(grid + .5) - .5) / fwidth(grid);
    float seam = 1. - smoothstep(.0,1.15,min(tile.x,tile.y));
    vec3 color = vec3(.006,.012,.026) + lightTint * (.014 + depth * .026);
    vec2 mirror = vec2(.5,.5-3.36/10.8) + vec2(pos.x*10.8/38.4,1.68)/(5.-pos.y);
    mirror += (grit-.5)*vec2(.002,.028)*(1.1-depth);
    color += texture2D(reflection,mirror,1.2).rgb * (.16+.36*depth);
    float shimmer = pos.x + .022 * sin(pos.y*90.) + .045 * (grit-.5);
    float strip = abs(mod(abs(shimmer) - 5.65 + 2.15,4.3)-2.15);
    color += lightTint * (.09 / (1. + shimmer*shimmer*2.) + .14*depth / (1.+strip*strip*4.));
    color *= (1.-.52*seam) * (.91+.16*grit);
    float radius = length(pos);
    float angle = atan(pos.y,pos.x);
    float broken = smoothstep(.1,.25,cos(angle*24.));
    color += lightTint * (.26*line(radius-3.18,.015) + .08*line(radius-3.36,.008) + .21*line(radius-3.27,.035)*broken);
    color += signalTint * line(pos.y+4.7,.115) * step(.5,fract((pos.x+pos.y)*1.8)) * .6;
    color += lightTint * (.45*line(pos.y+5.55,.024) + .16*exp(-abs(pos.y+5.55)*4.));
    float runway = abs(pos.x)-6.2;
    color += signalTint * (line(runway,.036)+.12*exp(-abs(runway)*6.)) * (.6+.3*sin(clock*1.8+pos.y));
    color *= 1. - .65 * smoothstep(-1.5,2.,pos.y);
    gl_FragColor = vec4(color,1.);
    #include <colorspace_fragment>
  }`;

const shafts = `
  varying vec2 tex;
  uniform vec3 lightTint;
  uniform float clock;
  void main(){
    float down = 1.-tex.y;
    float across = tex.x*2.-1.;
    float slope = (across-.46*tex.y)/(.09+.76*down);
    float cone = 1.-smoothstep(.4,1.,abs(slope));
    float haze = .86+.09*sin(slope*17.+clock)+.05*sin(slope*32.-clock*.6);
    float delta = (across-.46)*1.5;
    float lamp = .009/(.004+delta*delta+down*down*4.);
    gl_FragColor = vec4(lightTint, lamp + cone*haze*.32*tex.y*tex.y);
    #include <colorspace_fragment>
  }`;

type World = { root: THREE.Group; animate(time: number, mood?: Readonly<Record<string, number>>, scenery?: Readonly<Record<string, string | number>>): void };

/** A fight's place, with the open cage's bars that stand behind whoever is in it. */
export function makeWorld(backdrop: string, title: boolean): World {
  const place = placeAt(backdrop, title);
  if (title) return place;
  const steel = steelBehind(litBy(backdrop)["--lamp" as keyof ReturnType<typeof litBy>] as string);
  place.root.add(steel.mesh);
  return { root: place.root, animate(time, mood, scenery) { place.animate(time, mood, scenery); steel.stands(); } };
}

function placeAt(backdrop: string, title: boolean): World {
  if (backdrop === CONTAINMENT) return containment(wallTexture);
  const room = roomNamed(backdrop);
  if (room !== null) {
    // Regression (2026-12-23): O5's name came up over no door once her fight had a room of its own. In a room the plate is dark, its rim the room's metal.
    const { root, animate } = makeRoom(ROOMS[room], wallTexture), inks = ROOM_INKS[room], name = nameHangs(root, { ...inks, deep: inks.steel, steel: inks.deep }, ROOMS[room].name);
    return { root, animate(time, _mood, scenery) { animate(time); name(scenery); } };
  }
  const root = new THREE.Group();
  const palette = placeInks(backdrop);
  const clock = { value: 0 };
  const uniforms = { lightTint: { value: new THREE.Color(palette.light) }, signalTint: { value: new THREE.Color(palette.signal) }, clock };
  const plane = new THREE.PlaneGeometry();
  const wall = standingWall(plane, cyclorama(backdrop, title));
  const floor = new THREE.Mesh(plane, new THREE.ShaderMaterial({ uniforms: { ...uniforms, reflection: { value: wall.material.map } }, vertexShader: vertex, fragmentShader: deck }));
  floor.rotation.x = -Math.PI / 2;
  // It goes on past the stage's foot, for a page that shows more of it (the shell's `StageScene.below`), and ends short of the lens.
  floor.scale.set(40, 10, 1);
  floor.position.set(0, -1.68, -1);
  const lives = wallLives(backdrop, title, plane);
  root.add(wall, floor, lives.root);
  const fill = new THREE.HemisphereLight(0xe4f9ff, 0x9684aa, 1.42);
  const key = new THREE.DirectionalLight(0xffefd8, 2.05);
  key.position.set(-3, 5, 4);
  const rim = new THREE.DirectionalLight(palette.light, 2.7);
  rim.position.set(2, 3, -4);
  root.add(fill, key, rim);
  const beamMaterial = new THREE.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: shafts, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const beams: THREE.Mesh[] = [];
  const black = new THREE.MeshBasicMaterial({ color: "#07121e" });
  const tube = new THREE.MeshBasicMaterial({ color: "#d7ffff" });
  const warnings: THREE.MeshBasicMaterial[] = [];
  // The lamp over him is a light of its own: it stutters while he is afraid (fear.ts; asked for so, 2026-12-23: "one strip light stutters").
  const his = { tube: tube.clone(), light: new THREE.Color(palette.light) };
  const hisBeam = beamMaterial.clone();
  hisBeam.uniforms = { ...uniforms, lightTint: { value: his.light } };
  const box = new THREE.BoxGeometry();
  function girder(left: number, top: number, depth: number, width: number, height: number, length: number, material: THREE.Material) {
    const mesh = new THREE.Mesh(box, material);
    mesh.scale.set(width, height, length);
    mesh.position.set(left, top, depth);
    root.add(mesh);
    return mesh;
  }
  for (const side of [-1, 1]) {
    for (const offset of [3.3, 7.7, 12.1]) {
      const over = side < 0 && offset === 7.7;
      const beam = new THREE.Mesh(plane, over ? hisBeam : beamMaterial);
      beam.scale.set(side * 5.2, 5.54, 1);
      beam.position.set(side * (offset - 1.196), 1.05, -4);
      beams.push(beam);
      root.add(beam);
      girder(side * offset, 4.03, -4, .76, .38, .49, black).rotation.z = -.35 * side;
      girder(side * offset, 3.84, -3.74, .59, .088, .12, over ? his.tube : tube).rotation.z = -.35 * side;
      const warning = new THREE.MeshBasicMaterial({ color: palette.signal });
      warnings.push(warning);
      girder(side * (offset + .29), 4.06, -3.73, .07, .07, .07, warning);
    }
    if (palette !== PLACES[2]) {
      for (const offset of [4.3, 9.1]) {
        girder(offset * side, 3.72, -2.9, .36, .2, 5.4, black);
        girder(offset * side, 3.61, -2.9, .13, .04, 5.16, tube);
      }
      const cable = new THREE.QuadraticBezierCurve3(new THREE.Vector3(2 * side, 5, -4.4), new THREE.Vector3(5 * side, 1.62, -4.4), new THREE.Vector3(9 * side, 4.6, -4.4));
      root.add(new THREE.Mesh(new THREE.TubeGeometry(cable, 32, .027, 5, false), black));
    }
  }
  const random = randomSource(531);
  const dust = new THREE.BufferGeometry();
  const motes = new Float32Array(240 * 3);
  for (let index = 0; index < motes.length; index += 3) {
    motes[index] = random() * 27 - 13.5;
    motes[index + 1] = random() * 6 - 1.5;
    motes[index + 2] = random() * 4 - 4.6;
  }
  dust.setAttribute("position", new THREE.BufferAttribute(motes, 3));
  const air = new THREE.Points(dust, new THREE.PointsMaterial({ color: 0xfff1c4, size: .032, transparent: true, opacity: .56, depthWrite: false, blending: THREE.AdditiveBlending }));
  root.add(air);
  const name = nameHangs(root, palette), door = greatDoor(root, plane, wall.material.map!, palette.light, DOOR);
  return {
    root,
    animate(time, _mood, scenery) {
      clock.value = time;
      name(scenery);
      door(time, scenery);
      // Each in its own time (2026-12-23): all six went in one beat.
      warnings.forEach((warning, index) => warning.color.set(palette.signal).multiplyScalar(.55 + .45 * Math.sin(time * (3.3 + index * .23) + (time === 0 ? 0 : index * 2.2))));
      lives.animate(time);
      const bright = afraid() ? failing(time) : 1;
      his.tube.color.set(tube.color).multiplyScalar(.12 + .88 * bright);
      his.light.set(palette.light).multiplyScalar(bright);
      air.position.y = .19 * Math.sin(time * .42);
      air.rotation.z = .03 * Math.cos(time * .29);
      beams.forEach((beam, index) => {
        const swing = .065 * Math.sin(time * .57 + index * 1.7);
        beam.rotation.z = swing;
        beam.position.x = Math.sign(beam.scale.x) * (2.104 + index % 3 * 4.4) + 2.77 * Math.sin(swing);
      });
    },
  };
}
