// wall.js: what a won voyage ends with, and in the game every road. She lies with her side to a wall of ice as high as a mountain range, and there is one order to give.
// wall(table) takes the stage of the board until the next fight wants it back, and resolves when the last picture stands. Everything in it is a function of the seconds since the press, so any instant can be looked at (table.dawning.at(seconds)) and
// any key is only the last one. docs/yard/broadside/world-ship/bible.md, sections 1 and 2, says what it is. The table calls it as it called the first lamp before it (options.dawn, table.dawning, .tb-dawn): that is the end of a voyage, whatever is shown there.
import * as T from 'three'
import { clamp, GLSL, lerp, smooth, U } from '../organ/look.js'
import { voice } from '../organ/voice.js'
import { left, without } from '../board/without.js'
import { lane, ready, RING, RINGED } from '../her/ring.js'
import { cliff, crest, LIGHT, LOOSE, OUTLINE, spot, WALL } from './cliff.js'
import { gauges } from './gauges.js'
import { dir, night, sky } from './heavens.js'
import { Light } from './light.js'

/** The seconds from the press. Every needle goes round to forty; her guns speak from her stern to her bow, then all of them at once, and it stops. Nothing, longer than one likes. It comes back through her deck; the crack runs; the wall opens, and stands open. Then from high up astern of her: she goes in. */
export const WHEN = { needles: 0.5, guns: 4.2, all: 8.4, stop: 9.8, back: 15.2, crack: 16.9, opens: 18.7, stands: 25.4, goes: 26.4, up: 29.4, end: 41 }
/** What is said, and when. The words are the bible's, section 2: another hand may change them here */
const SAYS = [{ at: 21.4, for: 4.8, who: 'Una Hale', says: ['That was for the ice.', 'For people we load a fortieth.'] }, { at: 35, for: 9, low: true, who: 'Sabine Orr', says: ['To everyone.', 'The lane is open in both directions.'] }]

// ---------------------------------------------------------------- where everything is, one unit twenty metres. She lies along x with her bow at 172, and the wall is to port of her
const SUN = dir(-2.2, 14.6), PLANET = dir(7.4, 0), WIDE = 17.0 * Math.PI / 180, FAR = 26000, INNER = 15500 // the sun stands over the edge of the planet, and that is where the light comes from when the wall is gone. The ring goes round the planet's middle, and begins that far out from it
const EYE = {
  low: { x: 70, y: 165, z: 1130, yaw: 0, pitch: 0.085, fov: 43 }, // to starboard of her, twenty kilometers off: she is a quarter as wide as the picture, and nobody has ever seen her so small
  high: { x: -130, y: 4.6, z: 1010, yaw: 0.13, pitch: 0.10, fov: 55 }, // astern of her and beside what has come loose, as high as a church; and it goes up from there until it sees over the wall
}
const GUNS = Array.from({ length: 34 }, (_, i) => ({ x: -146 + i * 8.7, y: 10 + (i * 7 % 3) * 5, u: i / 33 })), spoke = (u) => lerp(WHEN.guns, WHEN.all - 0.35, 1 - (1 - u) ** 1.8), FLY = 0.42

const COMMON = /* glsl */`${GLSL}${LIGHT}
  uniform vec4 uPlanet, uDust, uStreet; uniform float uWave, uSince;
  /** her own shadow: does the way to the sun go through her. When she lies across the light it is the line of her roofs that counts, bow lowest; when she lies along it, a box as long and wide as she is */
  float hers(vec3 p){ vec3 o = (uInv*vec4(p, 1.0)).xyz, d = (uInv*vec4(uLight.xyz, 0.0)).xyz; if(abs(d.z) > 0.5){ float t = -o.z/d.z; vec3 q = o + d*t; float top = mix(47.0, 17.0, smoothstep(-90.0, 150.0, q.x)) + 13.0*abs(sin(q.x*0.043 + 0.6)) + 5.0*(hash(vec2(floor(q.x/5.0), 2.0)) - 0.5), w = 1.0 + 0.030*max(t, 0.0); return t < 0.0 ? 1.0 : 1.0 - 0.94*smoothstep(w, -w, q.y - top)*smoothstep(w, -w, abs(q.x + 1.0) - 168.0); }
    vec3 a = (vec3(-168.0, -60.0, -40.0) - o)/d, b = (vec3(166.0, 46.0, 40.0) - o)/d, n = min(a, b), f = max(a, b); float t0 = max(max(n.x, n.y), max(n.z, 0.0)), t1 = min(min(f.x, f.y), f.z); return 1.0 - smoothstep(0.0, 26.0, t1 - t0)*0.94; }
`
/** the ice, out to where the ring ends. Close by it is plates and her lane (../her/ring.js); far off it is the ring: one round of it brighter, the next one darker, and between them sharp black gaps */
function sheet(own, level) {
  const R0 = [2, 60, 200, 600, 1600, 4000, 10000, 26000, 80000], g = new T.BufferGeometry(), P = []; for (let i = 0; i < R0.length - 1; i++) for (let j = 0; j < 64; j++) { const at = (r, a) => [Math.cos(a / 32 * Math.PI) * r - 130, 0, Math.sin(a / 32 * Math.PI) * r + 1000], q = [at(i ? R0[i] : 0, j), at(R0[i + 1], j), at(R0[i + 1], j + 1), at(i ? R0[i] : 0, j + 1)]; P.push(...q[0], ...q[2], ...q[1], ...q[0], ...q[3], ...q[2]) } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)) // small pieces near the eyes: one sheet this large is a man's height out of place there
  const m = new T.Mesh(g, new T.ShaderMaterial({ toneMapped: false, side: T.DoubleSide, uniforms: own,
    vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix*vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: /* glsl */`varying vec3 vP; ${COMMON}${RINGED}
      float round1(float r, float w, float k){ float f = max(fwidth(r)/w, 1e-4); return (soft(vec2(r/w, k)) - 0.5)*smoothstep(1.2, 0.3, f); }
      float gap(float r, float at, float wide1, float f){ return smoothstep(wide1 + f, wide1 - f, abs(r - at))*min(1.0, wide1*2.0/f); }
      void main(){ vec2 p = vP.xz; vec3 V = cameraPosition - vP; float D = length(V); V /= D; vec2 C = uPlanet.xz*${FAR.toFixed(1)}; float r = length(p - C), f = max(fwidth(r), 0.5); if(r < ${INNER.toFixed(1)} || D > ${FAR.toFixed(1)} && dot(-V, uPlanet.xyz) > cos(uPlanet.w)) discard; // the ring is open in the middle, and its far side goes behind the planet
        vec3 q = (uInv*vec4(vP, 1.0)).xyz; float off = beside(q.xz), far1 = smoothstep(900.0, 3600.0, D); vec4 ring = ringed(vP, 5.0 - off, 0.0); ring.rgb *= 1.0 + smoothstep(260.0, 30.0, D)*(0.9*(softs(p*vec2(0.33, 0.9)) - 0.5) + 0.9*(softs(p*vec2(1.7, 3.1)) - 0.5)*smoothstep(60.0, 12.0, D)); ring.a *= 1.0 - far1;
        if(uWall.y > 0.0){ float e = abs(p.x - ${WALL.at.toFixed(1)}) - halfAt(0.0)*0.96 + 50.0*(ring.g - 0.10) + 60.0*max(p.y - ${(WALL.z + 60).toFixed(1)}, 0.0)/60.0; vec4 big = texture2D(uPlates, p/3300.0 + 0.3), few = texture2D(uPlates, p/2100.0 + 0.1); float mouth = smoothstep(8.0, -8.0, max(e, ${(WALL.z - WALL.deep).toFixed(1)} - p.y + 260.0*(big.g - 0.5) + 120.0*(few.g - 0.5))), bit = max(smoothstep(0.56, 0.60, big.g)*(1.0 - smoothstep(0.1, 0.5, big.r)), smoothstep(0.66, 0.72, few.a)); ring = mix(ring, vec4(vec3(0.24, 0.30, 0.38)*(0.8 + 0.4*few.g)*bit, 1.0 - bit), mouth*smoothstep(1.0, 4.0, uWall.y)); } // where the wall stood the ice is gone with it, and what is left of both drifts there
        if(uStreet.y > -1000.0){ ${LOOSE.map(([, x, z, yaw, k]) => `{ vec2 o = p - vec2(${x.toFixed(1)}, ${z.toFixed(1)}); o = vec2(o.x*${Math.cos(yaw).toFixed(3)} - o.y*${Math.sin(yaw).toFixed(3)}, o.x*${Math.sin(yaw).toFixed(3)} + o.y*${Math.cos(yaw).toFixed(3)}); vec4 t = texture2D(uPlates, p/700.0 + 0.4); float e = length(o/vec2(${(k * 23).toFixed(1)}, ${(k * 12).toFixed(1)})) - 1.0 - 0.7*(t.g - 0.5) - 0.25*(softs(p/23.0) - 0.5), w = fwidth(e) + 0.01, on = smoothstep(w, -w, e), bit = smoothstep(0.62, 0.66, t.a); ring = mix(ring, vec4(vec3(0.24, 0.30, 0.38)*bit, 1.0 - bit), on); }`).join(' ')} }
        { float e = length((p - uStreet.xz)*vec2(1.0, 1.5)) + step(uStreet.y, -1000.0)*999.0 - 26.0 - 22.0*(softs(p/9.0) - 0.5); float bit = texture2D(uPlates, p/210.0 + 0.2).a + 0.05*(softs(p*1.3) - 0.5), px = fwidth(bit) + 0.01, on = smoothstep(0.4, -0.4, e); ring.a = mix(ring.a, 1.0 - smoothstep(0.60 - px, 0.60 + px, bit), on); ring.rgb = mix(ring.rgb, vec3(0.30, 0.36, 0.44)*(0.75 + 0.5*smoothstep(0.60, 0.70, bit)), on); } // the water that a piece of a street lies in
        float b = 0.62 + 0.9*round1(r, 1450.0, 1.0) + 0.7*round1(r, 420.0, 2.0) + 0.5*round1(r, 130.0, 3.0) + 0.3*round1(r, 41.0, 4.0), dark = max(max(gap(r, 24100.0, 60.0, f), gap(r, 22300.0, 250.0, f)), max(gap(r, 19800.0, 40.0, f), max(gap(r, 18200.0, 90.0, f), gap(r, 25050.0, 14.0, f)))); b = clamp(b, 0.12, 1.4);
        vec3 al = mix(ring.rgb, vec3(0.27, 0.33, 0.40), far1*0.85)*mix(1.0, b*1.25, smoothstep(600.0, 2600.0, D));
        float sun = through(vP)*hers(vP); { vec3 c = vec3(C.x, vP.y, C.y) - vP; float along = dot(c, uLight.xyz), miss = length(c - uLight.xyz*along), R = ${FAR.toFixed(1)}*sin(uPlanet.w); sun *= smoothstep(R*0.955, R*0.965, miss); } // the planet's own shadow lies across the ring, sharp as a knife
        float to = max(dot(normalize(-V.xz), normalize(uLight.xz)), 0.0), against = pow(to, 5.0)*0.55 + pow(to, 60.0)*1.6; // ice with the sun behind it glows, most of all on the way to the sun
        if(uWave > 0.0){ float d = abs(length(vec2((p.x - ${WALL.at.toFixed(1)})*0.55, p.y - ${WALL.z.toFixed(1)})) - uWave); al *= 1.0 + 1.5*exp(-d*d/900.0)*(ring.g - 0.10)*6.0; }
        vec3 col = al*(vec3(0.050, 0.075, 0.125) + COLD*uLight.w*sun*(0.72 + against*1.5) + guns(vP, vec3(0.0, 1.0, 0.0))*0.8);
        vec2 p1 = mat2(0.94, 0.34, -0.34, 0.94)*p, p2 = mat2(0.91, -0.41, 0.41, 0.91)*p; float rip = softs(p1*vec2(0.61, 1.27) + uSince*0.05)*0.42 + softs(p2*vec2(0.97, 2.1) - uSince*0.07)*0.33 + softs(p1*vec2(2.3, 4.1) + uSince*0.11)*0.25, o0 = max(off, 0.0); col += vec3(1.0, 0.82, 0.60)*ring.g*5.4*uOn*(0.16*exp(-o0/12.0) + 0.022*exp(-o0/46.0))*districts(q.xz, uHouse)*step(-30.0, off); // her windows on the ice beside her
        vec3 deep = vec3(0.0020, 0.0032, 0.0080) + COLD*uLight.w*sun*(pow(to, 70.0)*mix(0.5, 1.5*smoothstep(0.40, 0.70, rip), smoothstep(500.0, 60.0, D)) + 0.018)*vec3(0.80, 0.94, 1.12); col = mix(col, deep, max(ring.a*0.97, dark*0.96));
        gl_FragColor = vec4(finish(col) + grain(gl_FragCoord.xy)*1.2/255.0, 1.0); }` }))
  m.position.y = level; m.frustumCulled = false; m.renderOrder = 100; return m
}

/** What hangs in the air before the wall: smoke of her guns and the snow the wall throws up, and in it, as beams, the light that comes through. It is walked through, a few steps for each point of the page, down to the ice or the wall. uDust: how much her guns have left, how much the wall has thrown up, how far that has come, how high it stands */
function air(own) {
  const eye = new T.Camera(), full = (m) => { const q = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthWrite: false, depthTest: false, toneMapped: false, ...m })); q.frustumCulled = false; return q }, rt = new T.WebGLRenderTarget(4, 4, { depthBuffer: false })
  const steps = full({ uniforms: own, blending: T.NoBlending,
    vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: /* glsl */`varying vec2 v; uniform mat4 uBack; ${COMMON}
      float thick(vec3 p){ float h = p.y - uWall.w, z = p.z - ${WALL.z.toFixed(1)}, n = texture2D(uSoft, vec2(p.x + p.z*0.35, h*1.5 - uSince*9.0)/820.0).r*0.62 + texture2D(uSoft, vec2(p.x*0.9 - h*0.5, p.z + h*0.4 - uSince*14.0)/310.0).g*0.38, k = 0.0;
        if(uDust.x > 0.0) k += uDust.x*0.0030*exp(-pow((p.x - 10.0)/520.0, 2.0))*smoothstep(-30.0, 60.0, z)*smoothstep(560.0, 80.0, z)*smoothstep(520.0, 160.0, h)*smoothstep(0.42 + 0.0006*h, 0.86, n);
        if(uDust.y > 0.0){ float w = abs(p.x - ${WALL.at.toFixed(1)}), front = uDust.z*(1.0 - 0.35*smoothstep(100.0, 900.0, w)), a = clamp(z/max(front, 1.0), -1.0, 2.0), top = uDust.w*(a < 0.0 ? 1.0 : (1.0 - a*a)*0.9 + 0.1)*(0.55 + 0.9*n)*(1.0 - 0.55*smoothstep(150.0, 800.0, w)); k += uDust.y*0.0070*smoothstep(1.06, 0.80, a)*smoothstep(top, top*0.45, h)*smoothstep(0.30, 0.70, n)*smoothstep(1200.0, 300.0, w); }
        return k; }
      void main(){ vec4 q = uBack*vec4(v, 1.0, 1.0); vec3 o = cameraPosition, d = normalize(q.xyz/q.w - o); float to = 3400.0; if(d.y < 0.0) to = min(to, (uWall.w - o.y)/d.y); if(d.z < 0.0){ float t = (${WALL.z.toFixed(1)} - o.z)/d.z; vec2 w = (o + d*t).xy - vec2(0.0, uWall.w); if(t > 0.0 && free1(w, 6.0) < 0.5) to = min(to, t); }
        float from = 60.0, z0 = (${(WALL.z + 575).toFixed(1)} - o.z)/d.z, z1 = (${(WALL.z - 1100).toFixed(1)} - o.z)/d.z; from = max(from, min(z0, z1)); to = min(to, max(z0, z1)); if(d.y > 0.0) to = min(to, (uWall.w + 700.0 - o.y)/d.y); else from = max(from, (uWall.w + 700.0 - o.y)/d.y); const int n = 22; float s = (to - from)/float(n), j = // only where there is any
 fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), a = 0.0; vec3 c = vec3(0.0); gl_FragColor = vec4(0.0); if(s <= 0.0) return; float see = dot(d, uLight.xyz), phase = 0.55 + 1.9*pow(max(see, 0.0), 6.0) + 4.0*pow(max(see, 0.0), 90.0);
        for(int i = 0; i < n; i++){ vec3 p = o + d*(from + s*(float(i) + j)); float k = thick(p); if(k < 0.00001) continue; float da = (1.0 - exp(-k*s))*(1.0 - a); float lit = exp(-(thick(p + uLight.xyz*60.0) + thick(p + uLight.xyz*170.0))*85.0); vec3 l = vec3(0.028, 0.046, 0.084) + COLD*uLight.w*through(p)*(0.10 + phase*0.62*lit) + guns(p, vec3(0.0))*0.8; c += l*da; a += da; if(a > 0.97) break; }
        if(a > 0.002) gl_FragColor = vec4(finish(c/a)*a, a); }` })
  // laid over the picture, and not marked as something one sees through: so she can be drawn after it and stand before it
  const m = full({ uniforms: { air: { value: rt.texture }, px: { value: new T.Vector2() } }, transparent: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: 'varying vec2 v; void main(){ v = position.xy*0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'varying vec2 v; uniform sampler2D air; uniform vec2 px; void main(){ gl_FragColor = (texture2D(air, v + px*vec2(0.5, 1.5)) + texture2D(air, v + px*vec2(-1.5, 0.5)) + texture2D(air, v + px*vec2(-0.5, -1.5)) + texture2D(air, v + px*vec2(1.5, -0.5)))*0.25; }' }); m.renderOrder = 110
  const own1 = new T.Scene().add(steps); m.paint = (R, size, at) => { eye.position.copy(at); const w = Math.ceil(size.x / 3), h = Math.ceil(size.y / 3); if (rt.width !== w || rt.height !== h) { rt.setSize(w, h); m.material.uniforms.px.value.set(1 / w, 1 / h) } R.setRenderTarget(rt); R.render(own1, eye); R.setRenderTarget(null) } // a third as fine as the page: it is smoke
  m.drop = () => { rt.dispose(); steps.geometry.dispose(); steps.material.dispose() }; return m
}

/** the scene on the stage of the board: { at(t, up), frame(clock, t), leave() } */
function stage({ R, cam, space, ship, her }) {
  const L = ship.SEA ?? -20, own = { ...night(), uWall: { value: new T.Vector4(-1e5, -1, 0, L) }, uOutline: { value: OUTLINE }, uSpot: { value: [0, 1, 2, 3].map(() => new T.Vector4()) }, uDust: { value: new T.Vector4() }, uWave: { value: 0 }, uSince: { value: 0 }, uStreet: { value: new T.Vector4() }, uFired: { value: new T.Vector4(0, WHEN.guns + FLY, WHEN.all - 0.35 + FLY, WHEN.all + 0.7 + FLY) } }
  own.uPlanet.value.set(...PLANET, WIDE); own.uLight.value.set(...SUN, 1)
  const { scene, sun } = space, was = { fov: cam.fov, sun: sun.position.clone(), to: sun.target.position.clone(), box: { ...sun.shadow.camera }, ground: scene.background, seen: scene.children.map((o) => [o, o.visible]), at: { ...her.at0 }, auto: sun.shadow.autoUpdate }
  const mine = new Set(ship.stays?.() ?? []); for (const o of scene.children) if (o !== her && !o.isLight && o !== sun.target && !mine.has(o)) o.visible = false
  const light = new Light({ glows: 260, streaks: 260, marks: 1, bits: 1 }), smoke = air(own), set = [sky(own), sheet(own, L), cliff(own, L), smoke, light]; scene.add(...set); scene.background = null; her.visible = true; const over = (n) => her.traverse((o) => { if (o.isGroup) o.renderOrder = n }); over(120); light.streaks.renderOrder = 111; light.glows.renderOrder = 112
  const c = sun.shadow.camera, dials = gauges(); sun.shadow.autoUpdate = false; let cast = null, close = false
  const eye = {}, eyes = { ...EYE, ...ship.eyes }, pose = { x: 0, z: 0, turn: 0 }
  /** she lies across the light, and then along it: her shadows are painted once for each, and go with her */
  function shine(in1) { const [w, h] = [200, 120]; sun.target.position.set(pose.x, 0, pose.z); sun.position.copy(sun.target.position).addScaledVector(SUN, 900); sun.target.updateMatrixWorld(); sun.updateMatrixWorld(); if (cast === in1) return; Object.assign(c, { left: -w, right: w, top: h, bottom: -h, near: 500, far: 1400 }); c.updateProjectionMatrix(); sun.shadow.needsUpdate = true; cast = in1 }
  /** the picture t seconds after the press; before it t is below 0. up: how far the eyes have opened, 0 to 1 */
  function at(t, up = 1) {
    const W = WHEN, in1 = t >= W.goes, since = t - W.opens, u = own, aspect = innerWidth / innerHeight, e = in1 ? eyes.high : eyes.low; Object.assign(eye, e)
    if (in1) { const q = clamp((t - W.up) / (W.end - W.up)), k = q * q * (3 - 2 * q); eye.x += 0.5 * Math.min(t, W.up + 4) - 0.5 * W.goes - 60 * k; eye.y *= (930 / eye.y) ** k; eye.z += 520 * k * k; eye.pitch -= 0.238 * k } else { eye.x -= 26 * smooth(-4, W.stop, t); eye.pitch -= 0.10 * (1 - up) }
    cam.fov = 2 * Math.atan(Math.tan(eye.fov * Math.PI / 360) * Math.max(1, 1.5 / aspect)) * 180 / Math.PI; cam.aspect = aspect; cam.near = 4; cam.far = 90000; cam.clearViewOffset(); const y = L + eye.y, cp = Math.cos(eye.pitch); cam.position.set(eye.x, y, eye.z); cam.lookAt(eye.x + Math.sin(eye.yaw) * cp, y + Math.sin(eye.pitch), eye.z - Math.cos(eye.yaw) * cp); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); close = t > W.needles && t < W.guns - 0.35; if (close) dials.at(t - W.needles); u.uBack.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse)
    // she
    const back = smooth(W.all, W.all + 2.6, t), go = Math.max(0, t - W.goes), gone = go < 22 ? 34 * go + 0.55 * go * go : 1014 + 1400 * Math.log(1 + (go - 22) * 58 / 1400) /* however long the last page stands, she is still on her way */; Object.assign(pose, in1 ? { x: WALL.at - 6, z: 150 - gone, turn: -Math.PI / 2 } : { x: 0, z: 9 * smooth(W.guns, W.all, t) + 17 * back, turn: 0 }); ship.pose(her, pose); her.updateMatrixWorld(); U.uInv.value.copy(her.matrixWorld).invert(); if (cast !== in1) lane.fresh(pose.x, pose.z, pose.turn) /* the lane is astern of her from the first picture on */; shine(in1)
    // the wall
    const fall = Math.max(0, since - 0.45), down = 27 * fall ** 3 / (fall + 1.2); u.uWall.value.set(t < W.crack ? -1e5 : lerp(-1500, 3200, clamp((t - W.crack) / (W.opens - W.crack)) ** 1.15), since > 0 ? since : -1, down, L); u.uStreet.value.set(eyes.high.x - 5 + 0.5 * Math.max(0, t - W.goes), in1 ? L + 0.25 : -4000, eyes.high.z - 21, 0.32 + 0.012 * (t - W.goes)); u.uSince.value = u.uFired.value.x = Math.max(0, t)
    const s = (-down + crest(WALL.at)) / (SUN.y / -SUN.z), front = WALL.z + Math.max(-60, s); U.uNight.value = 1; U.uMorn.value.set(0, 1, since > 0 ? front + L * 3.35 : 1e6, 60); U.uGlow.value = smooth(0, W.stands - W.opens, since);
    u.uDust.value.set(smooth(W.guns, W.all, t) * (0.5 + 0.9 * smooth(W.all, W.all + 0.8, t)) * (1 - 0.8 * smooth(W.stop, W.crack, t)) * (1 - smooth(W.opens, W.stands, t)), smooth(0.4, 3, since) * (1 - 0.72 * smooth(W.stands - W.opens, W.goes - W.opens + 9, since)), 60 + 330 * (1 - Math.exp(-Math.max(0, since - 0.6) * 0.33)), 40 + 330 * smooth(0.6, 5, since) * (1 - 0.6 * smooth(6, 16, since)))
    u.uWave.value = t > W.back ? 30 + 620 * (t - W.back) : 0
    // her guns
    light.begin(); const spots = []; let shots = []; const fires = (x, y0, t0, k, i) => { const a = t - t0; if (a < 0 || a > 6) return; shots.push({ x, age: a }); const m = new T.Vector3(pose.x + x, y0, pose.z - 58), [hx, hy] = spot(i % 34), h = new T.Vector3(hx, L + hy, WALL.z + 20), q = a / FLY, f = Math.max(0, 1 - a / 0.42) ** 2
      light.glow(m, 34 * k, '#ffb060', f * 0.7, { core: 0 }); light.glow(m, 11 * k, '#fff0d8', f); if (q < 1.6) light.streak(m.clone().lerp(h, clamp(q - 0.6)), m.clone().lerp(h, clamp(q)), 2.3 * k, '#ffe2b8', 1, 0.25); const l = a - FLY; if (l > 0 && l < 2) { const g = Math.exp(-l * 4.2); light.glow(h, (26 + 60 * l) * k, '#ffc890', g, { core: 0.8 }); spots.push([h.x, h.y, WALL.z + 90, 3.4 * k * k * g]) } if (f > 0.02) spots.push([m.x, m.y + 6, m.z - 30, 2.2 * k * f]) }
    GUNS.forEach((g, i) => fires(g.x, g.y, spoke(g.u), 1, i)); if (t > W.all) for (let n = 0; n < 4; n++) GUNS.forEach((g, i) => fires(g.x, g.y, W.all + n * 0.33 + 0.02 * ((i * 5) % 7), 1.9, i + n * 11))
    spots.sort((a, b) => b[3] - a[3]); if (t > W.all && t < W.stop + 2) { const g = Math.exp(-Math.max(0, t - W.stop) * 3) * lerp(3.4, 11, smooth(W.all + FLY - 0.1, W.all + FLY + 0.06, t)); [-330, -40, 230, 520].forEach((x, i) => u.uSpot.value[i].set(x, L + 240, WALL.z + 230, g)) } else u.uSpot.value.forEach((v, i) => v.set(...(spots[i] ?? [0, 0, 0, 0])))
    light.end(t); shots = shots.sort((a, b) => a.age - b.age).slice(0, 34)
    const hush = smooth(0, W.needles, t) * (1 - smooth(W.stop + 3, W.back, t)); ship.wall?.(her, { glow: U.uGlow.value, house: 1 - 0.6 * hush, shots, guns: t < W.guns ? 1 : 0, age: (x) => { const a = t - Math.max(...[spoke((x + 146) / 287), W.all + 1].filter((q) => q <= t), -99); return a > 90 ? -1 : a } })
  }
  const leave = () => { set[0].visible = !without('sky'); set[1].visible = !without('ice'); set[2].visible = !without('wall'); set[3].visible = !without('air'); her.traverse((o) => { if (o.name && without(o.name)) o.visible = false }) } // what the address leaves out, so that what it costs can be told: ../board/without.js
  const size = new T.Vector2()
  return { at, eyes, frame(clock) { ready(R, U.uFine.value < 0.5); R.getDrawingBufferSize(size); U.uPx.value = cam.projectionMatrix.elements[5] * size.y / 2; ship.frame(cam, clock); if (left.size) leave(); if (close) R.render(dials.scene, dials.cam); else { if (smoke.visible) smoke.paint(R, size, cam.position); R.render(scene, cam) } },
    leave() { dials.drop(); smoke.drop(); over(0); for (const o of set) { o.removeFromParent(); o.traverse((m) => { m.geometry?.dispose(); m.material?.dispose() }) } sun.shadow.autoUpdate = was.auto; sun.shadow.needsUpdate = true; for (const [o, v] of was.seen) o.visible = v; scene.background = was.ground; cam.fov = was.fov; sun.position.copy(was.sun); sun.target.position.copy(was.to); const { left, right, top, bottom, near, far } = was.box; Object.assign(c, { left, right, top, bottom, near, far }); c.updateProjectionMatrix(); U.uNight.value = 0; ship.wall?.(her, null); ship.pose(her, was.at) } }
}

/** The wall, on the table's own page. Nothing happens until he presses, and nothing says what will. */
export function wall(table) {
  const { root, scene } = table; let q, t = -1, t0 = 0, up = 0, held = false, hush = () => {}, over = false, done; const el = (cls, html) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; root.append(e); return e }
  const box = el('tb-dawn', '<button data-dawn>Fire</button>'), lines = SAYS.map(({ who, says, low }) => el(`tb-voice tb-morning${low ? ' low' : ''}`, `<b>${who}</b> ${says.join('<br>')}`)), lids = el('tb-lids', ''), button = box.firstChild
  const press = () => { if (t >= 0) return; t = 0; t0 = performance.now(); root.classList.add('sounding'); button.blur(); hush = voice.wall(WHEN) }
  const finish = () => { if (over) return; over = true; root.classList.add('risen'); done() }
  const skip = () => { if (t >= 0 && t < WHEN.end) { t = WHEN.end; up = 1; t0 = performance.now() - t * 1000; hush(); finish() } }
  const keys = (e) => { if (e.metaKey || e.ctrlKey || e.altKey || over) return; if (t < 0) { if (['Enter', 'e', 'E', 'q', 'Q'].includes(e.key) && !e.repeat) press() } else if (!e.repeat && performance.now() - t0 > 400) skip(); if (e.key === ' ') e.preventDefault(); e.stopImmediatePropagation() }
  const hand = () => { if (t >= 0 && !over && performance.now() - t0 > 400) skip() }
  button.addEventListener('click', (e) => { e.stopPropagation(); if (!table.loud) scene.hear(true); press() }); addEventListener('keydown', keys, true); addEventListener('pointerdown', hand, true); root.classList.add('dawning')
  scene.lend((s) => { q = stage(s); return {
    frame(dt, clock) { up = Math.min(1, up + dt / 4.5); if (t >= 0 && !held) t = (performance.now() - t0) / 1000 /* by the clock the sound goes by: a slow machine shows fewer pictures and is never late */; q.at(t, up * up * (3 - 2 * up)); SAYS.forEach((s, i) => lines[i].classList.toggle('on', t > s.at && t < s.at + s.for)); if (t >= WHEN.end) finish(); q.frame(clock) },
    leave() { q.leave(); hush(0.1); removeEventListener('keydown', keys, true); removeEventListener('pointerdown', hand, true); root.classList.remove('dawning', 'sounding', 'risen'); for (const e of [box, ...lines, lids]) e.remove(); delete table.dawning; finish() } } })
  table.dawning = { get eye() { return q.eyes }, press, skip, at(s) { held = true; up = 1; t = s; root.classList.toggle('sounding', s >= 0) }, get seconds() { return t } }
  return new Promise((go) => { done = go })
}
