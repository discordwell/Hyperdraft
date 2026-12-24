// A fire in the open: its flames, the sparks that go up from it, and coals with the heat still in them. All of it by the
// clock alone.

import * as THREE from "three";
import { LIGHT } from "../night.ts";
import type { Light, V3 } from "./cove-stuff.ts";
import { times } from "./cove-stuff.ts";

const HEAD = "uniform float clock; uniform vec3 warmth; uniform float power;";
const NOISE = `float h1(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
  float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1., 1.)), f.x), f.y); }`;

/** A tongue of a fire: where it stands, how high and how wide it is. */
export type Tongue = { readonly at: V3; readonly high: number; readonly wide: number };
/** Flames that stand to whoever looks. `much`: how much of them there is, 1 as said; `wind`: how far they lean. */
export function blaze(l: Light, tongues: readonly Tongue[], much: THREE.IUniform<number>, wind = 0): THREE.Mesh {
  const g = new THREE.BufferGeometry(), at: number[] = [], of: number[] = [], size: number[] = [], index: number[] = [];
  tongues.forEach(({ at: p, high, wide }, i) => { for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]] as const) { at.push(...p); of.push(x, y, i * 0.618); size.push(wide, high); } index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); g.setAttribute("of", new THREE.Float32BufferAttribute(of, 3)); g.setAttribute("size", new THREE.Float32BufferAttribute(size, 2)); g.setIndex(index);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { clock: l.clock, warmth: l.warm, power: l.power, much, wind: { value: wind } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: `${HEAD} attribute vec3 of; attribute vec2 size; uniform float much, wind; varying vec3 q; void main() { q = of; float k = sqrt(max(0., much)); vec4 e = modelViewMatrix * vec4(position, 1.); e.xy += vec2(of.x * size.x * 1.7 * mix(.75, 1., min(1., k)) + wind * of.y * of.y * size.y, (of.y * 1.25 - .06) * size.y * k); gl_Position = projectionMatrix * e; }`,
    fragmentShader: `${HEAD} uniform float much; varying vec3 q; ${NOISE}
      void main() { float id = q.z * 37., y = q.y * 1.12, t = clock * (1.5 + .4 * fract(q.z)) + id;
        float a = n2(vec2(q.x * 1.7 + id, y * 2.3 - t * 1.5)), b = n2(vec2(q.x * 4.3 - id, y * 5.2 - t * 2.7)), x = q.x * 1.7 + (a - .5) * 1.5 * y + (b - .5) * .55 * y + .16 * sin(t * 1.3 + y * 3.) * y;
        // Broad at the foot, drawn in to its tips, that tear off.
        float w = .92 * pow(max(0., 1. - y), .75) * smoothstep(-.02, .16, y) * (.72 + .56 * a), d = 1. - abs(x) / max(.001, w), body = smoothstep(0., .42, d) * smoothstep(1., .72, y + (b - .5) * .5);
        float heat = clamp(d * 1.05 * (1.15 - y * .95) + .25 * (b - .5), 0., 1.);
        vec3 c = mix(vec3(.75, .10, .015), vec3(1., .36, .05), smoothstep(.05, .35, heat)); c = mix(c, vec3(1., .72, .24), smoothstep(.3, .62, heat)); c = mix(c, vec3(1., .95, .74), smoothstep(.6, .95, heat));
        float a_ = body * smoothstep(0., .06, much); gl_FragColor = vec4(c * .92, 1.);
        #include <colorspace_fragment>
        gl_FragColor = vec4(gl_FragColor.rgb * a_ * .94, a_ * (.35 + .4 * heat));
      }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 59;
  return m;
}

/** Sparks from a fire at `from`, `high` up and `wide` to each side of it; as many as `much` says are seen. */
export function sparks(l: Light, from: V3, n: number, high: number, wide: number, much: THREE.IUniform<number>, size = 1): THREE.Points {
  const g = new THREE.BufferGeometry(), seeds: number[] = [];
  times(n, (i) => seeds.push((i * 0.618034) % 1, (i * 0.754878) % 1, (i * 0.56984) % 1));
  g.setAttribute("position", new THREE.Float32BufferAttribute(seeds, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { clock: l.clock, warmth: l.warm, power: l.power, much, from: { value: new THREE.Vector3(...from) }, reach: { value: new THREE.Vector2(high, wide) }, scale: { value: 1 }, size: { value: size } }, ...LIGHT,
    vertexShader: `${HEAD} uniform vec3 from; uniform vec2 reach; uniform float scale, much, size; varying float a; void main() { vec3 q = position; float t = fract(q.y + clock * (.13 + .16 * q.z));
      vec3 p = from + vec3((q.x - .5) * .5 * reach.y + (q.x - .5) * 2. * reach.y * t + .10 * reach.y * sin(clock * (1.2 + q.z) + q.x * 50.), reach.x * t * (.45 + .55 * q.z) * (1.2 - .2 * t), (q.z - .5) * reach.y);
      a = smoothstep(0., .05, t) * pow(1. - t, 1.2) * (.55 + .45 * sin(clock * (9. + 11. * q.x) + q.z * 60.)) * step(q.x, much) * min(1., much);
      vec4 e = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * e; gl_PointSize = scale * size * (.020 + .022 * fract(q.x * 13.)) * (1. - .5 * t) / -e.z; }`,
    fragmentShader: `varying float a; void main() { float r = length(gl_PointCoord - .5) * 2.; vec3 c = mix(vec3(1., .34, .06), vec3(1., .86, .5), exp(-r * r * 9.)); gl_FragColor = vec4(c * exp(-r * r * 3.) * max(0., 1. - r) * a * 1.7, 1.);
      #include <colorspace_fragment>
    }`,
  }));
  m.onBeforeRender = (renderer) => { m.material.uniforms["scale"]!.value = renderer.getDrawingBufferSize(new THREE.Vector2()).y; };
  m.frustumCulled = false;
  m.renderOrder = 60;
  return m;
}

/** What has burnt and is hot within: lumps broken with flat faces, or a log's charred end, that glow in their cracks and from beneath. */
export class Embers {
  private readonly at: number[] = [];
  private readonly heat: number[] = [];
  private readonly deep: number[] = [];
  /** A lump, `hot` 0 to 1. */
  lump([x, y, z]: V3, r: number, hot: number, roll: () => number, flat = 0.78): this {
    const g = new THREE.IcosahedronGeometry(1, 1), p = g.getAttribute("position"), moved = new Map<string, number>(), turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(roll() * 6, roll() * 6, roll() * 6)), v = new THREE.Vector3();
    times(p.count, (i) => {
      const key = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`, by = moved.get(key) ?? 0.74 + 0.46 * roll();
      moved.set(key, by);
      v.fromBufferAttribute(p, i).multiplyScalar(by * r).applyQuaternion(turn);
      this.at.push(x + v.x * 1.12, y + v.y * flat, z + v.z);
      this.heat.push(hot);
      this.deep.push(0.5 - 0.5 * (v.y / r));
    });
    g.dispose();
    return this;
  }
  /** Any other shape, hot as `hot` says of each point. */
  shape(g: THREE.BufferGeometry, hot: (x: number, y: number, z: number) => number): this {
    const cut = g.index === null ? g : g.toNonIndexed(), p = cut.getAttribute("position");
    times(p.count, (i) => { this.at.push(p.getX(i), p.getY(i), p.getZ(i)); this.heat.push(hot(p.getX(i), p.getY(i), p.getZ(i))); this.deep.push(0.4); });
    return this;
  }
  /** `much`: how hot all of it is, 1 as said. `hearth`: where the heat under them comes from. */
  mesh(l: Light, much: THREE.IUniform<number>, hearth: V3, fine = 1): THREE.Mesh {
    const g = new THREE.BufferGeometry(), n: number[] = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < this.at.length; i += 9) { a.fromArray(this.at, i); b.fromArray(this.at, i + 3).sub(a); c.fromArray(this.at, i + 6).sub(a); b.cross(c).normalize(); times(3, () => n.push(b.x, b.y, b.z)); }
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.at, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); g.setAttribute("hot", new THREE.Float32BufferAttribute(this.heat, 1)); g.setAttribute("deep", new THREE.Float32BufferAttribute(this.deep, 1));
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { clock: l.clock, warmth: l.warm, power: l.power, moon: l.moon, moonWay: l.moonWay, much, hearth: { value: new THREE.Vector3(...hearth) }, fine: { value: fine } }, side: THREE.DoubleSide,
      vertexShader: "attribute float hot, deep; varying vec3 p, n; varying float h, low; void main() { p = position; n = normalize(normal); h = hot; low = deep; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: `${HEAD} uniform vec3 moon, moonWay, hearth; uniform float much, fine; varying vec3 p, n; varying float h, low; ${NOISE}
        float n3(vec3 q) { return .5 * n2(q.xy + q.z * 1.7) + .5 * n2(q.yz * 1.1 + q.x * 2.3 + 9.); }
        void main() { vec3 f = gl_FrontFacing ? n : -n, q = p * 9. * fine; float breath = .72 + .28 * sin(clock * .9 + p.x * 3. + p.z * 5.) * sin(clock * .57 + p.x * 7.), hot = h * much * mix(.8, 1.1, breath);
          float lumps = n3(q), grit = n3(q * 4.3); vec3 w = q + .4 * vec3(n3(q * .9 + 2.), n3(q * .9 + 7.), n3(q * .9 + 13.));
          // Cracks: broad and few, and fine ones between them, each hotter in its middle.
          float one = abs(n3(w * .85 + 3.) - .5), two = abs(n3(w * 2.1 + 21.) - .5), crack = smoothstep(.034, .0, one) * smoothstep(.30, .62, lumps) + .4 * smoothstep(.030, .0, two) * smoothstep(.16, .02, one);
          vec3 to = hearth - p; float d2 = dot(to, to), under = max(0., dot(f, normalize(to))) / (1. + d2 * 5.), gap = smoothstep(.20, .58, low + .26 * (lumps - .5));
          float glow = clamp(hot * (.9 * crack + 1.4 * gap * (.65 + .5 * lumps) + .30 * smoothstep(.85, 1.35, hot * (.5 + lumps))), 0., 1.6);
          vec3 char_ = mix(vec3(.010, .008, .011), vec3(.045, .038, .042), grit) + vec3(.12, .11, .115) * smoothstep(.45, .85, lumps) * smoothstep(.2, .9, f.y) * (1. - .6 * hot);
          vec3 c = char_ * (moon * max(0., dot(f, moonWay)) * .6 + vec3(.10, .16, .28) * (.5 + .5 * f.y) + warmth * power * (1.5 * under + .25)) * 1.6;
          vec3 fire = mix(vec3(.55, .035, .008), vec3(1., .20, .03), smoothstep(.1, .55, glow)); fire = mix(fire, vec3(1., .60, .20), smoothstep(.55, 1.15, glow));
          c += fire * smoothstep(.02, .7, glow) * 1.25;
          gl_FragColor = vec4(c / (1. + .25 * max(c.r, max(c.g, c.b))), 1.);
          #include <colorspace_fragment>
        }`,
    }));
    return m;
  }
}
