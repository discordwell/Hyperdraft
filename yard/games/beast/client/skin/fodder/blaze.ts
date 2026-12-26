import * as THREE from 'three';
import { LICKS, type Heat } from '../big/scp_457.ts';

// The loose fire of the piece of SCP-457 (2026-12-26; burning_piece.ts): his hair, the tails of his coat, what he gathers and
// throws, and the smoke that is left of him. Every one is a strip along a line that is laid anew for each picture, so all of
// it bends in a draught and streams behind him as he runs; and all of them are one mesh, one draw. It covers a little of
// what is behind it, as fire does in a lit room: the light alone, added to a pale wall, is pink.
const { sin, hypot, max } = Math;

/** What a strip is: a tongue of flame, a ribbon of his coat, smoke, a ball on its way with its tail behind it, or one that breaks open. */
export const TONGUE = 0, RIBBON = 1, SMOKE = 2, BALL = 3, BREAKS = 4;
export type Strip = { readonly kind: number; readonly seed: number; /** How much it leans to white. */ readonly white?: number; readonly quick?: number; readonly narrows?: number };
/** Fields along a strip. */
const LONG = 12;

const vertex = `
attribute vec4 seed; attribute vec4 at; varying vec4 vSeed, vAt; varying float vKind; attribute float kind;
void main() { vSeed = seed; vAt = at; vKind = kind; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const fragment = `
uniform vec4 fire; uniform float clock_, light; varying vec4 vSeed, vAt; varying float vKind;
${LICKS}
void main() {
  // vAt: across, along, how much of it there is, and how far it has broken open.
  float y = vAt.y, s = vSeed.x * 17.3, t = clock_ * vSeed.z, red = fire.w, much = 0., hot = 0., cover = .92; vec3 c = vec3(0.);
  if (vKind < .5) {
    float x = vAt.x - .5;
    x += (lump(vec2(y * 2.2 - t * 1.1, s)) - .5) * .55 * y + (lump(vec2(y * 5. - t * 2.2, s + 4.)) - .5) * .20 * y;
    float wide = .34 * pow(max(0., 1. - y), .55) * mix(1., smoothstep(0., .16, y) * .5 + .5, vSeed.w), body = 1. - abs(x) / max(.001, wide);
    float eats = lumps(vec2(vAt.x * 4.2 + s, y * 2.3 - t * 1.5)), strands = lumps(vec2((x + .12 * sin(y * 7. - t * 2. + s)) * 15. + s, y * 1.7 - t * 1.25));
    much = smoothstep(0., .5, body + (eats - .60) * 1.5 * (.25 + y)) * smoothstep(1., .55, y) * mix(.6, 1.4, smoothstep(.36, .72, strands)) * smoothstep(-.01, .10, y);
    hot = clamp(body * .8 + (1. - y) * .75 - .55 + (strands - .5) * .9 + vSeed.y - .26 * red, 0., 1.);
    c = mix(mix(vec3(.62, .028, .001), vec3(1.7, .30, .010), smoothstep(0., .45, hot)), vec3(2.1, 1.25, .38), smoothstep(.55, 1., hot));
  } else if (vKind < 1.5) {
    float x = vAt.x * 2. - 1.;
    x += (lump(vec2(y * 5. - t * 1.6, s)) - .5) * .7 * smoothstep(0., .4, y);
    float wide = mix(.86, .42, y) * (.70 + .6 * lump(vec2(y * 7. - t * 1.9, s + 2.))), body = 1. - abs(x) / wide, soft = max(.05, fwidth(body));
    float thread = 1. - abs(2. * lumps(vec2(x * 2.6 + .7 * sin(y * 10. - t * 2.2 + s), y * 6. - t * 1.7 + s)) - 1.), edge = smoothstep(0., .10, body) * (1. - smoothstep(.10, .55, body));
    hot = clamp(pow(thread, 5.) * .9 + edge * .65 - .16 * red, 0., 1.);
    much = smoothstep(0., soft * 2., body) * (.34 + 1.1 * hot) * smoothstep(0., .10, y) * smoothstep(1., .62, y + (lumps(vec2(x * 2.4 + s, y * 5. - t * 2.)) - .5) * .7) * smoothstep(1., .72, y);
    c = mix(vec3(1.05, .13, .005), vec3(2.3, 1.05, .18), hot);
  } else if (vKind < 2.5) {
    float x = vAt.x - .5 + (.13 * sin(y * 9. - clock_ * 1.5) + .08 * sin(y * 17. - clock_ * 2.3)) * smoothstep(0., .5, y), wide = .05 + .16 * y;
    much = .55 * smoothstep(wide, wide * .15, abs(x)) * smoothstep(1., .35, y) * smoothstep(0., .04, y) * vAt.z;
    gl_FragColor = vec4(vec3(.42, .44, .48) * light * much, much);
    #include <colorspace_fragment>
    return;
  } else if (vKind < 3.5) {
    // Its head is a fifth of the way along; from there it runs back into tongues.
    float x = (vAt.x - .5) * 2.4, l = (y - .2) * vSeed.w, back = max(0., l) / (vSeed.w * .8), n = lumps(vec2(l * 1.15 - clock_ * 9., x * 1.7 + s));
    x += .22 * sin(l * 1.7 - clock_ * 13.) * back;
    float wide = mix(1., .16, pow(min(1., back), .8)), heat = 1. - length(vec2(max(0., -l), x)) / wide - back * .62 + (n - .5) * (.5 + 1.7 * min(1., back));
    float threads = 1. - abs(2. * lumps(vec2(l * 1.6 - clock_ * 7. + s, x * 3.2 + .6 * sin(l * 2.4 - clock_ * 8.))) - 1.);
    much = smoothstep(0., .20, heat); hot = clamp(heat * 1.15 + .75 * pow(threads, 4.) - .22, 0., 1.); cover = .9;
    c = mix(mix(vec3(.75, .045, .002), vec3(1.7, .34, .012), smoothstep(0., .42, hot)), vec3(2.2, 1.45, .55), smoothstep(.48, 1., hot));
  } else {
    // It opens from its middle, tongues all round it, and goes up and out.
    float open = vAt.w; vec2 p = vec2((vAt.x - .5) * 5.2, (y - .5) * 5.2 - .5 * open); float a = atan(p.y, p.x), r = length(p), k = 1. - (1. - open) * (1. - open);
    float n = lumps(vec2(a * 2.2 + s, r * 1.3 - clock_ * 5.)), m = lumps(vec2(a * 4. + 4., s + clock_ * 2.)), reach = mix(.9, 2.05, k) * (.62 + .62 * m + .18 * sin(a));
    float heat = 1. - r / reach + (n - .5) * .9 - 1.15 * open * open - 1.3 * smoothstep(.35, 1., open) * (1. - smoothstep(0., reach * .8, r));
    much = smoothstep(0., .20, heat); hot = clamp(heat * 1.2 - .1, 0., 1.); cover = .9;
    c = mix(mix(vec3(.75, .045, .002), vec3(1.7, .34, .012), smoothstep(0., .42, hot)), vec3(2.2, 1.45, .55), smoothstep(.48, 1., hot));
  }
  c *= mix(vec3(1.), vec3(.86, .60, .38), red);
  much *= vAt.z;
  if (much < .004) discard;
  gl_FragColor = vec4(c * much * light, min(1., much) * cover);
  #include <colorspace_fragment>
}`;

export class Blaze {
  readonly mesh: THREE.Mesh;
  private readonly place: THREE.BufferAttribute; private readonly says: THREE.BufferAttribute;

  constructor(strips: readonly Strip[], heat: Heat) {
    const row = LONG + 1, each = row * 2, many = strips.length * each, g = new THREE.BufferGeometry(), index: number[] = [], seed = new Float32Array(many * 4), kind = new Float32Array(many), says = new Float32Array(many * 4);
    strips.forEach(({ kind: is, seed: s, white = 0, quick = 1, narrows = 1 }, n) => {
      for (let i = 0; i < each; i++) { const k = n * each + i; seed.set([s, white, quick, narrows], k * 4); kind[k] = is; says[k * 4] = i & 1; says[k * 4 + 1] = (i >> 1) / LONG; }
      for (let i = 0; i < LONG; i++) { const a = n * each + i * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    });
    g.setIndex(index);
    g.setAttribute('position', (this.place = new THREE.BufferAttribute(new Float32Array(many * 3), 3)));
    g.setAttribute('at', (this.says = new THREE.BufferAttribute(says, 4)));
    g.setAttribute('seed', new THREE.BufferAttribute(seed, 4));
    g.setAttribute('kind', new THREE.BufferAttribute(kind, 1));
    this.place.setUsage(THREE.DynamicDrawUsage); this.says.setUsage(THREE.DynamicDrawUsage);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...heat, light: { value: 1 } }, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
    // His height is his body's: fire that comes and goes measures nobody.
    this.mesh.getVertexPosition = (_k, to) => to.set(0, 100, 0);
  }

  /**
   * Lays a strip: its foot at `x`, `y`, `z`; it goes off by `ox`, `oy` and is bent by `bx`, `by` more toward its end; `wave` is how far it swings, `beat` where in its swing it is.
   * `wide` at its foot, `much` of it seen, 0 for none; `open`: how far it has broken open.
   */
  lay(n: number, x: number, y: number, z: number, ox: number, oy: number, bx: number, by: number, wide: number, much: number, wave = 0, beat = 0, open = 0): void {
    const p = this.place.array as Float32Array, q = this.says.array as Float32Array, from = n * (LONG + 1) * 2, w = much > 0 ? wide / 2 : 0;
    for (let i = 0; i <= LONG; i++) {
      const v = i / LONG, turns = beat - v * 5.2, sway = wave * v * (sin(turns) + .5 * sin(turns * 1.9 + 1)), wx = ox + 2 * bx * v, wy = oy + 2 * by * v, l = max(1e-4, hypot(wx, wy)), nx = wy / l * w, ny = -wx / l * w;
      const cx = x + ox * v + bx * v * v + sway * wy / l, cy = y + oy * v + by * v * v - sway * wx / l;
      for (let s = 0; s < 2; s++) {
        const k = from + i * 2 + s, d = s * 2 - 1;
        p[k * 3] = cx + d * nx; p[k * 3 + 1] = cy + d * ny; p[k * 3 + 2] = z;
        q[k * 4 + 2] = much; q[k * 4 + 3] = open;
      }
    }
  }
  laid(): void { this.place.needsUpdate = this.says.needsUpdate = true; }
}
