// What is in the air of a cove: the lantern's glow, what drifts and flies in it, and smoke. All of it is light laid over
// what stands behind it, and moves by the clock alone.

import * as THREE from "three";
import type { Light, V3 } from "./cove-stuff.ts";
import { times } from "./cove-stuff.ts";

const ADDS = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor } as const;
const lit = (l: Light) => ({ lampAt: l.lamp, power: l.power, warmth: l.warm, clock: l.clock });
const HEAD = "uniform vec3 lampAt, warmth; uniform float power, clock;";

/** The glow round the lantern: wide and faint, and close and strong. It stands behind the lantern and whoever sits by it, so that they are seen against it. `water`: how high the water lies that would cut it off. */
export function halo(l: Light, wide = 1, water = -99): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { ...lit(l), wide: { value: wide }, water: { value: water } }, ...ADDS, depthTest: true,
    vertexShader: `${HEAD} uniform float wide, water; varying vec2 at; varying float over; void main() { at = position.xy; float down = step(.6, viewMatrix[1][2]); over = max(.15 * down, lampAt.y + position.y * 2.7 * wide - water); vec4 p = viewMatrix * vec4(lampAt, 1.); p.xy += position.xy * 2.7 * wide; p.z += mix(-.62, 1.4, down); gl_Position = projectionMatrix * p; }`,
    // It is gone where it comes down to the water, which else cuts it in a line; looked down on, it lies over all there is.
    fragmentShader: `${HEAD} varying vec2 at; varying float over; void main() { float r = length(at), rays = .9 + .1 * sin(atan(at.y, at.x) * 6. + clock * .3);
      float a = max(0., 1. - r); float g = .30 * a * a * a + .55 * exp(-r * r * 42.) * rays + .10 * exp(-r * r * 9.);
      gl_FragColor = vec4(warmth * g * power * a * smoothstep(0., .4, over), 1.);
      #include <colorspace_fragment>
    }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 60;
  return m;
}

/** Specks that drift through its light, and are seen only as far as it goes. `box`: how far they are spread, each way from the lantern. */
export function motes(l: Light, n: number, box: V3): THREE.Points {
  const g = new THREE.BufferGeometry(), seeds: number[] = [];
  times(n, (i) => seeds.push((i * 0.618034) % 1, (i * 0.754878) % 1, (i * 0.569840) % 1));
  g.setAttribute("position", new THREE.Float32BufferAttribute(seeds, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { ...lit(l), box: { value: new THREE.Vector3(...box) }, scale: { value: 1 } }, ...ADDS,
    vertexShader: `${HEAD} uniform vec3 box; uniform float scale; varying float near; void main() {
      vec3 q = position; q.y = fract(q.y + clock * (.008 + .012 * q.x)); vec3 p = lampAt + (q * 2. - 1.) * box + .12 * vec3(sin(clock * .5 + q.z * 40.), 0., cos(clock * .37 + q.x * 40.));
      float d = length(p - lampAt); near = exp(-d * d * .8) * smoothstep(0., .12, q.y) * smoothstep(1., .88, q.y) * (.6 + .4 * sin(clock * 1.7 + q.x * 60.)) * power;
      vec4 e = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * e; gl_PointSize = scale * (.022 + .022 * fract(q.x * 17.)) / -e.z; }`,
    fragmentShader: `${HEAD} varying float near; void main() { float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(mix(warmth, vec3(1., .9, .65), .5) * exp(-r * r * 3.) * max(0., 1. - r * r) * near * 1.5, 1.);
      #include <colorspace_fragment>
    }`,
  }));
  // A point's size is in the drawing's own px: what is five high is as many px as the drawing has.
  m.onBeforeRender = (renderer) => { m.material.uniforms["scale"]!.value = renderer.getDrawingBufferSize(new THREE.Vector2()).y; };
  m.frustumCulled = false;
  m.renderOrder = 61;
  return m;
}

/** Small moths that go round the lantern and never get to it. */
export function moths(l: Light, n: number): THREE.Mesh {
  const g = new THREE.BufferGeometry(), at: number[] = [], who: number[] = [];
  times(n, (i) => { for (const s of [-1, 1]) for (const [x, y] of [[0, 0.35], [1, 0.75], [0.9, -0.1], [0, 0.35], [0.9, -0.1], [0.5, -0.65], [0, 0.35], [0.5, -0.65], [0, -0.45]] as const) { at.push(x * s, y, 0); who.push(i, s); } });
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute("who", new THREE.Float32BufferAttribute(who, 2));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: lit(l), side: THREE.DoubleSide, transparent: true,
    vertexShader: `${HEAD} attribute vec2 who; varying vec2 of; varying float shown; void main() {
      float k = who.x * 2.399, t = clock * (.75 + .17 * fract(k)) + k * 3.; vec3 way = vec3(sin(t) * (.34 + .12 * sin(t * .37 + k)), .06 * sin(t * 2.3 + k) + .20 * sin(t * .53 + k * 2.) + .05, cos(t) * .34);
      float flap = .25 + .95 * abs(sin(clock * 17. + k * 7.)); vec3 p = position * vec3(cos(flap), 1., 0.) * .042; p.z = abs(position.x) * sin(flap) * .042; float c = cos(t * 1.7), s = sin(t * 1.7) * .6;
      p.xy = mat2(c, s, -s, c) * p.xy; of = position.xy; shown = power; vec4 e = viewMatrix * vec4(lampAt + way + p, 1.); gl_Position = projectionMatrix * e; }`,
    fragmentShader: `${HEAD} varying vec2 of; varying float shown; void main() { float vein = .75 + .25 * step(.2, fract(length(of) * 3.2)); gl_FragColor = vec4(mix(vec3(.10, .08, .10), vec3(1., .74, .40) * vein, .2 + .8 * min(1., shown)), 1.);
      #include <colorspace_fragment>
    }`,
  }));
  m.frustumCulled = false;
  return m;
}

/** Smoke or steam going up from `from`, as much of it as `much` says. */
export function smoke(l: Light, from: V3, much: THREE.IUniform<number>, tint: string, high: number, wide: number): THREE.Mesh {
  const N = 16, g = new THREE.BufferGeometry(), at: number[] = [], who: number[] = [], index: number[] = [];
  times(N, (i) => { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) { at.push(x, y, 0); who.push(i / N); } index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute("who", new THREE.Float32BufferAttribute(who, 1));
  g.setIndex(index);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { ...lit(l), much, tint: { value: new THREE.Color(tint) }, high: { value: high }, wide: { value: wide } }, transparent: true, depthWrite: false,
    vertexShader: `${HEAD} attribute float who; uniform float high, wide; varying vec2 of; varying float age, id; void main() {
      age = fract(who + clock * .085); id = who; of = position.xy; vec3 p = vec3(.10 * high * age * age + .05 * wide * sin(clock * .7 + age * 6.), high * age, 0.);
      vec4 e = modelViewMatrix * vec4(p, 1.); float turn = who * 20. + age * 1.4, r = wide * (.16 + .95 * age); e.xy += mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * position.xy * r; gl_Position = projectionMatrix * e; }`,
    fragmentShader: `${HEAD} uniform float much; uniform vec3 tint; varying vec2 of; varying float age, id;
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }
      void main() { float puff = n(of * 1.7 + id * 31.) * .65 + n(of * 4.1 + id * 17.) * .35, a = smoothstep(1., .15, length(of)) * smoothstep(.25, .75, puff) * smoothstep(0., .12, age) * pow(1. - age, 1.5) * much; if (a < .003) discard; gl_FragColor = vec4(tint, a * .42);
      #include <colorspace_fragment>
    }`,
  }));
  m.position.set(...from);
  m.frustumCulled = false;
  m.renderOrder = 58;
  return m;
}

/** What glows from a fire's door or its coals, as much as `much`. */
export function hotness(at: V3, wide: number, much: THREE.IUniform<number>): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(wide, wide), new THREE.ShaderMaterial({
    uniforms: { much }, ...ADDS,
    vertexShader: "varying vec2 at; void main() { at = uv * 2. - 1.; vec4 p = modelViewMatrix * vec4(0., 0., 0., 1.); p.xy += position.xy; gl_Position = projectionMatrix * p; }",
    fragmentShader: `uniform float much; varying vec2 at; void main() { float r = length(at); gl_FragColor = vec4(vec3(1., .30, .07) * much * max(0., 1. - r) * (.55 * exp(-r * r * 14.) + .16 * (1. - r)), 1.);
      #include <colorspace_fragment>
    }`,
  }));
  m.position.set(...at);
  m.frustumCulled = false;
  m.renderOrder = 59;
  return m;
}

/** Small flames that stand by themselves, on candles: each where it is said, and as high as it is said. */
export function flames(l: Light, spots: readonly (readonly [x: number, y: number, z: number, high: number])[]): THREE.Points {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(spots.flatMap(([x, y, z]) => [x, y, z]), 3));
  g.setAttribute("high", new THREE.Float32BufferAttribute(spots.map((s) => s[3]), 1));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { ...lit(l), scale: { value: 1 } }, ...ADDS,
    vertexShader: `${HEAD} attribute float high; uniform float scale; varying float id; void main() { id = fract(position.x * 7.13 + position.z * 3.7); vec4 e = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * e; gl_PointSize = scale * high * 5. / -e.z; }`,
    fragmentShader: `${HEAD} varying float id; void main() { vec2 q = (gl_PointCoord - .5) * vec2(2., -2.); float w = clock * (7. + 3. * id) + id * 40., lean = .05 * sin(w * .6), y = (q.y + .22) / (.50 + .05 * sin(w));
      float u = clamp(y, 0., 1.), body = .15 * pow(sin(3.14159 * pow(u, .6)), .9) + .001, in_ = smoothstep(body * 1.3, body * .5, abs(q.x - lean * u)) * step(0., y) * step(y, 1.), r = length(q - vec2(0., .02));
      vec3 c = mix(vec3(1., .92, .66), vec3(1., .55, .14), smoothstep(.4, 1., u)) * in_ + warmth * (.42 * exp(-r * r * 9.) * max(0., 1. - r));
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }`,
  }));
  m.onBeforeRender = (renderer) => { m.material.uniforms["scale"]!.value = renderer.getDrawingBufferSize(new THREE.Vector2()).y; };
  m.frustumCulled = false;
  m.renderOrder = 59;
  return m;
}

/** Moonlight that falls in from openings: each from its corners up there, `wide` apart, down to where it lies. */
export function shafts(l: Light, all: readonly { readonly from: V3; readonly to: V3; readonly wide: number; readonly ends: number }[], power: number): THREE.Mesh {
  const g = new THREE.BufferGeometry(), at: number[] = [], of: number[] = [], index: number[] = [];
  all.forEach(({ from, to, wide, ends }, i) => {
    for (const [s, v] of [[-1, 0], [1, 0], [1, 1], [-1, 1]] as const) { const p = v === 0 ? from : to, w = v === 0 ? wide : ends; at.push(p[0] + (s * w) / 2, p[1], p[2]); of.push(s, v, i); }
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  });
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute("of", new THREE.Float32BufferAttribute(of, 3));
  g.setIndex(index);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { ...lit(l), moonTint: l.moon, much: { value: power } }, ...ADDS, side: THREE.DoubleSide,
    vertexShader: "attribute vec3 of; varying vec3 q; void main() { q = of; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `${HEAD} uniform vec3 moonTint; uniform float much; varying vec3 q; void main() { float edge = smoothstep(1., .55, abs(q.x)), bars = .72 + .28 * sin(q.x * 9. + q.z * 2. + .25 * sin(clock * .3 + q.z)), falls = smoothstep(0., .08, q.y) * pow(1. - q.y, 1.4);
      gl_FragColor = vec4(moonTint * edge * bars * falls * much * (.9 + .1 * sin(clock * .23 + q.z * 2.)), 1.);
      #include <colorspace_fragment>
    }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 57;
  return m;
}
