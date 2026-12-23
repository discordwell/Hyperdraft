// sea.js: what the ice does because of her, whichever ship she is. She does not notice; the ice does, and whoever stands on it. Three things only move it: a whole side of hers, a swing, and a run ahead.
//   side   a light over the ice with every gun, and a front that goes out from the whole length of her and is still on its way when she is quiet again
//   swing  her bow and her stern each push up a ridge, leave black water with broken ice in it that goes on turning when she has stopped, and send a long swell on ahead of them
//    run    she goes ahead: a crack runs out before her stem a moment before she stirs, a slow swell goes out from her shoulders, and the water of her lane rises and sinks long after she is by
// It is one square for each of them, drawn on the ice under everything that is painted, and only while it lasts: at rest it costs nothing. `feel` tells the small ships what comes under them.
import * as T from 'three'

const FRONT = 210, SWELL = 88 // units a second: how fast the front of a side goes out, and the swell of a swing
const STEM = 166 // units from her middle to where the ice meets her stem
const LAST = 14, KEPT = 3 // seconds, and how many of each are kept
const slowly = (q) => { q = Math.min(1, Math.max(0, q)); return q * q * q * (q * (6 * q - 15) + 10) }, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
/** how far through a swing she is when so much of it is done */
const when = (e) => { let lo = 0, hi = 1; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (slowly(m) < e) lo = m; else hi = m } return (lo + hi) / 2 }

const HEAD = /* glsl */`varying vec2 vP; uniform vec2 uAt; uniform float uT, uK;
  float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
  float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float crest(float e, float w){ return exp(-e*e/(w*w)) + 0.55*exp(-(e + w*3.2)*(e + w*3.2)/(w*w*0.8)) + 0.30*exp(-(e + w*5.8)*(e + w*5.8)/(w*w*0.6)); } // one swell and the two behind it
  const vec3 ICE = vec3(0.66, 0.79, 1.0), DEEP = vec3(0.010, 0.040, 0.105);`
const VERTEX = 'varying vec2 vP; uniform vec2 uAt; uniform float uWide, uK; void main(){ vec3 w = vec3(uAt.x, 0.0, uAt.y) + position*uWide; vP = w.xz; vec4 q = modelMatrix*vec4(w, 1.0); gl_Position = uK > 0.0 ? projectionMatrix*viewMatrix*q : vec4(2.0, 2.0, 2.0, 1.0); }'

const SWING = /* glsl */`${HEAD} uniform float uFrom, uBy, uA, uLen, uWater, uLate; uniform vec2 uReach;
  float slowly(float q){ return q*q*q*(q*(6.0*q - 15.0) + 10.0); }
  float when(float e){ float lo = 0.0, hi = 1.0; for(int i = 0; i < 7; i++){ float m = 0.5*(lo + hi); if(slowly(m) < e) lo = m; else hi = m; } return 0.5*(lo + hi); }
  vec2 plates(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 9.0, b = 9.0, id = 0.0; for(int y = -1; y <= 1; y++) for(int x = -1; x <= 1; x++){ vec2 g = vec2(x, y); float h = hash(i + g); vec2 q = g + 0.12 + 0.76*vec2(h, fract(h*57.31)) - f; float d = dot(q, q); if(d < a){ b = a; a = d; id = h; } else if(d < b) b = d; } return vec2(sqrt(b) - sqrt(a), fract(id*91.7)); } // ice in pieces: how far it is to the next crack, and which piece it is
  void main(){ vec2 p = vP - uAt; float r = length(p), B = abs(uBy), th = (uBy < 0.0 ? -1.0 : 1.0)*(atan(p.y, p.x) - uFrom); if(r < 24.0) discard;
    float a = 0.0, dark = 0.0, lines = 0.0, n = soft(p/17.0), n2 = soft(p/6.0 + 40.0), t = max(uT, 0.0);
    for(int e = 0; e < 2; e++){
      float w = th - float(e)*3.14159265; w = atan(sin(w), cos(w)); float reach = e == 0 ? uReach.x : uReach.y, q = r/reach, half1 = 58.0*sqrt(max(0.0, 1.0 - pow(max(0.0, q - 0.52)/0.50, 2.0))), b = asin(min(0.99, half1/r)); // b: how far to each side of her line her hull reaches there
      if(w < -1.2 || w > B + 1.2) continue;
      float torn = r - reach + (n - 0.5)*22.0 + (n2 - 0.5)*7.0;
      // the water she has left: black, and what was ice before she came drifts in it, small beside her and in large pieces further off, and is dragged along behind her when she has stopped
      float left = (w + b)/B; if(left > 0.0 && w < uA - b + 0.06){ float age = t - when(clamp(left, 0.0, 1.0))*uLen, open = smoothstep(5.0, -5.0, torn)*smoothstep(0.0, 0.10, left + (n - 0.5)*0.10)*smoothstep(0.06, -0.02, w - uA + b), shut = smoothstep(3.0, 9.5, age + (n - 0.5)*3.0);
        float drag = 0.36*(1.0 - exp(-max(age, 0.0)*0.5)), c = cos(w - drag), s = sin(w - drag); vec2 g = r*vec2(c, s) + float(e)*300.0, big = plates(g/12.5), fine = plates(g/4.6 + 9.0); float gap = mix(0.34, 0.0, shut), miss = mix(0.46, 0.0, shut);
        float ice1 = smoothstep(gap*0.75, gap*0.75 + 0.07, big.x)*step(miss, big.y), ice2 = smoothstep(gap, gap + 0.12, fine.x)*step(0.80 - 0.5*shut, fine.y), ice = max(ice1, ice2), rim = max(ice1*smoothstep(gap*0.75 + 0.20, gap*0.75 + 0.05, big.x), 0.7*ice2*smoothstep(gap + 0.4, gap + 0.1, fine.x))*(1.0 - shut);
        float rake = smoothstep(0.62, 0.95, soft(vec2(r*0.42, (w - drag)*3.0)))*exp(-max(age, 0.0)*0.45); // lines drawn out along the way she went
        dark = max(dark, open*(1.0 - ice)*(1.0 - 0.5*shut)); a += open*(rim*0.22 + ice*(0.13 + 0.10*fract(big.y*7.0))*(1.0 - shut) + rake*0.22*(1.0 - ice) + (1.0 - ice)*0.10*smoothstep(0.60, 0.90, soft(vec2(r*0.55 + n*4.0, (w - drag)*r*0.10 + t*0.25)))) + exp(-abs(torn)*0.20)*0.40*smoothstep(0.0, 0.12, left)*smoothstep(0.06, -0.02, w - uA + b)*exp(-max(age, 0.0)*0.22); }
      // before she stirs the ice lets her go: cracks run out from her flanks, and go on running before her while she comes
      float on = (w - uA - b)*r, goes = 1.0 - smoothstep(uLen*0.72, uLen*1.1, t), far = (8.0 + 58.0*smoothstep(-uLate, uLen*0.42, uT)*q)*goes; if(goes > 0.0 && on > -2.0 && on < far && q > 0.22 && q < 1.12){ vec2 k = plates(p/14.0 + 3.0); float runs = smoothstep(far, far*0.35, on + (k.y - 0.5)*24.0)*smoothstep(1.12, 0.98, q)*smoothstep(-uLate, -uLate + 0.25, uT); lines = max(lines, smoothstep(0.085, 0.030, k.x)*runs); a += smoothstep(0.16, 0.10, k.x)*(1.0 - smoothstep(0.10, 0.05, k.x))*0.16*runs; }
      // the ridge before her: everything that lay there
      float load = smoothstep(0.02, 0.45, uA/B)*(1.0 - smoothstep(uLen + 1.0, uLen + 7.0, t)), high = (3.0 + 15.0*q*q)*load*(0.55 + 0.9*n); if(q > 0.25){ float ridge = smoothstep(-3.0, 1.0, on)*smoothstep(high, high*0.45, on)*smoothstep(1.07, 0.98, q + (n2 - 0.5)*0.05); a += ridge*load*(0.10 + 0.20*n2); a += load*goes*smoothstep(-6.0, 4.0, on)*exp(-max(on, 0.0)/(9.0 + 16.0*q))*smoothstep(1.16, 0.96, q)*q*q*(0.10 + 0.85*smoothstep(0.35, 0.85, soft(vec2(on*0.10 - uT*2.6, r*0.09 + n2*0.8))))*0.62; /* and the snow that flies off it */ dark = max(dark, 0.7*load*smoothstep(high*0.8, high, on)*smoothstep(high + 9.0, high, on)*smoothstep(1.06, 0.96, q)); }
      // and the swell that goes on ahead of bow and stern when they are there already
      float then = clamp(w/B, 0.0, 1.0), s1 = when(then), t1 = uT - s1*uLen; if(t1 > 0.0 && then*B <= uA + 0.02){ float speed = 16.0*s1*s1*(1.0 - s1)*(1.0 - s1), d = r - reach - ${SWELL.toFixed(1)}*t1 + (n - 0.5)*15.0; a += crest(d, 5.0 + 1.6*t1)*step(reach*0.9, r)*speed*exp(-t1*0.50)*(0.25 + 0.95*smoothstep(0.30, 0.75, soft(vec2(w*9.0, r*0.02 - uT*0.4))))*smoothstep(-0.30, 0.10, w)*0.85; }
    }
    dark = max(dark*uWater, lines*0.85); a *= uK; dark *= uK; if(a + dark < 0.006) discard; gl_FragColor = vec4(ICE*a + DEEP*dark, clamp(dark*0.88 + a*0.35, 0.0, 1.0)); }`

const SIDE = /* glsl */`${HEAD} uniform vec4 uRow; uniform vec2 uOut; uniform float uLate; uniform vec3 uFlash;
  void main(){ vec2 g = uRow.zw - uRow.xy, q = vP - uRow.xy; float l = max(dot(g, g), 1e-3), u = clamp(dot(q, g)/l, 0.0, 1.0); vec2 o = q - g*u; float d = length(o), out1 = dot(o/max(d, 1e-3), uOut), n = soft(vP/23.0), n2 = soft(vP/7.0 + 9.0);
    float t = uT - u*uLate, at = ${FRONT.toFixed(1)}*t, e = d - at + (n - 0.5)*20.0 + (n2 - 0.5)*5.0, w = 5.0 + 5.0*max(t, 0.0), way = mix(0.10, 1.0, smoothstep(-0.35, 0.55, out1)), far = exp(-max(at, 0.0)/330.0)*smoothstep(0.0, 0.10, t);
    float a = crest(e, w)*far*way*(0.22 + 0.80*smoothstep(0.25, 0.75, soft(vec2(dot(q, g)/sqrt(l)*0.030 + 7.0, d*0.012 - uT*0.7)))), dust = smoothstep(-95.0, -4.0, e)*smoothstep(5.0, -3.0, e)*far*way*(0.35 + 0.8*n)*0.26; // the front, and the snow it takes with it
    vec2 f = vP - uFlash.xy; float light = uFlash.z*smoothstep(-0.45, 0.35, out1)/(1.0 + dot(f, f)/16000.0)*(0.80 + 0.40*n)*(1.0 - smoothstep(380.0, 620.0, length(f)));
    vec3 c = (ICE*(a*0.80 + dust))*uK + vec3(1.0, 0.56, 0.24)*light*0.62; float k = max(c.r, c.b); if(k < 0.006) discard; gl_FragColor = vec4(c, clamp((a*0.30 + dust*0.45)*uK, 0.0, 1.0)); }`

const RUN = /* glsl */`${HEAD} uniform vec2 uWay; uniform float uFar, uLen, uSeed;
  float slowly(float q){ q = clamp(q, 0.0, 1.0); return q*q*q*(q*(6.0*q - 15.0) + 10.0); }
  float path(float s){ return (soft(vec2(s/52.0, uSeed)) - 0.5)*44.0*smoothstep(0.0, 70.0, s) + (soft(vec2(s/12.0, uSeed + 9.0)) - 0.5)*11.0 + (soft(vec2(s/3.6, uSeed + 17.0)) - 0.5)*3.0; }
  /** a crack: dark where the ice has opened, and one lip of it catches the light. e: how far beside its middle, w: half as wide as it is */
  vec2 crack(float e, float w){ return w < 0.05 ? vec2(0.0) : vec2(smoothstep(w + 0.8, w - 0.4, abs(e))*min(1.0, w*1.6), smoothstep(1.3, 0.0, abs(e + w + 0.9))*min(1.0, w)); }
  void main(){ vec2 r = vP - uAt; float a = dot(r, uWay), b = dot(r, vec2(-uWay.y, uWay.x)), t = max(uT, 0.0), go = slowly(t/uLen)*uFar, stem = ${STEM}.0 + go, stern = go - 172.0, n = soft(vP/19.0), n2 = soft(vP/6.0 + 40.0), pale = 0.0, dark = 0.0;
    // the ice before her lets go first: one long crack, and others that leave it
    float s = a - ${STEM}.0, runs = 40.0 + 350.0*(1.0 - exp(-t*1.9)), old = 1.0 - smoothstep(9.0, 15.0, t);
    if(a > stem - 16.0 && s < runs && abs(b) < 190.0 && old > 0.0){ float wide = smoothstep(0.0, 1.6, t), tip = smoothstep(runs, runs - 70.0, s); vec2 k = crack(b - path(s), (0.35 + 2.1*smoothstep(330.0, 0.0, s)*wide)*tip);
      for(int i = 0; i < 6; i++){ float f = float(i), h = hash(vec2(f, uSeed)), from = 12.0 + 50.0*f + 26.0*h, side = mod(f, 2.0) < 0.5 ? 1.0 : -1.0, u = s - from, reach = (46.0 + 74.0*fract(h*7.7))*smoothstep(0.0, 130.0, runs - from); if(u < 0.0 || u > reach) continue; float lies = path(from) + side*(0.55 + 0.75*fract(h*31.0))*u + (soft(vec2(u/9.0, f + uSeed)) - 0.5)*9.0*smoothstep(0.0, 9.0, u); k = max(k, crack(b - lies, 1.05*(1.0 - u/reach)*(1.0 - 0.10*f))); }
      dark = k.x*old; pale = k.y*0.34*old; }
    // what she has pressed down comes up again when she is by: a slow swell goes out to both sides from her shoulders and dies in the ice
    float d = abs(b) - 58.0, since = t - 0.30*uLen - clamp((stem - 40.0 - a)/150.0, -1.0, 3.0); if(d > 0.0 && since > 0.0) pale += crest(d - 30.0*since + (n - 0.5)*13.0, 7.0 + 1.6*since)*exp(-d/85.0)*exp(-since*0.24)*smoothstep(stem - 20.0, stem - 70.0, a)*smoothstep(-330.0, -190.0, a)*(0.12 + 0.55*smoothstep(0.30, 0.75, soft(vec2(a/34.0, b/60.0))))*0.75;
    // and the water behind her goes on rising and sinking for a long while
    float astern = stern - a; if(astern > -6.0 && d < 0.0){ float up = sin(astern*0.075 - t*1.55 + (n - 0.5)*2.6 + 0.012*b), left = smoothstep(0.25*uLen, 0.9*uLen, t)*exp(-max(t - uLen, 0.0)*0.17); pale += (0.75*smoothstep(0.25, 1.0, up)*(0.35 + 0.9*n2) + 0.10)*left*exp(-astern/190.0)*smoothstep(-2.0, -14.0, d + (n - 0.5)*10.0)*0.20; }
    pale *= uK; dark *= uK; if(pale + dark < 0.006) discard; gl_FragColor = vec4(ICE*pale + DEEP*dark, clamp(dark*0.90 + pale*0.30, 0.0, 1.0)); }`

/** still: with reduced motion nothing of this is seen. y: how high the ice lies on which she leaves her mark. */
export function makeSea(scene, { still = false } = {}) {
  if (still) return { swing() {}, side() {}, run() {}, tick() {}, done() {}, clear() {}, feel: () => null, water() {} }
  const flat = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), mesh = (fragmentShader, uniforms) => { const m = new T.Mesh(flat, new T.ShaderMaterial({ uniforms: { uAt: { value: new T.Vector2() }, uWide: { value: 1 }, uT: { value: 0 }, uK: { value: 0 }, ...uniforms }, vertexShader: VERTEX, fragmentShader, transparent: true, depthWrite: false, toneMapped: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); m.frustumCulled = false; m.renderOrder = -16; m.u = m.material.uniforms; scene.add(m); return m }
  const swings = Array.from({ length: 2 }, () => mesh(SWING, { uFrom: { value: 0 }, uBy: { value: 1 }, uA: { value: 0 }, uLen: { value: 3 }, uWater: { value: 1 }, uLate: { value: 0 }, uReach: { value: new T.Vector2() } })), sides = Array.from({ length: KEPT }, () => mesh(SIDE, { uRow: { value: new T.Vector4() }, uOut: { value: new T.Vector2() }, uLate: { value: 0 }, uFlash: { value: new T.Vector3() } }))
  const ways = Array.from({ length: 2 }, () => mesh(RUN, { uWay: { value: new T.Vector2(1, 0) }, uFar: { value: 1 }, uLen: { value: 3 }, uSeed: { value: 0 } })), all = [...swings, ...sides, ...ways]; let clock = 0, first = 2, water = 1 // drawn once with nothing in it when the page begins, or the card would have to learn it in the middle of the first side
  const take = (list, e) => { const m = list.reduce((a, b) => ((a.e?.t0 ?? -99) <= (b.e?.t0 ?? -99) ? a : b)); m.e = e; return m }
  return {
    /** she swings by `by` about [x, z], from the heading `from`: ahead and astern of there she reaches so far; late: the seconds until she stirs */
    swing({ x, z, from, by, len, late = 0, ahead = 172, astern = 172 }) { const { u } = take(swings, { t0: clock + late, late, x, z, from, by, len, ahead, astern }); u.uAt.value.set(x, z); u.uFrom.value = from; u.uBy.value = by; u.uLen.value = len; u.uLate.value = late; u.uReach.value.set(ahead, astern); u.uWater.value = water },
    /** a row of guns, from a to b, that look along `out`. k: how much of a whole side it is. The first fires in `wait` seconds, the last `late` seconds after it */
    side({ a, b, out, k, n, wait, late }) { const { u } = take(sides, { t0: clock + wait, a, b, out, k, n, late }); u.uAt.value.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); u.uRow.value.set(...a, ...b); u.uOut.value.set(...out); u.uLate.value = late },
    /** she goes ahead, from a to b, in len seconds */
    run({ a, b, len }) { const far = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, way = [(b[0] - a[0]) / far, (b[1] - a[1]) / far], { u } = take(ways, { t0: clock, a, way, far, len }); u.uAt.value.set(...a); u.uWay.value.set(...way); u.uFar.value = far; u.uLen.value = len; u.uSeed.value = Math.abs(a[0] * 0.37 + a[1] * 0.73) % 61 + 1 },
    /** somebody wanted to see the end: she lies where she will lie */
    done() { for (const m of all) if (m.e) m.e.t0 = Math.min(m.e.t0, clock - (m.e.len ?? 1.5)) },
    clear() { for (const m of all) m.e = null }, water(on) { water = on ? 1 : 0 },
    tick(now, y) {
      clock = now; if (first > 0) first--
      for (const m of all) { const e = m.e, t = e ? clock - e.t0 : 99, { u } = m, long = e?.k ? 4.5 : LAST, from = e?.k ? 0 : -(e?.late ?? 0); m.visible = first > 0 || (t >= from && t < long); m.position.y = y; u.uK.value = first > 0 || t < from || t >= long ? 0 : e.k ?? 1; if (!u.uK.value) continue; u.uT.value = t
        if (e.k) { u.uWide.value = Math.min(1100, 190 + (t + 0.1) * FRONT + 420 * (t < e.late + 1 ? 1 : 0)); const i = Math.min(e.n - 1, Math.floor(e.n > 1 ? t / e.late * (e.n - 1) + 1e-6 : 0)), f = e.n > 1 ? i / (e.n - 1) : 0, s = t - f * e.late; u.uFlash.value.set(e.a[0] + (e.b[0] - e.a[0]) * f + e.out[0] * 20, e.a[1] + (e.b[1] - e.a[1]) * f + e.out[1] * 20, e.k * (Math.min(1, s * 30) * Math.exp(-s * 6.5) + 0.22 * Math.exp(-t * 1.6))); e.flash = u.uFlash.value }
        else if (e.way) u.uWide.value = 640
        else { u.uA.value = Math.abs(e.by) * slowly(t / e.len); u.uWide.value = t < e.len + 5 ? Math.max(e.ahead, e.astern) + 20 + SWELL * t : Math.max(e.ahead, e.astern) + 30 } }
    },
    /** What comes under a ship that stands there: the way it goes and how far it lifts it, and how much of the light of a side falls on it. */
    feel(x, z) {
      let dx = 0, dz = 0, lit = 0
      for (const { e } of all) { if (!e) continue; const t = clock - e.t0; if (t < 0 || t > 9) continue; let late, ux, uz, k
        if (e.k) { const gx = e.b[0] - e.a[0], gz = e.b[1] - e.a[1], u = clamp(((x - e.a[0]) * gx + (z - e.a[1]) * gz) / Math.max(1e-3, gx * gx + gz * gz)), ox = x - e.a[0] - gx * u, oz = z - e.a[1] - gz * u, d = Math.hypot(ox, oz) || 1; ux = ox / d; uz = oz / d; const way = clamp((ux * e.out[0] + uz * e.out[1] + 0.35) / 0.9); late = t - u * e.late - d / FRONT; k = 0.62 * e.k * (0.1 + 0.9 * way) * Math.exp(-d / 500); if (e.flash) lit += way * e.flash.z / (1 + ((x - e.flash.x) ** 2 + (z - e.flash.y) ** 2) / 26000) }
        else if (e.way) { const a = (x - e.a[0]) * e.way[0] + (z - e.a[1]) * e.way[1], b = (z - e.a[1]) * e.way[0] - (x - e.a[0]) * e.way[1], d = Math.max(0, Math.abs(b) - 58), s = Math.sign(b) || 1, stem = STEM + slowly(t / e.len) * e.far; ux = -e.way[1] * s; uz = e.way[0] * s; k = a < stem ? 0.30 * Math.exp(-d / 85) : 0; late = t - 0.30 * e.len - clamp((stem - 40 - a) / 150, -1, 3) - d / 30 }
        else { const ox = x - e.x, oz = z - e.z, r = Math.hypot(ox, oz) || 1, th = Math.sign(e.by) * (Math.atan2(oz, ox) - e.from), B = Math.abs(e.by); ux = ox / r; uz = oz / r; k = 0; late = -1; for (const [end, reach] of [[0, e.ahead], [Math.PI, e.astern]]) { const w = wrap(th - end); if (w < -0.2 || w > B + 0.05 || r < reach) continue; const s = when(clamp(w / B)), l = t - s * e.len - (r - reach) / SWELL; if (l > late) { late = l; k = 0.55 * (0.25 + 12 * s * s * (1 - s) * (1 - s)) * Math.exp(-(r - reach) / 320) } } }
        if (late <= 0 || k < 0.01) continue; const rise = k * Math.min(1, late * 6) * Math.exp(-late * 0.95) * Math.sin(late * 4.4); dx += ux * rise; dz += uz * rise }
      return dx || dz || lit > 0.01 ? { dx, dz, lit } : null
    },
  }
}
