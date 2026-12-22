// look.js: the great blue hour. One sky, one low sun, one light for everything: her, the ring she sails in, the air between.
import * as T from 'three'

export const rng = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }

// ---------------------------------------------------------------- her outline from above, the same in both languages
export const HALF = 80
export const half = (x) => { const s = clamp((x + HALF) / (2 * HALF)), stern = Math.sqrt(clamp(s / 0.1)), t = clamp((s - 0.6) / 0.4), bow = Math.pow(Math.max(0, 1 - Math.pow(t, 1.75)), 0.92); return Math.max(0, (14.2 - 1.2 * smooth(0.35, 0.65, s) - 2.6 * Math.exp(-(((s - 0.45) / 0.085) ** 2))) * Math.min(stern, 1) * bow) }
const HALF_GL = `float halfw(float x){ float s = clamp((x+80.0)/160.0, 0.0, 1.0); float t = clamp((s-0.6)/0.4, 0.0, 1.0); float q = (s-0.45)/0.085; return (14.2 - 1.2*smoothstep(0.35,0.65,s) - 2.6*exp(-q*q))*min(1.0, sqrt(s/0.1))*pow(max(0.0, 1.0-pow(t,1.75)), 0.92); }`

// ---------------------------------------------------------------- textures: raw chance with mips, and bands of every width in one row
function chance() {
  const n = 256, d = new Uint8Array(n * n * 4), r = rng(11); for (let i = 0; i < d.length; i++) d[i] = r() * 256
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t
}
function bands() {
  const n = 2048, d = new Uint8Array(n * 4), r = rng(5)
  for (let c = 0; c < 4; c++) { const v = new Float32Array(n); let sum = 0; for (let o = 3; o < 11; o++) { const m = 1 << o, a = Math.pow(0.74, o - 3), k = Array.from({ length: m }, () => r()); sum += a; for (let i = 0; i < n; i++) { const q = i / n * m, j = Math.floor(q), f = q - j, e = f * f * (3 - 2 * f); v[i] += a * lerp(k[j % m], k[(j + 1) % m], e) } } for (let i = 0; i < n; i++) d[i * 4 + c] = clamp((v[i] / sum - 0.5) * 2.1 + 0.5) * 255 }
  const t = new T.DataTexture(d, n, 1); t.wrapS = T.RepeatWrapping; t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 16; t.needsUpdate = true; return t
}

// ---------------------------------------------------------------- what every surface knows
export const SUN = new T.Vector3(Math.cos(-1.72), 0.235, Math.sin(-1.72)).normalize()
export const U = {
  uT: { value: 0 }, uSun: { value: SUN }, uEye: { value: new T.Vector3() }, uNoise: { value: chance() }, uBands: { value: bands() },
  uShip: { value: new T.Matrix4() }, uShipInv: { value: new T.Matrix4() }, uShadow: { value: null }, uShadowM: { value: new T.Matrix4() },
  // for each side (x: starboard, y: port) the seconds since its first gun; far below 0 when it is not firing
  uGuns: { value: new T.Vector2(-99, -99) }, uOpen: { value: new T.Vector2(-99, -99) }, uHouse: { value: new T.Vector2(1, 1) }, uHum: { value: 0 },
  uMap: { value: null }, uMapAt: { value: new T.Vector3(0, 0, 640) }, uGrid: { value: 0 }, uGhost: { value: [new T.Vector4(), new T.Vector4()] }, uGhostK: { value: new T.Vector2() },
  // the row a full side would empty: where she will be at the first gun (x, z, cos, sin), and how clearly it is shown (x), to which side (y)
  uAim: { value: new T.Vector4(0, 0, 1, 0) }, uAimK: { value: new T.Vector2(0, 1) }, uRowInv: { value: [new T.Matrix4(), new T.Matrix4()] }, uRun: { value: 99 }, uPx: { value: 1000 },
}
export const ROLL = 3.1, BOWGUN = 58, STERNGUN = -64 // seconds from the first gun to the last, and where they stand

export const COMMON = /* glsl */`
  uniform float uT, uHum, uGrid, uPx; uniform vec3 uSun, uEye, uMapAt; uniform sampler2D uNoise, uBands, uMap; uniform mat4 uShip, uShipInv, uShadowM; uniform highp sampler2DShadow uShadow; uniform vec2 uGuns, uOpen, uHouse, uGhostK, uAimK; uniform vec4 uGhost[2], uAim; uniform mat4 uRowInv[2]; uniform float uRun;
  ${HALF_GL}
  float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
  float fbm(vec2 p){ return texture2D(uNoise, p).r*0.5 + texture2D(uNoise, p*2.03+0.31).g*0.27 + texture2D(uNoise, p*4.1+0.17).b*0.15 + texture2D(uNoise, p*8.3+0.71).a*0.08; }
  float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f); return texture2D(uNoise, (i + f + 0.5)/256.0).r; } // smooth chance, one change a step
  float softs(vec2 p){ return soft(p)*0.5 + soft(p*2.1 + 17.0)*0.28 + soft(p*4.3 + 41.0)*0.15 + soft(p*8.9 + 73.0)*0.07; }
  // the inside of the blue hour
  vec3 air(vec3 d){
    float h = max(d.y, 0.0), az = max(dot(normalize(d.xz+1e-5), normalize(uSun.xz)), 0.0);
    vec3 c = mix(vec3(0.120,0.215,0.560), vec3(0.045,0.105,0.380), smoothstep(0.0, 0.26, h)); c = mix(c, vec3(0.018,0.045,0.200), smoothstep(0.16, 0.90, h));
    c = mix(c, vec3(1.02,0.70,0.56), pow(az, 5.0)*exp(-h*5.5)*0.85); c += vec3(1.0,0.66,0.36)*pow(max(dot(d, uSun), 0.0), 42.0)*0.55; float ah = max(dot(normalize(d.xz + 1e-5), vec2(0.905,0.425)), 0.0); c += mix(vec3(0.16,0.25,0.42), vec3(0.72,0.52,0.48), pow(ah, 8.0))*exp(-abs(d.y)*22.0)*0.36; return c;
  }
  // broad soft shadows of moons nobody sees, crossing the ring and her
  float moons(vec2 p){ vec2 a = normalize(vec2(0.86, 0.51)); float q = dot(p, a)*0.0062 - uT*0.0065 + 0.18; float w = texture2D(uBands, vec2(q*0.11, 0.5)).g; float s = sin(q*6.2832)*0.5+0.5; return mix(0.34, 1.0, smoothstep(0.10, 0.50, s*0.8 + w*0.25)); }
  // the light of a full side on a point of her own space: it runs from bow to stern with the guns
  float full(vec3 q, float reach){ float t = q.z > 0.0 ? uGuns.x : uGuns.y; if(t < -0.2 || t > 14.0) return 0.0; float z = max(0.0, abs(q.z) - halfw(q.x) - 4.0), s = 0.0;
    for(int i = -3; i <= 3; i++){ float dx = float(i)*reach*0.55, x = clamp(q.x + dx, ${STERNGUN.toFixed(1)}, ${BOWGUN.toFixed(1)}), age = t - ${ROLL.toFixed(2)}*(${BOWGUN.toFixed(1)} - x)/${(BOWGUN - STERNGUN).toFixed(1)}; float e = age < 0.0 ? 0.0 : (1.0 - exp(-age*40.0))*(exp(-age*4.6) + 0.10*exp(-age*0.75)); float far = q.x - x; s += e/(1.0 + (far*far + z*z + q.y*q.y*0.5)/(reach*reach)); }
    return s*0.34; }
  vec3 haze(vec3 c, vec3 P){ vec3 d = P - uEye; float l = length(d); d /= l; float f = 1.0 - exp(-pow(l/216.0, 1.9)); return mix(c, air(vec3(d.x, 0.0, d.z)), f*0.96); }
  float aa(float d, float w){ return clamp(0.5 - d/max(w, 1e-5), 0.0, 1.0); }
`

const SHADOW = /* glsl */`
  float shadowAt(vec3 P, float wide){ vec4 s = uShadowM*vec4(P, 1.0); vec3 q = s.xyz; if(q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0 || q.z > 1.0) return 1.0; q.z -= 0.0012; float a = hash(gl_FragCoord.xy)*6.28; vec2 r = vec2(cos(a), sin(a))*wide; vec2 k = vec2(1.0, 4.0)/4096.0;
    return 0.25*(texture(uShadow, vec3(q.xy + k*r, q.z)) + texture(uShadow, vec3(q.xy - k*r, q.z)) + texture(uShadow, vec3(q.xy + k*vec2(-r.y, r.x), q.z)) + texture(uShadow, vec3(q.xy + k*vec2(r.y, -r.x), q.z))); }`

const LONG = /* glsl */`
  float longShadow(vec3 P, float wide){ vec4 s = uShadowM*vec4(P, 1.0); vec3 q = s.xyz; if(q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0 || q.z > 1.0) return 1.0; q.z -= 0.0012; float a = hash(gl_FragCoord.xy)*6.28, c = 0.0; vec2 k = vec2(1.0, 4.0)/4096.0; for(int i = 0; i < 12; i++){ float r = sqrt((float(i) + 0.5)/12.0)*wide, t = a + float(i)*2.39996; c += texture(uShadow, vec3(q.xy + k*r*vec2(cos(t), sin(t)), q.z)); } return c/12.0; }`

// ---------------------------------------------------------------- her: ivory, gilt, dark lacquer, and rows of boxes with their lamps lit
const BODY_V = /* glsl */`
  attribute float mat; attribute float occ; varying vec3 vP, vL, vN; varying vec2 vUV; varying float vOcc; flat varying float vMat; ${COMMON}
  #ifdef PIPE
    varying float vTone; varying vec4 vPipe;
  #endif
  #ifdef GUN
    attribute vec2 gun; varying float vHot;
  #endif
  #ifdef BLOCK
    varying float vSeed;
  #endif
  void main(){
    vec3 p = position, n = normal; vec2 uvs = uv;
    #ifdef USE_INSTANCING
      #ifdef GUN
        float t = gun.y > 0.0 ? uOpen.x : uOpen.y, open = smoothstep(0.0, 1.5, t - gun.x*2.0); p.y -= (1.0 - open)*0.50; vHot = gun.x;
      #endif
      mat4 I = instanceMatrix; vec3 s2 = vec3(dot(I[0].xyz,I[0].xyz), dot(I[1].xyz,I[1].xyz), dot(I[2].xyz,I[2].xyz)); vec4 l = I*vec4(p, 1.0); n = normalize(mat3(I)*(n/s2)); uvs *= sqrt(vec2(s2.x, s2.y));
      #ifdef PIPE
        vTone = hash(I[3].xz); vPipe = vec4(p.y*sqrt(s2.y), sqrt(s2.y), sqrt(s2.x), 0.0); vPipe.w = p.x*sqrt(s2.x);
      #endif
      #if defined(BLOCK)
        uvs = vec2(abs(normal.x) > 0.5 ? p.z*sqrt(s2.z) : p.x*sqrt(s2.x), p.y*sqrt(s2.y)); vSeed = hash(I[3].xz*0.37);
      #endif
    #else
      vec4 l = vec4(p, 1.0);
    #endif
    vL = l.xyz; vN = normalize(mat3(modelMatrix)*n); vec4 w = modelMatrix*l; vP = w.xyz; vUV = uvs; vMat = mat; vOcc = occ; gl_Position = projectionMatrix*viewMatrix*w;
  }`
const WX = 2650, WZ = 1330
const BODY_F = /* glsl */`
  varying vec3 vP, vL, vN; varying vec2 vUV; varying float vOcc; flat varying float vMat; ${COMMON}${SHADOW}
  #ifdef PIPE
    varying float vTone; varying vec4 vPipe;
  #endif
  #ifdef GUN
    varying float vHot;
  #endif
  #ifdef BLOCK
    varying float vSeed;
  #endif
  // rows of boxes: an arch with a lamp in it, a gilt rail under it. Too small to be seen they become their own mean, never a shimmer.
  vec4 boxes(vec2 uv, vec2 cell, float lit){ vec2 g = uv/cell, f = fract(g), id = floor(g), w = fwidth(uv)/cell; float k = clamp(1.25 - 1.7*max(w.x, w.y), 0.0, 1.0), kx = clamp(1.25 - 1.7*w.x, 0.0, 1.0), ky = clamp(1.25 - 1.7*w.y, 0.0, 1.0);
    float on = step(1.0 - lit, hash(id))*(0.55 + 0.9*hash(id + 7.0)); float wx = max(w.x, 0.02), wy = max(w.y, 0.02);
    float col = smoothstep(0.17 - wx, 0.17 + wx, f.x)*smoothstep(0.17 - wx, 0.17 + wx, 1.0 - f.x), row = smoothstep(0.26 - wy, 0.26 + wy, f.y)*smoothstep(0.14 - wy, 0.14 + wy, 1.0 - f.y);
    float district = 0.45 + 1.1*texture2D(uNoise, id*vec2(0.013, 0.05)).g; float hole = mix(0.40, mix(0.62, col, kx)*mix(0.60, row, ky), 1.0); float mean = lit*0.95; float glow = hole*mix(mean, on, k)*district;
    float rail = mix(0.16, smoothstep(0.20 + wy, 0.20 - wy, f.y), ky); return vec4(glow, hole, rail, k); }
  float joint(float x, float every, float wide){ float w = fwidth(x); float d = abs(fract(x/every + 0.5) - 0.5)*every; return aa(d - wide*0.5, w)*clamp(wide/max(w, 1e-4), 0.0, 1.0)*step(w, every*0.5); }
  void main(){
    vec3 N = normalize(vN), V = normalize(uEye - vP); if(dot(N, V) < 0.0) N = -N;
    float m = floor(vMat + 0.5); vec3 al = vec3(0.86,0.80,0.68), em = vec3(0.0); float metal = 0.0, gloss = 0.0, shut = 1.0; float grain = texture2D(uNoise, vL.xz*0.09 + vL.y*0.05).r - 0.5, fine = texture2D(uNoise, vUV*0.9).g - 0.5;
    float side = vL.z > 0.0 ? 1.0 : 0.0; float house = side > 0.5 ? uHouse.x : uHouse.y; vec3 lamp = vec3(1.0, 0.66, 0.30);
    if(m < 0.5){ // ivory: laid in great slabs
      float j = max(joint(vUV.x, 2.0, 0.05), joint(vUV.y, 1.0, 0.05)); al = vec3(0.87,0.79,0.66)*(1.0 + grain*0.16 + fine*0.10); al = mix(al, vec3(0.55,0.42,0.28), j*0.55); if(N.y > 0.9 && vL.y > 3.5 && vL.y < 3.75){ vec2 g = vec2(vUV.x, vUV.y)/0.24; vec2 f = abs(fract(g) - 0.5), w = fwidth(g); float dia = aa(f.x + f.y - 0.30, w.x + w.y), k = clamp(1.4 - max(w.x, w.y)*2.0, 0.0, 1.0); al = mix(al, vec3(0.20,0.10,0.11), dia*0.75*k + (1.0 - k)*0.13); em += al*lamp*(0.55 + 0.5*texture2D(uNoise, vL.xz*0.23).g)*house; }
      em += al*lamp*0.20*house; if(vOcc > 1.5) em += al*vec3(1.0,0.78,0.48)*1.5*house;
    } else if(m < 1.5){ al = vec3(0.98,0.69,0.30)*(1.0 + grain*0.12); metal = 1.0; em += al*lamp*0.35*house; gloss = 0.55; al *= 1.0 - 0.35*joint(vUV.x, 0.5, 0.05);
    } else if(m < 2.5){ // lacquer, and thin lines of gold drawn along it
      al = vec3(0.060,0.018,0.034)*(1.0 + grain*0.5); gloss = 1.0; float g = max(joint(vUV.y, 1.7, 0.045), joint(vUV.y + 0.14, 1.7, 0.02)); al = mix(al, vec3(0.95,0.66,0.28), g); metal = g; vec4 b = boxes(vUV + vec2(0.0, 0.4), vec2(0.34, 0.85), 0.30); em += lamp*b.x*0.55*house; 
    } else if(m < 3.5){ // a wall of boxes: a bay every seven metres, a gallery every nine, and a great order of arches over them
      vec4 b = boxes(vUV, vec2(0.070, 0.090), 0.80); vec2 w = fwidth(vUV); vec3 iv = vec3(0.88,0.79,0.65)*(1.0 + grain*0.18), velvet = vec3(0.32,0.045,0.060); al = mix(iv, velvet, b.y*0.80); al = mix(al, vec3(0.98,0.68,0.28), b.z*0.7); metal = b.z*0.7; gloss = 0.4*b.z;
      float pier = joint(vUV.x, 0.42, 0.075), belt = joint(vUV.y, 0.36, 0.05); float ord = max(pier, belt); al = mix(al, iv*1.08, ord); metal *= 1.0 - ord; em += lamp*b.x*2.9*house*(1.0 - ord); em += vec3(1.0,0.5,0.22)*0.04*house; em += lamp*belt*0.35*house;
    } else if(m < 4.5){ // the floor of the avenue: black lacquer like water, inlaid
      al = vec3(0.045,0.022,0.050); gloss = 0.9; float g = max(joint(vL.z, 1.4, 0.07), joint(vL.x + abs(vL.z)*0.6, 3.0, 0.06)); al = mix(al, vec3(0.95,0.66,0.28), g*0.8); metal = g*0.8; em += lamp*0.02*house;
    } else if(m < 5.5){ // the water of the harbour, with the lamps of the quays drawn out in it
      float rp = soft(vL.xz*vec2(9.0, 3.0) + uT*0.25) - 0.5; al = vec3(0.020,0.045,0.085); gloss = 1.0; N = normalize(N + vec3(rp*0.05, 0.0, (soft(vL.xz*7.0 - uT*0.2) - 0.5)*0.05)); float rim = smoothstep(2.6, 5.2, length(vL.xz - vec2(-25.0, 0.0))); em += lamp*0.42*rim*rim*(0.5 + 1.0*soft(vec2(atan(vL.z, vL.x + 25.0)*26.0, 3.0)))*house;
    } else if(m < 7.5){ al = vec3(0.98,0.69,0.30); metal = 1.0; gloss = 0.6; em += lamp*1.2*house;
      #if !defined(PIPE) && !defined(GUN)
        if(m < 6.5){ em = vec3(1.0,0.80,0.50)*8.0; metal = 0.0; }
      #endif
    } else if(m < 8.5){ // houses: floors of 3.6 metres, a window every 4
      float sd = 0.5;
      #ifdef BLOCK
        sd = vSeed;
      #endif
      al = mix(vec3(0.90,0.82,0.68), vec3(0.84,0.72,0.62), sd)*(0.92 + 0.16*hash(vec2(sd, 3.0))); vec2 g = vUV/vec2(0.040, 0.036), w = fwidth(g), f = fract(g); float k = clamp(1.3 - 1.4*max(w.x, w.y), 0.0, 1.0); float hole = smoothstep(0.24, 0.24 + max(w.x, 0.05), f.x)*smoothstep(0.24, 0.24 + max(w.x, 0.05), 1.0 - f.x)*smoothstep(0.2, 0.2 + max(w.y, 0.05), f.y); float some = 0.12 + 0.55*hash(vec2(sd, floor(vUV.x/0.2))); float on = step(1.0 - some, hash(floor(g) + sd*91.0)); al = mix(al, vec3(0.13,0.14,0.25), mix(0.30, hole, k)*0.8); al *= 0.86 + 0.26*hash(vec2(floor(vUV.x/0.16), sd)); em += vec3(1.0,0.68,0.32)*mix(some*0.80, hole*on*2.0, k)*house; 
      #ifdef LINER
        em *= 0.45; al = mix(al, vec3(0.93,0.90,0.86), 0.6);
      #else
        em += al*lamp*2.2*exp(-vUV.y*16.0)*house;
      #endif
    } else if(m < 9.5){ al = vec3(0.27,0.30,0.42)*(0.72 + 0.6*hash(vec2(floor(vUV.x/0.16), 5.0))); gloss = 0.25; vec2 dg = vec2(vUV.x/0.055, 0.0), dw = fwidth(dg); float dk = clamp(1.3 - 1.4*dw.x, 0.0, 1.0); em += vec3(1.0,0.60,0.30)*0.16*house; em += vec3(1.0,0.68,0.32)*step(0.72, hash(floor(dg) + 3.0))*step(0.3, fract(dg.x))*step(fract(dg.x), 0.7)*dk*0.35*house;
      #ifdef BLOCK
        float hue = fract(vSeed*17.0); al = mix(al, vec3(0.62,0.33,0.25), step(0.34, hue)); al = mix(al, vec3(0.74,0.63,0.50), step(0.68, hue)); al = mix(al, vec3(0.26,0.47,0.42), step(0.88, hue)); al *= 0.75 + 0.55*fract(vSeed*5.0);
      #endif
    } else if(m > 10.5){ // stalls: red velvet in curved rows
      float aisle = max(joint(vUV.x, 0.30, 0.020), joint(vUV.y, 0.36, 0.022)); vec2 sw = fwidth(vUV)/0.012; float sk = clamp(1.3 - max(sw.x, sw.y), 0.0, 1.0); al = vec3(0.40,0.050,0.075)*(1.0 + fine*0.35)*mix(1.0, 0.6 + 0.9*hash(floor(vUV/0.012)), sk); em += al*lamp*1.6*house + lamp*aisle*0.55*house; // seats a metre wide: dust
    } else { // streets, squares and gardens
      #ifdef TREE
        al = mix(vec3(0.10,0.19,0.12), vec3(0.24,0.25,0.11), hash(floor(vL.xz*3.0))); em += al*lamp*1.3*house;
      #else
        float gr = smoothstep(0.50, 0.66, soft(vL.xz*0.8)); al = mix(vec3(0.20,0.18,0.22), vec3(0.11,0.20,0.10), gr*0.85)*(1.0 + fine*0.25); float quarter = 0.35 + 1.5*smoothstep(0.35, 0.75, soft(vL.xz*0.22)); em += lamp*0.80*quarter*house*(0.45 + 0.7*soft(vL.xz*3.1))*(1.0 - gr*0.70);
      #endif
    }
    #ifdef PIPE
      float H = vPipe.y, r = vPipe.z, y = vPipe.x, y0 = 0.205*H, gold = step(0.80, vTone); float px = vPipe.w/r; // px: across the mouth, which looks to both sides of her
      al = mix(vec3(0.88,0.84,0.79), vec3(1.0,0.73,0.37), gold)*(0.88 + 0.24*fract(vTone*5.0) + grain*0.10); metal = mix(0.72, 1.0, gold); gloss = 0.62; em = vec3(0.0);
      vec2 pc = vec2(vUV.x/0.21, y/0.12), pw = fwidth(pc); pc.x += 0.5*mod(floor(pc.y), 2.0); float pk = clamp(1.4 - max(pw.x, pw.y)*1.5, 0.0, 1.0); al *= mix(1.0, 0.84 + 0.30*hash(floor(pc)), pk)*(0.90 + 0.20*hash(floor(vec2(vUV.x/0.62, y/0.72)) + vTone*9.0)); float seam = joint(y, 0.72, 0.03); al *= (1.0 - 0.25*seam)*(1.0 - 0.30*joint(y, 0.18, 0.035)); em += lamp*0.10*joint(y + 0.09, 0.36, 0.03)*step(0.4, hash(vec2(floor(y/0.36), vTone*50.0)))*house; float ew = fwidth(y) + fwidth(px)*r;
      float in0 = aa(abs(px) - 0.70, fwidth(px)), up = y0 + 0.75*r, lo = y0 - 0.55*r; // a flat slit across it, a broad plate over and under: never an arch
      float slot = in0*aa(abs(y - y0 - 0.16*r) - 0.16*r, ew), lip = in0*aa(max(y - up, lo - y), ew), ears = aa(abs(abs(px) - 0.74) - 0.045, fwidth(px))*aa(max(y - up - 0.2*r, lo - y), ew);
      al = mix(al, vec3(1.0,0.70,0.30), max(lip*0.8*(1.0 - gold), ears)); al = mix(al, vec3(0.86,0.83,0.80), lip*gold); metal = mix(metal, 1.0, lip);
      al = mix(al, vec3(0.03,0.012,0.02), slot); metal *= 1.0 - slot; em += lamp*slot*2.6*house;
      vec4 b = boxes(vUV, vec2(0.060, 0.055), 0.62); float foot = smoothstep(lo - 0.05, lo - 0.25, y)*(1.0 - 0.0); em += lamp*b.x*foot*1.25*house; al = mix(al, al*0.45, b.y*foot*0.7); // the foot is a tower: floors, windows, a door
      // galleries of the wind keepers: two floors of windows round it and a balcony under them, every sixty to a hundred metres
      float be = 0.80 + 1.5*fract(vTone*7.0)*fract(vTone*7.0), by = mod(y + vTone*1.7, be), on2 = smoothstep(up, up + 0.3, y)*smoothstep(H*0.985, H*0.955, y), bw = fwidth(y); float gal = on2*aa(abs(by - 0.045) - 0.045, bw)*clamp(0.09/bw, 0.0, 1.0), bal = on2*aa(abs(by - 0.006) - 0.010, bw)*clamp(0.02/bw, 0.0, 1.0);
      vec4 g2 = boxes(vec2(vUV.x, by), vec2(0.050, 0.045), 0.66); al = mix(al, al*0.35, gal); metal *= 1.0 - gal*0.7; em += lamp*g2.x*gal*1.9*house*mix(0.45, 1.0, clamp(0.09/bw, 0.0, 1.0)); al = mix(al, vec3(1.0,0.74,0.38), bal*0.8);
      // a stair winds up it, a lamp at every landing
      float turn1 = atan(px, sqrt(max(0.0, 1.0 - px*px))), coil = y/(2.6*r) + turn1/3.14159 + vTone*4.0, cw = fwidth(coil); float stair = step(0.35, fract(vTone*13.0))*on2*aa(abs(fract(coil) - 0.5)*2.6*r - 0.018, cw*2.6*r)*clamp(0.036/max(cw*2.6*r, 1e-4), 0.0, 1.0); al = mix(al, al*0.5, stair*0.6); em += lamp*stair*1.5*house*mix(0.5, step(0.45, fract(vUV.x/0.11)), clamp(1.4 - fwidth(vUV.x)/0.11*1.6, 0.0, 1.0));
      // the door at its foot
      em += vec3(1.0,0.78,0.46)*3.0*aa(abs(px*r) - 0.05, fwidth(px)*r)*aa(y - 0.16, bw)*house;
      em += al*lamp*(1.7*exp(-y/(0.10*H)) + 0.42*exp(-(y - lo)*(y - lo)/(0.03*H*H)) + 0.55*exp(-(H - y)/(0.05*H)))*house*(0.65 + 0.35*abs(px));
      shut = 1.0 - 0.72*smoothstep(0.55, 1.0, abs(px)); // its neighbours stand against it
      if(m > 6.5){ al = vec3(0.05,0.02,0.03); em = lamp*0.22*house; metal = 0.0; } else if(m > 0.5 && m < 1.5){ al = vec3(1.0,0.72,0.34); metal = 1.0; em *= 0.3; }
    #endif
    #ifdef GUN
      al = vec3(1.0,0.70,0.31)*(1.0 + grain*0.1); metal = 1.0; gloss = 0.75; float t = vL.z > 0.0 ? uGuns.x : uGuns.y, age = t - vHot*${ROLL.toFixed(2)}; float op = vL.z > 0.0 ? uOpen.x : uOpen.y, warm = smoothstep(0.6, 2.4, op - vHot*2.0)*(1.0 - smoothstep(0.0, 6.0, age));
      float walk = smoothstep(0.93, 0.985, N.y)*step(vMat, 6.5); em += lamp*walk*1.3*house*mix(0.35, step(0.5, fract(vUV.y*90.0)), clamp(1.3 - fwidth(vUV.y*90.0)*1.4, 0.0, 1.0)); // a walk along the top of it, with lamps
      if(vMat > 6.5){ al = vec3(0.09,0.02,0.03); metal = 0.0; em += vec3(1.0,0.50,0.18)*(0.10*house + warm*0.9); } if(age > 0.0) em += (vMat > 6.5 ? vec3(1.0,0.62,0.26)*9.0 : vec3(1.0,0.45,0.15)*0.7)*exp(-age*1.1);
    #endif
    float ao = min(vOcc, 1.0)*shut; float sun = shadowAt(vP + N*0.05, 1.4)*moons(vP.xz); vec3 S = vec3(1.0,0.70,0.42)*4.0*sun;
    float nl = max(dot(N, uSun), 0.0); vec3 skyL = vec3(0.120,0.165,0.335), iceL = vec3(0.095,0.095,0.185); vec3 amb = mix(iceL, skyL, N.y*0.5+0.5)*ao*0.95 + vec3(0.90,0.66,0.55)*0.52*max(dot(N, normalize(vec3(0.72, 0.42, 0.46))), 0.0)*ao*(1.0 - metal); /* and the lit edge of the world, ahead to starboard */ vec3 ql = (uShipInv*vec4(vP, 1.0)).xyz;
    float fl = full(ql, 9.0); vec3 F = vec3(1.0,0.64,0.30)*fl*7.5; vec3 nl2 = normalize(mat3(uShipInv)*N); float ff = clamp(0.35 + 0.65*nl2.z*sign(ql.z), 0.0, 1.0);
    vec3 dif = al*(1.0 - metal)*(S*nl + amb + F*ff); vec3 R = reflect(-V, N); vec3 envc = air(vec3(R.x, abs(R.y), R.z)); vec2 rh = normalize(R.xz + 1e-5); float toS = max(dot(rh, normalize(uSun.xz)), 0.0), toW = max(dot(rh, normalize(vec2(${WX.toFixed(1)}, ${WZ.toFixed(1)}) - vP.xz)), 0.0);
    vec3 under = mix(vec3(0.10,0.15,0.36), vec3(0.36,0.42,0.74), smoothstep(-0.2, 0.9, toS)) + vec3(1.35,0.84,0.50)*pow(toS, 12.0)*(0.5 + sun*1.2) + vec3(1.0,0.74,0.62)*pow(toW, 40.0)*1.3; // polished metal shows the ice, the low sun and the lit edge of the world as upright streaks
    envc = mix(under, envc, smoothstep(-0.25, 0.15, R.y))*mix(0.25, 1.0, ao); envc = mix(envc, vec3(dot(envc, vec3(0.30,0.45,0.25)))*vec3(1.08,1.0,0.90)*1.2, metal*0.45); envc += lamp*0.22*house*(1.0 - smoothstep(0.0, 0.5, R.y));
    float fr = pow(1.0 - max(dot(N, V), 0.0), 5.0); float rs = pow(max(dot(R, uSun), 0.0), mix(14.0, 130.0, gloss)); vec3 spec = mix(vec3(0.04 + 0.5*fr), al, metal)*(envc*mix(0.35, 1.0, max(metal, gloss)) + S*rs*mix(0.7, 3.2, gloss) + F*0.30); spec = min(spec, vec3(2.2)); spec += al*metal*S*nl*0.42;
    vec3 c = dif + spec*max(gloss, metal*0.8) + em*mix(1.0, 0.75, ao);
    c = haze(min(c, vec3(9.0)), vP); gl_FragColor = vec4(c, 1.0);
  }`
export const bodyMat = (kind) => new T.ShaderMaterial({ uniforms: U, defines: kind === 'LINER' ? { BLOCK: 1, LINER: 1 } : kind ? { [kind]: 1 } : {}, vertexShader: BODY_V, fragmentShader: BODY_F, side: T.DoubleSide })
export const shadeMat = (kind) => new T.ShaderMaterial({ uniforms: U, defines: { ...(kind ? { [kind]: 1 } : {}) }, vertexShader: BODY_V, fragmentShader: 'void main(){ gl_FragColor = vec4(1.0); }', side: T.DoubleSide, colorWrite: false })

// ---------------------------------------------------------------- the ring: a floor of ice, a few hundred metres deep, in bands around a world
export const WORLD = new T.Vector3(WX, 0, WZ) // the middle of the world she sails round
const RING_F = /* glsl */`
  varying vec3 vP; ${COMMON}${SHADOW}${LONG}
  vec2 own(vec2 p, vec4 g){ vec2 d = p - g.xy; return vec2(d.x*g.z + d.y*g.w, -d.x*g.w + d.y*g.z); }
  float outline(vec2 q){ float x = clamp(q.x, -79.9, 79.9), h = halfw(x), e = halfw(clamp(x + 0.5, -80.0, 80.0)) - halfw(clamp(x - 0.5, -80.0, 80.0)); float s = (abs(q.y) - h)/sqrt(1.0 + e*e); return max(s, abs(q.x) - 80.0); }
  void main(){
    vec3 d = vP - uEye; float l = length(d); d /= l; vec2 p = vP.xz; vec2 c = p - vec2(${WORLD.x.toFixed(1)}, ${WORLD.z.toFixed(1)}); float r = length(c), fr = max(fwidth(r), 1e-4);
    // bands of every width; each stops being drawn when it is thinner than a point of the screen
    #define BAND(L, ch) mix(0.5, texture2D(uBands, vec2(r/(L), 0.5)).ch, clamp(1.5 - fr*260.0/(L), 0.0, 1.0))
    float b1 = BAND(5200.0, r), b2 = BAND(900.0, g), b3 = BAND(170.0, b); float band = b1*0.42 + b2*0.38 + b3*0.20;
    float b4 = BAND(31.0, r) - 0.5, b5 = BAND(9.0, g) - 0.5; band += (b4*0.34 + b5*0.22)*(0.4 + b2);
    float dens = smoothstep(0.24, 0.72, band); dens = mix(0.22, 1.0, dens);
    float g1 = texture2D(uNoise, p*0.031).r, g2 = texture2D(uNoise, p*0.13 + 0.3).g, g3 = texture2D(uNoise, p*0.47).b; float near = exp(-l*0.004); float big = softs(vec2(r/9.0, (atan(c.y, c.x))*r/34.0)) - 0.5, big2 = softs(p/42.0 + 9.0) - 0.5; float clump = (g1 - 0.5)*0.22 + (g2 - 0.5)*0.34 + (g3 - 0.5)*0.42 + big*1.15*clamp(1.5 - fr*0.5, 0.0, 1.0) + big2*0.55; dens *= 1.0 + clump*(0.35 + 0.65*near);
    float floe = 0.0; { float cs = 0.95, lod = clamp(1.6 - max(fwidth(p.x), fwidth(p.y))/cs*3.2, 0.0, 1.0); if(lod > 0.01){ vec2 u = p/cs + (vec2(softs(p*0.33), softs(p*0.33 + 50.0)) - 0.5)*3.4, i0 = floor(u), f0 = fract(u); float d1 = 9.0, d2 = 9.0, id = 0.0; for(int y = -1; y <= 1; y++) for(int x = -1; x <= 1; x++){ vec2 o = vec2(float(x), float(y)), c1 = i0 + o; vec2 h2 = vec2(hash(c1), hash(c1 + 19.7)); float dd = length(o + h2 - f0); if(dd < d1){ d2 = d1; d1 = dd; id = h2.x; } else if(dd < d2) d2 = dd; } float gap = d2 - d1, w1 = fwidth(u.x) + fwidth(u.y); float open = smoothstep(0.42, 0.66, soft(p*0.16 + 7.0)); floe = ((id - 0.5)*0.20 - (0.05 + 0.12*open)*smoothstep(0.05 + 0.06*open + w1, 0.0, gap))*lod; } }
    dens *= 1.0 + floe;
    // what she and others have done to it
    vec2 m = (p - uMapAt.xy)/uMapAt.z + 0.5; vec4 done = vec4(1.0, 0.0, 0.0, 0.0); float in1 = step(0.004, m.x)*step(m.x, 0.996)*step(0.004, m.y)*step(m.y, 0.996); if(in1 > 0.5) done = texture2D(uMap, m); float left = clamp(done.r + (done.r < 0.98 ? clump*0.5*smoothstep(0.0, 0.3, done.r) : 0.0), 0.0, 1.0); dens *= left; float heap = done.g;
    vec3 q = (uShipInv*vec4(vP, 1.0)).xyz; float off = max(abs(q.z) - halfw(clamp(q.x, -80.0, 80.0)), abs(q.x) - 80.0);
    // sound lies in it as ripples: her engines close about her, a full side far out
    float hum = sin(off*2.1 - uT*3.2)*exp(-max(off, 0.0)*0.11)*uHum; float t = q.z > 0.0 ? uGuns.x : uGuns.y, ring = 0.0;
    if(t > 0.0 && t < 14.0){ float s = 0.0; for(int i = 0; i < 5; i++){ float x = ${BOWGUN.toFixed(1)} - float(i)*${((BOWGUN - STERNGUN) / 4).toFixed(2)}, a = t - ${(ROLL / 4).toFixed(3)}*float(i), D = length(vec2(q.x - x, abs(q.z) - 12.0)); s += sin(D*(0.52 + 0.07*float(i)) - uT*2.2)*smoothstep(0.0, 1.0, a*34.0 - D)*exp(-D*0.010); } ring = s*exp(-t*0.24)*0.42; }
    float wave = hum + ring; dens *= 1.0 + wave*0.55;
    float shade = longShadow(vP, 2.0 + 0.24*clamp(off, 0.0, 95.0)), sun = shade*moons(p); float toward = pow(max(dot(d, normalize(vec3(uSun.x, 0.0, uSun.z))), 0.0), 3.0);
    vec3 ice = mix(vec3(0.40,0.52,0.84), vec3(0.84,0.82,0.92), band); vec3 S = vec3(1.0,0.72,0.50)*(0.42 + 1.25*toward)*sun; vec3 col = ice*(S*(0.34 + 0.60*clamp(dens, 0.0, 1.3)) + vec3(0.055,0.115,0.350)*(0.55 + 0.6*b2)); // the hour is deep: the ice keeps its light for where the sun lies
    col += ice*heap*(S*1.1 + vec3(0.08,0.12,0.28)); col *= 1.0 + wave*0.55; col *= 1.0 + floe*0.42;
    { vec2 n1 = (fract(p/20.0 + 0.5) - 0.5)*20.0; col += vec3(0.75,0.90,1.0)*(0.55*exp(-dot(n1, n1)*0.9) + 0.07*exp(-dot(n1, n1)*0.07))*smoothstep(0.5, 0.9, left)*smoothstep(2.0, 5.0, off)*exp(-l*0.004); }
    float gl = texture2D(uNoise, p*1.9).a*texture2D(uNoise, p*2.3 + 0.4).r; col += vec3(1.0,0.86,0.66)*smoothstep(0.62, 0.80, gl)*sun*2.4*exp(-l*0.012);
    // her lamps on the ice beside her, and the light of a full side
    float house = q.z > 0.0 ? uHouse.x : uHouse.y; col += ice*vec3(1.0,0.60,0.27)*exp(-max(off, 0.0)*0.20)*0.85*house*step(-1.0, off); vec2 lq = q.xz - vec2(80.0, 0.0); col += ice*vec3(1.0,0.72,0.40)*2.0/(1.0 + dot(lq, lq)*0.016)*(1.0 + 0.5*clump); { float ang = atan(lq.y, lq.x) - uT*0.21, b1 = cos(ang), len = length(lq); float beam = exp(-(1.0 - b1)*900.0*(0.35 + len*0.004)) + 0.25*exp(-(1.0 - b1)*90.0); col += ice*vec3(1.0,0.80,0.52)*beam*1.7*smoothstep(4.0, 26.0, len)*exp(-len*0.0065)*(1.0 + clump); } float fl = full(q, 15.0); col += ice*vec3(1.0,0.60,0.28)*fl*8.0;
    float tau = 2.6*dens + heap*1.5; float a = 1.0 - exp(-tau/max(0.10, -d.y)*0.62);
    // faint light where she is going, only when it is asked for
    float gx = 0.0; if(uGrid > 0.001){ vec2 cell = abs(fract(p/20.0) - 0.5)*20.0; vec2 w = fwidth(p); float dd = max(aa(10.0 - cell.x - 0.10, w.x*1.3), aa(10.0 - cell.y - 0.10, w.y*1.3)); gx = dd*uGrid*exp(-l*0.0022); col += vec3(0.62,0.80,1.0)*gx*0.42; a = max(a, gx*0.55); }
    for(int i = 0; i < 2; i++){ float k = i == 0 ? uGhostK.x : uGhostK.y; if(k > 0.002){ vec2 g = own(p, uGhost[i]); float o = outline(g), w = max(fwidth(o), 0.02), fore = smoothstep(-10.0, 74.0, g.x); float line = aa(abs(o) - 0.20 - 0.25*fore, w*1.4) + 0.26*exp(-abs(o)*0.35)*step(0.0, -o); vec2 bw = g - vec2(80.0, 0.0); float beam = aa(abs(g.y) - 0.10, w*1.3)*smoothstep(80.0, 82.0, g.x)*smoothstep(104.0, 82.0, g.x); float at = exp(-dot(bw, bw)*0.05)*1.2 + beam; vec3 gc = i == 0 ? vec3(1.0,0.80,0.44) : vec3(0.78,0.88,1.0); float v = (line*(0.10 + 1.15*fore) + at)*k; col += gc*v*1.5; a = max(a, min(1.0, v)); } }
    if(uAimK.x > 0.002){ vec2 g = own(p, uAim); float z = g.y*uAimK.y, e = max(max(z - 118.0, 15.0 - z), max(-67.0 - g.x, g.x - 61.0)), w = max(fwidth(e), 0.02); float rows = aa(abs(fract(g.x/6.1) - 0.5)*6.1 - 0.07, fwidth(g.x)*1.4)*step(e, 0.0)*(1.0 - 0.7*z/118.0); float v = (aa(abs(e) - 0.22, w*1.4) + 0.12*step(e, 0.0) + 0.55*rows)*uAimK.x; col += vec3(1.0,0.72,0.36)*v; a = max(a, min(1.0, v)); }
    col = haze(col, vP); float lim = 1.0 - exp(-pow(l/216.0, 1.9)); a = max(a, lim*0.98); gl_FragColor = vec4(col, a);
  }`
export function ring() {
  const g = new T.PlaneGeometry(2, 2, 1, 1).rotateX(-Math.PI / 2), m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix*vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }', fragmentShader: RING_F }))
  m.scale.setScalar(9000); m.frustumCulled = false; m.renderOrder = 10; return m
}

// ---------------------------------------------------------------- the sky: the hour itself, a world rising out of its own ring, and what lies under the ice
export function dome() {
  const m = new T.Mesh(new T.SphereGeometry(100, 32, 20), new T.ShaderMaterial({ uniforms: U, side: T.BackSide, depthWrite: false, depthTest: false, vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix*viewMatrix*vec4(position + cameraPosition, 1.0); gl_Position = p.xyww; }', fragmentShader: /* glsl */`varying vec3 vD; ${COMMON}
    float stars(vec3 d, float n){ vec3 a = abs(d); vec2 q = a.x > a.y && a.x > a.z ? d.yz/a.x : a.y > a.z ? d.xz/a.y : d.xy/a.z; q *= n; vec2 i = floor(q), f = fract(q) - 0.5; float h = hash(i); vec2 o = vec2(hash(i + 3.1), hash(i + 9.7)) - 0.5; return smoothstep(0.10, 0.0, length(f - o*0.7))*step(0.86, h)*(h - 0.84)*6.0; }
    void main(){
      vec3 d = normalize(vD); vec3 c = air(d);
      vec3 W = normalize(vec3(0.905, -0.72, 0.425)); float R = 0.655, ca = dot(d, W), sa = sqrt(max(0.0, 1.0 - ca*ca)), e = sa/R;
      float up = smoothstep(0.02, 0.3, d.y); c += vec3(0.8,0.88,1.0)*(stars(d, 90.0) + 0.6*stars(d, 210.0))*(0.08 + 0.6*up);
      if(ca > 0.0){ // the world: night on it, and day along its edge
        float edge = 1.0 - e; float w = fwidth(e)*1.2; if(e < 1.0 + w){ vec3 N = normalize(d*sqrt(max(0.0, 1.0 - e*e))*-R + (d - W*ca)); float lit = dot(N, uSun); float lat = N.y*3.4; float bnd = texture2D(uBands, vec2(lat*0.10 + texture2D(uNoise, vec2(N.x*0.3, lat*0.02)).r*0.004, 0.5)).r; vec3 g = mix(vec3(0.13,0.21,0.52), vec3(0.34,0.45,0.80), bnd); vec3 day = mix(vec3(0.95,0.70,0.58), vec3(1.0,0.90,0.78), bnd); vec3 s = g*0.62 + day*smoothstep(-0.12, 0.65, lit)*0.95; s += vec3(1.0,0.62,0.44)*pow(1.0 - max(0.0, sqrt(max(0.0, 1.0 - e*e))), 5.0)*smoothstep(-0.35, 0.5, lit)*1.5; s = mix(s, air(d), 0.22 + 0.78*exp(-max(d.y, 0.0)*15.0)); c = mix(s, c, smoothstep(1.0 - w, 1.0 + w, e)); }
        c += vec3(1.0,0.74,0.60)*exp(-max(0.0, e - 1.0)*26.0)*step(1.0, e)*0.55*smoothstep(-0.4, 0.6, dot(normalize(d - W*ca), uSun))*(1.0 - exp(-max(d.y, 0.0)*24.0));
      }
      c += vec3(1.0,0.86,0.62)*(smoothstep(0.9994, 0.9998, dot(d, uSun))*14.0 + pow(max(dot(d, uSun), 0.0), 900.0)*2.0);
      if(d.y < 0.0){ vec3 deep = mix(vec3(0.050,0.095,0.27), vec3(0.018,0.034,0.125), smoothstep(0.0, 0.6, -d.y)); deep += vec3(0.7,0.8,1.0)*(stars(d, 80.0)*0.5 + stars(d, 190.0)*0.35); c = mix(c, deep, smoothstep(0.05, 0.30, -d.y)); }
      gl_FragColor = vec4(c, 1.0);
    }` }))
  m.frustumCulled = false; m.renderOrder = -10; return m
}

// ---------------------------------------------------------------- her shadow: one map, laid along her, so its points never swim on her
export function makeShadow(size = 4096) {
  const rt = new T.WebGLRenderTarget(size, size / 4, { depthTexture: new T.DepthTexture(size, size / 4, T.UnsignedIntType) }), cam = new T.OrthographicCamera(-90, 90, 24, -24, 1, 400), bias = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
  rt.depthTexture.compareFunction = T.LessEqualCompare; rt.depthTexture.minFilter = rt.depthTexture.magFilter = T.LinearFilter; U.uShadow.value = rt.depthTexture
  return {
    draw(R, scene, pose) {
      const f = new T.Vector3(Math.cos(pose.h), 0, Math.sin(pose.h)), at = new T.Vector3(pose.x, 2, pose.z), x = f.clone().addScaledVector(SUN, -f.dot(SUN)).normalize(), y = SUN.clone().cross(x).normalize()
      // how much of her is seen from the sun, across: her beam and her height
      const s = new T.Vector3(-f.z, 0, f.x), reach = 17 * Math.abs(s.dot(y)) + 22 * Math.abs(y.y) + 3, up = y.y < 0 ? y.negate() : y, right = new T.Vector3().crossVectors(up, SUN)
      cam.left = -88; cam.right = 88; cam.bottom = -reach * 0.72; cam.top = reach * 1.05; cam.updateProjectionMatrix()
      cam.matrixAutoUpdate = false; cam.matrix.makeBasis(right, up, SUN).setPosition(at.addScaledVector(SUN, 200)); cam.matrixWorld.copy(cam.matrix); cam.matrixWorldInverse.copy(cam.matrixWorld).invert()
      U.uShadowM.value.copy(bias).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse)
      R.setRenderTarget(rt); R.clear(); R.render(scene, cam)
    },
  }
}

// ---------------------------------------------------------------- the last step: glow of lamps and guns, and a curve that keeps the gold gold
const FS = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }'
export function makeFinish(R, { samples = 4, levels = 6 } = {}) {
  const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); tri.setAttribute('uv', new T.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2))
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), mesh = new T.Mesh(tri), sc = new T.Scene(); mesh.frustumCulled = false; sc.add(mesh)
  const mat = (f, u, o = {}) => new T.ShaderMaterial({ uniforms: u, vertexShader: FS, fragmentShader: `varying vec2 v; ${f}`, depthTest: false, depthWrite: false, ...o })
  const down = mat('uniform sampler2D t; uniform vec2 px; uniform float first; vec3 q(vec2 o){ vec3 c = min(texture2D(t, v+o*px).rgb, vec3(14.0)); if(first>0.5){ float m = max(c.r, max(c.g, c.b)); c *= smoothstep(0.95, 2.4, m); } return c; } void main(){ vec3 c = q(vec2(0.0))*0.25 + (q(vec2(-1.0,-1.0))+q(vec2(1.0,-1.0))+q(vec2(-1.0,1.0))+q(vec2(1.0,1.0)))*0.1875; gl_FragColor = vec4(c, 1.0); }', { t: { value: null }, px: { value: new T.Vector2() }, first: { value: 0 } })
  const up = mat('uniform sampler2D t; uniform vec2 px; uniform float k; void main(){ vec3 c = texture2D(t, v).rgb*4.0; c += (texture2D(t, v+vec2(px.x,0.0)).rgb+texture2D(t, v-vec2(px.x,0.0)).rgb+texture2D(t, v+vec2(0.0,px.y)).rgb+texture2D(t, v-vec2(0.0,px.y)).rgb)*2.0; c += texture2D(t, v+px).rgb+texture2D(t, v-px).rgb+texture2D(t, v+vec2(px.x,-px.y)).rgb+texture2D(t, v+vec2(-px.x,px.y)).rgb; gl_FragColor = vec4(c/16.0*k, 1.0); }', { t: { value: null }, px: { value: new T.Vector2() }, k: { value: 1 } }, { blending: T.AdditiveBlending, transparent: true })
  const last = mat(`uniform sampler2D t, b; uniform float expo;
    void main(){ vec3 c = (texture2D(t, v).rgb + texture2D(b, v).rgb*0.50)*expo; float m = max(c.r, max(c.g, c.b)); float n = m < 0.6 ? m : 1.0 - 0.4*exp(-(m - 0.6)/0.4*0.92); c *= n/max(m, 1e-4); c = mix(c, vec3(n), smoothstep(1.4, 9.0, m)*0.75); c = mix(c*12.92, 1.055*pow(max(c, 1e-5), vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); c = mix(c, c*c*(3.0 - 2.0*c), 0.42); c = mix(vec3(dot(c, vec3(0.3,0.5,0.2))), c, 1.10); vec2 q = v - 0.5; c *= 1.0 - dot(q, q)*0.34; c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453) - 0.5)/255.0; gl_FragColor = vec4(c, 1.0); }`, { t: { value: null }, b: { value: null }, expo: { value: 1 } })
  let main, mips = []
  const pass = (m, to, clear = true) => { mesh.material = m; const a = R.autoClear; R.autoClear = clear; R.setRenderTarget(to); R.render(sc, cam); R.autoClear = a }
  return {
    pass, mat, expo: last.uniforms.expo,
    size(w, h) { main?.dispose(); mips.forEach((m) => m.dispose()); main = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples }); mips = []; for (let i = 0, a = w, b = h; i < levels; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); mips.push(new T.WebGLRenderTarget(a, b, { type: T.HalfFloatType, depthBuffer: false })) } },
    draw(scene, camera) {
      R.setRenderTarget(main); R.clear(); R.render(scene, camera); this.info = { tris: R.info.render.triangles, calls: R.info.render.calls }
      let src = main.texture, w = main.width, h = main.height
      mips.forEach((m, i) => { down.uniforms.t.value = src; down.uniforms.px.value.set(1 / w, 1 / h); down.uniforms.first.value = i ? 0 : 1; pass(down, m); src = m.texture; w = m.width; h = m.height })
      for (let i = mips.length - 1; i > 0; i--) { up.uniforms.t.value = mips[i].texture; up.uniforms.px.value.set(1 / mips[i].width, 1 / mips[i].height); up.uniforms.k.value = 0.8; pass(up, mips[i - 1], false) }
      last.uniforms.t.value = main.texture; last.uniforms.b.value = mips[0].texture; pass(last, null)
    },
  }
}

// ---------------------------------------------------------------- what has been done to the ice: her wake, the rows she has emptied. It heals, slowly.
export function makeMap(finish, size = 1024) {
  const o = { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }; let a = new T.WebGLRenderTarget(size, size, o), b = new T.WebGLRenderTarget(size, size, o), fresh = true; const EXT = U.uMapAt.value.z, at = { x: 0, z: 0 }
  const m = finish.mat(/* glsl */`uniform sampler2D was; uniform vec2 move, at; uniform float dt, fresh, speed; uniform vec4 foe; ${COMMON}
    void main(){ vec2 s = v + move; vec4 c = vec4(1.0, 0.0, 0.0, 0.0); if(fresh < 0.5 && s.x > 0.0 && s.x < 1.0 && s.y > 0.0 && s.y < 1.0) c = texture2D(was, s);
      vec2 p = at + (v - 0.5)*uMapAt.z; c.r += (1.0 - c.r)*dt*0.0035; c.g *= exp(-dt*0.05); vec3 q = (uShipInv*vec4(p.x, 0.0, p.y, 1.0)).xyz; float n = softs(p/7.0) - 0.5, n2 = soft(p/1.7) - 0.5;
      float off = max(abs(q.z) - halfw(clamp(q.x, -80.0, 80.0)), abs(q.x) - 80.0); float in0 = smoothstep(0.6, -1.2, off + n*1.2); c.r = min(c.r, 1.0 - in0*0.93); c.g = max(c.g, exp(-abs(off - 0.7 + n2)*0.9)*(0.22 + 0.9*speed)*smoothstep(-90.0, 60.0, q.x));
      for(int k = 0; k < 2; k++){ float t = k == 0 ? uGuns.x : uGuns.y, sg = k == 0 ? 1.0 : -1.0; if(t > 0.0 && t < 12.0){ vec3 q = ((k == 0 ? uRowInv[0] : uRowInv[1])*vec4(p.x, 0.0, p.y, 1.0)).xyz; float x = clamp(q.x, ${STERNGUN.toFixed(1)}, ${BOWGUN.toFixed(1)}), age = t - ${ROLL.toFixed(2)}*(${BOWGUN.toFixed(1)} - x)/${(BOWGUN - STERNGUN).toFixed(1)}; if(age > 0.0){ float z = q.z*sg; float far = 118.0*(1.0 - exp(-age*3.2)); float edge = max(max(z - far, ${STERNGUN.toFixed(1)} - 3.0 - q.x), q.x - ${BOWGUN.toFixed(1)} - 3.0) + (n*9.0 + n2*2.0)*(0.35 + z*0.012); float gone = smoothstep(1.8, -1.8, edge)*step(0.0, z); c.r = min(c.r, 1.0 - gone*0.97); c.g = max(c.g*(1.0 - gone*0.9), exp(-abs(edge - 1.6)*0.42)*step(0.0, z)*step(-0.5, edge)*1.3*exp(-age*0.12)); } } }
      if(foe.w > 0.0){ float dd = length(p - foe.xy) - foe.z; c.r = min(c.r, 1.0 - 0.8*smoothstep(1.0, -0.6, dd)); c.g = max(c.g, foe.w*exp(-abs(dd - 0.8)*1.6)); }
      gl_FragColor = c; }`, { ...U, was: { value: null }, move: { value: new T.Vector2() }, at: { value: new T.Vector2() }, dt: { value: 0 }, fresh: { value: 1 }, speed: { value: 0 }, foe: { value: new T.Vector4() } })
  return {
    foe: m.uniforms.foe.value, clear() { fresh = true },
    draw(dt, pose) {
      const cell = EXT / size, x = Math.round((pose.x + Math.cos(pose.h) * 60) / cell) * cell, z = Math.round((pose.z + Math.sin(pose.h) * 60) / cell) * cell
      m.uniforms.was.value = a.texture; m.uniforms.move.value.set((x - at.x) / EXT, (z - at.z) / EXT); m.uniforms.at.value.set(x, z); at.x = x; at.z = z; m.uniforms.dt.value = dt; m.uniforms.fresh.value = fresh ? 1 : 0; m.uniforms.speed.value = pose.v / 5.2; fresh = false
      finish.pass(m, b);[a, b] = [b, a]; U.uMap.value = a.texture; U.uMapAt.value.set(x, z, EXT)
    },
  }
}
