import * as THREE from 'three';
import { gloss } from '../kit.ts';

// Cloth from near (2026-12-24): the threads of worn plush, a uniform, prison canvas and a lab coat, for the bears. A shape says
// where on the cloth each of its points is (`weft`: across it and along it in the figure's units, and which cloth it is), and
// the threads are drawn there; from far there is only its colour.

/** What a piece of it is made of. */
export const CLOTH = { plush: 0, twill: 1, canvas: 2, cotton: 3 } as const;

/** The cast's coat with threads in it. */
export function woven(): ReturnType<typeof gloss> {
  const own = gloss(), base = own.material.onBeforeCompile;
  own.material.side = THREE.DoubleSide;
  own.material.onBeforeCompile = (shader, renderer) => {
    base(shader, renderer);
    shader.vertexShader = `attribute vec3 weft; varying vec3 vWeft;\n${shader.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWeft = weft;');
    shader.fragmentShader = `varying vec3 vWeft;
      float wChance(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float wCloud(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(wChance(i), wChance(i + vec2(1, 0)), f.x), mix(wChance(i + vec2(0, 1)), wChance(i + 1.), f.x), f.y); }
      // How high a thread stands at a place: one over the other by turns, or in slanting rows, as a uniform is woven.
      float threads(vec2 p, float kind) {
        float many = kind < .5 ? 2.7 : kind < 1.5 ? 3. : kind < 2.5 ? 2.6 : 3.4;
        vec2 q = p * many + .3 * vec2(wCloud(p * .8), wCloud(p * .8 + 7.));
        if (kind > .5 && kind < 1.5) return .5 + .5 * sin((q.x + q.y) * 6.283) * (.75 + .25 * sin((q.x - q.y) * 6.283));
        vec2 c = abs(fract(q) - .5) * 2.; float over = mod(floor(q.x) + floor(q.y), 2.);
        return mix((1. - c.y * c.y) * (.55 + .45 * (1. - c.x)), (1. - c.x * c.x) * (.55 + .45 * (1. - c.y)), over);
      }
      ${shader.fragmentShader}`
      .replace('#include <color_fragment>', `#include <color_fragment>
        float seen = 1. - smoothstep(.07, .16, max(length(dFdx(vWeft.xy)), length(dFdy(vWeft.xy))));
        float high = threads(vWeft.xy, vWeft.z), slub = wCloud(vWeft.xy * vec2(.5, 5.)) + wCloud(vWeft.xy * vec2(5., .5)) - 1.;
        diffuseColor.rgb *= mix(1., .62 + .58 * high, seen * step(-.5, vWeft.z) * (vWeft.z < .5 ? .34 : .75)) * (1. + .22 * slub * seen) * (.76 + .3 * wCloud(vWeft.xy * .45 + 3.) + .2 * wCloud(vWeft.xy * 1.7));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 px = dFdx(vViewPosition), py = dFdy(vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px);
          float size = length(px) / max(1e-5, length(dFdx(vWeft.xy)) + 1e-5), h = high * (vWeft.z < .5 ? .13 : .24) * size * seen, det = dot(px, r1);
          normal = normalize(mix(normal, normalize(abs(det) * normal + sign(det) * (dFdx(h) * r1 + dFdy(h) * r2)), .7 * seen)); }`)
      .replace('0.49 - polish.x * 0.5', '.96').replace('* edge *', '* edge * .35 *');
  };
  own.material.customProgramCacheKey = () => 'woven';
  return own;
}
