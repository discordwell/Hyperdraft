// What the coves are made with: shapes gathered into one mesh, each with the stuff it is of (wood, cloth, stone, metal,
// wool), which the shader draws the grain of by itself, so nothing here is a picture that was fetched. All of it answers
// to three lights: a lantern that throws shadows, the moon behind, and what is left of the sky.

import * as THREE from "three";

export type V3 = readonly [x: number, y: number, z: number];
export const { sin, cos, abs, min, max, PI, sqrt, hypot, exp, floor } = Math;
export const TAU = PI * 2;
export const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
export const clamp = (x: number, low = 0, high = 1): number => min(high, max(low, x));
/** 0 before `from`, 1 after `to`, smooth between. */
export const ramp = (x: number, from: number, to: number): number => { const u = clamp((x - from) / (to - from)); return u * u * (3 - 2 * u); };
/** There from `a` to `b`, and gone again from `c` to `d`. */
export const between = (x: number, a: number, b: number, c: number, d: number): number => ramp(x, a, b) * (1 - ramp(x, c, d));
export const times = (n: number, make: (i: number) => void): void => { for (let i = 0; i < n; i++) make(i); };

/** What a shape is of. Its grain runs along the x of the shape's own measure (`Grain`). */
export const OF = { plain: 0, wood: 1, cloth: 2, stone: 3, ground: 4, quilt: 5, wool: 6 } as const;
export type Stuff = {
  readonly color: THREE.ColorRepresentation;
  /** The colour of its grain, its seams or its other thread; by itself a darker one. */
  readonly under?: THREE.ColorRepresentation;
  readonly of?: keyof typeof OF;
  readonly rough?: number; readonly metal?: number;
  /** How much light it gives of itself. */
  readonly glow?: number;
  /** How much of a light behind it comes through. */
  readonly thin?: number;
};

const NOISE = /* glsl */ `
  float hash3(vec3 p) { p = fract(p * .3183099 + vec3(.71, .113, .419)); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float knit(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(mix(hash3(i), hash3(i + vec3(1., 0., 0.)), f.x), mix(hash3(i + vec3(0., 1., 0.)), hash3(i + vec3(1., 1., 0.)), f.x), f.y),
      mix(mix(hash3(i + vec3(0., 0., 1.)), hash3(i + vec3(1., 0., 1.)), f.x), mix(hash3(i + vec3(0., 1., 1.)), hash3(i + vec3(1., 1., 1.)), f.x), f.y), f.z); }
  float fibre(vec3 p) { return knit(p) * .6 + knit(p * 2.3 + 7.) * .27 + knit(p * 5.1 + 3.) * .13; }`;

/** The light a place is in, shared by all that stands in it. */
export type Light = {
  /** Where the lantern's flame is, in the world, and how bright: what comes through cloth and round an edge comes from there. */
  readonly lamp: THREE.IUniform<THREE.Vector3>; readonly power: THREE.IUniform<number>; readonly warm: THREE.IUniform<THREE.Color>;
  /** The moon's colour, times how bright it is, and where it stands: the edge of what turns away from the lantern is its. */
  readonly moon: THREE.IUniform<THREE.Color>; readonly moonWay: THREE.IUniform<THREE.Vector3>;
  readonly clock: THREE.IUniform<number>;
  /** The wind in what hangs, 0 to 1. */
  readonly wind: THREE.IUniform<number>;
};
export const makeLight = (moon: THREE.ColorRepresentation, way: V3): Light => ({
  lamp: { value: new THREE.Vector3() }, power: { value: 1 }, warm: { value: new THREE.Color("#ffb25a") }, moon: { value: new THREE.Color(moon) }, moonWay: { value: new THREE.Vector3(...way).normalize() }, clock: { value: 0 }, wind: { value: 1 },
});

/** What every such surface has of the moon along its edges, and of the lantern through itself. For any standard material: `of` says where its own numbers for it come from. */
const EDGES = /* glsl */ `
  {
    vec3 toEye = normalize(vViewPosition), out_ = normal;
    vec3 way = (viewMatrix * vec4(moonWay, 0.)).xyz;
    float edge = pow(1. - saturate(dot(out_, toEye)), 3.2);
    // The moon is behind: it finds the edges that lean toward it.
    outgoingLight += moonTint * edge * smoothstep(-.25, .75, dot(out_, way)) * (.35 + .65 * diffuseColor.rgb) * RIM;
    vec3 to = (viewMatrix * vec4(lampAt, 1.)).xyz + vViewPosition;
    float d2 = dot(to, to), through = pow(saturate(-dot(out_, normalize(to)) * .85 + .15), 1.6) * THIN;
    outgoingLight += warmth * lampPower * through * diffuseColor.rgb * 8. / (1. + d2 * .36);
    // What the ground and all about it give back of the lantern's light: it has no side of its own, and softens the lantern's.
    float below = .62 - .38 * dot(out_, (viewMatrix * vec4(0., 1., 0., 0.)).xyz), facing = .55 + .45 * dot(out_, normalize(to));
    outgoingLight += warmth * vec3(1., .88, .76) * lampPower * diffuseColor.rgb * (.55 * below + .75 * max(facing, 0.)) * BOUNCE * smoothstep(.04, .6, d2) / (1. + d2 * .34);
  }`;
/** Right by the lantern nothing burns out to one flat yellow: what is over full light keeps its colour, and only comes a little nearer to white. */
const SOFT = `{ float top = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)); if (top > .5) { float to = .5 + .46 * (1. - exp(-(top - .5) / .9)); outgoingLight = mix(outgoingLight * to / top, vec3(to), .3 * smoothstep(.8, 3., top)); } }`;
/** The lantern is not a point: what is close to it is lit less than a point would. */
const near_ = (shader: THREE.WebGLProgramParametersWithUniforms): void => { shader.fragmentShader = shader.fragmentShader.replace("#include <lights_pars_begin>", THREE.ShaderChunk.lights_pars_begin.replace("max( pow( lightDistance, decayExponent ), 0.01 )", "( pow( lightDistance, decayExponent ) + 1.7 )")); };
const LIGHTS = "uniform vec3 lampAt, warmth, moonTint, moonWay; uniform float lampPower, clock;";
const share = (shader: THREE.WebGLProgramParametersWithUniforms, l: Light): void => { Object.assign(shader.uniforms, { lampAt: l.lamp, lampPower: l.power, warmth: l.warm, moonTint: l.moon, moonWay: l.moonWay, clock: l.clock, wind: l.wind }); };

/** Has a material of somebody else's (Pip's) answer to the moon's edge as the rest of the place does. */
export function edged(material: THREE.Material, l: Light, thin = 0): void {
  if (!(material instanceof THREE.MeshStandardMaterial)) return;
  material.onBeforeCompile = (shader) => {
    share(shader, l);
    near_(shader);
    shader.fragmentShader = `${LIGHTS}\n${shader.fragmentShader.replace("#include <opaque_fragment>", `${EDGES.replace("RIM", "1.").replace("THIN", thin.toFixed(2)).replace("BOUNCE", ".9")}${SOFT}\n#include <opaque_fragment>`)}`;
  };
  material.customProgramCacheKey = () => `cove-guest-${thin}`;
}

/** Lets go of what a light has its shadows in: the largest picture of a place, and made anew as soon as it is drawn again. */
export function unshade(l: THREE.PointLight): void { l.shadow.dispose(); l.shadow.map = null; }

const PATCHES = ["#a93f28", "#d98f3a", "#e2cfa6", "#4d6f86", "#7b5a78", "#c96a3a", "#8d9a86", "#ecdcb8"] as const;
/** The one material all stuff is drawn with. `patches`: the eight cloths a quilt is sewn of. `sways`: what hangs, moved by the wind the more the further it is from where it is held (the grain's z). */
export function makeStuff(l: Light, { sways = false, patches = PATCHES, ground, bounce = 0.8, rim = 1 }: { readonly sways?: boolean; /** How much of the moon lies along what is seen edgewise: next to none on a floor, all of which is. */ readonly rim?: number; /** How much of the lantern's light all about gives back: less under the open sky. */ readonly bounce?: number; readonly patches?: readonly string[]; /** What an act's own ground does to `diffuseColor`, `height` and `wet` at the grain's x and y. */ readonly ground?: string } = {}): THREE.MeshStandardMaterial {
  const quilt = { value: patches.map((c) => new THREE.Color(c)) };
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide });
  material.customProgramCacheKey = () => `cove ${sways} ${bounce} ${rim} ${ground ?? ""}`;
  material.onBeforeCompile = (shader) => {
    share(shader, l);
    near_(shader);
    shader.uniforms["patches"] = quilt;
    shader.vertexShader = `attribute vec4 make; attribute vec3 grain, under; varying vec4 made; varying vec3 fine, lower; ${sways ? "uniform float clock, wind;" : ""}\n${shader.vertexShader}`
      .replace("#include <begin_vertex>", `#include <begin_vertex>\n made = make; fine = grain; lower = under;
        ${sways ? `float hung = grain.z * grain.z, gust = sin(clock * .61 + position.x * .9) * .6 + sin(clock * 1.07 + position.x * 2.1 + position.y * 1.3) * .3 + sin(clock * 2.3 + position.y * 3.1 + position.x * 4.) * .1;
        transformed += vec3(.55, 0., 1.) * hung * gust * .09 * wind;` : ""}`);
    shader.fragmentShader = `${LIGHTS} uniform vec3 patches[8]; varying vec4 made; varying vec3 fine, lower; ${NOISE}
      vec3 leaned(vec3 at, vec3 n, float h, float face) { vec2 d = vec2(dFdx(h), dFdy(h)); vec3 x = dFdx(at), y = dFdy(at), r1 = cross(y, n), r2 = cross(n, x); float det = dot(x, r1) * face; return normalize(abs(det) * n - sign(det) * (d.x * r1 + d.y * r2)); }
      ${shader.fragmentShader}`
      .replace("#include <color_fragment>", `#include <color_fragment>
        int kind = int(made.x + .5); float height = 0., wet = 0.;
        // Detail finer than the screen shows is left out: seen from afar it would crawl.
        float px = max(length(dFdx(fine)), length(dFdy(fine)));
        #define SEEN(f) (1. - smoothstep(.22, .6, px * (f)))
        if (kind == 1) {
          // Long fibres, a knot here and there that they go round, and a crack that has opened along them.
          vec3 g = fine; float knot = smoothstep(.60, .92, knit(vec3(g.x * 1.3, g.y * 5., g.z * 5.) + 11.));
          float line = mix(.5, knit(vec3(g.x * 2.2, g.y * 46. + knot * 5., g.z * 46.)), SEEN(46.)) * .6 + knit(vec3(g.x * 1.3, g.y * 17. + knot * 3., g.z * 17.)) * .4;
          float rings = mix(.5, .5 + .5 * sin(g.y * 70. + 6. * fibre(vec3(g.x * .8, g.y * 6., g.z * 6.)) + knot * 8.), SEEN(24.));
          float dark = smoothstep(.3, .8, line * .55 + rings * .3 + knot * .5), crack = smoothstep(.70, .77, fibre(vec3(g.x * .7, g.y * 15., g.z * 15.) + 5.)) * SEEN(20.);
          diffuseColor.rgb = mix(diffuseColor.rgb * (1.12 + .2 * line), lower, dark * .75) * (.82 + .3 * knit(vec3(g.x * .9, g.y * 2., 4.)));
          diffuseColor.rgb *= 1. - .6 * crack;
          height = line * .0045 * SEEN(46.) - crack * .010 * SEEN(70.);
        } else if (kind == 2) {
          // A plain weave, seen as threads close by and as cloth from further off; worn paler in places.
          vec2 t = fine.xy * 130.; float over = step(.5, fract((floor(t.x) + floor(t.y)) * .5)), warp = mix(abs(sin(t.x * 3.14159)), abs(sin(t.y * 3.14159)), over), near_ = SEEN(130.);
          diffuseColor.rgb = mix(lower, diffuseColor.rgb, .35 + .65 * mix(.72, warp, near_)) * (.78 + .44 * fibre(vec3(fine.xy * 2.3, 1.)));
          height = warp * .0010 * near_ + knit(vec3(fine.xy * 9., 2.)) * .006;
        } else if (kind == 3) {
          float lump = fibre(fine * 3.1), grit = mix(.5, knit(fine * 38.), SEEN(38.));
          diffuseColor.rgb = mix(lower, diffuseColor.rgb, smoothstep(.2, .75, lump)) * (.84 + .3 * grit);
          height = lump * .03 + grit * .004;
        ${ground === undefined ? "" : `} else if (kind == 4) { ${ground}`}
        } else if (kind == 5) {
          // Padded between its seams: grain.xy counts the patches, and each is of a cloth of its own.
          vec2 patch_ = floor(fine.xy), in_ = fract(fine.xy), big = abs(in_ - .5) * 2., c = abs(fract(fine.xy * 2.) - .5) * 2.;
          float a = hash3(vec3(patch_, 3.)), b = hash3(vec3(patch_, 8.)), puff = (1. - pow(big.x, 7.)) * (1. - pow(big.y, 7.)) * (.8 + .2 * (1. - pow(c.x, 6.)) * (1. - pow(c.y, 6.)));
          int one = int(a * 7.99), two = int(mod(float(one) + 1. + floor(b * 6.99), 8.));
          vec3 cloth = patches[one], print = mix(patches[two], cloth, .35); float shape = 0.;
          if (b < .2) shape = smoothstep(.35, .5, abs(fract(in_.x * 4.) - .5) * 2.) * SEEN(16.);
          else if (b < .42) shape = (1. - smoothstep(.20, .30, length(fract(in_ * 3.) - .5))) * SEEN(14.);
          else if (b < .58) shape = step(abs(in_.x - .5) + abs(in_.y - .5), .36);
          else if (b < .70) shape = step(in_.x, in_.y);
          else if (b < .8) shape = .6 * max(step(.5, fract(in_.x * 3.)), step(.5, fract(in_.y * 3.)));
          cloth = mix(cloth, print, shape);
          float seam = smoothstep(.93, 1., max(big.x, big.y)), thread = SEEN(60.);
          cloth *= .90 + .2 * mix(.5, knit(vec3(fine.xy * 70., 1.)), thread) + .1 * knit(vec3(fine.xy * 2.1, 4.));
          float sewn = smoothstep(.05, .025, abs(max(big.x, big.y) - .84)) * step(.42, fract((big.x > big.y ? in_.y : in_.x) * 11.)) * SEEN(30.);
          cloth = mix(cloth, vec3(.95, .86, .68), sewn * .5);
          diffuseColor.rgb *= cloth * (.66 + .4 * puff) * (1. - .45 * seam);
          height = puff * .035 - sewn * .003;
        } else if (kind == 6) {
          float tuft = mix(.5, fibre(fine * 26.), SEEN(60.)); diffuseColor.rgb *= .8 + .4 * tuft; height = tuft * .008;
        }`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(made.y, .16, wet);")
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = kind == 0 ? made.w : 0.;")
      .replace("#include <normal_fragment_maps>", "normal = leaned(-vViewPosition, normal, height, faceDirection);")
      .replace("#include <opaque_fragment>", `${EDGES.replace("RIM", rim.toFixed(2)).replace("THIN", "(kind == 0 ? 0. : made.w)").replace("BOUNCE", `(kind == 4 ? .25 : ${bounce.toFixed(2)})`)}
        // What is polished has the night in it.
        if (kind == 0) { vec3 away = reflect(-normalize(vViewPosition), normal); float shine = (1. - made.y) * (1. - made.y);
          outgoingLight += mix(vec3(.10), diffuseColor.rgb, made.w) * shine * (mix(vec3(.01, .02, .04), vec3(.10, .17, .28), smoothstep(-.3, .9, away.y)) + warmth * lampPower * .5 * pow(max(dot(away, normalize((viewMatrix * vec4(lampAt, 1.)).xyz + vViewPosition)), 0.), 14.)); }
        outgoingLight += diffuseColor.rgb * made.z;
        ${SOFT}
        #include <opaque_fragment>`);
  };
  return material;
}

/** Where a point of a shape lies in the shape's own grain. */
export type Grain = (x: number, y: number, z: number, u: number, v: number) => V3;
type Tone = (u: number, v: number, x: number, y: number, z: number) => THREE.ColorRepresentation | THREE.Color;

/** Many shapes in one mesh. */
export class Heap {
  private readonly at: number[] = [];
  private readonly out: number[] = [];
  private readonly colors: number[] = [];
  private readonly unders: number[] = [];
  private readonly makes: number[] = [];
  private readonly grains: number[] = [];
  private readonly index: number[] = [];
  /** Where what is put down next is put. */
  place = new THREE.Matrix4();
  get empty(): boolean { return this.at.length === 0; }

  add(shape: THREE.BufferGeometry, s: Stuff, grain?: Grain, tone?: Tone): this {
    const p = shape.getAttribute("position"), n = shape.getAttribute("normal"), uv = shape.getAttribute("uv"), from = this.at.length / 3;
    const c = new THREE.Color(s.color), under = s.under === undefined ? c.clone().multiplyScalar(0.42) : new THREE.Color(s.under), spot = new THREE.Vector3(), way = new THREE.Matrix3().getNormalMatrix(this.place);
    const kind = OF[s.of ?? "plain"], own = kind === 0 ? s.metal ?? 0 : s.thin ?? 0;
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], u = uv?.getX(i) ?? 0, v = uv?.getY(i) ?? 0;
      spot.set(x, y, z).applyMatrix4(this.place);
      this.at.push(spot.x, spot.y, spot.z);
      const g = grain?.(x, y, z, u, v) ?? [x, y, z];
      this.grains.push(...g);
      spot.set(n.getX(i), n.getY(i), n.getZ(i)).applyMatrix3(way).normalize();
      this.out.push(spot.x, spot.y, spot.z);
      const mine = tone === undefined ? c : new THREE.Color(tone(u, v, x, y, z));
      this.colors.push(mine.r, mine.g, mine.b);
      this.unders.push(under.r, under.g, under.b);
      this.makes.push(kind, s.rough ?? 0.8, s.glow ?? 0, own);
    }
    if (shape.index !== null) for (const i of shape.index.array) this.index.push(from + i);
    else times(p.count, (i) => this.index.push(from + i));
    shape.dispose();
    return this;
  }

  /** From here on things are put down in a place of their own. */
  within(at: V3, turn: V3 = [0, 0, 0], size = 1): this {
    this.place.compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(turn[0], turn[1], turn[2], "YXZ")), new THREE.Vector3(size, size, size));
    return this;
  }

  /** A surface by its own rule, `u` across and `v` down, 0 to 1. `round`: its two sides meet. */
  sheet(s: Stuff, across: number, down: number, at: (u: number, v: number) => V3, grain?: Grain, round = false, tone?: Tone): this {
    const points: number[] = [], uvs: number[] = [], index: number[] = [], columns = across + 1;
    for (let j = 0; j <= down; j++) for (let i = 0; i <= across; i++) { points.push(...at(i / across, j / down)); uvs.push(i / across, j / down); }
    for (let j = 0; j < down; j++) for (let i = 0; i < across; i++) { const a = j * columns + i, b = a + 1; index.push(a, a + columns, b, b, a + columns, b + columns); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(index);
    g.computeVertexNormals();
    if (round) {
      const n = g.getAttribute("normal"), a = new THREE.Vector3(), b = new THREE.Vector3();
      for (let j = 0; j <= down; j++) { const i = j * columns, k = i + across; a.fromBufferAttribute(n, i).add(b.fromBufferAttribute(n, k)).normalize(); n.setXYZ(i, a.x, a.y, a.z); n.setXYZ(k, a.x, a.y, a.z); }
    }
    return this.add(g, s, grain, tone);
  }

  /** A sawn board: its middle, its length along x, how broad (y) and how thick (z), its edges taken off, neither end quite square. */
  board(s: Stuff, long: number, broad: number, thick: number, seed = 0, bow = 0): this {
    const bevel = min(0.012, thick * 0.3), w = long / 2 - bevel, h = broad / 2 - bevel, askew = 0.06 * sin(seed * 7.1) * broad, n = max(1, Math.round(long / 0.25));
    const top: THREE.Vector2[] = [], low: THREE.Vector2[] = [];
    times(n + 1, (i) => { const x = mix(-w, w, i / n), y = 0.012 * broad * sin(seed * 3 + x * 5); low.push(new THREE.Vector2(x - askew * (i === n ? 1 : 0), -h + y)); top.unshift(new THREE.Vector2(x + askew * (i === n ? 1 : i === 0 ? -1 : 0), h + y)); });
    const g = new THREE.ExtrudeGeometry(new THREE.Shape([...low, ...top]), { depth: thick - 2 * bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, steps: 1 }).translate(0, 0, bevel - thick / 2);
    if (bow !== 0) { const p = g.getAttribute("position"); times(p.count, (i) => p.setZ(i, p.getZ(i) + bow * (1 - (2 * p.getX(i) / long) ** 2))); g.computeVertexNormals(); }
    return this.add(g, s, (x, y, z) => [x + seed * 3.7, y + seed * 1.3, z]);
  }

  /** A pole or a rope through its points, thick by `r` along it. */
  limb(s: Stuff, points: readonly V3[], r: number | ((t: number) => number), rows = points.length * 6, facets = 8, rough = 0): this {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), long = curve.getLength(), thick = typeof r === "number" ? () => r : r;
    const frames = curve.computeFrenetFrames(rows, false), middle = Array.from({ length: rows + 1 }, (_, i) => curve.getPointAt(i / rows));
    return this.sheet(s, facets, rows, (u, v) => {
      const i = Math.round(v * rows), a = u * TAU, k = thick(v) * (1 + rough * sin(a * 2 + v * 17) * sin(v * 31 + a)), n = frames.normals[i]!, b = frames.binormals[i]!, m = middle[i]!;
      return [m.x + k * (cos(a) * n.x + sin(a) * b.x), m.y + k * (cos(a) * n.y + sin(a) * b.y), m.z + k * (cos(a) * n.z + sin(a) * b.z)];
    }, (_x, _y, _z, u, v) => [v * long, abs(u - 0.5) * 2 * PI * thick(v), 0.3], true);
  }

  /** Two strands laid round each other. */
  rope(s: Stuff, points: readonly V3[], r: number, rows?: number): this {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), long = curve.getLength(), n = rows ?? Math.round(long / (r * 1.6)), frames = curve.computeFrenetFrames(n, false);
    for (const side of [0, PI]) this.limb(s, Array.from({ length: n + 1 }, (_, i): V3 => { const p = curve.getPointAt(i / n), a = side + (i / n) * (long / r) * 0.42, m = frames.normals[i]!, b = frames.binormals[i]!; return [p.x + 0.52 * r * (cos(a) * m.x + sin(a) * b.x), p.y + 0.52 * r * (cos(a) * m.y + sin(a) * b.y), p.z + 0.52 * r * (cos(a) * m.z + sin(a) * b.z)]; }), r * 0.62, n, 4);
    return this;
  }

  /** Turned on a lathe, from [radius, height] points, bottom to top. */
  turned(s: Stuff, profile: readonly (readonly [number, number])[], x = 0, y = 0, z = 0, round = 22): this {
    return this.add(new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), round).translate(x, y, z), s, (px, py, pz) => [py, Math.atan2(pz - z, px - x) * 0.3, 0.2]);
  }

  ball(s: Stuff, at: V3, wide: number, high = wide, deep = wide, fine = 16): this {
    return this.add(new THREE.SphereGeometry(1, fine, floor(fine * 0.6)).scale(wide, high, deep).translate(...at), s);
  }

  /** A stone, the same for the same seed. */
  stone(s: Stuff, at: V3, wide: number, high: number, deep: number, seed: number, fine = 2): this {
    const g = new THREE.IcosahedronGeometry(1, fine), p = g.getAttribute("position"), v = new THREE.Vector3();
    times(p.count, (i) => {
      v.fromBufferAttribute(p, i);
      const k = 1 + 0.16 * sin(v.x * 2.7 + seed) * cos(v.y * 3.1 + seed * 1.7) + 0.1 * sin(v.z * 5.2 + seed * 2.3 + v.x * 3) + 0.05 * sin(v.y * 9 + seed);
      p.setXYZ(i, v.x * k * wide, v.y * k * high, v.z * k * deep);
    });
    g.rotateY(seed * 2.1).translate(...at);
    const joined = weld(g);
    return this.add(joined, s, (x, y, z) => [x + seed, y, z]);
  }

  /** `casts` may say how coarse the shape is that throws its shadow. */
  mesh(material: THREE.Material, casts: boolean | number = true): THREE.Mesh {
    const g = new THREE.BufferGeometry();
    for (const [name, of, n] of [["position", this.at, 3], ["normal", this.out, 3], ["color", this.colors, 3], ["under", this.unders, 3], ["make", this.makes, 4], ["grain", this.grains, 3]] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(of, n));
    g.setIndex(this.index);
    const m = new THREE.Mesh(g, material);
    m.castShadow = casts !== false;
    m.receiveShadow = true;
    if (casts !== false) throwsLess(m, casts === true ? 0.1 : casts);
    return m;
  }
}

/** Has the shadow of a shape thrown by a coarser one of the same points: nobody sees more in it. */
export function throwsLess(m: THREE.Mesh, cell: number): void {
  const g = m.geometry, p = g.getAttribute("position"), index = Array.from(g.index?.array ?? { length: p.count }, (i, k) => i ?? k), fine = index.length;
  if (fine < 900) return;
  const shade = coarser(p.array, index, cell);
  g.setIndex([...index, ...shade]);
  g.setDrawRange(0, fine);
  m.onBeforeShadow = () => g.setDrawRange(fine, shade.length);
  m.onAfterShadow = () => g.setDrawRange(0, fine);
}

/** The triangles that are left where all points of a cell are one point. */
function coarser(at: ArrayLike<number>, index: readonly number[], cell: number): number[] {
  const known = new Map<number, number>(), of = new Int32Array(at.length / 3), out: number[] = [], had = new Set<number>(), step = (x: number) => Math.round(x / cell) + 512;
  times(of.length, (i) => {
    const key = (step(at[i * 3]!) * 1024 + step(at[i * 3 + 1]!)) * 1024 + step(at[i * 3 + 2]!), first = known.get(key);
    if (first === undefined) known.set(key, i);
    of[i] = first ?? i;
  });
  for (let k = 0; k < index.length; k += 3) {
    const a = of[index[k]!]!, b = of[index[k + 1]!]!, c = of[index[k + 2]!]!, one = min(a, b, c), last = max(a, b, c), key = (one * 65536 + (a + b + c - one - last)) * 65536 + last;
    if (a === b || b === c || a === c || had.has(key)) continue;
    had.add(key);
    out.push(a, b, c);
  }
  return out;
}

/** The same shape with its shared corners one corner, so that it is lit as one smooth skin. */
function weld(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const p = g.getAttribute("position"), known = new Map<string, number>(), at: number[] = [], index: number[] = [];
  times(g.index?.count ?? p.count, (k) => {
    const i = g.index?.getX(k) ?? k, key = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;
    let n = known.get(key);
    if (n === undefined) { known.set(key, (n = at.length / 3)); at.push(p.getX(i), p.getY(i), p.getZ(i)); }
    index.push(n);
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  out.setIndex(index);
  out.computeVertexNormals();
  g.dispose();
  return out;
}
