// ── the light and the picture (WebGL2) ──────────────────────────────────────
import { EYE, FIRE, GEM, GLOW, LEAF, METAL, WATER, mat, meshOf } from './vox.js';

const VS = `#version 300 es
precision highp float;
layout(location=0) in vec4 a; layout(location=1) in vec4 c;
uniform mat4 VP, M, SM; uniform vec3 size;
out vec3 P; out vec3 N; out vec3 L; out vec3 C; out float A; out vec4 S; flat out int K;
const vec3 NS[6] = vec3[6](vec3(1,0,0),vec3(-1,0,0),vec3(0,1,0),vec3(0,-1,0),vec3(0,0,1),vec3(0,0,-1));
void main(){
  int f = int(a.w); vec4 w = M * vec4(a.xyz / 16., 1.);
  P = w.xyz; N = normalize(mat3(M) * NS[f & 7]); L = a.xyz; A = float(f >> 3) / 3.;
  C = pow(c.rgb, vec3(2.2)); K = int(c.a * 255. + .5);
  S = SM * vec4(P + N * .035, 1.); gl_Position = VP * w;
}`;
const FS = (taps) => `#version 300 es
precision highp float; precision highp sampler3D; precision highp sampler2DShadow;
in vec3 P; in vec3 N; in vec3 L; in vec3 C; in float A; in vec4 S; flat in int K;
uniform sampler2DShadow shadow; uniform sampler3D vol, volNew; uniform float volMix; uniform vec3 volMin, volSize;
uniform vec3 sunDir, sunCol, skyUp, skySide, ground, haze, eye, tint; uniform vec4 flash; uniform float hazeAmt, time, dark, studio, gain, fade, wet;
uniform vec4 torch[14]; uniform int torches, dyn; uniform vec4 caveBox, hz; uniform float caveTop, cave;
out vec4 o;
float h3(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
void main(){
  if (fade < 1. && fract(dot(floor(gl_FragCoord.xy / 2.), vec2(.5, .25))) >= fade) discard; // half there: a sieve of squares
  vec3 n = normalize(N), v = normalize(eye - P), alb = C;
  vec3 tan3 = abs(fract(L + 1e-3) - .5), ln = step(vec3(.5), abs(n));
  float sh = 0.;
  vec3 s = S.xyz / S.w * .5 + .5;
  float ndl = dot(n, sunDir);
  if (ndl > 0. || K == ${LEAF}) {
    const vec2 T[8] = vec2[8](vec2(-.33,-.94),vec2(.94,-.33),vec2(.33,.94),vec2(-.94,.33),vec2(-.4,.1),vec2(.1,.4),vec2(.4,-.1),vec2(-.1,-.4));
    float r = 1.5 / 2048.;
    for (int i = 8 - ${taps}; i < 8; i++) sh += texture(shadow, vec3(s.xy + T[i] * r, s.z - .0012));
    sh /= ${taps}.;
  }
  float d = max(ndl, 0.);
  if (K == ${LEAF}) d = max(d, .32 + .3 * max(dot(-v, sunDir), 0.));
  vec3 sun = sunCol * d * sh;
  vec3 at = ((P + n * .14 - volMin) / volSize).xzy;
  vec4 g = texture(volNew, at); if (volMix < 1.) g = mix(texture(vol, at), g, volMix);
  vec3 studioSky = mix(ground, mix(skySide, skyUp, clamp(n.y, 0., 1.)), .5 + .5 * n.y) * .8;
  vec3 amb = mix(g.rgb * (.8 + .32 * n.y), studioSky, studio);
  float D = 0., F = 1e-4, spT = 0., free = 0.;
  for (int i = 0; i < torches; i++) {
    vec3 t = torch[i].xyz - P; float r2 = dot(t, t), R = torch[i].w, f = max(0., 1. - r2 / (R * R)); f = f * f / (.45 + r2 * .42);
    float w = max(0., dot(n, normalize(t)) * .7 + .3); if (i < dyn) { free += f * w; continue; } F += f; D += f * w; 
    spT += f * pow(max(0., dot(n, normalize(normalize(t) + v))), 40.);
  }
  float flick = 1. + .05 * sin(time * 9. + P.x * 3.) + .03 * sin(time * 23. + P.z * 5.);
  vec3 warm = vec3(1.25, .56, .2) * (D * mix(g.a, 1., studio) + free) * flick * 2.5;
  // the third lane never sees the sun: only a torch lights it
  if (studio < .5) { float ins = smoothstep(caveBox.x, caveBox.x + .35, P.x) * (1. - smoothstep(caveBox.y - .35, caveBox.y, P.x)) * smoothstep(-.12, 0., P.y) * smoothstep(caveBox.z - .12, caveBox.z + .1, P.z) * (1. - smoothstep(caveTop - .55, caveTop - .05, P.y)); float k = ins * (1. - cave); sun *= 1. - .93 * k; amb *= mix(vec3(1.), vec3(.42, .42, .62), k); }
  float aoA = mix(.42, 1., A), aoS = mix(.8, 1., A);
  vec3 col = alb * (amb * aoA + sun * aoS + warm * mix(.55, 1., A));
  vec3 hv = normalize(sunDir + v);
  if (K == ${METAL}) { col += sunCol * sh * pow(max(dot(n, hv), 0.), 24.) * .55 + amb * .12 + warm * .15 + spT * vec3(1.,.6,.25) * .6; }
  if (K == ${GEM}) { float tw = .5 + .5 * sin(time * 1.7 + h3(floor(L)) * 40.); col += alb * (.32 + .5 * tw * tw) * mix(.75, 1.15, dark) + sunCol * sh * pow(max(dot(n, hv), 0.), 18.) * .7; }
  if (K == ${WATER}) {
    vec2 q = abs(n.y) > .5 ? vec2(L.x, L.z - time * 9.) : vec2(L.x, L.y + time * 26.);
    float w = h3(vec3(floor(q / vec2(1., 3.)), 1.)); float w2 = h3(vec3(floor(q / vec2(2., 6.)), 7.));
    alb = mix(C, vec3(.75, .93, .95), step(.8, w) * .55 + step(.72, w2) * .25 + (abs(n.y) > .5 ? 0. : .22));
    col = alb * (amb * 1.15 + sun + warm) + mix(skySide, skyUp, .5) * .1 + sunCol * sh * pow(max(dot(n, hv), 0.), 30.) * .8;
  }
  if (K == ${GLOW}) col = alb * mix(1.1, 2.6, dark) * (.72 + .28 * n.y + .14 * n.z) + alb * sun * .3;
  if (K == ${FIRE}) { float w = h3(vec3(floor(L.xz), floor(L.y - time * 7.))); col = mix(alb, vec3(1., .75, .3), w * .6) * (2.2 + 1.2 * w) * (.8 + .2 * n.y + .1 * n.z); }
  if (K == ${EYE}) col = alb * mix(.55, 3.2, dark) ;
  float edge = max(max((1. - ln.x) * smoothstep(.40, .5, tan3.x), (1. - ln.y) * smoothstep(.40, .5, tan3.y)), (1. - ln.z) * smoothstep(.40, .5, tan3.z));
  col *= 1. - .10 * edge;
  col = mix(col, haze, hazeAmt * clamp(dot(P, hz.xyz) + hz.w, 0., .92) * (1. - studio));
  col = mix(col * tint, flash.rgb, flash.a);
  col *= gain;
  vec3 x = 1. - exp(-col);                       // a soft shoulder, like paint
  float lum = dot(x, vec3(.3, .59, .11)); x = max(vec3(0.), mix(vec3(lum), x, 1.06));
  x = pow(x, vec3(1. / 2.2)) + (h3(vec3(gl_FragCoord.xy, 1.)) - .5) / 200.;
  o = vec4(x, 1.);
}`;
const DVS = `#version 300 es
layout(location=0) in vec4 a; uniform mat4 VP, M; void main(){ gl_Position = VP * M * vec4(a.xyz / 16., 1.); }`;
const DFS = `#version 300 es
precision mediump float; void main(){}`;
// The rim of moonlight on who stands in the dark: the same figure once more in one colour, a little behind itself and
// a pixel or two towards the light, so that only its edge on that side looks out.
const RVS = `#version 300 es
precision highp float; layout(location=0) in vec4 a; uniform mat4 VP, M; uniform vec3 eye; uniform vec2 off;
void main(){ vec4 w = M * vec4(a.xyz / 16., 1.); w.xyz += normalize(w.xyz - eye) * .16; gl_Position = VP * w; gl_Position.xy += off * gl_Position.w; }`;
const RFS = `#version 300 es
precision mediump float; uniform vec3 col; uniform float fade; out vec4 o;
void main(){ if (fade < 1. && fract(dot(floor(gl_FragCoord.xy / 2.), vec2(.5, .25))) >= fade) discard; o = vec4(col, 1.); }`;
const ALL_ROUND = [[1, 0], [.7, .7], [0, 1], [-.7, .7], [-1, 0], [-.7, -.7], [0, -1], [.7, -.7]]; // the same way round an item's `edge`
// soft things that lie in the world: glows (added) and contact shadows (multiplied)
const QVS = `#version 300 es
precision highp float; layout(location=0) in vec2 q; uniform mat4 VP; uniform vec3 at, ux, uy; out vec2 T;
void main(){ T = q; gl_Position = VP * vec4(at + ux * q.x + uy * q.y, 1.); }`;
const QFS = `#version 300 es
precision highp float; in vec2 T; uniform vec4 col; uniform int kind; out vec4 o;
void main(){
  float r = length(T);
  if (kind == 0) { float f = max(0., 1. - r); f = f * f * (.35 + .65 * f); o = vec4(col.rgb * f * col.a, 0.); }
  else if (kind == 2 || kind == 5) { vec2 a = abs(T); float e = max(a.x, a.y), c = step(.42, min(a.x, a.y)); float f = step(.86, e) * c + (kind == 5 ? .42 : .2); o = vec4(col.rgb * f * col.a, f * col.a); if (e > 1.) o = vec4(0.); }   // a place that is open: four corners
  else if (kind == 3) { vec2 q = floor((T * .5 + .5) * vec2(9.)) - 4.; float k = q.x + abs(q.y); float f = step(1., k) * step(k, 3.); o = vec4(col.rgb * f * col.a, f * col.a); }   // the way a blow goes
  else if (kind == 4) { vec2 b = max(abs(T) - .6, 0.) / .4; float f = max(0., 1. - length(b)); o = vec4(col.rgb * f * col.a, 0.); }   // a square with light on it
  else { vec2 b = max(abs(T) - .4, 0.) / .6; float f = max(0., 1. - length(b)); o = vec4(0., 0., 0., f * f * (3. - 2. * f) * col.a); }
}`;

export function ortho(l, r, b, t, n, f) { return [2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]; }
export function look(e, t, up = [0, 1, 0]) {
  const s = (a, b) => a.map((x, i) => x - b[i]), no = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const z = no(s(e, t)), x = no(cr(up, z)), y = cr(z, x);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dt(x, e), -dt(y, e), -dt(z, e), 1];
}
/** A camera whose `px` pixels a block at the target, which stands at pixel (cx, cy) of a picture w by h. */
export function camera({ target, yaw = 0, pitch, dist, px, cx, cy, w, h }) {
  const p = pitch * Math.PI / 180, a = yaw * Math.PI / 180;
  const eye = [target[0] + dist * Math.cos(p) * Math.sin(a), target[1] + dist * Math.sin(p), target[2] + dist * Math.cos(p) * Math.cos(a)];
  const f = px * dist, n = dist * 0.3, far = dist * 2.2;
  const P = [2 * f / w, 0, 0, 0, 0, 2 * f / h, 0, 0, 1 - 2 * cx / w, 2 * cy / h - 1, -(far + n) / (far - n), -1, 0, 0, -2 * far * n / (far - n), 0];
  const VP = mat.mul(P, look(eye, target));
  const V0 = look(eye, target), X = [V0[0], V0[4], V0[8]], Y = [V0[1], V0[5], V0[9]], Z = [V0[2], V0[6], V0[10]];
  return { VP, eye, target, w, h, ray: (x, y) => [0, 1, 2].map((i) => X[i] * (x - cx) / f + Y[i] * (cy - y) / f - Z[i]), project(q) { const [x, y] = mat.apply(VP, q); return [(x * .5 + .5) * w, (.5 - y * .5) * h]; }, scaleAt(q) { const d = Math.hypot(q[0] - eye[0], q[1] - eye[1], q[2] - eye[2]); return f / d; } };
}


/** Whether this browser draws without a graphics card. Asked once: a phone has few drawings to give. */
let softly = null;
function isSoft() {
  if (softly !== null) return softly;
  const gl = document.createElement('canvas').getContext('webgl2'), info = gl?.getExtension('WEBGL_debug_renderer_info');
  const name = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : null;
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return name ? softly = /swiftshader|llvmpipe|software/i.test(name) : false;
}
/** A painter for one canvas, or null where the browser gives it no drawing (`useCanvasKey` asks again). */
export function makePainter(canvas) {
  const soft = isSoft();
  // The browser smooths the whole canvas for every picture it shows: too much without a graphics card, where only what is kept is smoothed.
  const gl = canvas.getContext('webgl2', { antialias: !soft, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl || gl.isContextLost()) return null;
  const compile = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  };
  const progW = compile(VS, FS(soft ? 4 : 8)), progD = compile(DVS, DFS), progQ = compile(QVS, QFS), progR = compile(RVS, RFS);

  // one list of corners for all quads
  const quadIndex = gl.createBuffer(); let quadMax = 0;
  const needQuads = (n) => {
    if (n <= quadMax) return;
    quadMax = Math.max(n, 400000); const a = new Uint32Array(quadMax * 6);
    for (let i = 0; i < quadMax; i++) a.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
    gl.bindVertexArray(null); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quadIndex); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, a, gl.STATIC_DRAW);
  };
  function upload(mesh) {
    needQuads(mesh.quads);
    const vao = gl.createVertexArray(), vbo = gl.createBuffer();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, mesh.data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.SHORT, false, 12, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, 12, 8);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quadIndex); gl.bindVertexArray(null);
    return { vao, vbo, n: mesh.quads * 6 };
  }
  const free = (m) => { gl.deleteVertexArray(m.vao); gl.deleteBuffer(m.vbo); };
  const unit = gl.createVertexArray(); {
    gl.bindVertexArray(unit); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
  }

  const SHADOW = 2048, shadowTex = gl.createTexture(), shadowFbo = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, shadowTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SHADOW, SHADOW, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0);
  gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const volume = () => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, t);
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA16F, 1, 1, 1, 0, gl.RGBA, gl.FLOAT, new Float32Array([.4, .45, .5, 1]));
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_3D, k, v);
    return t;
  };
  let volOld = volume(), volNew = volume();
  /** The light of the hour as `bake` made it. It fades in over the one before: `paint` is told how far (`volMix`). */
  const setLight = ({ w, h, d, out }) => {
    [volOld, volNew] = [volNew, volOld];
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_3D, volNew);
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA16F, w, d, h, 0, gl.RGBA, gl.FLOAT, out);
  };

  // Without a graphics card the world is too much to paint for every step of a figure. The land is painted once, colour and depth,
  // a part of it in every picture so that the page can still be used, with the old land standing until the new one is done. What
  // stands still is painted over a copy of the land, once, with a round shadow under its feet; and what moves over a copy of that.
  const PARTS = 48;
  let kept = null;
  const layer = (w, h, samples = 0) => {
    const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    const parts = [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]].map(([f, at]) => {
      const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, f, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, r); return r;
    });
    return { w, h, fbo, key: '', close() { gl.deleteFramebuffer(fbo); parts.forEach((r) => gl.deleteRenderbuffer(r)); } };
  };
  const copy = (from, to, what) => {
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, from.fbo); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, to?.fbo ?? null);
    gl.blitFramebuffer(0, 0, from.w, from.h, 0, 0, from.w, from.h, what, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };
  const COLOUR = gl.COLOR_BUFFER_BIT, DEPTH = gl.DEPTH_BUFFER_BIT;
  /** The next part of the land, once the one before is there. */
  function layLand(land, cam, o, key) {
    if (kept.part && gl.getSyncParameter(kept.part, gl.SYNC_STATUS) !== gl.SIGNALED) return;
    gl.deleteSync(kept.part);
    const [ground] = land.items, { n } = ground.mesh, sun = o.sunDir.join();
    if (kept.fine.key !== key) { kept.fine.key = key; kept.done = 0; if (kept.sun !== sun) { kept.sun = sun; shade([land], o); } }
    if (kept.done < n) {
      const part = Math.min(Math.ceil(n / 6 / PARTS) * 6, n - kept.done);
      paint([{ ...land, items: [{ ...ground, from: kept.done, n: part }] }], cam, { ...o, fbo: kept.fine.fbo, shaded: true, over: kept.done > 0 });
      kept.done += part;
    } else { copy(kept.fine, kept.land, COLOUR); copy(kept.fine, kept.land, DEPTH); kept.land.key = key; kept.still.key = ''; }
    kept.part = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
  }
  /** [land, what stands still, what moves or comes and goes with the pointer], with a word each that changes when they do. True once all of it is there. */
  function paintKept([land, still, stirs], cam, o) {
    const w = Math.round(cam.w * o.dpr), h = Math.round(cam.h * o.dpr);
    if (kept && (kept.land.w !== w || kept.land.h !== h)) { for (const l of [kept.land, kept.still, kept.all, kept.fine]) l.close(); kept = null; }
    kept ??= { land: layer(w, h), still: layer(w, h), all: layer(w, h), fine: layer(w, h, 4), done: 0, part: null, stirred: false, sun: '' };
    const { keep: [landKey, stillKey, stirsKey], ...more } = o;
    if (kept.land.key !== landKey) {
      layLand(land, cam, more, landKey);
      if (!kept.land.key) { // nothing to stand on yet but the page's own painting of it
        if (kept.still.key !== stillKey) { paint([still, stirs], cam, { ...more, shaded: true }); kept.still.key = stillKey; }
        return false;
      }
    }
    const whole = kept.land.key === landKey, moves = !!(stirs.items.length || stirs.glows.length || stirs.marks.length);
    const over = { ...more, shaded: true, over: true };
    const anew = kept.still.key !== stillKey;
    if (anew) { copy(kept.land, kept.still, COLOUR | DEPTH); paint([still], cam, { ...over, fbo: kept.still.fbo }); kept.still.key = stillKey; }
    if (moves && (anew || kept.stirsKey !== stirsKey)) { copy(kept.still, kept.all, COLOUR | DEPTH); paint([stirs], cam, { ...over, fbo: kept.all.fbo }); copy(kept.all, null, COLOUR); }
    else if (!moves && (anew || kept.stirred)) copy(kept.still, null, COLOUR);
    kept.stirred = moves; kept.stirsKey = stirsKey;
    return whole;
  }

  const boxOf = (o) => {
    const box = o.shadowBox, sd = o.sunDir, sv = look([0, 1, 2].map((i) => box.c[i] + sd[i] * box.r * 2), box.c, Math.abs(sd[1]) > .97 ? [0, 0, 1] : [0, 1, 0]);
    return mat.mul(ortho(-box.r, box.r, -box.r * (box.k || 1), box.r * (box.k || 1), 0, box.r * 4), sv);
  };
  /** What the sun does not reach. */
  function shade(groups, o) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo); gl.viewport(0, 0, SHADOW, SHADOW); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(progD.p); gl.uniformMatrix4fv(progD.u.VP, false, boxOf(o)); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); gl.disable(gl.CULL_FACE);
    for (const g of groups) for (const it of g.items) if (!it.lifted) { gl.uniformMatrix4fv(progD.u.M, false, it.M); gl.bindVertexArray(meshFor(it).vao); gl.drawElements(gl.TRIANGLES, meshFor(it).n, gl.UNSIGNED_INT, 0); }
    gl.disable(gl.POLYGON_OFFSET_FILL);
  }

  /** Draw groups of things, each lit in its own way: {items:[{mesh, M, tint, flash, rim, edge}], torches, sky, studio, dyn, blobs, glows, marks, rim}. */
  function paint(groups, cam, o) {
    if (o.keep) return paintKept(groups, cam, o);
    if (!o.shaded) shade(groups, o);
    const SM = boxOf(o), sd = o.sunDir;
    gl.bindFramebuffer(gl.FRAMEBUFFER, o.fbo || null);
    gl.viewport(0, 0, cam.w * (o.dpr || 1), cam.h * (o.dpr || 1)); if (!o.over) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
    const cam0 = cam;
    const face = (cam) => { const eye = cam.eye, tg = cam.target, F0 = eye.map((x, i) => x - tg[i]), fl = Math.hypot(...F0), F = F0.map((x) => x / fl), X = [F[2], 0, -F[0]], xl = Math.hypot(...X) || 1, R = X.map((x) => x / xl), Uy = [F[1] * R[2] - F[2] * R[1], F[2] * R[0] - F[0] * R[2], F[0] * R[1] - F[1] * R[0]]; return { eye, F, R, Uy }; };
    const v = o.vol || { min: [0, 0, 0], size: [1, 1, 1] };
    for (const g of groups) {
      const cam = g.cam || cam0, { eye, F, R, Uy } = face(cam), { p, u } = progW, sky = g.sky; gl.useProgram(p); gl.enable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shadowTex); gl.uniform1i(u.shadow, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_3D, volOld); gl.uniform1i(u.vol, 1); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_3D, volNew); gl.uniform1i(u.volNew, 2); gl.uniform1f(u.volMix, o.volMix ?? 1);
      if (g.cam && g.cam !== cam0) gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(u.VP, false, cam.VP); gl.uniformMatrix4fv(u.SM, false, SM);
      gl.uniform3fv(u.volMin, v.min); gl.uniform3fv(u.volSize, v.size); gl.uniform3fv(u.eye, eye);
      for (const k of ['sunDir', 'sunCol', 'skyUp', 'skySide', 'ground', 'haze']) gl.uniform3fv(u[k], sky[k]);
      for (const k of ['hazeAmt', 'dark', 'gain']) gl.uniform1f(u[k], sky[k]);
      gl.uniform1f(u.time, o.time || 0); gl.uniform1f(u.studio, g.studio ? 1 : 0); gl.uniform1i(u.dyn, g.dyn || 0); gl.uniform4fv(u.caveBox, o.caveBox || [0, 0, 0, 0]); gl.uniform1f(u.caveTop, o.caveTop || 0); gl.uniform4fv(u.hz, o.hz || [0, 0, 0, 0]); gl.uniform1f(u.cave, g.cave ?? 1);
      const T = g.torches || []; gl.uniform1i(u.torches, Math.min(14, T.length)); if (T.length) gl.uniform4fv(u.torch, T.slice(0, 14).flat());
      for (const it of g.items) {
        gl.uniformMatrix4fv(u.M, false, it.M); gl.uniform3fv(u.tint, it.tint || [1, 1, 1]); gl.uniform4fv(u.flash, it.flash || [0, 0, 0, 0]); gl.uniform1f(u.fade, it.fade ?? 1); gl.depthRange(0, it.edge ? .1 : 1);
        const m = meshFor(it); gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, it.n ?? m.n, gl.UNSIGNED_INT, (it.from ?? 0) * 4);
      }
      const lines = g.items.filter((it) => it.edge);
      if (lines.length) {
        const { p, u } = progR; gl.useProgram(p); gl.uniformMatrix4fv(u.VP, false, cam.VP); gl.uniform3fv(u.eye, eye); gl.depthRange(0, .1);
        for (const it of lines) {
          const { px, col } = it.edge, m = meshFor(it); gl.uniform3fv(u.col, col); gl.uniformMatrix4fv(u.M, false, it.M); gl.uniform1f(u.fade, it.fade ?? 1); gl.bindVertexArray(m.vao);
          for (const [x, y] of ALL_ROUND) { gl.uniform2f(u.off, 2 * px * x / cam.w, 2 * px * y / cam.h); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0); }
        }
      }
      gl.depthRange(0, 1);
      if (g.rim) {
        const { p, u } = progR, { px, col } = g.rim; gl.useProgram(p); gl.uniformMatrix4fv(u.VP, false, cam.VP); gl.uniform3fv(u.eye, eye); gl.uniform3fv(u.col, col); gl.uniform2f(u.off, 2 * px[0] / cam.w, 2 * px[1] / cam.h);
        for (const it of g.items) if (it.rim) { gl.uniformMatrix4fv(u.M, false, it.M); gl.uniform1f(u.fade, it.fade ?? 1); const m = meshFor(it); gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0); }
      }
      gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.enable(gl.BLEND);
      const q = progQ; gl.useProgram(q.p); gl.uniformMatrix4fv(q.u.VP, false, cam.VP); gl.bindVertexArray(unit);
      gl.blendFuncSeparate(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.uniform1i(q.u.kind, 1);
      for (const b of g.blobs || []) { gl.uniform3fv(q.u.at, b.at); gl.uniform3f(q.u.ux, b.rx, 0, 0); gl.uniform3f(q.u.uy, 0, 0, b.rz); gl.uniform4f(q.u.col, 0, 0, 0, b.a); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); // signs painted on the ground
      for (const m of g.marks || []) { gl.uniform1i(q.u.kind, m.kind); gl.uniform3fv(q.u.at, m.at); gl.uniform3fv(q.u.ux, m.ux); gl.uniform3fv(q.u.uy, m.uy); gl.uniform4f(q.u.col, ...m.col, m.a); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE); gl.uniform1i(q.u.kind, 0);
      for (const l of g.glows || []) { gl.uniform3fv(q.u.at, l.at.map((x, i) => x + F[i] * (l.near ?? .3))); gl.uniform3fv(q.u.ux, R.map((x) => x * l.r)); gl.uniform3fv(q.u.uy, Uy.map((x) => x * l.r)); gl.uniform4f(q.u.col, ...l.col, l.a); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      gl.disable(gl.BLEND); gl.depthMask(true); gl.bindVertexArray(null);
    }
    return true;
  }


  // a model is made into faces the first time it is seen
  const meshes = new WeakMap();
  const meshFor = (it) => {
    if (it.mesh) return it.mesh;
    let m = meshes.get(it.vox);
    if (!m) meshes.set(it.vox, m = upload(meshOf(it.vox)));
    return m;
  };
  /** Things drawn alone, on nothing: a canvas of its own. */
  let studio = null;
  function portrait(items, cam, o) {
    const w = Math.ceil(cam.w * o.dpr), h = Math.ceil(cam.h * o.dpr);
    if (!studio || studio.w < w || studio.h < h) {
      const W = Math.max(w, studio?.w || 0), H = Math.max(h, studio?.h || 0), n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
      studio = { w: W, h: H, ms: gl.createFramebuffer(), out: gl.createFramebuffer() }; gl.bindFramebuffer(gl.FRAMEBUFFER, studio.ms);
      for (const [f, at] of [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, f, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, r); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, studio.out); const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, r);
    }
    paint([{ items, studio: 1, ...o }], cam, { ...o, fbo: studio.ms, sunDir: o.sky.sunDir });
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, studio.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, studio.out); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, studio.out); const px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = ((h - 1 - y) * w + x) * 4, b = (y * w + x) * 4, al = px[a + 3]; if (!al) continue; const k = 255 / al; im.data[b] = px[a] * k; im.data[b + 1] = px[a + 1] * k; im.data[b + 2] = px[a + 2] * k; im.data[b + 3] = al; }
    g.putImageData(im, 0, 0); c.style.width = cam.w + 'px'; c.style.height = cam.h + 'px'; return c;
  }


  /** A mark behind all that has been painted: asked, it says whether that lies there by now. Without a graphics card it is long after `paint`. */
  function painted() {
    const mark = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
    return () => gl.isContextLost() || gl.getSyncParameter(mark, gl.SYNC_STATUS) === gl.SIGNALED;
  }
  return { gl, soft, upload, free, setLight, paint, painted, portrait, close: () => gl.getExtension('WEBGL_lose_context')?.loseContext() };
}
