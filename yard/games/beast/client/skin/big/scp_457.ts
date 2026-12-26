import * as THREE from 'three';
import type { Kit, Point } from '../kit.ts';
import { ARCH } from '../fire-now.ts';
import { type Bead, type Flat, Forge, type Hold, type Recipe, TAU, V, type Vec, bar, box, dice, mix, nut, plate, rivet, set, skin, step, turned } from './forge.ts';

// SCP-457 (2026-12-24, after its page: https://scp-wiki.wikidot.com/scp-457, and the painter's picture of it): a burning man for
// whom down is up, in the mouth of a furnace. He is slight, upright and calm. His legs are what is left of a wick, black and
// split, with the fire in the cracks; over them he is in a tailcoat that is fire itself, and his hair, his tie and the tails of
// that coat fall upwards from him. The furnace about him is old iron with a door as thick as a hand.
//
// His shapes are here, the furnace's too; how he stands, takes, strikes and goes out is ../scp_457.ts.
const { sin, cos, abs, max, min, PI, sqrt, sign } = Math;

export const SKIN = 5;
const IRON = 0, BRICK = 1, CHAR = 2, COAT = 3, VEST = 4, HAIR = 6, TIE = 7, SHOE = 8, BRASS = 9, EYE = 10, LINEN = 11, TAIL = 12, PIPE = 13;

/** The mouth of the furnace: half as wide as it is, its top and where its bow begins. */
export const MOUTH = { half: 86, top: 266, side: 180 } as const;
/** Where his heart is as he stands in the arch, for the light that goes out from him. */
const HEART = [0, 140, -34] as const;

export const FIRE: Recipe = {
  rim: .5,
  before: 'uniform vec4 fire; uniform float clock_;',
  made: `
  // fire.x: how much he has burned; fire.y: how bright the furnace is; fire.z: whether he burns at all.
  vec3 dyed = m.c; float fine = lumps(p * .9, px * .9), dirt = lumps(p * .06 + 5., px * .06), edge = edges(faces), facing_ = abs(seen.z);
  if (kind == ${IRON} || kind == ${BRICK} || kind == ${BRASS}) {
    float rust = smoothstep(.40, .68, dirt * .7 + fine * .35), worn = edge * smoothstep(.35, .7, fine);
    if (kind == ${IRON}) {
      m.c = mix(vec3(.052, .048, .050) * (.6 + .8 * dirt), vec3(.150, .066, .032) * (.6 + .7 * fine), rust * .85); m.c = mix(m.c, vec3(.24, .22, .20), worn * .5) * dyed;
      m.metal = .75 * (1. - .75 * rust); m.rough = mix(.42, .82, rust); m.high = lumps(p * .5, px * 2.) * .8 + fine * .3; m.rim = dyed.r > .9 ? .8 : .10;
    } else if (kind == ${BRICK}) {
      // Bricks, course on course, black with soot higher up.
      vec2 b = abs(faces.z) > .6 ? p.xy : vec2(p.z, p.y); float row = floor(b.y / 9.), off = mod(row, 2.) * 9.; vec2 q = vec2(mod(b.x + off, 18.) - 9., mod(b.y, 9.) - 4.5);
      float joint = max(smoothstep(8.1, 8.7, abs(q.x)), smoothstep(3.7, 4.2, abs(q.y)));
      m.c = mix(vec3(.110, .044, .026) * (.6 + .8 * thrown(vec3(floor((b.x + off) / 18.), row, 2.))), vec3(.016, .012, .011), max(joint * .8, smoothstep(40., 230., p.y) * .75)) * (.6 + .7 * fine) * .42;
      m.rough = .95; m.high = -joint * .9 + fine * .5; m.rim = -1.;
    } else { m.c = vec3(.46, .27, .09) * (.5 + .8 * fine); m.metal = .9; m.rough = .36; m.rim = .4; }
    // The light he throws on it, and what lies burning on its floor.
    vec3 to = vec3(${HEART.map(x => x.toFixed(1)).join()}) + vec3(6. * sin(clock_ * 7.), 5. * sin(clock_ * 9.3), 0.) - p; float far = length(to), low = exp(-max(0., p.y - 6.) * .022) * step(p.z, 6.);
    float falls = max(0., dot(faces, to / far)) / (1. + far * far * .00042), hot = kind == ${BRICK} ? (.10 + .62 * smoothstep(128., 24., length(to.xy))) : 1.8;
    m.lit = (m.c * 1.1 + vec3(.017, .0036, .0005)) * vec3(6.4, 1.45, .16) * fire.y * (falls * 1.25 + low * .9 * step(p.z, 0.)) * hot * (.9 + .1 * sin(clock_ * 11.));
  } else if (kind == ${CHAR} || kind == ${SHOE}) {
    // Charcoal: split along and across, and fire in the splits as far as he has any.
    vec3 q = p * vec3(.26, .078, .26) + (vec3(lump(p * .2), lump(p * .2 + 9.), lump(p * .2 + 21.)) - .5) * .8;
    vec2 cell = cells(q), hair = cells(p * vec3(.75, .42, .75) + 3.);
    float open = smoothstep(.44, .74, lumps(p * .085 + 11., px * .085) + .14 * fire.x), wide = .012 + .060 * open + px * .035, split = 1. - smoothstep(wide * .3, wide, cell.x), thin = 1. - smoothstep(.0, .09 + px * .1, hair.x);
    float heat = fire.z * (.30 + .85 * fire.x) * (.75 + .25 * sin(clock_ * 2.3 + p.y * .11)), near_ = 1. - smoothstep(0., wide * 3.2, cell.x);
    m.c = mix(vec3(.010, .008, .0075), vec3(.036, .028, .025), fine * .7 + .3 * cell.y) * (1. - .8 * split) * (1. - .30 * thin);
    if (kind == ${SHOE}) { m.c = vec3(.030, .020, .016) * (.6 + .8 * fine); split *= .5; near_ *= .4; }
    m.rough = .72; m.high = smoothstep(0., .35, cell.x) * 1.0 - thin * .25 + fine * .3; m.rim = .35 - 1.35 * step(.5, fire.z);
    m.lit = (vec3(3.8, .62, .030) * split * (.10 + 1.25 * open) + vec3(.85, .060, .002) * near_ * near_ * open) * heat;
  } else if (kind == ${COAT} || kind == ${VEST} || kind == ${TIE} || kind == ${TAIL}) {
    // Cloth that is burning and does not burn up. It is lit from within: hardly anything of the room's own lamps is to be seen on
    // it, and its form is told by its glow, gold along every edge that turns away, deep red where it lies in folds.
    float weave = lumps(p * vec3(.62, .12, .62) + vec3(0., -clock_ * .45, 0.), px * .62), heat = fire.z * (1.12 + .62 * fire.x);
    float turns_ = 1. - facing_, rimmed = smoothstep(.42, .98, turns_), over = clamp(dot(seen, vec3(-.42, .55, .72)), 0., 1.), folds = mix(.34, 1.06, sunk.x), flickers = .82 + .36 * lump(vec3(p.x * .11, p.y * .09 - clock_ * 2.1, 3.));
    m.c = mix(vec3(.205, .185, .180) * (.70 + .6 * weave) * mix(.35, 1.05, sunk.x), vec3(.020, .003, .001), fire.z);
    m.rough = .8; m.high = fine * .35 + weave * .5; m.rim = .3 - 1.3 * step(.5, fire.z);
    float crease = smoothstep(.62, .40, lumps(p * vec3(.20, .11, .20) + 9., px * .2)); vec3 glow = (vec3(.20, .0095, .0003) * (.3 + 1.1 * weave) + vec3(1.75, .27, .008) * pow(over, 3.) * (.45 + .8 * weave) * (1. - .62 * crease)) * (w.z > .85 ? 1.6 : 1.) + vec3(2.3, .80, .08) * rimmed * rimmed * flickers;
    if (kind == ${VEST}) glow = vec3(.055, .0022, .0001) * (.5 + .8 * weave) + vec3(.42, .036, .0010) * pow(over, 4.) + vec3(.8, .16, .008) * rimmed;
    if (kind == ${TIE}) { float a = clamp(w.y, 0., 1.); glow = mix(vec3(.040, .006, .002) + vec3(.7, .15, .01) * rimmed, vec3(2.4, 1.05, .16) * flickers, smoothstep(.12, .62, a + .3 * (weave - .5))); }
    m.lit = glow * heat * folds;
    // Where a tail of it goes up it is flame before it ends.
    if (kind == ${TAIL}) {
      float a = w.y, tongues = lumps(vec3(w.x * 7., a * 3.4 - clock_ * 1.5, w.z), 0.), gone = smoothstep(.20, .86, a + (tongues - .5) * .8 + abs(w.x - .5) * .55 * a);
      if (gone > .52 && fire.z > .02) discard;
      m.lit = mix(m.lit, mix(vec3(2.1, .62, .04), vec3(.85, .08, .003), smoothstep(.10, .50, gone)) * (.45 + .9 * tongues) * heat, smoothstep(.12, .55, a)); m.c *= 1. - .7 * a;
    }
  } else if (kind == ${SKIN} || kind == ${LINEN}) {
    // White gold: he is the lamp here, and his face its brightest part but for his hair. What lies deep in it is ember.
    float heat = fire.z * (.95 + .50 * fire.x), turns_ = 1. - facing_, over = clamp(dot(seen, vec3(-.45, .48, .75)), 0., 1.), deep = smoothstep(.95, .38, sunk.x), split = veins(p * .22 + 2., px * .22, .018) * smoothstep(.45, .7, lumps(p * .12, 0.)) * float(kind == ${SKIN});
    m.c = mix(vec3(.30, .235, .20) * (.80 + .28 * fine) * mix(.40, 1.08, sunk.x), vec3(.050, .020, .008), fire.z);
    if (kind == ${LINEN}) m.c = mix(vec3(.34, .30, .28) * mix(.5, 1., sunk.x), vec3(.05, .016, .004), fire.z);
    m.rough = .6; m.high = fine * .12 - split * .2; m.rim = .3 - 1.3 * step(.5, fire.z);
    vec3 glow = kind == ${SKIN} ? mix(vec3(.34, .046, .003), vec3(1.25, .62, .17), pow(over, 1.7) * (1. - .6 * deep)) : mix(vec3(.30, .04, .002), vec3(.95, .30, .035), over);
    m.lit = (glow * mix(1., .42, deep) + vec3(1.5, .78, .22) * turns_ * turns_ * turns_ + vec3(1.2, .5, .08) * split) * heat;
  } else if (kind == ${PIPE}) {
    m.c = mix(vec3(.42, .36, .30), vec3(.5, .12, .02), fire.z); m.rough = .6; m.rim = .1; m.lit = vec3(3.0, .78, .06) * fire.z * (.42 + .62 * fire.x) * (.7 + .5 * lumps(p * .5 - vec3(0., clock_ * 2., 0.), 0.)) + vec3(.52, .33, .035) * (1. - fire.z);
  } else if (kind == ${HAIR}) {
    float a = w.y / 27., heat = fire.z * (.7 + .4 * fire.x);
    m.c = mix(vec3(.30, .28, .28), vec3(.95, .62, .24), fire.z); m.rough = .6; m.rim = .1;
    m.lit = mix(vec3(2.6, 1.75, .82), vec3(2.5, .92, .13), clamp(a, 0., 1.)) * heat * (.75 + .35 * sin(a * 6. - clock_ * 9. + w.z * 40.));
  } else {
    float r = length(vec2(abs(w.x) - 3.0, w.y - 10.3)); m.c = vec3(.03, .012, .006); m.rough = .15; m.rim = .2;
    m.lit = vec3(3.2, 1.2, .16) * smoothstep(1.7, .3, r) * fire.z * (.55 + .5 * fire.x);
  }`,
};

// ---- flames --------------------------------------------------------------------------------------------------------------

/** What all of his fire is lumpy with, in the shaders' words. */
export const LICKS = `
  float thrown(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float lump(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(thrown(i), thrown(i + vec2(1,0)), f.x), mix(thrown(i + vec2(0,1)), thrown(i + vec2(1,1)), f.x), f.y); }
  float lumps(vec2 p) { return lump(p) * .5 + lump(p * 2.1 + 7.) * .28 + lump(p * 4.3 + 3.) * .15 + .035; }
`;
/** The time, how hot, and how much light falls on the stage, for every flame of his. */
export type Heat = { readonly fire: { value: THREE.Vector4 }; readonly clock_: { value: number } };
/**
 * Fire that is only light is added to what is behind it and covers none of it: it leaves the picture's alpha as it is. Whoever
 * goes out to strike is drawn alone on clear ground and laid over the page (the stage's `drawFront`), and with three's
 * `AdditiveBlending`, which counts every sheet as solid, his flames stood in black boxes there (seen on film, 2026-12-26).
 * Its light goes by its `opacity`, which is how one who comes or goes is drawn part way to nothing (`drawFaint`).
 */
const ONLY_LIGHT = {
  transparent: true, depthWrite: false, side: THREE.DoubleSide,
  blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
} as const;
/**
 * Fire that is only light: flat sheets, each a tongue or two that go up out of its foot. `seed` of a sheet: which one, how much
 * it leans to white, how quick it is and how much it narrows.
 */
export function flames(heat: Heat): THREE.MeshBasicMaterial {
  const material = new THREE.MeshBasicMaterial(ONLY_LIGHT);
  material.customProgramCacheKey = () => 'scp_457 flames';
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, heat);
    shader.vertexShader = `attribute vec4 seed; varying vec4 vSeed; varying vec2 at_;\n${shader.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vSeed = seed; at_ = uv;');
    shader.fragmentShader = `uniform vec4 fire; uniform float clock_; varying vec4 vSeed; varying vec2 at_;
      ${LICKS}
      ${shader.fragmentShader}`.replace('#include <map_fragment>', `
      {
        float t = clock_ * vSeed.z, y = at_.y, x = at_.x - .5, s = vSeed.x * 17.3;
        x += (lump(vec2(y * 2.2 - t * 1.1, s)) - .5) * .55 * y + (lump(vec2(y * 5. - t * 2.2, s + 4.)) - .5) * .20 * y;
        float wide = .30 * pow(max(0., 1. - y), .55) * mix(1., smoothstep(0., .16, y) * .5 + .5, vSeed.w), body = 1. - abs(x) / max(.001, wide);
        float eats = lumps(vec2(at_.x * 4.2 + s, y * 2.3 - t * 1.5)), strands = lumps(vec2((x + .12 * sin(y * 7. - t * 2. + s)) * 17. + s, y * 1.7 - t * 1.25));
        float much = smoothstep(0., .55, body + (eats - .62) * 1.5 * (.25 + y)) * smoothstep(1., .55, y);
        much *= mix(.55, 1.45, smoothstep(.36, .72, strands)) * smoothstep(-.01, .12, y);
        float hot = clamp(body * .8 + (1. - y) * .75 - .55 + (strands - .5) * .9 + vSeed.y, 0., 1.);
        vec3 c = mix(mix(vec3(.62, .028, .001), vec3(1.7, .30, .010), smoothstep(0., .45, hot)), vec3(2.1, 1.25, .38), smoothstep(.55, 1., hot));
        diffuseColor.rgb *= c * much * fire.z * (.55 + .55 * fire.x) * opacity;
      }`);
  };
  return material;
}
/**
 * A ribbon of fire that goes up from behind him, as the painter has the tails of his coat: gold along its edges and in the threads
 * that run through it, and gone in rags before it ends. Its line is laid anew for every picture (`lay`).
 */
export function ribbons(heat: Heat): THREE.MeshBasicMaterial {
  const material = new THREE.MeshBasicMaterial(ONLY_LIGHT);
  material.customProgramCacheKey = () => 'scp_457 ribbons';
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, heat);
    shader.vertexShader = `attribute vec4 seed; varying vec4 vSeed; varying vec2 at_;\n${shader.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vSeed = seed; at_ = uv;');
    shader.fragmentShader = `uniform vec4 fire; uniform float clock_; varying vec4 vSeed; varying vec2 at_;\n${LICKS}\n${shader.fragmentShader}`.replace('#include <map_fragment>', `
      {
        float t = clock_ * vSeed.z, y = at_.y, s = vSeed.x * 17.3, x = at_.x * 2. - 1.;
        x += (lump(vec2(y * 5. - t * 1.6, s)) - .5) * .7 * smoothstep(0., .4, y);
        float wide = mix(.86, .42, y) * (.70 + .6 * lump(vec2(y * 7. - t * 1.9, s + 2.))), body = 1. - abs(x) / wide, soft = max(.05, fwidth(body));
        float thread = 1. - abs(2. * lumps(vec2(x * 2.6 + .7 * sin(y * 10. - t * 2.2 + s), y * 6. - t * 1.7 + s)) - 1.), edge = smoothstep(0., .10, body) * (1. - smoothstep(.10, .55, body)), hot = clamp(pow(thread, 5.) * .9 + edge * .65, 0., 1.);
        float much = smoothstep(0., soft * 2., body) * (.30 + 1.1 * hot) * smoothstep(0., .10, y) * smoothstep(1., .62, y + (lumps(vec2(x * 2.4 + s, y * 5. - t * 2.)) - .5) * .7) * smoothstep(1., .72, y);
        diffuseColor.rgb *= mix(vec3(1.05, .13, .005), vec3(2.3, 1.15, .22), hot) * much * fire.z * (.62 + .5 * fire.x) * opacity;
      }`);
  };
  return material;
}
export class Ribbon {
  readonly mesh: THREE.Mesh; private readonly wide: number; private readonly n = 26;
  constructor(material: THREE.Material, wide: number, seed: number, quick: number) {
    const g = new THREE.PlaneGeometry(1, 1, 1, this.n);
    g.setAttribute('seed', new THREE.Float32BufferAttribute(Array.from({ length: g.getAttribute('position').count }, () => [seed, 0, quick, 0]).flat(), 4));
    this.wide = wide;
    this.mesh = new THREE.Mesh(g, material);
    this.mesh.renderOrder = 1;
    this.mesh.frustumCulled = false;
  }
  /** `at`: where its middle is at a share of its way, 0 at its root; `much`: how broad it is, of what it was made. */
  lay(at: (v: number) => Point, much: number): void {
    const p = this.mesh.geometry.getAttribute('position'), { n } = this;
    for (let i = 0; i <= n; i++) {
      const v = 1 - i / n, [x, y, z] = at(v), [ax, ay] = at(min(1, v + .02)), [bx, by] = at(max(0, v - .02)), l = Math.hypot(ax - bx, ay - by) || 1, w = this.wide * much / 2;
      for (const s of [0, 1]) p.setXYZ(i * 2 + s, x + (s * 2 - 1) * w * (ay - by) / l, y - (s * 2 - 1) * w * (ax - bx) / l, z);
    }
    p.needsUpdate = true;
  }
}
/** The thread of smoke that is left of him. */
export function smokes(heat: Heat): THREE.MeshBasicMaterial {
  const material = new THREE.MeshBasicMaterial({ color: 0xb9bfc8, transparent: true, depthWrite: false });
  material.customProgramCacheKey = () => 'scp_457 smoke';
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, heat);
    shader.vertexShader = `varying vec2 at_;\n${shader.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n at_ = uv;');
    shader.fragmentShader = `uniform float clock_; varying vec2 at_;\n${shader.fragmentShader}`.replace('#include <map_fragment>', `
      float y = at_.y, x = at_.x - .5 + (.10 * sin(y * 9. - clock_ * 1.5) + .06 * sin(y * 17. - clock_ * 2.3)) * smoothstep(0., .5, y), wide = .035 + .10 * y;
      diffuseColor.a = .55 * smoothstep(wide, wide * .15, abs(x)) * smoothstep(1., .35, y) * smoothstep(0., .04, y);`);
  };
  return material;
}
/** A sheet of flame `wide` by `high`, its foot at 0. */
export function sheet(wide: number, high: number, seed: number, white = 0, quick = 1, narrows = 1): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(wide, high).translate(0, high / 2, 0);
  g.setAttribute('seed', new THREE.Float32BufferAttribute([0, 1, 2, 3].flatMap(() => [seed, white, quick, narrows]), 4));
  return g;
}

// ---- the furnace ---------------------------------------------------------------------------------------------------------

type Bow = readonly [half: number, top: number, side: number];
/** The line of an arch from its right foot over to its left. */
const bowed = ([half, top, side]: Bow, n = 22): Flat => [[half, 0], ...Array.from({ length: n + 1 }, (_, k) => { const a = k / n * PI; return [half * cos(a), side + (top - side) * sin(a)] as const; }), [-half, 0]];

function furnace(it: Forge, house: THREE.Bone, door: THREE.Bone, wheel: THREE.Bone): void {
  const { w, h } = ARCH, half = w / 2 - 4, inner: Bow = [MOUTH.half, MOUTH.top, MOUTH.side], outer: Bow = [half, h - 3, 186], iron = (g: THREE.BufferGeometry, at: Point = [0, 0, 0], x = 0, y = 0, z = 0): void => it.put(house, IRON, 0xffffff, set(g, at, x, y, z));
  // The front of it: one thick casting, a bead round its mouth, a band round its edge with bolts through it.
  const ring = (a: Bow, b: Bow): Flat => [...bowed(a), ...[...bowed(b)].reverse()];
  iron(plate(ring(outer, inner), 26, 3), [0, 0, 11]);
  iron(plate(ring([half + 2, h - 1, 187], [half - 6, h - 9, 185]), 6, 1.4), [0, 0, 25]);
  iron(plate(ring([MOUTH.half + 6, MOUTH.top + 6, MOUTH.side + 1], inner), 6, 1.6), [0, 0, 24.6]);
  for (let k = 0; k < 15; k++) { const a = (k + .5) / 15, r = half - 14; const [x, y] = a < .24 ? [r, a / .24 * 176] : a > .76 ? [-r, (1 - a) / .24 * 176] : [r * cos((a - .24) / .52 * PI), 184 + (h - 17 - 184) * sin((a - .24) / .52 * PI)]; iron(rivet(4.2, 10), [x, y, 24]); }
  // Its sill, and the feet that carry it.
  iron(box(w + 2, 11, 44, 2), [0, 5.4, 12]); iron(box(w - 24, 4, 30, 1), [0, 12, 8]);
  for (const s of [-1, 1]) { iron(plate([[-15, 0], [15, 0], [12, 4], [9, 15], [-9, 15], [-12, 4]], 12, 1.4), [s * (half - 12), 0, 34]); for (const x of [-9, 9]) iron(nut(2.6), [s * (half - 12) + x, 4.4, 40.6]); }
  // Within: brick, back to a wall of it, and coals along its foot.
  const deep = -88;
  it.put(house, BRICK, 0xffffff, skin(44, 5, (u, v) => { const line = bowed([MOUTH.half + 1, MOUTH.top + 1, MOUTH.side], 40), k = min(line.length - 1.001, u * (line.length - 1)), i = Math.floor(k), a = line[i]!, b = line[i + 1]!; return [mix(a[0], b[0], k - i), mix(a[1], b[1], k - i), mix(deep, 0, v)]; }, false));
  it.put(house, BRICK, 0xffffff, set(plate(bowed([MOUTH.half + 2, MOUTH.top + 2, MOUTH.side]), 2, .2), [0, 0, deep - 1]));
  it.put(house, BRICK, 0xffffff, set(box(2 * MOUTH.half, 3, 90, .4), [0, 12, -44]));
  const throwOf = dice(457);
  for (let k = 0; k < 46; k++) { const r = 4 + 6 * throwOf(), s = throwOf() * 2 - 1; it.put(house, CHAR, 0xffffff, set(new THREE.IcosahedronGeometry(r, 1), [s * 78, 13 + r * .5 + 5 * abs(s), -52 - 28 * throwOf() - 6 * abs(s)], throwOf() * 3, throwOf() * 3)); }

  // Its door: thick, two bands across it, bolts all round, and a wheel that draws the bolts. It hangs on its right side.
  const leaf = (kind: number, g: THREE.BufferGeometry, at: Point = [0, 0, 0], x = 0, y = 0, z = 0): void => it.put(door, kind, 0xb5aca4, set(g, [at[0] - MOUTH.half - 3, at[1], at[2]], x, y, z)), own: Bow = [MOUTH.half + 4, MOUTH.top + 4, MOUTH.side];
  leaf(IRON, plate(bowed(own), 9, 1.8), [0, 0, 4]); leaf(IRON, plate(ring(own, [MOUTH.half - 8, MOUTH.top - 8, MOUTH.side - 2]), 5, 1.2), [0, 0, 10]); leaf(IRON, plate(ring([MOUTH.half - 4, MOUTH.top - 4, MOUTH.side], [MOUTH.half - 14, MOUTH.top - 14, MOUTH.side - 2]), 4, 1), [0, 0, -2]);
  for (const y of [66, 176]) { for (const z of [10.6, -2.6]) leaf(IRON, box(2 * MOUTH.half, 17, 4, 1.2), [0, y, z]); for (const x of [-66, -33, 0, 33, 66]) { leaf(IRON, rivet(3.2, 8), [x, y, 12.4]); leaf(IRON, rivet(3.2, 8).rotateY(PI), [x, y, -4.4]); } }
  for (let k = 0; k < 13; k++) { const a = (k + .5) / 13, [r, t] = [MOUTH.half - 2, MOUTH.top - 2]; const [x, y] = a < .26 ? [r, a / .26 * 170 + 6] : a > .74 ? [-r, (1 - a) / .26 * 170 + 6] : [r * cos((a - .26) / .48 * PI), MOUTH.side + (t - MOUTH.side) * sin((a - .26) / .48 * PI)]; leaf(IRON, rivet(3, 8), [x, y, 12.2]); leaf(IRON, rivet(3, 8).rotateY(PI), [x, y, -3.8]); }
  for (const y of [66, 176]) { leaf(IRON, turned([[0, 13], [5.6, 13], [6, 12], [6, -12], [5.6, -13], [0, -13]], 14, .3), [MOUTH.half + 4, y, 3]); iron(box(20, 15, 9, 1.6), [MOUTH.half + 14, y, 29]); }
  const on = (kind: number, g: THREE.BufferGeometry, at: Point = [0, 0, 0], x = 0, y = 0, z = 0): void => it.put(wheel, kind, 0xffffff, set(g, at, x, y, z));
  on(IRON, new THREE.TorusGeometry(22, 2.7, 10, 34)); on(IRON, turned([[0, 5], [4.6, 5], [6, 3.6], [6, -3]], 16, .4).rotateX(PI / 2)); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; on(IRON, bar(1.9, [4 * cos(a), 4 * sin(a), 0], [21.5 * cos(a), 21.5 * sin(a), 0], 8)); }
  on(BRASS, turned([[0, 2], [2.4, 1.6], [2.8, 0]], 12, .5).rotateX(PI / 2), [0, 0, 5]); on(IRON, bar(3.4, [0, 0, -9], [0, 0, 0], 12));
}

// ---- the man -------------------------------------------------------------------------------------------------------------

/** How tall he is in his own measure, to the top of his skull, and where his joints are as he stands. */
export const TALL = 186;
export const JOINTS = {
  hips: V(0, 97, 0), chest: V(0, 126, 0), neck: V(0, 156, -1), head: V(0, 163, 0),
  shoulder: [V(-17, 148.5, -1), V(17, 148.5, -1)], elbow: [V(-28, 121, 3), V(31, 120, -4)], wrist: [V(-35, 94, 12), V(18, 100, -12)],
  hip: [V(-5.9, 93, 0), V(5.9, 93, 0)], knee: [V(-6.3, 50, 2), V(6.5, 50, 2)], ankle: [V(-6.3, 8, -1), V(6.9, 8, -1)],
} as const;
export type Man457 = {
  readonly hips: THREE.Bone; readonly chest: THREE.Bone; readonly neck: THREE.Bone; readonly head: THREE.Bone; readonly lids: THREE.Bone; readonly hair: THREE.Bone;
  /** The left one is his right, which holds the card: upper arm, forearm. The hands are figures of their own. */
  readonly arms: readonly (readonly [THREE.Bone, THREE.Bone, THREE.Bone])[]; readonly legs: readonly (readonly [THREE.Bone, THREE.Bone, THREE.Bone])[];
  /** Each tail of his coat, from his waist on; and his tie. */
  readonly tails: readonly (readonly THREE.Bone[])[]; readonly tie: readonly THREE.Bone[];
};

type Ring = readonly [y: number, wide: number, front: number, back: number, z: number];
/** A place on a body of rings that stand one over the other, `a` round it from the front, out to its left as he sees it. */
function around(rings: readonly Ring[], pow: number): (a: number, v: number) => Point {
  return (a, v) => {
    const n = rings.length - 1, t = min(n - 1e-6, max(0, v * n)), i = Math.floor(t), u = t - i, at = (k: number): Ring => rings[min(n, max(0, k))]!, r = [0, 1, 2, 3, 4].map(q => { const [p0, p1, p2, p3] = [at(i - 1)[q]!, at(i)[q]!, at(i + 1)[q]!, at(i + 2)[q]!]; return p1 + .5 * u * (p2 - p0 + u * (2 * p0 - 5 * p1 + 4 * p2 - p3 + u * (3 * (p1 - p2) + p3 - p0))); });
    const s = sin(a), c = cos(a), x = sign(s) * abs(s) ** (2 / pow), z = sign(c) * abs(c) ** (2 / pow);
    return [x * r[1]!, r[0]!, r[4]! + z * (c > 0 ? r[2]! : r[3]!)];
  };
}
/** His head, in his own measure: how wide it is and how far it goes to the front and the back, from the chin up. */
const HEAD: readonly Ring[] = [[161, 2.6, 7.6, -2, 0], [162.2, 4, 8.6, 1, 0], [164.5, 5.6, 8.9, 5, 0], [167.5, 6.6, 8.6, 7.6, 0], [171, 7.5, 8.5, 8.9, 0], [175, 7.9, 8.7, 9.8, 0], [179, 7.6, 8.4, 9.9, 0], [182.4, 6.3, 6.9, 8.7, 0], [184.9, 4.1, 4.4, 6, 0], [186, .2, .2, .3, 0]];
/** What makes it a face: how far each place of its front stands out. */
function face(x: number, y: number): number {
  const g = (cx: number, cy: number, wx: number, wy: number): number => Math.exp(-(((x - cx) / wx) ** 2) - ((y - cy) / wy) ** 2), both = (cx: number, cy: number, wx: number, wy: number): number => g(cx, cy, wx, wy) + g(-cx, cy, wx, wy);
  // A long nose with a bridge, deep eyes under a level brow, high cheeks over hollow ones, a shut mouth, a chin.
  const nose = step(175.6, 169.4, y) * step(167.4, 168.6, y) * 3.4 * Math.exp(-((x / mix(1.05, 1.75, step(174, 168.8, y))) ** 2)) + .8 * Math.exp(-((x / 1.1) ** 2)) * step(176.5, 173, y) * step(168, 172, y);
  return nose - 2.5 * both(3.1, 173.6, 1.9, 1.35) + 1.1 * both(3.4, 176, 2.7, .95) + 1.0 * both(4.6, 170.6, 1.7, 1.5) - 1.5 * both(4.5, 166.8, 1.7, 2.2) + .7 * g(0, 165.6, 2.8, .7) + .8 * g(0, 163.9, 2.2, .6) - 1.0 * g(0, 164.75, 2.9, .28) - .5 * both(2.9, 164.6, .7, .7) + 1.1 * g(0, 161.9, 2.2, 1.1) - .4 * both(1.6, 167.6, .6, .6) - .5 * g(0, 180, 4, 1.4) * .4;
}

function man(it: Forge, b: Man457, loose = false): void {
  const { hips, chest, neck, head, hair, arms, legs, tails, tie, lids } = b, J = JOINTS, throwOf = dice(1945);
  const spine = (y: number): Hold => (y < 100 ? [[hips, 1]] : y < 124 ? [[hips, 1 - step(100, 124, y)], [chest, step(100, 124, y)]] : y < 150 ? [[chest, 1]] : [[chest, 1 - step(150, 158, y)], [neck, step(150, 158, y)]]);
  const over = (kind: number, g: THREE.BufferGeometry, id = 0): void => it.soft(kind, 0xffffff, g, (_x, y) => spine(y), { id });

  // ---- his legs: a wick, burnt through and through
  legs.forEach(([thigh, shin, foot], n) => {
    const s = n === 0 ? -1 : 1, hip = J.hip[n]!, knee = J.knee[n]!, ankle = J.ankle[n]!, up = V(s * 4.9, 101, .5), at = (a: Vec, c: Vec, u: number, x = 0, z = 0): Vec => a.clone().lerp(c, u).add(V(x, 0, z));
    const beads: Bead[] = [
      { at: up, r: 5.9, on: [[hips, 1]] }, { at: hip, r: 6.6, on: [[hips, .6], [thigh, .4]] }, { at: at(hip, knee, .22, s * .6, .8), r: 6.6, on: [[thigh, 1]] }, { at: at(hip, knee, .5, s * .5, 1.2), r: 5.8, on: [[thigh, 1]] }, { at: at(hip, knee, .82, 0, .6), r: 4.7, on: [[thigh, 1]] },
      { at: knee.clone().add(V(0, 0, .6)), r: 4.8, on: [[thigh, .5], [shin, .5]] }, { at: at(knee, ankle, .14, 0, -.4), r: 4.2, on: [[shin, 1]] }, { at: at(knee, ankle, .34, s * .4, -1.7), r: 4.7, on: [[shin, 1]] }, { at: at(knee, ankle, .62, 0, -.9), r: 3.5, on: [[shin, 1]] }, { at: at(knee, ankle, .92), r: 2.7, on: [[shin, .8], [foot, .2]] }, { at: ankle.clone().add(V(0, -3, 0)), r: 2.8, on: [[foot, 1]] },
    ];
    it.rope(CHAR, 0xffffff, beads, 18, 5, .3 + n * .3);
    // His shoe: a sole, a heel, and a long toe turned out.
    const turn = s * .42, shoe = around([[0, 4.2, 10.4, 5.4, 0], [.8, 4.4, 11.2, 5.6, 0], [2.4, 4.1, 10.6, 5.4, 0], [4.2, 3.6, 8, 5, 0], [6.4, 3.3, 4.6, 4.2, 0], [9, 3.4, 3.6, 3.8, 0], [9.6, 3, 3.1, 3.3, 0]], 2.3);
    it.put(foot, SHOE, 0xffffff, skin(26, 16, (u, v) => { const [x, y, z] = shoe(u * TAU, v); return [x * (z > 4 ? 1 - .03 * (z - 4) : 1), y - (v === 0 ? 0 : 0), z + (z > 0 ? .6 : 0)]; }).rotateY(turn).translate(0, -8, 1));
    it.put(foot, SHOE, 0xffffff, set(box(8.6, 1.4, 17, .5), [0, 0, 0]).rotateY(turn).translate(sin(turn) * 3, -8, 1 + cos(turn) * 3));
  });

  // ---- his trunk: a waistcoat, and over it a tailcoat cut away from the waist
  const trunk: readonly Ring[] = [[92, 11.2, 7, 8, 0], [98, 10.9, 7, 7.6, 0], [104, 10, 6.8, 6.9, .2], [110, 9.8, 7, 6.6, .4], [118, 11.2, 7.9, 7, .4], [128, 14, 8.9, 7.8, 0], [138, 16.8, 9, 8, -.6], [146, 18.4, 7.8, 7.6, -1], [151, 15.2, 6.2, 6.4, -1.2], [155, 7.2, 4.8, 5.1, -1.2], [157, 5.2, 4.4, 4.6, -1]];
  const body = around(trunk, 2.35), vest = (a: number, v: number): Point => body(a, v);
  over(CHAR, skin(30, 6, (u, v) => { const [x, y, z] = body(u * TAU, v * .13); return [x * .98, y, z * .98]; }));
  over(VEST, skin(36, 26, (u, v) => { const front = cos(u * TAU), [x, y, z] = vest(u * TAU, min(.10 + v * .82, .92 - .22 * step(.80, 1, front))); return [x * .97, y - (v < .08 && front > .3 ? 4.5 * (1 - abs(sin(u * TAU)) * 1.6) * (1 - v / .08) : 0), z * .97]; }));
  const coat = around(trunk.map(([y, w, f, k, z]) => [y, w + 1.5, f + 1.5, k + 1.4, z] as const), 2.35);
  /** How far its edge is from the middle of his front: open over the chest, closed at its one button, and cut away under that. */
  const opens = (v: number): number => (v > .42 ? .20 + .62 * step(.42, .86, v) - .4 * step(.86, 1, v) : .20 + 1.9 * ((.42 - v) / .42) ** 1.35);
  over(COAT, skin(60, 40, (u, v) => { const w = .03 + v * .89, o = opens(w), a = mix(o, TAU - o, u), [x, y, z] = coat(a, w), blown = 7.5 * step(.34, .03, w) ** 1.6, fold = blown * (1 + .28 * sin(a * 11)) + .45 * sin(a * 9 + y * .12) * step(.55, .15, w) + .35 * sin(y * .5 + a * 3) * step(.2, .5, w); return [x + sin(a) * fold, y + blown * .35, z + cos(a) * fold]; }, false));
  const blownAt = (w: number): number => 7.5 * step(.34, .03, w) ** 1.6;
  // Along its edges it is brightest: down the lapels to the button, and from there round to the back.
  for (const sd of [-1, 1]) {
    const edge = (w: number, out: number): Bead => { const o = opens(w), [x, y, z] = coat(sd * o, w); return { at: V(x + sin(sd * o) * (out + blownAt(w)), y + blownAt(w) * .35, z + cos(o) * (out + blownAt(w))), r: .55, on: spine(y) }; };
    it.rope(PIPE, 0xffffff, Array.from({ length: 12 }, (_, k) => edge(.035 + k / 11 * .39, .4)), 5, 2, .3);
    it.rope(PIPE, 0xffffff, Array.from({ length: 12 }, (_, k) => { const w = .43 + k / 11 * .42, o = opens(w) + .10 + .34 * sin(PI * min(1, k / 11 * .92 + .06)) * (k / 11 > .74 && k / 11 < .82 ? .72 : 1), [x, y, z] = coat(sd * o, w); return { at: V(x + sin(sd * o) * 1.3, y, z + cos(o) * 2.3), r: .42, on: spine(y) }; }), 5, 2, .3);
  }
  // Its lapels: turned back from the button up to the shoulder, notched; and the collar round his neck.
  for (const s of [-1, 1]) {
    over(COAT, skin(6, 16, (u, v) => { const w = .42 + v * .43, o = opens(w), wide = .10 + .34 * sin(PI * min(1, v * .92 + .06)) * (v > .74 && v < .82 ? .72 : 1), a = s > 0 ? o + u * wide : -o - (1 - u) * wide, [x, y, z] = coat(a, w); return [x + sin(a) * 1.3, y, z + cos(a) * (1.7 + .9 * sin(PI * u))]; }, false), .9);
    // Clear of the arch, both welt pockets and the shirt are seen in profile.
    over(COAT, loose ? box(4.8, 1.38, .82, .25).rotateY(s * .48).translate(s * 7.4, 113, 7.7)
      : box(6.4, 1.6, .9, .3).translate(s * 10.5, 113, 9.4));
  }
  over(COAT, skin(30, 5, (u, v) => { const a = mix(.75, TAU - .75, u), r = 7.4 + 1.5 * sin(v * PI) + 1.6 * v; return [sin(a) * r, 151.5 + 7.4 * v + 1.2 * -cos(a), -1.2 + cos(a) * r * .86]; }, false), .9);
  over(LINEN, skin(30, 4, (u, v) => { const a = mix(.16, TAU - .16, u), r = 5.5 + .25 * v; return [sin(a) * r, 154.6 + 5 * v, -.6 + cos(a) * r * .95]; }, false));
  over(LINEN, skin(12, 6, (u, v) => { const [x, y, z] = body((u - .5) * (.3 + 1.3 * v), .66 + v * .29); return [x * .95, y, z * .95]; }, false));
  if (loose) {
    over(LINEN, skin(18, 12, (u, v) => {
      const x = (u - .5) * (1 + 17 * sin(v * 1.88));
      return [x, 128 + 27 * v, 10.2 - 4.65 * v * v - .027 * x * x + .23 * cos(x * 2.4)];
    }, false));
    for (const s of [-1, 1]) over(LINEN, plate([[-2.2, 2], [3.1, 3.5], [4.1, 1], [.45, -4]], .65, .2)
      .scale(s, 1, 1).rotateX(-.35).rotateY(.26 * s).translate(3.9 * s, 153, 6.9));
  }
  for (let k = 0; k < 4; k++) { const [x, y, z] = vest(0, .245 + k * .092); it.put(k < 1 ? hips : chest, BRASS, 0xffffff, set(new THREE.SphereGeometry(1, 10, 7).scale(1, 1, .6), [x + .2, y - (k < 1 ? hips : chest).position.y - (k < 1 ? 0 : hips.position.y), z + .5])); }
  { const [x, y, z] = coat(.21, .42); it.put(hips, BRASS, 0xffffff, set(new THREE.SphereGeometry(1.35, 12, 8).scale(1, 1, .6), [x, y - hips.position.y, z + .6])); }

  // ---- his neck and head
  it.rope(SKIN, 0xffffff, [{ at: V(0, 150, -2), r: 5, on: [[chest, 1]] }, { at: V(0, 156, -1.6), r: 4.5, on: [[neck, 1]] }, { at: V(0, 161, -1), r: 4.4, on: [[neck, .5], [head, .5]] }, { at: V(0, 166, -1.4), r: 4.6, on: [[head, 1]] }], 18, 3, .1);
  const skull = around(HEAD, 2.12), own = (g: THREE.BufferGeometry, kind = SKIN): void => it.put(head, kind, 0xffffff, g.translate(-J.head.x, -J.head.y, -J.head.z));
  own(skin(80, 70, (u, v) => { const [x, y, z] = skull(u * TAU, v), c = cos(u * TAU); return [x * (y > 166 && y < 172 ? 1 + .03 * abs(sin(u * TAU)) : 1), y, z + (c > 0 ? face(x, y) * step(0, .45, c) : 0)]; }));
  for (const s of [-1, 1]) {
    own(skin(14, 10, (u, v) => { const a = u * TAU, r = (1 - v) * 1; return [s * (7.4 + 1.5 * sin(v * PI * .6) + .5 * r * cos(a)), 172.6 + 3.1 * r * sin(a) - .3 * r, -1.2 + 1.9 * r * cos(a) - .4 * v]; }));
    it.put(head, EYE, 0xffffff, set(new THREE.SphereGeometry(1.45, 14, 10).scale(1.25, 1, .8), [s * 3.1, 173.4 - J.head.y, loose ? 6.75 : 6.55]));
    it.put(lids, SKIN, 0xffffff, set(new THREE.SphereGeometry(1.75, 16, 8, 0, TAU, 0, PI / 2).scale(1.3, 1, .9), [s * 3.1, 0, 0], .34, 0, -s * .10));
    it.put(head, SKIN, 0xffffff, set(new THREE.SphereGeometry(1.72, 16, 8, 0, TAU, PI / 2, PI / 2).scale(1.3, 1, .9), [s * 3.1, 173.4 - J.head.y, 6.4], .22));
    // A brow, level, and burnt black.
    it.rope(SHOE, 0xffffff, [[1.2, 175.1, 8.7], [3.2, 176.1, 8.9], [5.6, 175.9, 7.5]].map(([x, y, z], k) => ({ at: V(s * x!, y!, z!), r: [.62, .58, .2][k]!, on: [[head, 1]] as Hold })), 4, 2, .2);
  }
  // His hair stands straight up from him, lock beside lock.
  for (let k = 0; k < 96; k++) {
    const a = throwOf() * TAU, low = .60 + .36 * throwOf(), [x, y, z] = skull(a, low), front = cos(a) > .25, h = 8 + 14 * throwOf() * (low - .35) - abs(x) * .45, lean = x * .22;
    if (front && low < .74) continue;
    const root = V(x, y, z), bent = 3.6 * (throwOf() - .5), id = throwOf();
    it.rope(HAIR, 0xffffff, [0, .3, .65, 1].map((u, i) => ({ at: root.clone().add(V(lean * u * 1.6 + bent * sin(u * 4), h * u - .8, -1.8 * sin(u * PI) + bent * u)), r: [1.45, 1.25, .8, .1][i]!, on: (i === 0 ? [[head, 1]] : [[hair, 1]]) as Hold })), 5, 2, id * .4);
  }

  // ---- his arms, in the coat's sleeves
  arms.forEach(([upper, fore], n) => {
    const s = n === 0 ? -1 : 1, a = J.shoulder[n]!, e = J.elbow[n]!, w = J.wrist[n]!, at = (p: Vec, q: Vec, u: number): Vec => p.clone().lerp(q, u);
    it.rope(COAT, 0xffffff, [
      { at: a.clone().add(V(-s * 8, -3.6, 0)), r: 3, on: [[chest, 1]] }, { at: a.clone().add(V(-s * 3, -.8, 0)), r: 5.6, on: [[chest, .7], [upper, .3]] }, { at: a.clone().add(V(s * .8, -2.4, .2)), r: 6.3, on: [[chest, .25], [upper, .75]] },
      { at: at(a, e, .30), r: 5.7, on: [[upper, 1]] }, { at: at(a, e, .62), r: 5.0, on: [[upper, 1]] }, { at: at(a, e, .90), r: 5.0, on: [[upper, .96], [fore, .04]] }, { at: e.clone(), r: 5.2, on: [[upper, .5], [fore, .5]] }, { at: at(e, w, .10), r: 5.0, on: [[fore, .96], [upper, .04]] },
      { at: at(e, w, .48), r: 4.5, on: [[fore, 1]] }, { at: at(e, w, .80), r: 4.1, on: [[fore, 1]] }, { at: at(e, w, .84), r: 4.9, on: [[fore, 1]] }, { at: at(e, w, .95), r: 5.1, on: [[fore, 1]] }, { at: at(e, w, .965), r: 3.1, on: [[fore, 1]] },
    ], 18, 4, .2);
    it.rope(PIPE, 0xffffff, Array.from({ length: 13 }, (_, k) => { const way = w.clone().sub(e).normalize(), side = V(0, 0, 1).addScaledVector(way, -way.z).normalize(), c = k / 12 * TAU; return { at: at(e, w, .955).addScaledVector(side, 5.1 * cos(c)).addScaledVector(side.clone().cross(way), 5.1 * sin(c)), r: .5, on: [[fore, 1]] as Hold }; }), 5, 2, .3);
    it.rope(LINEN, 0xffffff, [{ at: at(e, w, .9), r: 2.9, on: [[fore, 1]] }, { at: at(e, w, 1.05), r: 3.1, on: [[fore, 1]] }, { at: at(e, w, 1.06), r: 2.4, on: [[fore, 1]] }], 14, 2, .2);
    for (let k = 0; k < 3; k++) { const way = w.clone().sub(e).normalize(), out = V(s, 0, .35).addScaledVector(way, -V(s, 0, .35).dot(way)).normalize(); it.put(fore, BRASS, 0xffffff, set(new THREE.SphereGeometry(.8, 8, 6), at(e, w, .93 - k * .07).addScaledVector(out, 4).sub(fore.position).toArray() as Point)); }
  });
  // The hand he holds on with, in the small of his back.
  for (const g of hand('rests', loose)) it.put(arms[1]![2], SKIN, 0xffffff, g);
  for (const g of hand('flat', loose)) it.put(arms[0]![2], SKIN, 0xffffff, g);

  // ---- what falls upwards: his tie, and the tails of his coat, a broad one and a narrow one to each side
  const blows = (v: number): Vec => through(TIED, min(2, Math.floor(v * 3 - 1e-6)), v * 3 - min(2, max(0, Math.floor(v * 3 - 1e-6))));
  it.soft(TIE, 0xffffff, skin(8, 26, (u, v) => { const wide = (.8 + .75 * sin(min(1, v * 1.25) * PI * .62)) * (v > .84 ? max(loose ? .008 : 0, (1 - v) / .16) : 1), x = (u - .5) * 2 * wide, p = blows(max(1e-4, v)), q = blows(min(1, v + .03)).sub(blows(max(1e-4, v - .03))).normalize(); return [p.x + x * q.y, p.y - x * q.x, p.z - .10 * x * x]; }, false), (_x, _y, _z, n) => { const t = Math.floor(n / 9) / 26 * 3, i = min(2, Math.floor(t)); return t < .3 ? [[chest, 1]] : [[tie[i]!, 1 - (t - i)], [tie[min(2, i + 1)]!, t - i]]; }, { at: n => [(n % 9) / 8, Math.floor(n / 9) / 26] });
  over(TIE, box(3.2, 4.4, 2.6, 1).translate(0, 151.6, 6.2));
  tails.forEach((chain, n) => {
    const s = n < 2 ? -1 : 1, wide = n % 2 === 0, from = TAILS[n]!, broad = wide ? 9 : 7;
    it.soft(TAIL, 0xffffff, skin(10, 40, (u, v) => {
      const t = v * (from.length - 1), i = min(from.length - 2, Math.floor(t)), k = t - i, p = through(from, i, k), x = (u - .5) * 2, w = broad * (.62 + .5 * sin(min(1, v * 1.3) * PI * .5)) * (1 - .25 * v);
      return [p.x + x * w * (wide ? .9 : .75), p.y + 1.5 * x * s, p.z - 2.6 * x * x * (1 - v * .4) + 1.2 * sin(x * 3 + v * 7)];
    }, false), (_x, _y, _z, k) => { const v = Math.floor(k / 11) / 40, t = v * (chain.length - 1), i = min(chain.length - 2, Math.floor(t)); return v < .02 ? [[hips, .6], [chain[0]!, .4]] : [[chain[i]!, 1 - (t - i)], [chain[i + 1]!, t - i]]; }, { id: .6 + n * .1, at: k => [(k % 11) / 10, Math.floor(k / 11) / 40] });
  });
}
/** The way his tie goes, from its knot round his collar and up behind his ear. */
const TIED: readonly Vec[] = [V(0, 153.5, 7.6), V(7, 157.5, 5.4), V(11.5, 169, -4), V(14, 188, -7)];
/** The way each tail goes, from the small of his back up past his shoulders. */
export const TAILS: readonly (readonly Vec[])[] = [
  [V(-9, 101, -8), V(-15, 117, -12), V(-20, 140, -15), V(-25, 164, -15), V(-23, 188, -13)], [V(-4, 104, -9), V(-9, 126, -14), V(-13, 154, -16), V(-17, 180, -15), V(-15, 204, -13)],
  [V(9, 101, -8), V(15, 117, -12), V(20, 140, -15), V(26, 164, -15), V(24, 188, -13)], [V(4, 104, -9), V(10, 126, -14), V(14, 154, -16), V(18, 180, -15), V(16, 206, -13)],
];
function through(line: readonly Vec[], i: number, u: number): Vec {
  const at = (k: number): Vec => line[min(line.length - 1, max(0, k))]!, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], q = (x: number, y: number, z: number, w: number): number => y + .5 * u * (z - x + u * (2 * x - 5 * y + 4 * z - w + u * (3 * (y - z) + w - x)));
  return V(q(a.x, b.x, c.x, d.x), q(a.y, b.y, c.y, d.y), q(a.z, b.z, c.z, d.z));
}

type Hand = 'holds' | 'flat' | 'rests';
/** A long hand, its wrist at 0. `holds`: two fingers up with something between their tips, straight over the wrist at `TIP`. */
export const TIP = 18;
export function hand(how: Hand, loose = false): readonly THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [], limb = (r: readonly number[], ...at: readonly Point[]): void => {
    const line = new THREE.CatmullRomCurve3(at.map(p => V(...p)), false, 'centripetal'), long = line.getLength(), last = r[r.length - 1]!;
    out.push(skin(10, 16, (u, v) => { const p = line.getPointAt(v), t = line.getTangentAt(v), n = V(0, 0, 1).addScaledVector(t, -t.z).normalize(), side = V().crossVectors(t, n), k = v * (r.length - 1), i = min(r.length - 2, Math.floor(k)), left = (1 - v) * long, w = mix(r[i]!, r[i + 1]!, k - i) * (left < last ? sqrt(max(0, 1 - (1 - left / last) ** 2)) : 1), a = u * TAU; return [p.x + (n.x * cos(a) + side.x * sin(a)) * w, p.y + (n.y * cos(a) + side.y * sin(a)) * w, p.z + (n.z * cos(a) + side.z * sin(a)) * w]; }));
    // Seen end on, the ring at the very tip has shrunk to one point.
    if (loose) {
      const end = line.getTangentAt(1), normals = out[out.length - 1]!.getAttribute('normal');
      for (let j = normals.count - 11; j < normals.count; j++) normals.setXYZ(j, end.x, end.y, end.z);
    }
  };
  if (how === 'holds') {
    limb([2.6, 3.1, 3.4, 2.4], [0, -4, 0], [0, 0, 0], [.2, 4, .2], [.4, 8.6, .4]);
    limb([1.35, 1.2, 1.1, .95], [-1.9, 6.6, .4], [-3, 10.6, 1.4], [-2.4, 14.6, 1.6], [-.9, TIP, 1.2]);
    limb([1.4, 1.25, 1.15, 1], [.5, 7.4, .4], [-.6, 11.6, 2.4], [-.2, 15.2, 2.4], [.7, TIP - .4, 1.2]);
    limb([1.3, 1.2, 1.1, .9], [2.4, 6.8, .3], [3.4, 10.4, 2.6], [2.6, 9, 5], [1.5, 6.6, 4.6]);
    limb([1.15, 1.05, .95, .8], [3.8, 5.6, 0], [5, 8.4, 2], [4.4, 7.2, 4.4], [3.2, 5, 4.2]);
    limb([1.7, 1.45, 1.25, 1.05], [-2.4, 1.6, .8], [-4.4, 5.6, 2.8], [-3.2, 10.4, 3.4], [-.6, 14.4, 2.4]);
  } else {
    const curl = how === 'rests' ? .55 : .06;
    limb([2.6, 3.1, 3.3, 2.5], [0, 4, 0], [0, 0, 0], [0, -4.4, .3], [0, -9, .3]);
    for (let k = 0; k < 4; k++) { const x = (k - 1.5) * 1.75, l = [8, 9.2, 8.8, 7][k]!, y = -8 + abs(k - 1.2) * .5, spread = x * (how === 'flat' ? .42 : .06); limb([1.35, 1.2, 1.1, .85], [x, y, .2], [x + spread * .5, y - l * .42, .2 + l * .30 * curl], [x + spread * .8, y - l * (.74 - .42 * curl), l * .62 * curl + .3], [x + spread, y - l * (1 - .92 * curl), l * .58 * curl]); }
    limb([1.7, 1.45, 1.2, .95], [-2.3, -1.6, .8], [-4.6, -4.6, 2], [-5.2 + 2.4 * curl, -8, 2.6 + 2 * curl], [-5.4 + 4.4 * curl, -10.6, 2.6 + 3 * curl]);
  }
  return out;
}

export type Bones457 = { readonly house: THREE.Bone; readonly door: THREE.Bone; readonly wheel: THREE.Bone; readonly stands: THREE.Bone; readonly man: Man457 };
/** Where he is in the arch as he was shaped, and how far in. */
export const PLACE = [-1.6, 12, -34] as const;

/** All of it on its bones. */
export function burning(on: THREE.Object3D, heat: Heat): { readonly it: Forge; readonly bones: Bones457 } {
  const it = new Forge(on, 'scp_457', 0, { ...FIRE, uniforms: heat }), house = it.bone(), door = it.bone([MOUTH.half + 3, 12, 27], house), wheel = it.bone([-MOUTH.half * 1.52 - 3, 122, 24], door), stands = it.bone([...PLACE]);
  const bones: Bones457 = { house, door, wheel, stands, man: skeleton(it, stands) };
  it.stands();
  if (it.first) {
    furnace(it, house, door, wheel);
    it.from.set(...PLACE);
    man(it, bones.man);
  }
  it.material.side = THREE.DoubleSide;
  it.finish(56);
  return { it, bones };
}

/** The second wick has less fuel. Red coals stay alive in the splits even in sleep. */
export function splitOff(kit: Kit, heat: Heat): Man457 {
  const it = new Forge(kit, 'scp_457 piece', .48, {
    ...FIRE, uniforms: heat,
    made: FIRE.made + `
      float low = 1. - smoothstep(.13, .84, fire.z);
      m.lit *= mix(vec3(1., .41, .18), vec3(1.), fire.x);
      if (kind == ${CHAR} || kind == ${SHOE}) {
        m.lit *= vec3(1.45, 1.02, .76) + vec3(2.9, 1.4, 0.) * low;
        float edge = pow(1. - facing_, 2.);
        m.lit += vec3(.18,.027,.004) * (.09 + edge) * fire.z;
        if (kind == ${SHOE} && p.y < 15.) {
          float toe = smoothstep(0., .8, seen.y);
          m.lit += vec3(.15,.031,.006) * fire.z * (toe + .62 * edge);
        }
        m.rim = -.1;
      } else {
        m.c *= mix(vec3(1.), vec3(.12, .094, .082), low);
        m.lit *= smoothstep(.12, .36, fire.z);
        if (kind == ${COAT} || kind == ${VEST}) {
          float curl = lump(vec3(p.x * .13, p.y * .095 - clock_ * 1.4, p.z * .18));
          m.lit *= mix(vec3(.48,.3,.18), vec3(1.47,1.18,.81), smoothstep(.13,.87,curl));
          m.lit += vec3(.30,.033,.002) * fire.z * pow(1. - facing_, 1.6);
        }
        if (kind == ${SKIN} && p.y < 100.) m.lit += vec3(.14,.048,.008) * fire.z;
        if (kind == ${LINEN}) {
          float crease = cos(p.x * 2.4);
          float bib = (1. - smoothstep(8., 10., abs(p.x))) * (1. - smoothstep(151., 154., p.y));
          m.lit *= vec3(1.55,2.15,3.) * (1. + .085 * crease * bib);
        }
        if (kind == ${EYE}) m.lit *= 1.65;
        if (kind == ${HAIR}) m.c *= vec3(.67,.25,.11);
        m.rim = min(m.rim, .03);
      }
    `,
  });
  const bones = skeleton(it, it.root);
  it.stands();
  if (it.first) man(it, bones, true);
  it.material.side = THREE.DoubleSide;
  it.finish(52, [[-36, -.7, -16], [36, 209, 16]]);
  return bones;
}

function skeleton(it: Forge, stands: THREE.Bone): Man457 {
  const J = JOINTS;
  const at = (v: Vec, of: Vec = V()): Point => [v.x - of.x, v.y - of.y, v.z - of.z], hips = it.bone(at(J.hips), stands), chest = it.bone(at(J.chest, J.hips), hips), neck = it.bone(at(J.neck, J.chest), chest), head = it.bone(at(J.head, J.neck), neck), lids = it.bone([0, 173.5 - J.head.y, 6.4], head), hair = it.bone([0, 180 - J.head.y, -1], head);
  const three = (a: Vec, b: Vec, c: Vec): readonly [THREE.Bone, THREE.Bone, THREE.Bone] => [it.bone(at(a), stands), it.bone(at(b), stands), it.bone(at(c), stands)];
  const arms = [0, 1].map(n => three(J.shoulder[n]!, J.elbow[n]!, J.wrist[n]!)), legs = [0, 1].map(n => three(J.hip[n]!, J.knee[n]!, J.ankle[n]!));
  const tails = TAILS.map(line => line.reduce<THREE.Bone[]>((chain, p, k) => [...chain, it.bone(at(p, k === 0 ? J.hips : line[k - 1]!), k === 0 ? hips : chain[k - 1]!)], [])), tie = [0, 1, 2].map(() => null as unknown as THREE.Bone);
  for (let k = 0; k < 3; k++) tie[k] = it.bone(k === 0 ? at(TIED[0]!, J.chest) : at(TIED[k]!, TIED[k - 1]!), k === 0 ? chest : tie[k - 1]!);
  return { hips, chest, neck, head, lids, hair, arms, legs, tails, tie };
}
