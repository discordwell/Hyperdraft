// The title's street: Lantern Row's painting taken apart (tools/title/cut.py) and stood up again as a street in depth. Its
// walls, its stones, the marquee, the bell and the arm it hangs from stand where the painter saw them, and the painting is
// thrown on them from the painter's own eye, so from there it is the painting; from a step beside it the near things move
// over the far ones, and a car's lamps fall on it as on a street.
//
// Every length is in the height of the painter's eye over the stones. x goes right, y up, and z toward us.

import * as THREE from "three";
import { ahead } from "../shared/assets/ahead.ts";
import { fileAt } from "../shared/assets/carried.ts";
import { again } from "../shared/assets/retry.ts";
import type { Rect } from "../shared/layout/screens.ts";
import { TITLE_AUGIE } from "../shared/layout/title-picture.ts";
import type { Body } from "./body.ts";
import { CUTS, PAINTING, SHEET } from "./title-cuts.gen.ts";
import { birdsAt, breathAt, bellAt, bulbAt, carAt } from "./title-night.ts";

/** The painter's eye, read off the painting: how far a thing one unit wide and one deep is drawn, and where he looked. */
const EYE = { f: 1314, x: 836, y: 710.6 } as const;

type Spot = readonly [x: number, y: number, deep: number];
/** The point of the street that the painting shows at (`x`, `y`), `deep` before the painter. */
const there = ([x, y, deep]: Spot): THREE.Vector3 => new THREE.Vector3(((x - EYE.x) * deep) / EYE.f, 1 - ((y - EYE.y) * deep) / EYE.f, -deep);
/** How deep the stones are at a row of the painting. */
const stones = (y: number): number => EYE.f / (y - EYE.y);

// The street's plan, off the lines where its walls meet the stones: the theatre's side from the far corner to past the
// painting's right edge, the end of the street, and the other side.
const FOOT = { far: [585, 757.8], near: [1762, 819.8], end: [358, 757.8], left: [-240, 831.5] } as const;
const deepest = stones(FOOT.far[1]);
const TOP = -90;
const [corner, close] = [there([...FOOT.far, deepest]), there([...FOOT.near, stones(FOOT.near[1])])];
/** The theatre's wall as a line on the plan, and out of it into the street. */
const along = new THREE.Vector2(close.x - corner.x, close.z - corner.z).normalize();
const out = new THREE.Vector2(-along.y, along.x);

/** How deep the theatre's wall is where the painting shows column `x`, `off` out from it into the street. */
function wall(x: number, off = 0): number {
  const [px, pz] = [corner.x + out.x * off, corner.z + out.y * off];
  const slope = (x - EYE.x) / EYE.f;
  // On the sight line of that column: (slope * d, -d); on the wall: p + s * along.
  return (px * along.y - pz * along.x) / (slope * along.y + along.x);
}

/** How far out into the street the marquee's face stands from the wall. */
const FACE = 3.4;
/** Where Augie stands. */
export const HIS_SPOT = there([TITLE_AUGIE.x * PAINTING.w, TITLE_AUGIE.feet * PAINTING.h, stones(TITLE_AUGIE.feet * PAINTING.h)]);
/** One pixel of the painting where he stands. */
const HIS_PIXEL = -HIS_SPOT.z / EYE.f;
/** The doorway behind him: where its floor is, and how tall a man is who stands in it (the painting's pixels). */
const DOOR = { x: 910, y: 767, tall: 236 } as const;
export const DOOR_SPOT = there([DOOR.x, DOOR.y, wall(DOOR.x)]);
export const DOOR_TALL = DOOR.tall / PAINTING.h;

/** Flat pieces of the street by their corners, each a fan about its first. */
function pieces(fans: readonly (readonly Spot[])[], normals: (at: THREE.Vector3, i: number) => THREE.Vector3): THREE.BufferGeometry {
  const at: number[] = [];
  const normal: number[] = [];
  const index: number[] = [];
  for (const fan of fans) {
    const first = at.length / 3;
    fan.forEach((s, i) => {
      const p = there(s);
      at.push(p.x, p.y, p.z);
      const n = normals(p, i);
      normal.push(n.x, n.y, n.z);
    });
    for (let i = 2; i < fan.length; i++) index.push(first, first + i - 1, first + i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  g.setIndex(index);
  return g;
}
const facing = (x: number, y: number, z: number) => () => new THREE.Vector3(x, y, z).normalize();

const SHARED = `
  uniform vec3 uFrom;
  uniform float uBeam, uTurn, uBreath;
  uniform sampler2D uHis;
  uniform vec4 uHisAt, uHisOn;
  uniform vec3 uHisSpot;
`;

/** The painting thrown on the street, with what the lamps add to it. */
function painted(u: Record<string, THREE.IUniform>, map: THREE.Texture, on: readonly [number, number, number, number]): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { ...u, map: { value: map }, uOn: { value: new THREE.Vector4(...on) } },
    vertexShader: `
      varying vec3 vAt, vFace, vPaint;
      void main() {
        vec4 p = modelMatrix * vec4(position, 1.0);
        vAt = p.xyz;
        vFace = normal;
        vPaint = vec3(${EYE.x.toFixed(1)} * -position.z + ${EYE.f.toFixed(1)} * position.x, ${EYE.y.toFixed(1)} * -position.z - ${EYE.f.toFixed(1)} * (position.y - 1.0), -position.z);
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      varying vec3 vAt, vFace, vPaint;
      uniform sampler2D map;
      uniform vec4 uOn;
      ${SHARED}
      // How much of the car's light Augie keeps off this place: his outline as the lamps see it, larger on a farther wall.
      float his() {
        float past = uHisSpot.z - vAt.z;
        if (past <= 0.0) return 0.0;
        vec3 q = mix(uFrom, vAt, (uFrom.z - uHisSpot.z) / (uFrom.z - vAt.z)) - uHisSpot;
        vec2 at = (q.xy - uHisAt.xy) / uHisAt.zw;
        float soft = 0.004 + 0.0022 * past, a = 0.0;
        for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
          vec2 s = at + vec2(i, j) * soft;
          a += s.x < 0.0 || s.y < 0.0 || s.x > 1.0 || s.y > 1.0 ? 0.0 : texture2D(uHis, uHisOn.xy + s * uHisOn.zw).r;
        }
        return a / 9.0;
      }
      void main() {
        vec4 c = texture2D(map, (vPaint.xy / vPaint.z + uOn.xy) / uOn.zw);
        if (c.a < 0.004) discard;
        // What is painted lit breathes with the lamp.
        vec3 lit = c.rgb * (1.0 + uBreath * smoothstep(0.12, 0.5, c.g));
        if (uBeam > 0.0) {
          vec3 way = vAt - uFrom;
          float far = length(way);
          float side = atan(way.x, -way.z) - uTurn, up = way.y / length(way.xz);
          float cone = 0.16 * exp(-side * side * 4.0) + 0.95 * exp(-side * side * 26.0);
          cone *= exp(-6.0 * pow(max(0.0, up - 0.16), 2.0) * 10.0);
          float falls = 0.5 + 0.5 * abs(dot(normalize(vFace), way / far));
          // The lit sign has light enough of its own.
          float light = uBeam * cone * falls * (1.0 - 0.92 * his()) * (1.0 - smoothstep(0.35, 0.8, c.g)) * 22.0 / (12.0 + far);
          lit += light * (c.rgb * vec3(1.8, 1.95, 1.7) + vec3(0.17, 0.115, 0.085));
        }
        gl_FragColor = vec4(lit, c.a);
      }`,
  });
}

/** The marquee's bulbs in the painting: across, down and their radius, the upper row and then the lower, from its corner on. */
const BULBS: readonly Spot[] = [
  [1254, 230, 8], [1275.5, 220, 8.5], [1298.5, 209.5, 9], [1323, 199, 9.5], [1349, 187, 10], [1376, 174.5, 10.3], [1403.5, 162, 10.6], [1433, 149, 11], [1464, 135, 11.6], [1496.5, 119.5, 12], [1531, 104, 12.4], [1566, 89.5, 13], [1601.5, 73.5, 13.3], [1638, 57.5, 13.8], [1674, 42, 14],
  [1255, 334.5, 8.4], [1277.5, 326, 8.6], [1301.5, 318, 9.3], [1326.5, 309, 9.6], [1353, 300.5, 10], [1381, 291, 10.6], [1409, 281, 11], [1439.5, 271.5, 11.4], [1470.5, 261.5, 11.8], [1503, 250.5, 12.2], [1535.5, 240, 12.4], [1570, 230, 12.8], [1604, 218, 13.2], [1639, 206, 13.6], [1674, 195, 14],
];

/** Each bulb out where it is painted lit, and the light round one that is lit. */
function bulbs(lit: THREE.IUniform<Float32Array>): THREE.Mesh {
  const at: number[] = [];
  const spot: number[] = [];
  const index: number[] = [];
  BULBS.forEach(([x, y, r], i) => {
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
      const p = there([x + a * r * 3, y + b * r * 3, wall(x, FACE)]);
      at.push(p.x, p.y, p.z);
      spot.push(a * 3, b * 3, i);
    }
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute("spot", new THREE.Float32BufferAttribute(spot, 3));
  g.setIndex(index);
  return new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { uLit: lit },
    vertexShader: `attribute vec3 spot; varying vec2 vSpot; varying float vLit; uniform float uLit[${BULBS.length}];
      void main() { vSpot = spot.xy; vLit = uLit[int(spot.z + 0.5)]; gl_Position = projectionMatrix * modelMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec2 vSpot; varying float vLit;
      void main() {
        float r = length(vSpot);
        float glass = (1.0 - smoothstep(0.92, 1.12, r)) * (1.0 - vLit);
        vec3 dull = mix(vec3(0.36, 0.2, 0.12), vec3(0.62, 0.42, 0.26), smoothstep(0.7, 0.0, length(vSpot - vec2(-0.3, -0.35))));
        float glow = 0.16 * vLit * exp(-1.1 * r * r) * smoothstep(3.0, 1.6, r);
        // One that is out takes its light off the board round it.
        float gone = 0.34 * (1.0 - vLit) * exp(-0.7 * r * r) * smoothstep(3.0, 1.4, r) * smoothstep(0.9, 1.15, r);
        gl_FragColor = vec4(dull * glass + vec3(1.0, 0.78, 0.42) * glow + vec3(0.2, 0.08, 0.05) * gone, glass + gone);
      }`,
  }));
}

/** Birds far over the roofs, small and dark on the sky. */
const FLOCK = [[0, 0, 1], [-26, 9, 0.86], [-45, -7, 0.8], [-61, 15, 0.7], [-95, 3, 0.74]] as const;
function birds(): THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {
  const at: number[] = [];
  const bird: number[] = [];
  FLOCK.forEach(([x, y, k], i) => {
    // Two wings, each a long thin triangle from the body to its tip.
    for (const s of [-1, 1]) for (const [a, b, tip] of [[0, -1.6, 0], [0, 1.8, 0], [s * 11, 0, 1]] as const) {
      at.push(x + a * k, y + b * k, 0);
      bird.push(tip * k, i * 1.7);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute("bird", new THREE.Float32BufferAttribute(bird, 2));
  const deep = 160;
  const m = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uAt: { value: new THREE.Vector2() } },
    vertexShader: `attribute vec2 bird; uniform float uTime; uniform vec2 uAt;
      void main() {
        // They beat a few times and then hold their wings out.
        float beat = sin(uTime * 9.0 + bird.y * 2.0) * smoothstep(-0.3, 0.4, sin(uTime * 1.1 + bird.y));
        vec2 p = uAt + position.xy + vec2(-2.0 * abs(bird.x), -bird.x * (2.5 + 6.0 * beat));
        gl_Position = projectionMatrix * vec4((p.x - ${EYE.x.toFixed(1)}) * ${(deep / EYE.f).toFixed(5)}, 1.0 - (p.y - ${EYE.y.toFixed(1)}) * ${(deep / EYE.f).toFixed(5)}, ${(-deep).toFixed(1)}, 1.0);
      }`,
    fragmentShader: "void main() { gl_FragColor = vec4(0.24, 0.0, 0.11, 0.9); }",
  });
  const mesh = new THREE.Mesh(g, m);
  return mesh;
}

/** Rain through the marquee's light, for the nights it rains: three depths of short strokes. */
function rain(): THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {
  return new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uShape: { value: 1.8 }, uMuch: { value: 0 } },
    vertexShader: "varying vec2 vAt; void main() { vAt = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `varying vec2 vAt; uniform float uTime, uShape, uMuch;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        float a = 0.0;
        for (int i = 0; i < 3; i++) {
          float k = float(i), many = 46.0 + 34.0 * k, fast = 2.6 - 0.5 * k;
          vec2 p = vec2((vAt.x * uShape + vAt.y * 0.17) * many / 1.8, vAt.y * (2.2 + 0.9 * k));
          float col = floor(p.x);
          p.y += uTime * fast * (0.85 + 0.3 * hash(vec2(col, k)));
          vec2 cell = vec2(col, floor(p.y));
          if (hash(cell + k * 17.0) < 0.55) continue;
          float x = fract(p.x) - 0.2 - 0.6 * hash(cell + 3.1), y = fract(p.y);
          a += smoothstep(0.055, 0.0, abs(x)) * smoothstep(0.0, 0.06, y) * smoothstep(0.24 - 0.03 * k, 0.05, y) * (0.5 - 0.11 * k);
        }
        gl_FragColor = vec4(1.0, 0.72, 0.74, a * uMuch * (0.55 + 0.45 * vAt.x));
      }`,
  }));
}

/** How deep what the eye keeps still is: a step to the side moves nearer things against it, and farther ones with it. */
const PIVOT = 17;
/** How far it steps to each side and up, at most. */
export const STEP = { x: 0.34, y: 0.1 } as const;

async function picture(name: string): Promise<THREE.Texture> {
  const t = await ahead.hold(again(() => new THREE.TextureLoader().loadAsync(fileAt(`title/${name}.webp`))));
  t.flipY = false;
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
  t.anisotropy = 4;
  return t;
}

export type Moment = {
  readonly t: number;
  /** Where the eye has stepped, in shares of `STEP`, -1 to 1. */
  readonly eye: { readonly x: number; readonly y: number };
  /** How hard it rains, 0 to 1. */
  readonly wet: number;
};

export class TitleStreet {
  /** The street behind whoever stands in it, and what hangs before the doorway. */
  readonly back = new THREE.Scene();
  readonly front = new THREE.Scene();
  readonly over = new THREE.Scene();
  /** The rain, over everybody. */
  readonly weather = new THREE.Scene();
  readonly camera = new THREE.Camera();
  private readonly u = {
    uFrom: { value: new THREE.Vector3(0, 2.1, 2.5) }, uBeam: { value: 0 }, uTurn: { value: 0 }, uBreath: { value: 0 },
    uHis: { value: null as THREE.Texture | null }, uHisAt: { value: new THREE.Vector4(0, 0, 1, 1) }, uHisOn: { value: new THREE.Vector4() }, uHisSpot: { value: HIS_SPOT.clone() },
  };
  private readonly lit = { value: new Float32Array(BULBS.length).fill(1) };
  private readonly bell: THREE.Mesh;
  private readonly hook: THREE.Vector3;
  private readonly flock = birds();
  private readonly drops = rain();
  private eye = { x: 0, y: 0 };
  private rect: Rect = { x: 0, y: 0, w: 1, h: 1 };

  /** The street with its pictures, once they have come. */
  static async load(): Promise<TitleStreet> {
    const [sky, city, front] = await Promise.all(["sky", "city", "front"].map(picture));
    return new TitleStreet(sky!, city!, front!);
  }

  private constructor(sky: THREE.Texture, city: THREE.Texture, front: THREE.Texture) {
    const whole = [0, 0, PAINTING.w, PAINTING.h] as const;
    const on = (c: readonly [number, number, number, number, number, number]) => [c[4] - c[0], c[5] - c[1], SHEET.w, SHEET.h] as const;
    const mesh = (scene: THREE.Scene, g: THREE.BufferGeometry, m: THREE.Material): THREE.Mesh => {
      const it = new THREE.Mesh(g, m);
      it.frustumCulled = false;
      it.matrixAutoUpdate = false;
      it.renderOrder = scene.children.length;
      scene.add(it);
      return it;
    };
    mesh(this.back, pieces([[[-300, -200, 300], [2000, -200, 300], [2000, 700, 300], [-300, 700, 300]]], facing(0, 0, 1)), painted({ ...this.u, uBeam: { value: 0 } }, sky, whole));
    this.flock.frustumCulled = false;
    this.flock.renderOrder = 1;
    this.back.add(this.flock);

    const [far, near, end, left] = [FOOT.far, FOOT.near, FOOT.end, FOOT.left];
    const lies = (x: number, y: number): Spot => [x, y, stones(y)];
    const paint = painted(this.u, city, whole);
    mesh(this.back, pieces([[lies(...end), lies(...far), lies(...near), lies(1762, 1040), lies(-240, 1040), lies(...left)]], facing(0, 1, 0)), paint);
    mesh(this.back, pieces([[[end[0], end[1], deepest], [far[0], far[1], deepest], [far[0], TOP, deepest], [end[0], TOP, deepest]]], facing(0, 0, 1)), paint);
    mesh(this.back, pieces([[[far[0], far[1], deepest], [near[0], near[1], wall(near[0])], [near[0], TOP, wall(near[0])], [far[0], TOP, deepest]]], facing(out.x, 0, out.y)), paint);
    mesh(this.back, pieces([[[left[0], left[1], stones(left[1])], [end[0], end[1], deepest], [end[0], TOP, deepest], [left[0], TOP, stones(left[1])]]], facing(1, 0, 0.1)), paint);

    // The arm comes straight out of the wall; the bell hangs near its end.
    const cut = painted(this.u, front, on(CUTS.arm));
    const [ax, ay, aw, ah] = CUTS.arm;
    const plate = there([ax + aw - 18, 200, wall(ax + aw - 18)]);
    // How far out its tip is: where its own line crosses the painting's column there.
    const slope = (ax - EYE.x) / EYE.f;
    const long = -(plate.x + slope * plate.z) / (out.x + slope * out.y);
    const tip = -(plate.z + out.y * long);
    const armAt = (x: number): number => {
      const k = (ax + aw - 18 - x) / (aw - 18);
      return 1 / ((1 - k) / -plate.z + k / tip);
    };
    mesh(this.front, pieces([[[ax, ay, armAt(ax)], [ax + aw, ay, armAt(ax + aw)], [ax + aw, ay + ah, armAt(ax + aw)], [ax, ay + ah, armAt(ax)]]], facing(0, 0, 1)), cut);
    const [bx, by, bw, bh] = CUTS.bell;
    const bd = armAt(bx + bw / 2);
    // Round, as the car's lamps see it.
    const round = (p: THREE.Vector3): THREE.Vector3 => new THREE.Vector3((p.x - there([bx + bw / 2, 0, bd]).x) * 1.1, 0.1, 1).normalize();
    this.bell = mesh(this.front, pieces([[[bx, by, bd], [bx + bw / 2, by, bd], [bx + bw / 2, by + bh, bd], [bx, by + bh, bd]], [[bx + bw / 2, by, bd], [bx + bw, by, bd], [bx + bw, by + bh, bd], [bx + bw / 2, by + bh, bd]]], round), painted(this.u, front, on(CUTS.bell)));
    this.hook = there([862, 150, bd]);

    // The marquee: its face stands out over the walk, its ceiling runs back from the face's foot to the wall, and its
    // pillar stands on the stones.
    const board = painted(this.u, front, on(CUTS.marquee));
    const face = (x: number, y: number): Spot => [x, y, wall(x, FACE)];
    const foot = (x: number): number => 354 - 0.312 * (x - 1243);
    const high = there(face(1300, foot(1300))).y;
    const ceiling = (x: number, y: number): Spot => [x, y, ((high - 1) * EYE.f) / (EYE.y - y)];
    const post = stones(812);
    mesh(this.over, pieces([[[1540, 330, post], [1665, 300, post], [1665, 819, post], [1540, 819, post]]], facing(-0.3, 0, 1)), board);
    mesh(this.over, pieces([[face(1226, foot(1226)), face(1772, foot(1772)), ceiling(1772, 322), ceiling(1551, 348), ceiling(1420, 382)]], facing(0, -1, 0)), board);
    mesh(this.over, pieces([[face(1226, TOP), face(1772, TOP), face(1772, foot(1772)), face(1226, foot(1226))]], facing(out.x, 0, out.y)), board);
    const lamps = bulbs(this.lit);
    lamps.frustumCulled = false;
    lamps.renderOrder = 9;
    this.over.add(lamps);
    this.drops.frustumCulled = false;
    this.weather.add(this.drops);
  }

  /** The outline the car's lamps throw on the wall behind him. */
  standsIn(body: Body, tall: number): void {
    const [p, s] = [body.shadow.getAttribute("position"), body.shadow.getAttribute("uv")];
    const n = p.count - 1;
    const px = (HIS_PIXEL * tall) / body.tall;
    this.u.uHis.value = body.sheet;
    this.u.uHisAt.value.set(p.getX(0) * px, p.getY(0) * px, (p.getX(n) - p.getX(0)) * px, (p.getY(n) - p.getY(0)) * px);
    this.u.uHisOn.value.set(s.getX(0), s.getY(0), s.getX(n) - s.getX(0), s.getY(n) - s.getY(0));
  }

  /** The street at a moment, its picture lying at `rect` on a page `w` by `h`. */
  show(m: Moment, rect: Rect, w: number, h: number): void {
    this.rect = rect;
    this.eye = { x: m.eye.x * STEP.x, y: m.eye.y * STEP.y };
    const k = rect.w / PAINTING.w;
    const { f } = EYE;
    const [n, z] = [0.5, 600];
    const px = rect.x + k * (EYE.x + (f * this.eye.x) / PIVOT);
    const py = rect.y + k * (EYE.y - (f * this.eye.y) / PIVOT);
    this.camera.projectionMatrix.set(
      (2 * k * f) / w, 0, 1 - (2 * px) / w, (-2 * k * f * this.eye.x) / w,
      0, (2 * k * f) / h, (2 * py) / h - 1, (-2 * k * f * (1 + this.eye.y)) / h,
      0, 0, (z + n) / (n - z), (2 * z * n) / (n - z),
      0, 0, -1, 0,
    );
    const car = carAt(m.t);
    this.u.uBeam.value = car?.bright ?? 0;
    if (car !== null) {
      this.u.uFrom.value.x = car.x;
      this.u.uTurn.value = car.turn;
    }
    this.u.uBreath.value = breathAt(m.t);
    for (let i = 0; i < BULBS.length; i++) this.lit.value[i] = bulbAt(i, m.t);
    const a = bellAt(m.t);
    const { x, y } = this.hook;
    this.bell.matrix.makeTranslation(x, y, 0).multiply(new THREE.Matrix4().makeRotationZ(a)).multiply(new THREE.Matrix4().makeTranslation(-x, -y, 0));
    const over = birdsAt(m.t);
    this.flock.visible = over !== null;
    if (over !== null) {
      this.flock.material.uniforms["uTime"]!.value = m.t;
      (this.flock.material.uniforms["uAt"]!.value as THREE.Vector2).set(540 + 560 * over, 205 - 175 * over + 12 * Math.sin(over * 5));
    }
    this.drops.visible = m.wet > 0;
    this.drops.material.uniforms["uTime"]!.value = m.t;
    this.drops.material.uniforms["uShape"]!.value = w / h;
    this.drops.material.uniforms["uMuch"]!.value = m.wet;
  }

  /** Where a spot of the street is on the page. */
  onPage(p: THREE.Vector3): { readonly x: number; readonly y: number } {
    const k = this.rect.w / PAINTING.w;
    const d = -p.z;
    return { x: this.rect.x + k * (EYE.x + EYE.f * ((p.x - this.eye.x) / d + this.eye.x / PIVOT)), y: this.rect.y + k * (EYE.y - EYE.f * ((p.y - 1 - this.eye.y) / d + this.eye.y / PIVOT)) };
  }

  /** How brightly a car's lamps fall on a spot of the street now, and from which side (-1 to 1). */
  lampsOn(p: THREE.Vector3): { readonly bright: number; readonly from: number } {
    const at = this.u.uFrom.value;
    const side = Math.atan2(p.x - at.x, at.z - p.z) - this.u.uTurn.value;
    return { bright: this.u.uBeam.value * Math.exp(-side * side * 6), from: Math.max(-1, Math.min(1, (at.x - p.x) / 8)) };
  }

  destroy(): void {
    for (const s of [this.back, this.front, this.over, this.weather])
      s.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        (o.material as THREE.ShaderMaterial).uniforms["map"]?.value?.dispose();
        o.material.dispose();
      });
  }
}
