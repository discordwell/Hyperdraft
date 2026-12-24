// What light, glass, smoke and water are drawn with in the air of a fight: soft shapes and ribbons, put down afresh each
// frame and sent to the card in one go each, so a turn of fifteen blows costs what one costs.
//
// Places are the glass's own (5 high, 0 in the middle), colours the screen's. `add` 1 adds light to what is behind it,
// 0 covers it; `z` is its layer: under 0 behind the figures, over 1 before them.

import * as THREE from "three";

export type Tint = readonly [r: number, g: number, b: number];
export const tint = (hex: string): Tint => {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const SHAPES = ["dot", "orb", "star", "ring", "smoke", "shard", "slash", "moth", "flame", "drop", "streak", "pane", "ember", "burst", "bubble", "hook", "glass", "fire", "clod"] as const;
export type Shape = (typeof SHAPES)[number];
const CODE = Object.fromEntries(SHAPES.map((s, i) => [s, i])) as Readonly<Record<Shape, number>>;

const NOISE = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }`;

const QUAD = {
  vertexShader: /* glsl */ `
    attribute vec3 place; attribute vec3 size; attribute vec4 color; attribute vec3 how;
    varying vec2 p; varying vec4 paint; varying vec3 is;
    void main() {
      p = position.xy * 2.; paint = color; is = how;
      float c = cos(size.z), s = sin(size.z);
      vec2 o = position.xy * size.xy;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(place.xy + vec2(o.x * c - o.y * s, o.x * s + o.y * c), place.z, 1.);
    }`,
  // "cover" is how much of the shape is there, "white" how much of it burns out.
  fragmentShader: /* glsl */ `
    varying vec2 p; varying vec4 paint; varying vec3 is;
    uniform float mirrored;
    ${NOISE}
    void main() {
      float d = length(p), u = is.z, cover = 0., white = 0.;
      vec3 dye = paint.rgb;
      int k = int(is.y + .5);
      if (k == 0) cover = exp(-d * d * 4.6) * (1. - smoothstep(.75, 1., d));
      else if (k == 1) { white = 1. - smoothstep(.12, .42, d); cover = max(1. - smoothstep(.3, .46, d), exp(-d * 3.4) * (1. - smoothstep(.7, 1., d))); }
      else if (k == 2) { float g = exp(-sqrt(abs(p.x * p.y)) * 13.) * pow(max(0., 1. - d), 1.6); cover = g + exp(-d * d * 60.); white = exp(-d * d * 26.); }
      else if (k == 3) { float w = .012 + .16 * u; cover = exp(-pow((d - (.97 - 2. * w)) / w, 2.)) + .05 * smoothstep(.3, .9, d) * step(d, .95 - w); }
      else if (k == 4) { float n = noise(p * 2.1 + u) * .6 + noise(p * 5. - u) * .4; cover = smoothstep(1., .15, d + (n - .5) * .95) * (.55 + .45 * n); }
      else if (k == 5) { float s = 1. - (abs(p.x) * (1.2 - .3 * p.y) + abs(p.y)); float body = smoothstep(0., .05, s); float rim = body * (1. - smoothstep(.05, .2, s));
        cover = body * (.42 + .3 * step(0., p.x)) + rim * .6; white = rim * .65; }
      else if (k == 6) { float a = atan(p.y, p.x), t = a / 1.35, w = .2 * max(0., 1. - t * t), r = (d - .74) / max(w, .001);
        float shown = smoothstep(u * 2.6 - 1.3 , u * 2.6 - 1.45, a) * smoothstep(u * 2.6 - 3.4, u * 2.6 - 1.7, a);
        cover = (exp(-r * r * 2.2) + .7 * smoothstep(1., .2, abs(r + .35))) * step(abs(t), 1.) * shown; white = exp(-r * r * 9.) * .9; }
      else if (k == 7) { vec2 q = vec2(abs(p.x) / max(.12, u), p.y); 
        float up = 1. - length((q - vec2(.46, .22)) * mat2(.86, .5, -.5, .86) / vec2(.56, .38)), low = 1. - length((q - vec2(.3, -.36)) / vec2(.3, .4));
        float wing = max(smoothstep(0., .1, up), smoothstep(0., .1, low)), body = smoothstep(.09, .04, abs(p.x)) * smoothstep(.55, .45, abs(p.y));
        float eye = 1. - smoothstep(.08, .15, length((q - vec2(.5, .26)) * vec2(1., 1.2)));
        cover = max(wing * (.72 + .28 * smoothstep(.0, .3, max(up, low))) * (1. - .55 * eye), body); white = body * .7 + (1. - smoothstep(.0, .16, max(up, low))) * wing * .6; }
      else if (k == 8) { float y = p.y * .5 + .5, sway = (noise(vec2(p.y * 1.7 - u * 3.1, u)) - .5) * .62 * y; float w = .56 * sqrt(max(0., y)) * pow(max(0., 1. - y), .62) * 1.9;
        float r = abs(p.x + sway) / max(w, .001); cover = smoothstep(1., .55, r) * smoothstep(0., .08, y); white = smoothstep(.72, .1, r) * smoothstep(.95, .15, y); }
      else if (k == 9) { float y = p.x * .5 + .5; float w = .5 * sqrt(max(0., 1. - y)) * y * 1.7; float r = abs(p.y) / max(w, .001); cover = smoothstep(1., .6, r); white = smoothstep(.7, .0, length(p - vec2(.42, .16)) * 3.4); }
      else if (k == 10) { float t = max(0., 1. - abs(p.x)), w = .75 * sqrt(t) * (.35 + .65 * smoothstep(-1., .7, p.x)); float r = abs(p.y) / max(w, .001); cover = exp(-r * r * 3.) * smoothstep(0., .1, t); white = exp(-r * r * 15.) * smoothstep(-.9, .6, p.x); }
      else if (k == 11) { vec2 b = abs(p) - vec2(.8, .8); float s = -(length(max(b, 0.)) + min(max(b.x, b.y), 0.) - .16); float body = smoothstep(0., .03, s), rim = body * (1. - smoothstep(.03, .13, s));
        float sheen = smoothstep(.1, 0., abs(p.x * .7 + p.y * .7 + .9 - u * 2.4)); cover = body * .2 + rim * .75 + sheen * body * .5; white = rim * .35 + sheen * .5; }
      else if (k == 16) {
        // A lump of sea glass: six cut sides, each catching the light its own way.
        float s = 9., facet = 0.;
        ${[[1, 0, 0.8, 0.9], [-1, 0.1, 0.84, 0.25], [0.52, 0.854, 0.97, 0.55], [-0.4, 0.917, 0.92, 1], [0.62, -0.785, 0.98, 0.15], [-0.3, -0.954, 0.93, 0.4]].map(([x, y, d, f]) => `{ float e = ${d!.toFixed(3)} - dot(p, vec2(${x!.toFixed(3)}, ${y!.toFixed(3)})); if (e < s) { s = e; facet = ${f!.toFixed(2)}; } }`).join(" ")}
        float body = smoothstep(0., .03, s), bevel = body * (1. - smoothstep(.25, .28, s)), edge = body * (exp(-pow(s * 26. - .8, 2.)) + .6 * exp(-pow((s - .265) * 34., 2.)));
        float sheen = body * smoothstep(.16, 0., abs(p.x * .6 + p.y * .8 + .9 - u * 2.6)), cloud = noise(p * 2.3 + 4.);
        cover = body * (.17 + .13 * cloud) + bevel * (.06 + .46 * facet) + edge * .55 + sheen * .45; white = bevel * facet * .35 + edge * .5 + sheen * .5; }
      else if (k == 17) {
        // Fire: ragged and rising, red where it thins.
        float y = p.y * .5 + .5, n = noise(vec2(p.x * 2.3 + u, p.y * 1.6 - u * 2.4)) * .6 + noise(vec2(p.x * 5.6 - u, p.y * 3.4 - u * 4.6)) * .4;
        float heat = (1. - pow(abs(p.x) / (1. - .72 * y * y), 2.)) * (1.05 - .8 * y) + (n - .5) * 1.35 - .22 * y;
        // Round below: thrown, it goes foot first.
        heat *= smoothstep(0., .16, y - .46 * p.x * p.x - .07 * n) * smoothstep(1., .8, y);
        cover = smoothstep(.05, .34, heat); white = smoothstep(.62, 1.15, heat) * .8; dye *= mix(vec3(.82, .2, .07), vec3(1.), smoothstep(.1, .62, heat)); }
      else if (k == 18) {
        // A lump of earth, lit from above.
        float r = .6 + .38 * noise(p * 2.2 + u * 7.); cover = smoothstep(r, r - .1, d);
        dye *= .42 + .95 * smoothstep(-.7, .8, p.y * .8 - p.x * .4 + (noise(p * 5. + u * 3.) - .5) * .9); }
      else if (k == 12) { vec2 b = abs(p); float s = 1. - max(b.x, b.y); cover = smoothstep(0., .35, s); white = smoothstep(.5, .95, s) * .7; }
      else if (k == 13) { float a = atan(p.y, p.x) / 6.2831853 + .5, n = floor(a * 17.), l = .34 + .66 * hash(vec2(n, floor(u * 97.))); float f = abs(fract(a * 17.) - .5) * 2.;
        cover = smoothstep(l, l * .3, d + f * f * .35) + exp(-d * d * 16.); white = exp(-d * d * 9.) + .3 * smoothstep(l * .7, 0., d); }
      else if (k == 14) { float w = d + .03 * sin(atan(p.y, p.x) * 3. + u * 6.); cover = exp(-pow((w - .82) * 13., 2.)) * .75 + .10 * step(w, .82) + exp(-dot(p - vec2(-.34, .4), p - vec2(-.34, .4)) * 60.); }
      else { vec2 q = p - vec2(0., .1); float r = length(q - vec2(0., -.35)) - .42, half_ = step(q.y, -.3); float curve = exp(-r * r * 260.) * max(half_, step(0., q.x) * step(q.y, .1) * step(length(q - vec2(.42, -.1)), .25));
        float shank = exp(-pow(q.x - .42, 2.) * 260.) * step(-.35, q.y) * step(q.y, .75); cover = max(curve, shank); white = cover * .5; }
      float a = clamp(cover, 0., 1.4) * paint.a;
      if (a < .003) discard;
      vec3 c = mix(dye, vec3(1.), clamp(white, 0., 1.) * .8);
      c = mix(c, pow(c, vec3(2.2)), mirrored);
      gl_FragColor = vec4(c * a, min(1., a) * (1. - is.x));
    }`,
};

const BAND = {
  vertexShader: /* glsl */ `
    attribute vec4 color; attribute vec4 how;
    varying vec4 paint; varying vec4 is;
    void main() { paint = color; is = how; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  // how: across -1 to 1, along 0 to 1, add, and what it is made of: 0 light, 1 water, 2 smoke, 3 silk, 4 solid.
  fragmentShader: /* glsl */ `
    varying vec4 paint; varying vec4 is;
    uniform float mirrored, clock;
    ${NOISE}
    void main() {
      float x = abs(is.x), cover = 0., white = 0.;
      if (is.w < .5) { cover = exp(-x * x * 4.5) * smoothstep(1., .7, x); white = exp(-x * x * 34.) * .85; }
      else if (is.w < 1.5) {
        float n = noise(vec2(is.y * 26. - clock * 5., is.x * 3. + clock * 1.3)), top = smoothstep(.25, .98, is.x + (n - .5) * .5);
        cover = smoothstep(-1., -.75, is.x) * (.46 + .26 * n) * smoothstep(1., .93, is.x) + top * .8 * smoothstep(1., .9, is.x); white = top * (.45 + .5 * n); }
      else if (is.w < 2.5) { float n = noise(vec2(is.y * 9. - clock * 1.6, is.x * 2.)) * .6 + noise(vec2(is.y * 21. - clock * 2.8, is.x * 4.5)) * .4; cover = smoothstep(1., .1, x + (n - .5) * .9) * (.5 + .5 * n); }
      else if (is.w > 3.5) cover = smoothstep(1., .8, x);
      else { cover = smoothstep(1., .75, x) * (.35 + .65 * step(.5, fract(is.x * 5.5))) + exp(-pow((x - .9) * 9., 2.)) * .7; white = exp(-pow((x - .9) * 9., 2.)) * .5; }
      float a = clamp(cover, 0., 1.2) * paint.a;
      if (a < .003) discard;
      vec3 c = mix(paint.rgb, vec3(1.), white);
      c = mix(c, pow(c, vec3(2.2)), mirrored);
      gl_FragColor = vec4(c * a, min(1., a) * (1. - is.z));
    }`,
};
const MADE = { light: 0, water: 1, smoke: 2, silk: 3, solid: 4 } as const;

const blend = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } as const;

export type Pen = ReturnType<typeof makePen>;

export function makePen(most = 1800, longest = 4200) {
  const root = new THREE.Group();
  const mirrored = { value: 0 }, clock = { value: 0 };

  const square = new THREE.PlaneGeometry(1, 1), quads = new THREE.InstancedBufferGeometry();
  quads.setIndex(square.index);
  quads.setAttribute("position", square.getAttribute("position"));
  const each = (name: string, n: number) => {
    const a = new THREE.InstancedBufferAttribute(new Float32Array(most * n), n).setUsage(THREE.DynamicDrawUsage);
    quads.setAttribute(name, a);
    return a;
  };
  const place = each("place", 3), size = each("size", 3), color = each("color", 4), how = each("how", 3);
  const marks = new THREE.Mesh(quads, new THREE.ShaderMaterial({ ...QUAD, ...blend, uniforms: { mirrored } }));
  marks.frustumCulled = false;
  marks.renderOrder = 60;

  const strip = new THREE.BufferGeometry();
  const each2 = (name: string, n: number) => {
    const a = new THREE.BufferAttribute(new Float32Array(longest * n), n).setUsage(THREE.DynamicDrawUsage);
    strip.setAttribute(name, a);
    return a;
  };
  const point = each2("position", 3), dye = each2("color", 4), way = each2("how", 4);
  const bands = new THREE.Mesh(strip, new THREE.ShaderMaterial({ ...BAND, ...blend, side: THREE.DoubleSide, uniforms: { mirrored, clock } }));
  bands.frustumCulled = false;
  bands.renderOrder = 59;
  root.add(marks, bands);
  let n = 0, v = 0;
  // Nothing drawn, for the first frames: a mark and a band of no size, so the brush is built as the scene opens and not in
  // the middle of the first blow, where the page stood still for it.
  let unbuilt = 4;

  function put(shape: Shape, x: number, y: number, w: number, h: number, turn: number, [r, g, b]: Tint, alpha: number, add = 1, u = 0, z = 3) {
    if (n >= most || alpha < 0.004 || w === 0 || h === 0) return;
    place.setXYZ(n, x, y, z);
    size.setXYZ(n, w, h, turn);
    color.setXYZW(n, r, g, b, alpha);
    how.setXYZ(n, add, CODE[shape], u);
    n++;
  }

  const corner = (x: number, y: number, z: number, [r, g, b]: Tint, alpha: number, across: number, along: number, add: number, made: number) => {
    point.setXYZ(v, x, y, z);
    dye.setXYZW(v, r, g, b, alpha);
    way.setXYZW(v, across, along, add, made);
    v++;
  };

  type Line = readonly (readonly [x: number, y: number])[];
  /** What lies between two lines of as many points, from `foot` (across -1) to `lip` (across 1), `alpha(u)` strong along them. */
  function sheet(foot: Line, lip: Line, paint: Tint, alpha: (u: number) => number, made: keyof typeof MADE = "light", add = 1, z = 3) {
    const last = foot.length - 1;
    if (last < 1 || v + last * 6 > longest) return;
    const q = (i: number, top: boolean) => { const [x, y] = (top ? lip : foot)[i]!; corner(x, y, z, paint, alpha(i / last), top ? 1 : -1, i / last, add, MADE[made]); };
    for (let i = 0; i < last; i++) {
      q(i, false); q(i + 1, false); q(i + 1, true);
      q(i, false); q(i + 1, true); q(i, true);
    }
  }
  /** A band along `path`, `wide(u)` to each side of it, u running 0 to 1 from its first point. */
  function band(path: Line, wide: (u: number) => number, paint: Tint, alpha: (u: number) => number, made: keyof typeof MADE = "light", add = 1, z = 3) {
    const last = path.length - 1;
    const side = (s: number) => path.map(([x, y], i) => {
      const [ax, ay] = path[Math.max(0, i - 1)]!, [bx, by] = path[Math.min(last, i + 1)]!, w = (wide(i / last) * s) / (Math.hypot(bx - ax, by - ay) || 1);
      return [x - (by - ay) * w, y + (bx - ax) * w] as const;
    });
    sheet(side(-1), side(1), paint, alpha, made, add, z);
  }

  return {
    root, put, band, sheet,
    start(time: number) { n = v = 0; clock.value = time; },
    end() {
      if (n > 0 || v > 0) unbuilt = Math.min(unbuilt, 0);
      const first = unbuilt-- > 0;
      quads.instanceCount = first ? 1 : n;
      strip.setDrawRange(0, first ? 3 : v);
      for (const a of [place, size, color, how]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = n > 0; }
      for (const a of [point, dye, way]) { a.clearUpdateRanges(); a.addUpdateRange(0, v * a.itemSize); a.needsUpdate = v > 0; }
      marks.visible = first || n > 0;
      bands.visible = first || v > 0;
    },
    /** Drawn into the water's picture, whose light is linear. */
    mirror(on: boolean) { mirrored.value = on ? 1 : 0; },
  };
}
