// field.js: what she goes through: the ring of a great planet, seen from just above it. Plates of ice from the size of a house to the size of a town, each a thing of its own, with a thickness and an edge, a little higher or lower than the next; between them there is nothing, and a long way under them more of the ring, and then stars.
// Where she comes the plates are pushed out of her way; the small ones break off, turn and drift away; a large one is cut. Nothing closes behind her. All of it follows from where she is and has been (ring.js), so a move that is taken back takes it back too.
import * as T from 'three'
import { GLSL, ICE, LIT_F, LIT_V, rng, U } from './look.js'
import { lane } from './ring.js'

const W = 1280, HALF = 60, FAR = 160 // the square of plates that is repeated; ring.js: half as wide as her lane, and how far from it the picture of it knows
/** Plates of one square. Middles thrown at random, close together in some places and far apart in others, and to each what is nearer to it than to any other */
function plates(seed, least, most, tries, wild = 1) {
  const r = rng(seed), near = (a) => a - W * Math.round(a / W), h = Array.from({ length: 64 }, () => r()), field = (x, z) => { const g = (v) => ((v / W) * 8 + 8) % 8, a = g(x), b = g(z), i = Math.floor(a), j = Math.floor(b), s = (t) => t * t * (3 - 2 * t), q = (m, n) => h[((n + 8) % 8) * 8 + (m + 8) % 8], u = s(a - i), v = s(b - j); return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v }
  // large ones first, then smaller and smaller ones into what is left between them; a grid of buckets says who is near
  const at = [], G = 64, N = W / G, box = Array.from({ length: N * N }, () => []), around = (x, z, far) => { const l = [], n = Math.ceil(far / G), a = Math.floor(x / G), b = Math.floor(z / G); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) l.push(...box[((b + j + N) % N) * N + (a + i + N) % N]); return l }
  // empty space is the board and ice the exception: a few great plates, and what is left of others in thin shoals round them
  for (let R = most; R >= least; R *= 0.93) for (let n = 0; n < tries * (most / R) ** 1.25; n++) { const x = r() * W, z = r() * W, shoal = field(x, z) + 0.16 * (r() - 0.5); if (R > most * 0.42 ? r() < 0.85 : shoal < 0.60 + 0.16 * (R / most)) continue; if (around(x, z, R + most).every((o) => Math.hypot(near(x - o.x), near(z - o.z)) > R * 1.08 + o.R)) { const o = { x, z, R }; at.push(o); box[Math.floor(z / G) * N + Math.floor(x / G)].push(o) } }
  const P = [], C = [], K = [], I = []
  for (const o of at) {
    const q8 = o.R * 1.12; let poly = Array.from({ length: 9 }, (_, i) => { const a = (i + 0.7 * r()) / 9 * 6.283, k = q8 * (0.86 + 0.2 * r()); return [Math.cos(a) * k, Math.sin(a) * k] }); /* alone in the dark it is no larger than it was thrown */ const by = around(o.x, o.z, most * 2 + 20).filter((q) => q !== o).map((q) => [near(q.x - o.x), near(q.z - o.z), q.R]).sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1])); let reach = W
    for (const [x, z, q] of by) { const d = Math.hypot(x, z); if (d > reach * 2 + most) break; const k = (d + (o.R - q) * 0.9) / 2 - (0.4 + 0.035 * Math.min(o.R, q) + 1.6 * r() * r()) * wild, a = x / d, b = z / d, f = (p) => p[0] * a + p[1] * b - k, out = []; poly.forEach((p, i) => { const e = poly[(i + 1) % poly.length], u = f(p), v = f(e); if (u <= 0) out.push(p); if ((u < 0) !== (v < 0)) { const t = u / (u - v); out.push([p[0] + (e[0] - p[0]) * t, p[1] + (e[1] - p[1]) * t]) } }); poly = out; reach = Math.max(...poly.map((p) => Math.hypot(...p))) }
    // broken long ago, and more than once: a piece or two is gone from every large one, so that none of them is round
    const chop = (a, k) => { const u = Math.cos(a), v = Math.sin(a), f = (p) => p[0] * u + p[1] * v - k, out = []; poly.forEach((p, i) => { const e = poly[(i + 1) % poly.length], m = f(p), n = f(e); if (m <= 0) out.push(p); if ((m < 0) !== (n < 0)) { const t = m / (m - n); out.push([p[0] + (e[0] - p[0]) * t, p[1] + (e[1] - p[1]) * t]) } }); poly = out }; for (let n = o.R > 16 ? 5 : o.R > 8 ? 2 : 0, a = r() * 6.28; n > 0; n--, a += 0.9 + 0.9 * r()) chop(a, o.R * (0.55 + 0.5 * r()))
    if (poly.length < 3) continue
    // no edge of it is straight for long, and none runs out in a needle
    const ring = poly.flatMap((p, i) => { const q = poly[(i + 1) % poly.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / 17)); return Array.from({ length: n }, (_, j) => { const t = j / n, k = j ? 1 - (0.02 + 0.10 * r()) : 0.93 - 0.12 * r(); return [(p[0] + (q[0] - p[0]) * t) * k, (p[1] + (q[1] - p[1]) * t) * k] }) })
    const R = Math.max(...ring.map((p) => Math.hypot(...p))), thick = Math.min(26, 5 + R * 0.30) * (0.7 + 0.6 * r()), n = ring.length, i0 = P.length / 3, put = (x, y, z, k) => { P.push(x, y, z); C.push(o.x, o.z, R); K.push(k, thick) }, lip = Math.min(1.6, R * 0.06), skew = [(r() - 0.5) * 0.24, (r() - 0.5) * 0.24]
    put(R * 0.4 * (r() - 0.5), R * (0.015 + 0.075 * r()), R * 0.4 * (r() - 0.5), 0); for (const [x, z] of ring) { const l = Math.hypot(x, z); put(x * (1 - lip / l), 0, z * (1 - lip / l), 0) } for (const [x, z] of ring) put(x, -lip * (0.8 + r()), z, 1); for (const [x, z] of ring) { const k = 0.80 + 0.14 * r(); put(x * k + skew[0] * thick, -thick * (0.75 + 0.4 * r()), z * k + skew[1] * thick, 2) } put(0, -thick, 0, 2)
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = i0 + 1, b = a + n, c = b + n; I.push(i0, a + j, a + i, a + i, a + j, b + i, a + j, b + j, b + i, b + i, b + j, c + i, b + j, c + j, c + i, c + n, c + i, c + j) }
  }
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('plate', new T.Float32BufferAttribute(C, 3)); g.setAttribute('part', new T.Float32BufferAttribute(K, 2)); g.setAttribute('tile', new T.InstancedBufferAttribute(new Float32Array(128), 2)); g.setIndex(I); g.instanceCount = 0; return g
}

const CUT = /* glsl */`uniform sampler2D uLane; uniform vec4 uLaneAt; uniform float uLaneUp, uLoose;
  /** how far a great ship has been from here: x, below 0 it is in a lane; y the same for where one comes down next */
  vec2 lane(vec2 p){ vec2 s = p + (cameraPosition.xz - p)*uLaneUp*${ICE.toFixed(1)}/(${ICE.toFixed(1)} - cameraPosition.y), l = (s - uLaneAt.xy)*uLaneAt.z; return (abs(l.x) > 0.49 || abs(l.y) > 0.49 ? vec2(1.0) : textureLod(uLane, l + 0.5, 0.0).xy)*${FAR}.0 - ${HALF}.0; }
  vec2 frame(mat4 m, vec2 p){ return (m*vec4(p.x, ${ICE.toFixed(1)}, p.y, 1.0)).xz; }
  float cut(vec2 p){ float d = lane(p).x; if(uThere.x > 0.5) d = min(d, besideHer(frame(uHers, p)) - 3.0); if(uThere.y > 0.5) d = min(d, besideHim(frame(uHis, p)) - 3.0); return d; }
  /** how far the nearer of the two is */
  float off(vec2 p){ return min(uThere.x > 0.5 ? length(frame(uHers, p)) : 1e4, uThere.y > 0.5 ? length(frame(uHis, p)) : 1e4); }`
const stuff = (deep) => new T.ShaderMaterial({ lights: true, toneMapped: false, side: T.DoubleSide, defines: deep ? { DEEP: 1 } : {}, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.lights), ...U, uLoose: LOOSE, uDown: { value: deep || 0 } },
  vertexShader: /* glsl */`attribute vec3 plate; attribute vec2 part, tile; uniform float uDown; varying vec3 vP; varying vec4 vI; varying vec2 vK; ${LIT_V}${GLSL}${CUT}
    vec3 turned(vec3 p, vec3 k, float a){ float c = cos(a), s = sin(a); return p*c + cross(k, p)*s + k*dot(k, p)*(1.0 - c); }
    void main(){ vec2 c = plate.xy + tile; float R = plate.z, h = hash(floor(c*0.5)), h2 = hash(floor(c*0.5) + 17.0), h3 = hash(floor(c*0.5) + 53.0); vec3 p = position, at = vec3(c.x, 0.0, c.y), axis = normalize(vec3(h2 - 0.5, 0.0, h3 - 0.5) + 1e-3); vK = part; vI = vec4(h, R, 0.0, 0.0);
      float size = h3 < uLoose*0.75 && R < 50.0 ? 0.0 : 1.0 - 0.22*uLoose*h2, tilt = 0.05*(h - 0.5)*smoothstep(90.0, 20.0, R); at.xz += 0.8*vec2(sin(uT*0.05 + h*40.0), cos(uT*0.043 + h2*40.0)); at.y = (h - 0.5)*mix(11.0, 5.0, smoothstep(20.0, 90.0, R));
      #ifdef DEEP
        size *= step(0.74, h2); at.y -= uDown;
      #else
        float free = cut(c), need = R*0.86 + 1.5 - free; vI.w = lane(c).y;
        if(need > 0.0 && R < 48.0){ vec2 e = vec2(5.0, 0.0), n = vec2(cut(c + e) - cut(c - e), cut(c + e.yx) - cut(c - e.yx)); n = length(n) > 0.4 ? normalize(n) : normalize(vec2(h - 0.5, h2 - 0.5) + 1e-3); float k = clamp(need/70.0, 0.0, 1.0), away = smoothstep(0.0, 900.0, off(c));
          at.xz += n*need; if(h3 < 0.62){ size *= mix(1.0, 0.30 + 0.35*h, k); at.xz += n*k*(12.0 + 130.0*h2*away) + vec2(-n.y, n.x)*(h - 0.5)*k*40.0; at.y += k*(h - 0.42)*(46.0 + 190.0*away); tilt += k*(2.0 + 7.0*(h2 - 0.5)) + uT*k*0.16*(h2 - 0.5); } else { float small = smoothstep(46.0, 12.0, R); at.y += k*(2.0 + 14.0*h2)*small - k*6.0*(1.0 - small); tilt += k*(0.12 + 0.75*small)*(h - 0.3); } }
        else if(R >= 48.0) vI.z = 1.0; /* too large to give way: it is cut */
        float under = smoothstep(6.0, -10.0, vI.w)*smoothstep(-4.0, 10.0, free); size *= 1.0 - 0.10*under; tilt += under*0.12*(h2 - 0.5); at.y -= under*4.0*h;
      #endif
      p = turned(p*size, axis, tilt); vec4 worldPosition = vec4(at + p + vec3(0.0, ${ICE.toFixed(1)}, 0.0), 1.0); vP = worldPosition.xyz; vec3 transformedNormal = normalize(mat3(viewMatrix)*vec3(0.0, 1.0, 0.0));
      #include <shadowmap_vertex>
      gl_Position = projectionMatrix*viewMatrix*worldPosition; }`,
  fragmentShader: /* glsl */`varying vec3 vP; varying vec4 vI; varying vec2 vK; ${LIT_F}${GLSL}${CUT}
    void main(){ bool inside = false; float under = 0.0;
      #ifndef DEEP
        if(vI.z > 0.5){ float jag = (soft(vP.xz/9.0) - 0.5)*13.0 + (soft(vP.xz/2.7) - 0.5)*3.0; if(cut(vP.xz) + jag < 0.0) discard; inside = !gl_FrontFacing; } // through a cut one sees the far side of a plate from within: that is the face of the cut
        under = smoothstep(0.6, -0.6, lane(vP.xz).y);
      #endif
      vec3 N = normalize(cross(dFdx(vP), dFdy(vP))), V = normalize(cameraPosition - vP); if(dot(N, V) < 0.0) N = -N; if(inside) N = normalize(vec3(V.x, 0.0, V.z)); float top = inside ? 0.0 : smoothstep(0.35, 0.05, vK.x), wall = smoothstep(1.0, 2.0, vK.x);
      vec3 al = vec3(0.042, 0.047, 0.056)*(0.85 + 0.30*vI.x); al = mix(al*4.4, al, top); al *= 1.0 - 0.72*wall; // the edge has been rubbed pale; further down it is dark
      if(inside) al = vec3(0.085, 0.092, 0.105)*(0.65 + 0.5*soft(vP.xz*0.5));
      float nl = max(dot(N, uSun), 0.0), sun = nl > 0.0 ? sunOn(1) : 0.0; vec3 amb = mix(vec3(0.05, 0.06, 0.08), vec3(0.24, 0.26, 0.31), N.y*0.5 + 0.5); amb += vec3(0.16, 0.17, 0.19)*max(dot(N, uRim[0]), 0.0); vec3 col = al*(vec3(1.0, 0.97, 0.93)*1.75*nl*sun*(1.0 - 0.7*uHush) + amb);
      #ifdef DEEP
        col = col*mix(0.20, 0.07, clamp((uDeep - 100.0)/360.0, 0.0, 1.0)) ;
      #endif
      col *= 1.0 - 0.72*under; vec2 e0 = vP.xz - uEye.xy; float far = length(vec2(dot(e0, vec2(cos(uEye.z), sin(uEye.z)))*0.8, dot(e0, vec2(-sin(uEye.z), cos(uEye.z)))))*434.0/uEye.w; col *= 1.0 - 0.5*smoothstep(260.0, 760.0, far);
      gl_FragColor = vec4(finish(col), 1.0); }`.replace('uDeep', 'float(-vP.y)') })
/** how loose the ring is: 0 plate by plate, 1 more nothing than ice */
const LOOSE = { value: 0.25 }
export const loose = (k) => { LOOSE.value = k }

/** what is under all of it: stars, and the night side of the planet, which hides them */
const below = () => { const m = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({ toneMapped: false, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 p; void main(){ vec4 w = modelMatrix*vec4(position, 1.0); p = w.xz; gl_Position = projectionMatrix*viewMatrix*w; }',
  fragmentShader: `varying vec2 p; ${GLSL} float star(vec2 g, float some){ vec2 i = floor(g); float h = hash(i); vec2 o = fract(g) - 0.5 - 0.7*(vec2(hash(i + 3.1), hash(i + 9.7)) - 0.5); return step(1.0 - some, h)*exp(-dot(o, o)*110.0)*(0.15 + 1.2*pow(fract(h*77.0), 8.0)); }
    void main(){ vec2 q = p - uEye.xy*0.94; vec2 g = gl_FragCoord.xy + vec2(dot(uEye.xy, vec2(cos(uEye.z), sin(uEye.z))), dot(uEye.xy, vec2(sin(uEye.z), -cos(uEye.z))))*0.25; float px = max(fwidth(p.x), fwidth(p.y)), r = length(q - vec2(-2600.0, 5200.0)) - 5600.0, limb = smoothstep(px*2.0, -px*2.0, r); vec3 c = vec3(0.75, 0.82, 0.95)*(0.8*star(g/26.0, 0.16) + 0.28*star(g/11.0 + 40.0, 0.14))*(1.0 - limb); c += vec3(0.020, 0.024, 0.032)*limb + vec3(0.16, 0.19, 0.24)*limb*exp(r/420.0) + vec3(0.10, 0.12, 0.16)*(1.0 - limb)*exp(-r/90.0); gl_FragColor = vec4(finish(c), 1.0); }` })); m.renderOrder = -90; m.frustumCulled = false; return m }

/** What is no larger than a house: crumbs of it, everywhere between the others and on them. By them one sees how large the rest is */
function crumbs(n) {
  const r = rng(3), P = [], C = [], K = [], I = []; for (let i = 0; i < n; i++) { const x = r() * W, z = r() * W, R = 0.6 + 1.7 * r() ** 4, i0 = P.length / 3; for (const [a, y, b] of [[1, 0, 0.2], [-0.2, 0, 1], [-1, 0, -0.1], [0.1, 0, -1], [0.1, 0.8, 0.1], [0, -0.9, 0]]) { P.push(a * R * (0.6 + 0.5 * r()), y * R, b * R * (0.6 + 0.5 * r())); C.push(x, z, R); K.push(0.3, R) } for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0]]) I.push(i0 + a, i0 + 4, i0 + b, i0 + b, i0 + 5, i0 + a) }
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('plate', new T.Float32BufferAttribute(C, 3)); g.setAttribute('part', new T.Float32BufferAttribute(K, 2)); g.setAttribute('tile', new T.InstancedBufferAttribute(new Float32Array(128), 2)); g.setIndex(I); return g
}
/** All of it. frame(camera): called before every picture */
export function makeField() {
  const all = new T.Group(), near = plates(5, 3.2, 112, 26), far = plates(11, 12, 70, 14, 5), layer = (g, deep, order) => { const m = new T.Mesh(g, stuff(deep)); m.frustumCulled = false; m.renderOrder = order; m.receiveShadow = !deep; return m }, copy = (g) => { const c = new T.InstancedBufferGeometry(); for (const k of ['position', 'plate', 'part']) c.setAttribute(k, g.getAttribute(k)); c.setIndex(g.index); c.setAttribute('tile', new T.InstancedBufferAttribute(new Float32Array(128), 2)); return c }
  const layers = [[layer(near, 0, 2), 0], [layer(crumbs(5200), 0, 2), 0], [layer(far, 150, 3), 150], [layer(copy(far), 430, 4), 430]], sky = below(), V = new T.Vector3(); all.add(sky, ...layers.map(([m]) => m)); all.name = 'field'; layers[0][0].onBeforeRender = (R) => lane.draw(R)
  /** the corners of the picture, on a plane so high */
  const seen = (cam, y) => { const b = [1e9, 1e9, -1e9, -1e9], o = cam.position; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { V.set(u, v, 0.5).unproject(cam).sub(o); const t = Math.min(12000, V.y < -1e-3 ? (y - o.y) / V.y : 12000), x = o.x + V.x * t, z = o.z + V.z * t; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], z); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], z) } return b }
  return { all, frame(cam) {
    for (const [m, deep] of layers) { const [x0, z0, x1, z1] = seen(cam, ICE - deep), t = m.geometry.attributes.tile; let n = 0; for (let j = Math.floor((z0 - 130) / W); j <= Math.floor((z1 + 130) / W); j++) for (let i = Math.floor((x0 - 130) / W); i <= Math.floor((x1 + 130) / W); i++) if (n < 64) t.setXY(n++, i * W, j * W); m.geometry.instanceCount = n; t.needsUpdate = true }
    const [x0, z0, x1, z1] = seen(cam, -2600); sky.position.set((x0 + x1) / 2, -2600, (z0 + z1) / 2); sky.scale.set(x1 - x0 + 200, 1, z1 - z0 + 200)
  } }
}
