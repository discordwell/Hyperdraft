// A jellyfish: its bell, that draws together and opens again, the light in it, its four arms and its threads. All of it
// is by the clock, and is seen through.

import * as THREE from "three";
import type { Light } from "./cove-stuff.ts";
import { TAU, times } from "./cove-stuff.ts";

export type Jelly = { readonly root: THREE.Group; /** 0 to 1: it stings, and is white with it. */ readonly flash: THREE.IUniform<number>; /** How much of it is seen. */ readonly much: THREE.IUniform<number>; dispose(): void };

const HEAD = "uniform float clock, id, flash, much, power; uniform vec3 tint, rimmed, warmth, lampAt, moon;";
/** `a` round it, `s` from its crown at 0 to its margin at 1, `k` 1 on the inside of it. */
const BELL = `
  float beats(float s) { return pow(.5 + .5 * sin(clock * (1.05 + .25 * fract(id * .618)) + id * 2.4 - s * 1.3), 1.7); }
  vec3 bell(float a, float s, float k) { float p = beats(s), t = s * 1.66 * (1. - .05 * k), m = smoothstep(.80, 1., s), f = cos(a * 16. + id);
    float r = sin(min(t, 1.66)) * (1. - .20 * p * smoothstep(.2, 1., s)) * (1. - .06 * k) + m * .030 * f, y = cos(t) * .80 + .10 * p * smoothstep(.0, .9, s) - .05 * k - m * (.03 + .035 * f);
    return vec3(r * cos(a), y, r * sin(a)); }`;

let shapes: { readonly dome: THREE.BufferGeometry; /** Its outer skin alone. */ readonly back: THREE.BufferGeometry; readonly arms: THREE.BufferGeometry; readonly threads: THREE.BufferGeometry } | null = null;
function shaped() {
  if (shapes !== null) return shapes;
  const grid = (all: readonly number[], index: readonly number[], n: number) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array((all.length / n) * 3), 3)); g.setAttribute("of", new THREE.Float32BufferAttribute(all, n)); g.setIndex([...index]); return g; };
  const dome: number[] = [], di: number[] = [], A = 64, S = 12;
  for (const k of [0, 1]) { const from = dome.length / 3; times(S + 1, (j) => times(A + 1, (i) => dome.push((i / A) * TAU, (j / S) ** 0.9, k))); times(S, (j) => times(A, (i) => { const a = from + j * (A + 1) + i, b = a + A + 1; if (k === 0) di.push(a, a + 1, b, a + 1, b + 1, b); else di.push(a, b, a + 1, a + 1, b, b + 1); })); }
  const strips = (n: number, rows: number, wide: (i: number) => number) => { const v: number[] = [], ix: number[] = []; times(n, (i) => { const from = v.length / 4; times(rows + 1, (j) => { for (const s of [-1, 1]) v.push(((i + 0.5) / n) * TAU, j / rows, s, wide(i)); }); times(rows, (j) => { const a = from + j * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }); }); return grid(v, ix, 4); };
  return (shapes = { dome: grid(dome, di, 3), back: grid(dome.slice(0, dome.length / 2), di.slice(0, di.length / 2), 3), arms: strips(4, 22, () => 1), threads: strips(15, 18, (i) => 0.4 + ((i * 0.618) % 1) * 0.6) });
}

/** One as large as 1 from its middle to its margin, the crown up. `order`: which of them is drawn first. `long`: how far its threads hang. `water`: how high the water it floats in lies. What of it is under that is drawn as if on it, along the same line of sight: seen through the water, and hidden by whatever stands before it. */
export function jelly(l: Light, id: number, order: number, long = 2.2, tint = "#1f86c4", rimmed = "#a9e6ff", water?: number): Jelly {
  const flash = { value: 0 }, much = { value: 1 }, root = new THREE.Group(), g = shaped();
  const uniforms = { clock: l.clock, lampAt: l.lamp, warmth: l.warm, power: l.power, moon: l.moon, id: { value: id }, flash, much, falls: { value: long }, tint: { value: new THREE.Color(tint) }, rimmed: { value: new THREE.Color(rimmed) } };
  const seen = { uniforms, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor } as const;
  const seenAt = water === undefined ? "vec4 on(vec4 e) { return e; }" : `vec4 on(vec4 e) { float high = dot(viewMatrix[1].xyz, e.xyz - viewMatrix[3].xyz), over = cameraPosition.y - (${water.toFixed(3)}); return vec4(e.xyz * .97 * min(1., over / max(.01, cameraPosition.y - high)), 1.); }`;
  const skin = (side: THREE.Side) => new THREE.ShaderMaterial({
    ...seen, side,
    vertexShader: `${HEAD} attribute vec3 of; varying vec3 q, n, p, v; ${seenAt} ${BELL}
      void main() { q = of; vec3 c = bell(of.x, of.y, of.z), dx = bell(of.x + .02, of.y, of.z) - bell(of.x - .02, of.y, of.z), dy = bell(of.x, of.y + .01, of.z) - bell(of.x, max(0., of.y - .01), of.z); vec3 m = cross(dx, dy); if (of.y < .02) m = vec3(0., -1., 0.); if (dot(m, vec3(c.x, .35, c.z)) < 0.) m = -m;
        vec4 w = modelMatrix * vec4(c, 1.); p = w.xyz; n = normalize(mat3(modelMatrix) * normalize(m)); v = normalize(cameraPosition - p); gl_Position = projectionMatrix * on(viewMatrix * w); }`,
    fragmentShader: `${HEAD} varying vec3 q, n, p, v;
      void main() { float s = q.y, k = q.z, a = q.x; vec3 m = normalize(n); float face = abs(dot(m, v)), rim = pow(1. - face, 2.6), thin = 1. - face;
        // Fine canals run down it from the crown and fork on their way; a ring closes them at the margin.
        float px = fwidth(a * 16.) , c1 = abs(fract(a * 16. / 6.28318 + .5 * sin(s * 3.) * .06) - .5), fork = abs(fract(a * 32. / 6.28318 + .25) - .5), line = smoothstep(.055 + px * .1, .0, c1) + .6 * smoothstep(.07 + px * .1, .0, fork) * smoothstep(.45, .7, s);
        float canals = line * smoothstep(.30, .5, s) * smoothstep(1., .93, s), ring = smoothstep(.035, .0, abs(s - .935)) + .5 * smoothstep(.02, .0, abs(s - .985));
        // Four loops of light round the crown, open outward.
        float q4 = mod(a + .3, 1.570796) - .785398; vec2 o = vec2(q4 * max(.14, s) * 1.3, s - .40); float d = length(o * vec2(1., 1.15)), loop = smoothstep(.040, .012, abs(d - .165 - .016 * sin(atan(o.y, o.x) * 9.))) * smoothstep(.125, .05, o.y), full = smoothstep(.17, .06, d) * .35;
        float run = .72 + .55 * pow(.5 + .5 * sin(clock * 1.3 + id * 2.4 - s * 3.2), 3.), f = flash * (.6 + .4 * sin(clock * 47. + s * 20.));
        vec3 to = lampAt - p; float lamp = power * 1.5 / (.5 + dot(to, to) * 1.6);
        vec3 body = mix(tint, vec3(.02, .10, .30), .55 * s) * (.42 + .75 * thin + .45 * (1. - s)) * run, c = body;
        c += rimmed * (rim * 1.05 + canals * .30 * run + ring * .55) * (1. - .55 * k);
        c += vec3(.80, .66, 1.) * (loop * 1.25 + full * 1.3) * run * (.35 + .65 * k);
        c += warmth * lamp * (.10 + .5 * thin * max(0., .4 + .6 * dot(m, normalize(to))));
        vec3 up = normalize(vec3(-.45, .8, .5)); float shine = pow(max(0., dot(reflect(-v, m), up)), 60.) * (1. - k); c += vec3(.85, .97, 1.) * shine * 1.1;
        c += vec3(.75, .95, 1.) * f * (.35 + rim + canals + ring);
        float alpha = clamp(.34 + .50 * rim + .22 * thin + .22 * canals + .4 * ring + .35 * (loop + full) + shine + .3 * f, 0., .92) * mix(1., .75, k);
        c = c / (1. + .35 * max(c.r, max(c.g, c.b)));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
        alpha *= much; gl_FragColor = vec4(gl_FragColor.rgb * min(1., alpha + .28 * much * rim), alpha);
      }`,
  });
  const trails = (arm: boolean) => new THREE.ShaderMaterial({
    ...seen, side: THREE.DoubleSide,
    vertexShader: `${HEAD} uniform float falls; attribute vec4 of; varying vec3 q, p; ${seenAt} ${BELL}
      vec3 hangs(float a, float t, float w) { ${arm ? `vec3 c = vec3(cos(a) * .13, .10, sin(a) * .13); float len = falls * .62; c += vec3(cos(a), 0., sin(a)) * .16 * sin(t * 3.); ` : `vec3 c = bell(a, .97, 0.); float len = falls * w; c.xz *= 1. - .25 * t;`}
        float b = beats(1.); c.y -= t * len * (1. - .10 * b); c.x += ${arm ? ".10" : ".15"} * t * sin(clock * .9 - t * 5. + a * 2. + id) + .05 * t * sin(clock * 2.1 - t * 11. + a * 5.); c.z += .13 * t * sin(clock * .8 - t * 4.4 + a * 3. + id * 2.); return c; }
      void main() { q = vec3(of.y, of.z, of.x); vec3 c = hangs(of.x, of.y, of.w), e = hangs(of.x, of.y + .03, of.w); vec4 w = modelMatrix * vec4(c, 1.); p = w.xyz; vec4 m = viewMatrix * w, k = modelViewMatrix * vec4(e, 1.); vec2 way = normalize(k.xy / -k.z - m.xy / -m.z + 1e-5), out_ = vec2(-way.y, way.x);
        float size = length(modelMatrix[0].xyz), wide = ${arm ? "(.115 * sin(3.14159 * min(1., of.y * .8 + .2)) + .012) * (1. + .3 * sin(of.y * 38. + clock * .7 + of.x * 4.) * of.z)" : ".020 * (1.15 - .9 * of.y)"} * size; m.xy += out_ * of.z * wide; gl_Position = projectionMatrix * on(m); }`,
    fragmentShader: `${HEAD} varying vec3 q, p;
      void main() { float t = q.x, x = abs(q.y), f = flash * (.6 + .4 * sin(clock * 53. + t * 30.)); vec3 to = lampAt - p; float lamp = power * 1.4 / (.6 + dot(to, to) * 2.);
        ${arm ? `float frill = .5 + .5 * sin(t * 46. + q.z * 5. + 7. * x), mid = smoothstep(.30, .0, x); vec3 c = mix(tint, vec3(.72, .70, 1.), .45) * (.35 + .5 * frill * x + .9 * mid); float alpha = (.16 + .34 * mid + .30 * frill * smoothstep(.4, 1., x)) * (1. - t) * smoothstep(0., .05, t);`
      : `float run = pow(.5 + .5 * sin(t * 9. - clock * 2.2 + q.z * 3.), 4.); vec3 c = mix(tint * 1.3, rimmed, .35 + .5 * run); float alpha = (.30 + .5 * run) * (1. - x * x) * pow(1. - t, .8);`}
        c += warmth * lamp * .35 + vec3(.7, .93, 1.) * f; alpha = min(.95, alpha * (1. + f)) * much;
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
        gl_FragColor = vec4(gl_FragColor.rgb * alpha, alpha * .8);
      }`,
  });
  const all = [new THREE.Mesh(g.back, skin(THREE.BackSide)), new THREE.Mesh(g.arms, trails(true)), new THREE.Mesh(g.threads, trails(false)), new THREE.Mesh(g.dome, skin(THREE.FrontSide))];
  all.forEach((m, i) => { m.frustumCulled = false; m.renderOrder = order + i * 0.1; root.add(m); });
  return { root, flash, much, dispose() { for (const m of all) m.material.dispose(); } };
}
