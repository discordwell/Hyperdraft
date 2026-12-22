// dawn.js: the first lamp. What a won voyage ends with: an empty sheet of ice, a dead sun ahead of her, and one order to give.
// dawn(table) takes the stage of the board until the next fight wants it back, and resolves when the last picture stands. Everything in it is a function of the seconds since the press,
// so any instant can be looked at (table.dawning.at(seconds)) and Space is only the last one. docs/yard/broadside/world-ship/bible.md, sections 1 and 2, says what it is.
import * as T from 'three'
import { clamp, GLSL, lerp, smooth, U } from '../organ/look.js'
import { voice } from '../organ/voice.js'

/** The seconds from the press. Her deepest pipe speaks first, a part more every `each`, then all of it is whole and grows; it stops. Nothing. The lamp takes; the pipe that plays the hour; the morning is at her bow, and at her stern. */
export const WHEN = { first: 0.9, each: 0.36, whole: 3.6, stop: 6.6, takes: 9.0, hour: 10.7, bow: 11.0, stern: 17.0, says: 17.4, end: 21.5 }
/** Sabine Orr's one line, said once in a player's life. Her words are the bible's, section 2 */
const SAYS = ['Sabine Orr', 'To everyone. Good morning.']

// ---------------------------------------------------------------- where everything is, one unit twenty metres. She lies along x with her bow at 172
const ANGLE = 1.08, FAR = 7600, BIG = 1650, HIGH = 800 // the way to the lamp from her port side towards her bow; how far off it hangs, half its width, its middle above the ice
const TO = new T.Vector2(Math.sin(ANGLE), -Math.cos(ANGLE)), BALL = new T.Vector3(TO.x * FAR, HIGH, TO.y * FAR), LIGHT = new T.Vector3(Math.sin(ANGLE + 0.18), 0.50, -Math.cos(ANGLE + 0.18)).normalize() /* a little higher than it looks and more ahead, or her pipes would keep the town in the dark */, ICE = -20
/** where the eye stands, which way it looks (from her port side towards her bow, and up) and how wide it sees */
const EYE = {
  first: { x: -350, y: 120, z: 1120, yaw: 0.66, pitch: 0.055, fov: 36 }, // she is small, and there is a black place among the stars
  last: { x: -400, y: 225, z: 225, yaw: 0.98, pitch: -0.165, fov: 47 }, // all of her in the morning, and the crook at her bow stands in the lamp's own road
}

const COMMON = /* glsl */`${GLSL}
  uniform vec3 uBall, uSpark; uniform vec4 uLampOn; uniform float uBig, uPart[7], uStop, uShed; // uLampOn: how far it has spread from where it took, how bright, the first flicker
  const vec3 MORNING = vec3(1.0, 0.80, 0.58);
  /** the sky without its stars: night, and morning as far as it has come */
  vec3 heaven(vec3 d){ float e = max(d.y, 0.0), near = 0.5 + 0.5*dot(normalize(d.xz + 1e-5), normalize(uBall.xz)); near *= near*near;
    vec3 night = mix(vec3(0.0075, 0.0110, 0.0230), vec3(0.0030, 0.0045, 0.0110), smoothstep(0.0, 0.35, e));
    vec3 low = mix(vec3(0.27, 0.28, 0.48), vec3(0.98, 0.52, 0.36), near), mid = mix(vec3(0.13, 0.20, 0.44), vec3(0.46, 0.34, 0.46), near), top = vec3(0.035, 0.080, 0.25);
    vec3 day = mix(low, mid, smoothstep(0.01, 0.16, e)); day = mix(day, top, smoothstep(0.12, 0.60, e)); day += vec3(1.0, 0.72, 0.42)*near*exp(-e*13.0)*0.34; vec3 half1 = mix(night, vec3(0.10, 0.12, 0.26) + vec3(0.30, 0.20, 0.26)*near*exp(-e*5.0), smoothstep(0.0, 0.45, uGlow)); return mix(half1, day, smoothstep(0.15, 1.0, uGlow)); } // it is blue, then rose, then gold
`

/** the sky and what hangs in it, behind everything */
function sky(own) {
  const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: own, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: /* glsl */`varying vec2 v; uniform mat4 uBack; ${COMMON}
      float web(vec3 n){ vec3 w = pow(abs(n), vec3(4.0)); w /= w.x + w.y + w.z; return w.x*softs(n.yz) + w.y*softs(n.xz + 7.0) + w.z*softs(n.xy + 13.0); }
      void main(){ vec4 q = uBack*vec4(v, 1.0, 1.0); vec3 d = normalize(q.xyz/q.w - cameraPosition), o = cameraPosition - uBall; float b = dot(o, d), c = dot(o, o) - uBig*uBig, h = b*b - c;
        float rim = sqrt(max(dot(o, o) - b*b, 0.0))/uBig; // 1 at the edge of the ball
        vec3 col = heaven(d);
        { vec2 s = vec2(atan(d.x, -d.z), d.y); float dust = softs(s*vec2(5.0, 9.0) + vec2(3.0, s.x*4.0)); col += vec3(0.020, 0.024, 0.040)*smoothstep(0.48, 0.80, dust)*(1.0 - uGlow);
          for(int k = 0; k < 2; k++){ float w = k == 0 ? 210.0 : 90.0; vec2 g = s*w, i = floor(g); float r = hash(i + float(k)*31.0); if(r > 0.90){ vec2 f = fract(g) - 0.5 - 0.6*(vec2(hash(i + 3.1), hash(i + 9.7)) - 0.5); float px = fwidth(g.x); col += mix(vec3(0.70, 0.80, 1.0), vec3(1.0, 0.94, 0.86), hash(i + 5.0))*exp(-dot(f, f)/(px*px*0.9))*pow((r - 0.90)/0.10, 7.0)*(k == 0 ? 0.9 : 2.2)*smoothstep(0.0, 0.05, d.y)*(1.0 - smoothstep(0.0, 0.45, uGlow)); } } }
        // its own light on whatever hangs before it: broad and soft
        vec3 first1 = vec3(0.66, 0.72, 0.92); float come = smoothstep(0.05, 0.5, uGlow); col += uLampOn.y*(mix(first1*0.16, vec3(1.0, 0.72, 0.46)*0.36, come)*exp(-max(rim - 1.0, 0.0)*2.4) + mix(first1*0.8, vec3(1.0, 0.86, 0.68)*0.60, come)*exp(-max(rim - 1.0, 0.0)*11.0)); // pale at first: never a warm glow on black
        if(h > 0.0 && b < 0.0){ vec3 n = normalize(o + d*(-b - sqrt(h))); float face = max(dot(n, -d), 0.0), edge = smoothstep(1.0, 0.996, rim);
          float big = web(n*2.3 + 3.0), mid = web(n*6.0 + big*1.5), fine = web(n*21.0 + mid), crack = smoothstep(0.050, 0.0, abs(big - 0.5)) + 0.7*smoothstep(0.035, 0.0, abs(mid - 0.5)) + 0.30*smoothstep(0.05, 0.0, abs(fine - 0.5));
          // cold: slag with rime on it. What little light there is comes from the stars, and lies along its edge
          float rime = smoothstep(0.42, 0.66, mid*0.6 + fine*0.4)*(1.0 - 0.75*uShed); vec3 cold = vec3(0.0040, 0.0052, 0.0095)*(0.5 + 1.1*fine) + vec3(0.0080, 0.0115, 0.0200)*rime*(0.35 + 0.65*max(dot(n, normalize(vec3(-0.75, 0.55, 0.45))), 0.0)); cold *= 1.0 - 0.75*clamp(crack, 0.0, 1.0); cold += vec3(0.050, 0.070, 0.115)*pow(1.0 - face, 4.0)*(0.5 + 0.5*n.y); cold += uGlow*vec3(0.10, 0.11, 0.17)*(1.0 - face);
          // it takes at one place and goes out from there, along the cracks before the rest
          float away = acos(clamp(dot(n, uSpark), -1.0, 1.0)), on = smoothstep(0.0, 0.30, uLampOn.x*3.6 - away + 0.30*clamp(crack, 0.0, 1.0) - 0.25*(1.0 - mid)), front = on*(1.0 - on)*4.0;
          float grain1 = 1.0 + 0.30*(fine - 0.5) + 0.35*(mid - 0.5) - 0.10*clamp(crack, 0.0, 1.0); vec3 warm = mix(vec3(1.0, 0.60, 0.34)*1.15, vec3(1.0, 0.90, 0.72)*3.4, pow(face, 0.62))*grain1;
          vec3 ball = mix(cold, warm*uLampOn.y, on) + vec3(0.72, 0.80, 1.0)*front*0.8*step(0.001, uLampOn.x)*(1.0 - 0.6*uLampOn.x) + vec3(0.80, 0.88, 1.0)*uLampOn.z*(1.6*exp(-away*away*2600.0) + 0.10*exp(-away*away*120.0));
          col = mix(col, ball, edge); }
        gl_FragColor = vec4(finish(col) + grain(gl_FragCoord.xy)*1.2/255.0, 1.0); }` })); m.frustumCulled = false; m.renderOrder = -100; return m
}

/** the sheet she lies on, out to where it meets the sky. Her sound runs over it: every part of her has its own note, and what is seen is where they meet */
function sheet(own) {
  const m = new T.Mesh(new T.PlaneGeometry(60000, 60000).rotateX(-Math.PI / 2), new T.ShaderMaterial({ lights: true, toneMapped: false, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.lights), ...own },
    vertexShader: `varying vec3 vP;\n#include <common>\n#include <shadowmap_pars_vertex>\n void main(){ vec4 worldPosition = modelMatrix*vec4(position, 1.0); vP = worldPosition.xyz; vec3 transformedNormal = normalMatrix*normal;
      #include <shadowmap_vertex>
      gl_Position = projectionMatrix*viewMatrix*worldPosition; }`,
    fragmentShader: /* glsl */`varying vec3 vP;\n#include <common>\n#include <packing>\n#include <lights_pars_begin>\n#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\n ${COMMON}
      /** plates of ice: how near the next crack is, and which plate this is */
      vec3 floe(vec2 p){ p += 22.0*(vec2(softs(p/60.0), softs(p/60.0 + 9.0)) - 0.5); vec2 g = p/68.0, i = floor(g), f = fract(g); float a = 9.0, b = 9.0; vec2 id = vec2(0.0); for(int y = -1; y <= 1; y++) for(int x = -1; x <= 1; x++){ vec2 c = vec2(x, y), o = c + 0.15 + 0.70*vec2(hash(i + c), hash(i + c + 41.0)) - f; float d = dot(o, o); if(d < a){ b = a; a = d; id = i + c; } else b = min(b, d); } return vec3((sqrt(b) - sqrt(a))*34.0, id); }
      float drift(vec2 p){ return softs(vec2(dot(p, vec2(0.94, 0.34))/58.0, dot(p, vec2(-0.34, 0.94))/15.0)); }
      void main(){ vec2 p = vP.xz; vec3 q = (uInv*vec4(vP, 1.0)).xyz, V = cameraPosition - vP; float D = length(V), near = 1.0/(1.0 + D*D/4.0e6); V /= D; float off = beside(q.xz);
        vec2 a = vec2(dot(p, vec2(0.94, 0.34)), dot(p, vec2(-0.34, 0.94))); float band = softs(vec2(a.x/900.0, a.y/70.0)) - 0.5, wide1 = softs(p/260.0 + 5.0) - 0.5, light = 1.0 + band*0.35 + wide1*0.35; vec3 fl = floe(p); float px = max(fwidth(p.x), fwidth(p.y)), crack = smoothstep(0.55 + px*0.5, 0.0, fl.x)*clamp(1.1/px, 0.0, 1.0), lip = smoothstep(2.6 + px, 0.6, fl.x)*clamp(2.6/px, 0.0, 1.0), big = clamp(26.0/px, 0.0, 1.0); vec2 tilt = vec2(hash(fl.yz + 2.0), hash(fl.yz + 5.0)) - 0.5; tilt *= big; light *= 1.0 + 0.14*big*(hash(fl.yz + 11.0) - 0.5);
        float e = 2.2, h0 = drift(p); vec3 N = normalize(vec3((h0 - drift(p + vec2(e, 0.0)))*near*0.75 + tilt.x*0.085, 1.0, (h0 - drift(p + vec2(0.0, e)))*near*0.75 + tilt.y*0.085));
        float day = morning(vP), sun = getShadowMask(), nl = max(dot(N, uSun), 0.0);
        vec3 al = mix(vec3(0.30, 0.42, 0.68), vec3(0.50, 0.53, 0.64), uGlow)*light*(1.0 - 0.60*crack)*(1.0 + 0.30*lip*uGlow), amb = mix(vec3(0.016, 0.022, 0.042), vec3(0.16, 0.21, 0.43), uGlow);
        vec3 col = al*(amb + MORNING*2.3*nl*sun*day);
        // the lamp lies on the ice as well, in a road that comes to the eye
        float da = max(dot(normalize(-V.xz), normalize(uBall.xz - cameraPosition.xz)), 0.0), road = pow(da, 70.0)*0.75 + pow(da, 12.0)*0.20; col += vec3(1.0, 0.78, 0.52)*road*0.62*uLampOn.y*day*sun*(0.55 + 0.5*h0 + 3.0*(tilt.x*uSun.x + tilt.y*uSun.z)*0.5)*(1.0 - 0.6*crack);
        // her windows, turned low
        vec3 cold = low(vec3(1.0, 0.58, 0.24)); col += cold*light*uOn*(0.30*exp(-max(off, 0.0)/13.0) + 0.05*exp(-max(off, 0.0)/50.0))*windows(q.xz)*(1.0 - day)*step(-2.0, off);
        // the sound. A ring from each part as long as it speaks, deep and wide from her stern, high and close from her bow
        { float s = 0.0, k1 = 0.0; for(int j = 0; j < 7; j++){ float t = uPart[j]; if(t < 0.0) continue; vec2 g = q.xz - vec2(150.0 - 50.0*float(j), 0.0); float r = length(g), len = 20.0 + 5.0*float(j), out1 = 230.0*t + 70.0*t*t, in1 = uStop > 0.0 ? 230.0*uStop + 70.0*uStop*uStop + 40.0*uStop*float(j)*0.3 : 0.0; float w = smoothstep(out1, out1 - 60.0, r)*smoothstep(in1 - 40.0, in1 + 40.0, r + (uStop > 0.0 ? 0.0 : 80.0))/(1.0 + r/520.0); s += w*sin((r - out1)*6.28318/len); k1 += w; }
          if(k1 > 0.001){ float soft1 = clamp(1.0 - fwidth(off)/9.0, 0.0, 1.0), c = pow(clamp(0.5 + s*0.30, 0.0, 1.0), 3.0); vec2 gi = floor(p/2.2); float spark = step(0.93, hash(gi + floor(uT*9.0)*0.37))*clamp(1.4 - D/900.0, 0.0, 1.0); col += vec3(0.42, 0.60, 1.0)*(c*0.085*mix(0.6, 1.0, soft1) + spark*c*0.22)*min(k1*0.5, 1.0)*step(0.0, off); } }
        vec3 there = heaven(normalize(vec3(-V.x, 0.012, -V.z))); col = mix(col, there, 1.0 - exp(-D/11000.0 - D*D/(1.4e4*1.4e4)));
        gl_FragColor = vec4(finish(col) + grain(gl_FragCoord.xy)*1.2/255.0, 1.0); }` }))
  const size = new T.Vector2(); m.onBeforeRender = (R, s, cam) => { R.getDrawingBufferSize(size); U.uPx.value = cam.projectionMatrix.elements[5] * size.y / 2 }
  m.position.y = ICE; m.receiveShadow = true; m.frustumCulled = false; m.renderOrder = -20; return m
}

/** Whoever lives on her: they come out where the morning has come, and stand at the rail. One point is a few of them. list: [door, rail] as [x, y, z] each */
function folk(own, list) {
  const n = list.length, P = new Float32Array(n * 3), A = new Float32Array(n * 4), g = new T.BufferGeometry(), r = (i, k) => { const s = Math.sin(i * 91.7 + k * 47.3) * 43758.5; return s - Math.floor(s) }; list.forEach(([d, e], i) => { P.set(d, i * 3); A.set([e[0] - d[0], e[2] - d[2], r(i, 1), r(i, 2)], i * 4) }); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('go', new T.BufferAttribute(A, 4))
  const m = new T.Points(g, new T.ShaderMaterial({ uniforms: own, toneMapped: false, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 go; varying vec4 vC; uniform float uWalk; ${COMMON} void main(){ vec4 w = modelMatrix*vec4(position, 1.0); float since = (dot(w.xz, uMorn.xy) - uMorn.z)/uWalk - 0.5 - go.z*go.z*4.5, k = smoothstep(0.0, 2.2 + go.w*2.0, since); w.x += go.x*k; w.z += go.y*k + 0.25*sin(uT*0.7 + go.w*40.0)*k;
      float c = go.w*7.0; vec3 coat = c < 1.0 ? vec3(0.75, 0.20, 0.16) : c < 2.0 ? vec3(0.16, 0.26, 0.52) : c < 3.0 ? vec3(0.86, 0.66, 0.26) : c < 4.0 ? vec3(0.90, 0.86, 0.80) : c < 5.0 ? vec3(0.22, 0.40, 0.34) : vec3(0.14, 0.12, 0.16); vC = vec4(finish(coat*(vec3(0.35, 0.40, 0.55) + MORNING*1.5)), smoothstep(0.0, 0.3, since)); vec4 v = viewMatrix*w; v.xyz *= 0.997; gl_PointSize = clamp(uPx*0.95/-v.z, 1.5, 6.0); gl_Position = since > 0.0 ? projectionMatrix*v : vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: 'varying vec4 vC; void main(){ vec2 q = gl_PointCoord - 0.5; if(dot(q, q) > 0.25) discard; gl_FragColor = vC; }' })); m.frustumCulled = false; m.renderOrder = 3; return m
}

/** the scene on the stage of the board: { frame(dt), leave() } and what the page can ask of it */
function stage({ R, cam, space, ship, her }) {
  const own = { ...U, uBack: { value: new T.Matrix4() }, uBall: { value: BALL }, uBig: { value: BIG }, uSpark: { value: new T.Vector3(-0.10, -0.06, 1).applyAxisAngle(new T.Vector3(0, 1, 0), -ANGLE).normalize() }, uLampOn: { value: new T.Vector4() }, uPart: { value: new Float32Array(7).fill(-1) }, uStop: { value: 0 }, uShed: { value: 0 }, uWalk: { value: 50 } }
  const { scene, sun } = space, was = { fov: cam.fov, sun: sun.position.clone(), to: sun.target.position.clone(), box: { ...sun.shadow.camera }, ground: scene.background, seen: scene.children.map((o) => [o, o.visible]), at: { ...her.at0 } }
  const mine = new Set(ship.stays?.() ?? []); for (const o of scene.children) if (o !== her && !o.isLight && o !== sun.target && !mine.has(o)) o.visible = false
  const set = [sky(own), sheet(own), ...(ship.folk ? [folk(own, ship.folk())] : [])]; scene.add(...set); scene.background = null
  ship.pose(her, { x: 0, z: 0, turn: 0 }); her.visible = true
  const c = sun.shadow.camera, span = 460; sun.target.position.set(-60, 0, 90); sun.position.copy(sun.target.position).addScaledVector(LIGHT, 1400); sun.target.updateMatrixWorld(); Object.assign(c, { left: -span, right: span, top: 190, bottom: -190, near: 500, far: 2600 }); c.updateProjectionMatrix()
  const W = WHEN, s0 = TO.x * 172, eye = {}, half = (s0 + 40)
  /** where the morning is, along the way to the lamp: it comes over the ice fast, walks down her, and goes on */
  const front = (t) => (t < W.takes + 0.5 ? 1e6 : t < W.bow ? lerp(9000, half, 1 - (1 - (t - W.takes - 0.5) / (W.bow - W.takes - 0.5)) ** 3) : t < W.stern ? lerp(half, -half, (t - W.bow) / (W.stern - W.bow)) : -half - (t - W.stern) * 52 - Math.max(0, t - W.stern) ** 3 * 60)
  own.uWalk.value = 2 * half / (W.stern - W.bow)
  /** the picture t seconds after the press; before it t is below 0. up: how far the eyes have opened, 0 to 1 */
  function at(t, up = 1) {
    const T1 = Math.max(0, t), go = smooth(W.takes - 1.2, W.end - 0.6, t), k = go * go * (3 - 2 * go), a = EYE.first, b = EYE.last, aspect = innerWidth / innerHeight; for (const q in a) eye[q] = lerp(a[q], b[q], k)
    eye.pitch -= 0.16 * (1 - up); cam.fov = 2 * Math.atan(Math.tan(eye.fov * Math.PI / 360) * Math.max(1, 1.5 / aspect)) * 180 / Math.PI; cam.aspect = aspect; cam.near = 40; cam.far = 40000; cam.clearViewOffset(); cam.position.set(eye.x, eye.y, eye.z)
    const cp = Math.cos(eye.pitch); cam.lookAt(eye.x + Math.sin(eye.yaw) * cp, eye.y + Math.sin(eye.pitch), eye.z - Math.cos(eye.yaw) * cp); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); own.uBack.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse)
    const s = front(t), wide = 24 + 60 * smooth(half + 100, 4000, s), glow = 0.55 * smooth(W.takes + 0.2, W.bow, t) + 0.45 * smooth(W.bow, W.stern, t), flick = (c0, l) => Math.max(0, 1 - Math.abs(t - c0) / l)
    U.uNight.value = 1; U.uGlow.value = glow; U.uMorn.value.set(TO.x, TO.y, s, wide)
    own.uLampOn.value.set(smooth(W.takes - 0.1, W.takes + 2.4, t), smooth(W.takes, W.takes + 1.6, t), 0.7 * flick(W.takes - 0.50, 0.10) + flick(W.takes - 0.16, 0.10) + smooth(W.takes - 0.06, W.takes, t) * (1 - smooth(W.takes + 0.4, W.takes + 1.2, t)), 0)
    const age = (j) => { const t0 = W.first + W.each * (6 - j); return t < t0 ? -1 : t < W.stop ? 0.75 - 0.45 * smooth(W.whole, W.stop, t) : 0.30 + t - W.stop }
    for (let j = 0; j < 7; j++) { const t0 = W.first + W.each * (6 - j); own.uPart.value[j] = t >= t0 && t < W.stop + 5 ? t - t0 : -1 } own.uStop.value = Math.max(0, t - W.stop); own.uShed.value = smooth(W.stop - 0.4, W.stop + 1.4, t)
    const sing = smooth(W.first, W.whole, T1) * (1 - smooth(W.stop, W.stop + 0.5, T1)), hush = smooth(0, W.first, T1) * (1 - smooth(W.takes, W.takes + 1, T1))
    ship.dawn?.(her, { night: 1, glow, guns: 1 - smooth(W.stop + 0.6, W.takes + 0.4, t), sing, house: 0.62 * (1 - 0.72 * hush) + 0.4 * sing, lamp: 0.8 * (1 - 0.7 * hush) + 0.5 * sing, age, day: (x) => smooth(-wide, wide, x * TO.x - s), way: LIGHT })
  }
  return { at, frame(clock) { sun.updateMatrixWorld(); ship.frame(cam, clock); R.render(scene, cam) },
    leave() { for (const o of set) { o.removeFromParent(); o.geometry.dispose(); o.material.dispose() } for (const [o, v] of was.seen) o.visible = v; scene.background = was.ground; cam.fov = was.fov; sun.position.copy(was.sun); sun.target.position.copy(was.to); const { left, right, top, bottom, near, far } = was.box; Object.assign(c, { left, right, top, bottom, near, far }); c.updateProjectionMatrix(); U.uNight.value = 0; ship.dawn?.(her, null); ship.pose(her, was.at) } }
}

/** The first lamp, on the table's own page. Nothing happens until he presses, and nothing says what will. */
export function dawn(table) {
  const { root, scene } = table; let q, t = -1, t0 = 0, up = 0, held = false, hush = () => {}, over = false, done; const el = (cls, html) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; root.append(e); return e }
  const box = el('tb-dawn', '<button data-dawn>Fire</button>'), line = el('tb-voice tb-morning', `<b>${SAYS[0]}</b> ${SAYS[1]}`), lids = el('tb-lids', ''), button = box.firstChild
  const press = () => { if (t >= 0) return; t = 0; t0 = performance.now(); root.classList.add('sounding'); button.blur(); hush = voice.dawn(WHEN) }
  const finish = () => { if (over) return; over = true; root.classList.add('risen'); done() }
  const skip = () => { if (t >= 0 && t < WHEN.end) { t = WHEN.end; t0 = performance.now() - t * 1000; hush(); finish() } }
  const keys = (e) => { if (e.metaKey || e.ctrlKey || e.altKey || over) return; if (['Enter', 'e', 'E', 'q', 'Q'].includes(e.key) && !e.repeat) press(); else if (e.key === ' ') { e.preventDefault(); skip() } e.stopImmediatePropagation() }
  button.addEventListener('click', (e) => { e.stopPropagation(); if (!table.loud) scene.hear(true); press() }); addEventListener('keydown', keys, true); root.classList.add('dawning')
  scene.lend((s) => { q = stage(s); return {
    frame(dt, clock) { up = Math.min(1, up + dt / 4.5); if (t >= 0 && !held) t = (performance.now() - t0) / 1000 /* by the clock the sound goes by: a slow machine shows fewer pictures and is never late */; q.at(t, up * up * (3 - 2 * up)); line.classList.toggle('on', t > WHEN.says && t < WHEN.says + 6); if (t >= WHEN.end) finish(); q.frame(clock) },
    leave() { q.leave(); hush(0.1); removeEventListener('keydown', keys, true); root.classList.remove('dawning', 'sounding', 'risen'); for (const e of [box, line, lids]) e.remove(); delete table.dawning; finish() } } })
  table.dawning = { eye: EYE, press, skip, at(s) { held = true; up = 1; t = s }, get seconds() { return t } }
  return new Promise((go) => { done = go })
}
