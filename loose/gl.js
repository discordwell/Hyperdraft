// ── the light and the picture (WebGL2) ──────────────────────────────────────
const U = 16; // cells to a block
const canvas = document.getElementById('world');
const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
const lin = (hex) => [16, 8, 0].map((s) => (((hex >> s) & 255) / 255) ** 2.2);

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
const FS = `#version 300 es
precision highp float; precision highp sampler3D; precision highp sampler2DShadow;
in vec3 P; in vec3 N; in vec3 L; in vec3 C; in float A; in vec4 S; flat in int K;
uniform sampler2DShadow shadow; uniform sampler3D vol; uniform vec3 volMin, volSize;
uniform vec3 sunDir, sunCol, skyUp, skySide, ground, haze, eye, tint; uniform float hazeAmt, time, dark, studio, gain, flash, fade, wet;
uniform vec4 torch[14]; uniform int torches, dyn; uniform vec4 caveBox; uniform float caveTop, cave;
out vec4 o;
float h3(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
void main(){
  vec3 n = normalize(N), v = normalize(eye - P), alb = C;
  vec3 tan3 = abs(fract(L + 1e-3) - .5), ln = step(vec3(.5), abs(n));
  float sh = 0.;
  vec3 s = S.xyz / S.w * .5 + .5;
  float ndl = dot(n, sunDir);
  if (ndl > 0. || K == ${LEAF}) {
    const vec2 T[8] = vec2[8](vec2(-.33,-.94),vec2(.94,-.33),vec2(.33,.94),vec2(-.94,.33),vec2(-.4,.1),vec2(.1,.4),vec2(.4,-.1),vec2(-.1,-.4));
    float r = 1.5 / 2048.;
    for (int i = 0; i < 8; i++) sh += texture(shadow, vec3(s.xy + T[i] * r, s.z - .0012));
    sh /= 8.;
  }
  float d = max(ndl, 0.);
  if (K == ${LEAF}) d = max(d, .32 + .3 * max(dot(-v, sunDir), 0.));
  vec3 sun = sunCol * d * sh;
  vec4 g = texture(vol, ((P + n * .14 - volMin) / volSize).xzy);
  vec3 studioSky = mix(ground, mix(skySide, skyUp, clamp(n.y, 0., 1.)), .5 + .5 * n.y) * .8;
  vec3 amb = mix(g.rgb * (.8 + .32 * n.y), studioSky, studio);
  float D = 0., F = 1e-4, spT = 0., free = 0.;
  for (int i = 0; i < torches; i++) {
    vec3 t = torch[i].xyz - P; float r2 = dot(t, t), R = torch[i].w, f = max(0., 1. - r2 / (R * R)); f = f * f / (.25 + r2 * .55);
    float w = max(0., dot(n, normalize(t)) * .7 + .3); if (i < dyn) { free += f * w; continue; } F += f; D += f * w; 
    spT += f * pow(max(0., dot(n, normalize(normalize(t) + v))), 40.);
  }
  float flick = 1. + .05 * sin(time * 9. + P.x * 3.) + .03 * sin(time * 23. + P.z * 5.);
  vec3 warm = vec3(1.25, .56, .2) * (D * mix(g.a, 1., studio) + free) * flick * 1.55;
  // the third lane never sees the sun: only a torch lights it
  if (studio < .5) { float ins = smoothstep(caveBox.x, caveBox.x + .35, P.x) * (1. - smoothstep(caveBox.y - .35, caveBox.y, P.x)) * smoothstep(caveBox.z - .12, caveBox.z + .1, P.z) * (1. - smoothstep(caveTop - .55, caveTop - .05, P.y)); float k = ins * (1. - cave); sun *= 1. - .93 * k; amb *= mix(vec3(1.), vec3(.42, .42, .62), k); }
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
  if (K == ${GLOW}) col = alb * mix(1.1, 2.6, dark) + alb * sun * .3;
  if (K == ${FIRE}) { float w = h3(vec3(floor(L.xz), floor(L.y - time * 7.))); col = mix(alb, vec3(1., .75, .3), w * .6) * (2.2 + 1.2 * w); }
  if (K == ${EYE}) col = alb * mix(.55, 3.2, dark) ;
  float edge = max(max((1. - ln.x) * smoothstep(.40, .5, tan3.x), (1. - ln.y) * smoothstep(.40, .5, tan3.y)), (1. - ln.z) * smoothstep(.40, .5, tan3.z));
  col *= 1. - .10 * edge;
  col = mix(col, haze, hazeAmt * clamp((.15 - P.z) * .62, 0., .92) * (1. - studio));
  col = mix(col * tint, vec3(1.6), flash);
  col *= gain;
  vec3 x = 1. - exp(-col);                       // a soft shoulder, like paint
  float lum = dot(x, vec3(.3, .59, .11)); x = max(vec3(0.), mix(vec3(lum), x, 1.06));
  x = pow(x, vec3(1. / 2.2)) + (h3(vec3(gl_FragCoord.xy, 1.)) - .5) / 200.;
  o = vec4(x * fade, fade);
}`;
const DVS = `#version 300 es
layout(location=0) in vec4 a; uniform mat4 VP, M; void main(){ gl_Position = VP * M * vec4(a.xyz / 16., 1.); }`;
const DFS = `#version 300 es
precision mediump float; void main(){}`;
// soft things that lie in the world: glows (added) and contact shadows (multiplied)
const QVS = `#version 300 es
precision highp float; layout(location=0) in vec2 q; uniform mat4 VP; uniform vec3 at, ux, uy; out vec2 T;
void main(){ T = q; gl_Position = VP * vec4(at + ux * q.x + uy * q.y, 1.); }`;
const QFS = `#version 300 es
precision highp float; in vec2 T; uniform vec4 col; uniform int kind; out vec4 o;
void main(){
  float r = length(T);
  if (kind == 0) { float f = max(0., 1. - r); f = f * f * (.35 + .65 * f); o = vec4(col.rgb * f * col.a, 0.); }
  else if (kind == 2) { vec2 a = abs(T); float e = max(a.x, a.y), c = step(.42, min(a.x, a.y)); float f = step(.86, e) * c + .16; o = vec4(col.rgb * f * col.a, f * col.a); if (e > 1.) o = vec4(0.); }   // a place that is open: four corners
  else if (kind == 3) { vec2 q = floor((T * .5 + .5) * vec2(9.)) - 4.; float k = q.x + abs(q.y); float f = step(1., k) * step(k, 3.); o = vec4(col.rgb * f * col.a, f * col.a); }   // the way a blow goes
  else { vec2 b = max(abs(T) - .25, 0.) / .75; float f = max(0., 1. - length(b)); o = vec4(0., 0., 0., f * f * (3. - 2. * f) * col.a); }
}`;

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
const progW = compile(VS, FS), progD = compile(DVS, DFS), progQ = compile(QVS, QFS);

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

const volTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_3D, volTex);
gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA16F, 1, 1, 1, 0, gl.RGBA, gl.FLOAT, new Float32Array([1, 1, 1, 1]));
for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_3D, k, v);

function ortho(l, r, b, t, n, f) { return [2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]; }
function look(e, t, up = [0, 1, 0]) {
  const s = (a, b) => a.map((x, i) => x - b[i]), no = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const z = no(s(e, t)), x = no(cr(up, z)), y = cr(z, x);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dt(x, e), -dt(y, e), -dt(z, e), 1];
}
/** A camera whose `px` pixels a block at the target, which stands at pixel (cx, cy) of a picture w by h. */
function camera({ target, yaw = 0, pitch, dist, px, cx, cy, w, h }) {
  const p = pitch * Math.PI / 180, a = yaw * Math.PI / 180;
  const eye = [target[0] + dist * Math.cos(p) * Math.sin(a), target[1] + dist * Math.sin(p), target[2] + dist * Math.cos(p) * Math.cos(a)];
  const f = px * dist, n = dist * 0.3, far = dist * 2.2;
  const P = [2 * f / w, 0, 0, 0, 0, 2 * f / h, 0, 0, 1 - 2 * cx / w, 2 * cy / h - 1, -(far + n) / (far - n), -1, 0, 0, -2 * far * n / (far - n), 0];
  const VP = mat.mul(P, look(eye, target));
  return { VP, eye, target, w, h, project(q) { const [x, y] = mat.apply(VP, q); return [(x * .5 + .5) * w, (.5 - y * .5) * h]; }, scaleAt(q) { const d = Math.hypot(q[0] - eye[0], q[1] - eye[1], q[2] - eye[2]); return f / d; } };
}

/** Draw groups of things, each lit in its own way: {items:[{mesh, M, tint, flash}], torches, sky, studio, dyn, blobs, glows, marks}. */
function paint(groups, cam, o) {
  const box = o.shadowBox, sd = o.sunDir, sv = look([0, 1, 2].map((i) => box.c[i] + sd[i] * box.r * 2), box.c, Math.abs(sd[1]) > .97 ? [0, 0, 1] : [0, 1, 0]);
  const SM = mat.mul(ortho(-box.r, box.r, -box.r * (box.k || 1), box.r * (box.k || 1), 0, box.r * 4), sv);
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo); gl.viewport(0, 0, SHADOW, SHADOW); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.useProgram(progD.p); gl.uniformMatrix4fv(progD.u.VP, false, SM); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); gl.disable(gl.CULL_FACE);
  for (const g of groups) for (const it of g.items) { gl.uniformMatrix4fv(progD.u.M, false, it.M); gl.bindVertexArray(it.mesh.vao); gl.drawElements(gl.TRIANGLES, it.mesh.n, gl.UNSIGNED_INT, 0); }
  gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, o.fbo || null);
  gl.viewport(0, 0, cam.w * (o.dpr || 1), cam.h * (o.dpr || 1)); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const eye = cam.eye, tg = cam.target, F0 = eye.map((x, i) => x - tg[i]), fl = Math.hypot(...F0), F = F0.map((x) => x / fl), X = [F[2], 0, -F[0]], xl = Math.hypot(...X) || 1, R = X.map((x) => x / xl), Uy = [F[1] * R[2] - F[2] * R[1], F[2] * R[0] - F[0] * R[2], F[0] * R[1] - F[1] * R[0]];
  const v = o.vol || { min: [0, 0, 0], size: [1, 1, 1] };
  for (const g of groups) {
    const { p, u } = progW, sky = g.sky; gl.useProgram(p); gl.enable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shadowTex); gl.uniform1i(u.shadow, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_3D, volTex); gl.uniform1i(u.vol, 1);
    gl.uniformMatrix4fv(u.VP, false, cam.VP); gl.uniformMatrix4fv(u.SM, false, SM);
    gl.uniform3fv(u.volMin, v.min); gl.uniform3fv(u.volSize, v.size); gl.uniform3fv(u.eye, eye);
    for (const k of ['sunDir', 'sunCol', 'skyUp', 'skySide', 'ground', 'haze']) gl.uniform3fv(u[k], sky[k]);
    for (const k of ['hazeAmt', 'dark', 'gain']) gl.uniform1f(u[k], sky[k]);
    gl.uniform1f(u.time, o.time || 0); gl.uniform1f(u.studio, g.studio ? 1 : 0); gl.uniform1i(u.dyn, g.dyn || 0); gl.uniform4fv(u.caveBox, o.caveBox || [0, 0, 0, 0]); gl.uniform1f(u.caveTop, o.caveTop || 0); gl.uniform1f(u.cave, g.cave ?? 1);
    const T = g.torches || []; gl.uniform1i(u.torches, Math.min(14, T.length)); if (T.length) gl.uniform4fv(u.torch, T.slice(0, 14).flat());
    for (const it of g.items) {
      gl.uniformMatrix4fv(u.M, false, it.M); gl.uniform3fv(u.tint, it.tint || [1, 1, 1]); gl.uniform1f(u.flash, it.flash || 0); gl.uniform1f(u.fade, it.fade ?? 1);
      gl.bindVertexArray(it.mesh.vao); gl.drawElements(gl.TRIANGLES, it.mesh.n, gl.UNSIGNED_INT, 0);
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
}

// a second, small picture to one side: things drawn alone, for the hand that carries them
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

// ── light that goes round corners: for every quarter block, how much sky it sees and what the lit ground throws back ──
const Q = 4; // cells of the light grid to a block
const RAYS = (() => { const n = 40, out = [], g = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y); out.push([Math.cos(g * i) * r, y, Math.sin(g * i) * r]); } return out; })();
/** `grid` = {w,h,d, solid:Uint8Array, alb:Float32Array*3} in light cells; `min` its corner in blocks. */
function bake(grid, min, sky, torches) {
  const { w, h, d, solid, alb } = grid, wd = w * d, N = w * h * d, out = new Float32Array(N * 4), sunny = new Float32Array(N);
  const march = (x, y, z, D, max) => { // walks from a cell's middle; the index of the solid cell it meets, or -1
    let px = x + .5, py = y + .5, pz = z + .5;
    for (let k = 0; k < max; k++) {
      px += D[0]; py += D[1]; pz += D[2];
      if (px < 0 || pz < 0 || py < 0 || px >= w || pz >= d || py >= h) return -1;
      const i = (px | 0) + w * ((pz | 0) + d * (py | 0)); if (solid[i]) { march.prev = i; return i; }
    }
    return -1;
  };
  const S = sky.sunDir;
  for (let i = 0; i < N; i++) if (!solid[i]) { const x = i % w, z = ((i / w) | 0) % d, y = (i / wd) | 0; sunny[i] = march(x, y, z, S, 90) < 0 ? 1 : 0; }
  const near = (i, D) => i - Math.sign(Math.round(D[0])) - w * Math.sign(Math.round(D[2])) - wd * Math.sign(Math.round(D[1]));
  for (let y = 0; y < h; y++) for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) {
    const i = x + w * (z + d * y); if (solid[i]) continue;
    let r = 0, g = 0, b = 0;
    for (const D of RAYS) {
      const hit = march(x, y, z, D, 26);
      if (hit < 0) {
        const t = Math.max(0, D[1]), k = D[1] < -.05 ? sky.ground : null;
        for (let c = 0; c < 3; c++) { const L = k ? k[c] * .8 : sky.skySide[c] * (1 - t) + sky.skyUp[c] * t; if (c === 0) r += L; else if (c === 1) g += L; else b += L; }
      } else {
        const j = near(hit, D), sun = j >= 0 && j < N && !solid[j] ? sunny[j] : 0, up = .35 + .65 * Math.max(0, S[1]);
        for (let c = 0; c < 3; c++) { const L = alb[hit * 3 + c] * (sun * sky.sunCol[c] * up * .55 + sky.skyUp[c] * .22); if (c === 0) r += L; else if (c === 1) g += L; else b += L; }
      }
    }
    const k = 1 / RAYS.length; out[i * 4] = r * k; out[i * 4 + 1] = g * k; out[i * 4 + 2] = b * k;
    if (torches.length) {
      let F = 0, V = 0; const wx = min[0] + (x + .5) / Q, wy = min[1] + (y + .5) / Q, wz = min[2] + (z + .5) / Q;
      for (const t of torches) {
        const dx = t[0] - wx, dy = t[1] - wy, dz = t[2] - wz, r2 = dx * dx + dy * dy + dz * dz; if (r2 > t[3] * t[3]) continue;
        let f = 1 - r2 / (t[3] * t[3]); f = f * f / (.25 + r2 * .55); F += f;
        const len = Math.sqrt(r2) * Q, n = Math.max(1, Math.ceil(len)); let ok = 1;
        for (let k = 1; k < n - 1; k++) { const a = k / n, q = ((x + .5 + dx * Q * a) | 0) + w * (((z + .5 + dz * Q * a) | 0) + d * ((y + .5 + dy * Q * a) | 0)); if (solid[q]) { ok = 0; break; } }
        V += f * ok;
      }
      out[i * 4 + 3] = F > 0 ? V / F : 0;
    }
  }
  // cells inside things take the light of their free neighbours, so that faces do not sample black
  for (let i = 0; i < N; i++) if (solid[i]) {
    const x = i % w, z = ((i / w) | 0) % d, y = (i / wd) | 0; let n = 0, s = [0, 0, 0, 0];
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const X = x + a, Y = y + b, Z = z + c; if (X < 0 || Y < 0 || Z < 0 || X >= w || Y >= h || Z >= d) continue; const j = X + w * (Z + d * Y); if (solid[j]) continue; n++; for (let q = 0; q < 4; q++) s[q] += out[j * 4 + q]; }
    if (n) for (let q = 0; q < 4; q++) out[i * 4 + q] = s[q] / n;
  }
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_3D, volTex); gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA16F, w, d, h, 0, gl.RGBA, gl.FLOAT, out);
  return { min, size: [w / Q, h / Q, d / Q] };
}
