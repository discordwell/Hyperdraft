// The dock's station, collars and craft: built of plates, pipes and struts, lit by one small white sun and by the sky, and taken as pictures.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** What a thing is painted with: its colour, the colour some of its plates have, the size of a plate, how worn it is. */
const PAINT = {
  wall: { c: 0x55636a, alt: 0x6b787c, plate: [1.5, 0.86], wear: 0.55, rough: 0.68, metal: 0.18 },
  deep: { c: 0x232b31, alt: 0x2c363c, plate: [0.9, 0.5], wear: 0.3, rough: 0.8, metal: 0.15 },
  bone: { c: 0xb9b2a0, alt: 0xa39c8b, plate: [1.3, 0.7], wear: 0.6, rough: 0.66, metal: 0.12 },
  name: { c: 0xf3ecdd, alt: 0xf3ecdd, plate: [999, 999], wear: 0.08, rough: 0.7, metal: 0.05 },
  steel: { c: 0x7d868a, alt: 0x6b7478, plate: [0.7, 0.42], wear: 0.7, rough: 0.46, metal: 0.35 },
  rust: { c: 0x7a4634, alt: 0x8a5a43, plate: [1.1, 0.6], wear: 0.9, rough: 0.8, metal: 0.25 },
  white: { c: 0xd9dcd8, alt: 0xc9cecc, plate: [1.0, 0.62], wear: 0.3, rough: 0.55, metal: 0.1 },
  wine: { c: 0x6c2440, alt: 0x7a2d49, plate: [1.0, 0.8], wear: 0.6, rough: 0.6, metal: 0.15 },
  blue: { c: 0x46586b, alt: 0x52667a, plate: [0.8, 0.6], wear: 0.6, rough: 0.6, metal: 0.15 },
  green: { c: 0x3f6b4a, alt: 0x4a7755, plate: [0.8, 0.6], wear: 0.6, rough: 0.6, metal: 0.15 },
  glass: { c: 0x1d2c34, alt: 0x1d2c34, plate: [999, 999], wear: 0, rough: 0.22, metal: 0.1 },
  blood: { c: 0x5c0712, alt: 0x5c0712, plate: [999, 999], wear: 0, rough: 0.16, metal: 0 },
  mirror: { c: 0xdfeeea, alt: 0xdfeeea, plate: [999, 999], wear: 0.04, rough: 0.12, metal: 0.05 },
  film: { c: 0xb9c6c4, alt: 0xb9c6c4, plate: [999, 999], wear: 0, rough: 0.2, metal: 0 },
  lit: { c: 0xffe2b0, alt: 0xffe2b0, plate: [999, 999], wear: 0, rough: 1, metal: 0, glow: 0.8 },
  cold: { c: 0xbfe0dc, alt: 0xbfe0dc, plate: [999, 999], wear: 0, rough: 1, metal: 0, glow: 0.7 },
};
const COMMON = /* glsl */ `
varying vec3 vP; varying vec3 vN;
float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
`;
const material = ({ c, alt, plate, wear, rough, metal, glow = 0 }) => {
  const m = new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal, side: THREE.DoubleSide });
  if (glow > 0) { m.emissive = new THREE.Color(c); m.emissiveIntensity = glow; }
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { alt: { value: new THREE.Color(alt) }, plate: { value: new THREE.Vector2(...plate) }, wear: { value: wear } });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vP; varying vec3 vN; attribute vec3 seat;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvP = position + seat; vN = normal;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${COMMON}\nuniform vec3 alt; uniform vec2 plate; uniform float wear; float high; float worn; vec2 on;`)
      .replace("#include <color_fragment>", /* glsl */ `#include <color_fragment>
        { vec3 a = abs(vN); on = a.z >= a.x && a.z >= a.y ? vP.xy : a.x > a.y ? vP.zy : vP.xz;
          float row = floor(on.y / plate.y), w = plate.x * (.6 + .8 * h1(vec2(row, 3.7))); float x = on.x + h1(vec2(row, 9.1)) * w; float col = floor(x / w);
          vec2 f = vec2(x - col * w, on.y - row * plate.y); float d = min(min(f.x, w - f.x), min(f.y, plate.y - f.y));
          float tone = h1(vec2(col, row) + 5.), groove = 1. - smoothstep(.004, .014, d);
          // some plates are made of smaller ones
          if (tone > .6) { vec2 q = f / vec2(w / 3., plate.y / 2.); vec2 k = fract(q) * vec2(w / 3., plate.y / 2.); float e = min(min(k.x, w / 3. - k.x), min(k.y, plate.y / 2. - k.y)); groove = max(groove, .6 * (1. - smoothstep(.003, .01, e))); tone = mix(tone, h1(floor(q) + vec2(col, row) * 7.), .5); }
          // rivets along the seams
          vec2 rv = vec2(abs(mod(f.x, .11) - .055), abs(min(f.y, plate.y - f.y) - .045)); float rivet = (1. - smoothstep(.007, .013, length(rv))) * step(plate.x, 4.);
          float n = fbm(on * 3.1 + tone * 9.), fine = fbm(on * 17.), run = fbm(vec2(on.x * 9., on.y * .7 + tone * 4.));
          worn = smoothstep(.7 - .16 * wear, .86, fine * .62 + n * .3 + fbm(on * vec2(3., 40.)) * .16 + (1. - smoothstep(0., .06, d)) * .2) * wear;
          vec3 base = mix(diffuseColor.rgb, alt, smoothstep(.45, .55, tone)); base *= .82 + .36 * tone * min(1., wear * 2.);
          base *= mix(1., .62 + .6 * n, .3 + .7 * wear); base *= mix(1., smoothstep(.15, .62, run) * .5 + .55, wear);
          base = mix(base, vec3(.46, .47, .46), worn * .6); base = mix(base, base * vec3(.9, .6, .42), smoothstep(.55, .72, run) * wear * .35);
          base *= 1. - .72 * groove; diffuseColor.rgb = base; high = -groove * .012 + rivet * .008 + (fine - .5) * .004 * wear; }`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(roughness + (fbm(on * 6.) - .5) * .4 - worn * .15, .08, 1.);")
      .replace("#include <normal_fragment_maps>", /* glsl */ `#include <normal_fragment_maps>
        { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1); vec3 g = sign(det) * (dFdx(high) * r1 + dFdy(high) * r2); normal = normalize(abs(det) * normal - g * 2.2); }`);
  };
  return m;
};
const MATS = Object.fromEntries(Object.entries(PAINT).map(([k, v]) => [k, material(v)]));

/** One thing under construction. */
class Yard {
  constructor(seed) { this.r = rng(seed); this.of = {}; this.seat = 0; }
  add(geo, paint, matrix) {
    let g = geo.index ? geo.toNonIndexed() : geo; g = g.clone(); if (matrix) g.applyMatrix4(matrix);
    for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
    const n = g.attributes.position.count, s = new Float32Array(n * 3), at = [this.r() * 60, this.r() * 60, this.r() * 60]; for (let i = 0; i < n; i++) s.set(at, i * 3);
    g.setAttribute("seat", new THREE.BufferAttribute(s, 3)); (this.of[paint] ??= []).push(g); return this;
  }
  /** A plate of this outline, its back at z, so thick, its edges cut. */
  plate(points, z, thick, paint, cut = 0.03, holes = [], fine = 2) {
    const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))); for (const h of holes) shape.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
    const c = Math.min(cut, thick / 2); const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.001, thick - 2 * c), bevelEnabled: c > 0, bevelThickness: c, bevelSize: c, bevelOffset: -c, bevelSegments: fine, curveSegments: 12 });
    g.translate(0, 0, z + c); return this.add(g, paint);
  }
  box(x, y, z, w, h, d, paint, cut = 0.02, corner = 0) { return this.plate(cornered(x, y, w, h, corner), z, d, paint, cut); }
  pipe(points, r, paint, sides = 14) { const v = points.map((p) => new THREE.Vector3(...p)); for (let i = 0; i + 1 < v.length; i++) this.rod(v[i], v[i + 1], r, r, paint, sides); for (const p of v.slice(1, -1)) this.add(new THREE.SphereGeometry(r * 1.02, sides, 10), paint, new THREE.Matrix4().makeTranslation(p.x, p.y, p.z)); return this; }
  rod(a, b, r0, r1, paint, sides = 14) {
    const A = a.isVector3 ? a : new THREE.Vector3(...a), B = b.isVector3 ? b : new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length(); const g = new THREE.CylinderGeometry(r1, r0, l, sides, 1);
    return this.add(g, paint, new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)));
  }
  /** A body turned round an axis: `line` is [along, radius] from its beginning. */
  turned(at, along, line, paint, sides = 40, squash = 1) {
    const g = new THREE.LatheGeometry(line.map(([a, r]) => new THREE.Vector2(Math.max(0.0001, r), a)), sides); g.computeVertexNormals();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...along).normalize()); const m = new THREE.Matrix4().makeRotationFromQuaternion(q); m.premultiply(new THREE.Matrix4().makeScale(1, 1, squash)); m.setPosition(...at); return this.add(g, paint, m);
  }
  ball(x, y, z, r, paint, sz = 1) { return this.add(new THREE.SphereGeometry(r, 40, 28), paint, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(1, 1, sz))); }
  /** Four long rods and what braces them, from a to b. */
  truss(a, b, w, r, paint, bays) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A).normalize(), side = Math.abs(d.z) > 0.8 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1), u = d.clone().cross(side).normalize().multiplyScalar(w / 2), v = d.clone().cross(u).normalize().multiplyScalar(w / 2), n = bays ?? Math.max(1, Math.round(A.distanceTo(B) / w));
    const at = (i, k) => A.clone().lerp(B, i / n).add(u.clone().multiplyScalar(k === 0 || k === 3 ? 1 : -1)).add(v.clone().multiplyScalar(k < 2 ? 1 : -1));
    for (let k = 0; k < 4; k++) { this.rod(at(0, k), at(n, k), r, r, paint, 8); for (let i = 0; i < n; i++) this.rod(at(i, k), at(i + 1, (k + 1) % 4), r * 0.55, r * 0.55, paint, 6); for (let i = 0; i <= n; i++) this.rod(at(i, k), at(i, (k + 1) % 4), r * 0.7, r * 0.7, paint, 6); }
    return this;
  }
  /** Small things standing on a face: boxes, vents, short pipes. */
  litter(x, y, w, h, z, n, size, paints) {
    for (let i = 0; i < n; i++) { const a = size * (0.4 + this.r()), b = size * (0.25 + 0.8 * this.r()), px = x + (this.r() - 0.5) * (w - a), py = y + (this.r() - 0.5) * (h - b), p = paints[Math.floor(this.r() * paints.length)], k = this.r();
      if (k < 0.55) this.box(px, py, z, a, b, size * (0.15 + 0.4 * this.r()), p, 0.012, this.r() < 0.3 ? 0.03 : 0);
      else if (k < 0.75) { for (let j = 0; j < 5; j++) this.box(px, py + (j - 2) * b * 0.2, z, a, b * 0.1, size * 0.22, p, 0.004); }
      else if (k < 0.9) this.rod([px - a / 2, py, z + size * 0.12], [px + a / 2, py, z + size * 0.12], size * 0.12, size * 0.12, p, 10);
      else this.turned([px, py, z], [0, 0, 1], [[0, size * 0.3], [size * 0.16, size * 0.3], [size * 0.2, size * 0.24], [size * 0.2, 0]], p, 18); }
    return this;
  }
  group() { const g = new THREE.Group(); for (const [paint, list] of Object.entries(this.of)) { const m = new THREE.Mesh(mergeGeometries(list), MATS[paint]); m.castShadow = PAINT[paint].glow === undefined; m.receiveShadow = true; g.add(m); } return g; }
}
export const cornered = (x, y, w, h, c) => { const l = x - w / 2, r = x + w / 2, b = y - h / 2, t = y + h / 2; return c <= 0 ? [[l, b], [r, b], [r, t], [l, t]] : [[l + c, b], [r - c, b], [r, b + c], [r, t - c], [r - c, t], [l + c, t], [l, t - c], [l, b + c]]; };

const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0, 0);
/** The sun stands in the upper left, a little before the picture. */
export const SUN = new THREE.Vector3(-0.62, 0.62, 0.48).normalize();

/**
 * A picture of `thing`, `W` by `H` pixels: `wide` units of the world lie across it at z = 0. Many lights, one after another, each with its shadow, are added up:
 * so every corner has the darkness it should have.
 */
export async function shot(thing, { W, H, wide, at = [0, 0], far = 40, sky = 96, suns = 12, from = [0, 0], reach, sun = 3.1, air = 1 }) {
  const scene = new THREE.Scene(); scene.add(thing);
  const cam = new THREE.PerspectiveCamera(1, W / H, 1, far + 60), high = (wide * H) / W; cam.fov = (2 * Math.atan(high / 2 / far) * 180) / Math.PI;
  cam.position.set(at[0] + from[0], at[1] + from[1], far); cam.lookAt(at[0], at[1], 0); cam.updateProjectionMatrix();
  const light = new THREE.DirectionalLight(0xffffff, 1), R = reach ?? Math.max(wide, high) * 0.62; light.castShadow = true; light.shadow.mapSize.set(4096, 4096); Object.assign(light.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 120 }); light.shadow.bias = -0.0006; light.shadow.normalBias = 0.012; light.shadow.radius = 1; scene.add(light, light.target); light.target.position.set(at[0], at[1], 0);
  const size = { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }, one = new THREE.WebGLRenderTarget(W, H, { ...size, type: THREE.HalfFloatType }), sum = [new THREE.WebGLRenderTarget(W, H, size), new THREE.WebGLRenderTarget(W, H, size)];
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null } }, vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: "varying vec2 u; uniform sampler2D a, b; void main(){ vec4 q = texture2D(b, u); q.rgb = min(q.rgb, vec3(6.)); gl_FragColor = texture2D(a, u) + q; }", depthTest: false, depthWrite: false, blending: THREE.NoBlending })), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  for (const s of sum) { renderer.setRenderTarget(s); renderer.clear(); }
  const total = sky + suns, r = rng(7), key = new THREE.Color(1.0, 0.95, 0.86), up = new THREE.Color(0.42, 0.62, 0.66), down = new THREE.Color(0.2, 0.16, 0.2); let k = 0;
  for (let i = 0; i < total; i++) {
    const isSun = i < suns; let dir;
    if (isSun) dir = SUN.clone().add(new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.035)).normalize();
    else { const j = i - suns, z = 1 - (j + 0.5) / sky, a = j * 2.39996, q = Math.sqrt(1 - z * z); dir = new THREE.Vector3(q * Math.cos(a), q * Math.sin(a), z * 0.95 + 0.05).normalize(); }
    light.position.copy(light.target.position).addScaledVector(dir, 60); light.updateMatrixWorld();
    // each light gives its part of the whole, and all pictures are as many as they are
    if (isSun) { light.color.copy(key); light.intensity = (sun * total) / suns; } else { light.color.copy(down).lerp(up, dir.y * 0.5 + 0.5); light.intensity = (air * 1.9 * total) / sky; }
    cam.setViewOffset(W, H, r() - 0.5, r() - 0.5, W, H);
    renderer.setRenderTarget(one); renderer.clear(); renderer.render(scene, cam);
    quad.material.uniforms.a.value = sum[k].texture; quad.material.uniforms.b.value = one.texture; k = 1 - k; renderer.setRenderTarget(sum[k]); renderer.render(quad, flat);
    if (i % 12 === 11) await new Promise((ok) => setTimeout(ok));
  }
  const px = new Float32Array(W * H * 4); renderer.readRenderTargetPixels(sum[k], 0, 0, W, H, px); renderer.setRenderTarget(null); for (const t of [one, ...sum]) t.dispose();
  const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"), img = g.createImageData(W, H), film = (v) => { v = Math.max(0, v); v = (v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14); return 255 * Math.pow(Math.min(1, v), 1 / 2.2); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, o = ((H - 1 - y) * W + x) * 4, a = px[i + 3] / total; if (a <= 0) continue; for (let n = 0; n < 3; n++) img.data[o + n] = film((px[i + n] / total / a) * 1.25); img.data[o + 3] = 255 * a; }
  g.putImageData(img, 0, 0); return c;
}
export { Yard, THREE, rng };
