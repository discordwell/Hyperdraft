// stage.js: the light of each act, the deep world under the board, and the last step to the screen (bloom from lamps and guns only).
//   const stage = makeStage(renderer, 'dawn' | 'noon' | 'sunset' | 'studio'); stage.scene.add(...); stage.render(camera, time)
import * as T from 'three'
import { U, GLSL, col, noiseTex, clamp } from './kit.js'

// sun: where the light comes from. Every act keeps its shade coloured: nothing falls to black.
export const ACTS = {
  dawn: { sun: [-0.80, 0.42, 0.10], sunC: '#ffd3b4', sunI: 4.9, sky: '#bdb8ff', ground: '#9c86e0', hemi: 1.22, rim: [0.35, 0.4, -0.85], rimC: '#ffd6e6', rimI: 1.1, haze: '#eadcf6', hazeV: [60, 0.012, 0.05, 1.6], shade: '#8f80d6', win: 1.0, soft: 0.055, near: '#8b86d6', far: '#f3dbea', glow: '#ffe3cf', id: 0, env: ['#efe4ff', '#ffe2d4', '#9f94dc'], expo: 1.0 },
  noon: { sun: [-0.56, 0.72, 0.22], sunC: '#fff8ea', sunI: 4.3, sky: '#a9d4ff', ground: '#4b86e0', hemi: 1.45, rim: [0.5, 0.4, -0.8], rimC: '#d8f0ff', rimI: 0.9, haze: '#cfe8ff', hazeV: [66, 0.0075, 0.0, 2.0], shade: '#4b6fd6', win: 0.22, soft: 0.022, near: '#1f63cf', far: '#bfe3ff', glow: '#ffffff', id: 1, env: ['#5fa8ff', '#e8f6ff', '#3f7be0'], expo: 0.96 },
  sunset: { sun: [0.62, 0.33, -0.60], sunC: '#ffc070', sunI: 5.2, sky: '#c4b4f6', ground: '#b880cc', hemi: 1.7, rim: [-0.55, 0.45, 0.55], rimC: '#c3a6ff', rimI: 1.0, haze: '#ffcdb4', hazeV: [60, 0.012, 0.035, 1.6], shade: '#9a5cc0', win: 1.0, soft: 0.05, near: '#8a56b8', far: '#ffd6a0', glow: '#fff0b0', id: 2, env: ['#c9a6f0', '#ffd9a0', '#7a58c0'], expo: 1.0 },
  studio: { sun: [-0.55, 0.62, 0.30], sunC: '#fff0e2', sunI: 2.7, sky: '#d9dcff', ground: '#d6a8d8', hemi: 1.6, rim: [0.6, 0.4, -0.8], rimC: '#ffc6e0', rimI: 1.0, haze: '#d9cdf2', hazeV: [80, 0.006, 0.0, 2.0], shade: '#8f80d6', win: 0.8, soft: 0.04, near: '#a99be4', far: '#f2dcf0', glow: '#ffffff', id: 3, env: ['#eee6ff', '#ffffff', '#b5a4e2'], expo: 1.0 },
}

const DEEP = /* glsl */`
  varying vec3 vP; uniform float uAct; uniform vec3 uNear, uFar, uGlow; ${GLSL.head}
  vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c*p.x-s*p.y, s*p.x+c*p.y); }
  float fb(vec2 p){ return texture2D(uNoise, p).r*0.65 + texture2D(uNoise, p*3.1+0.37).g*0.35; }
  // clouds far below, lit from the sun's side: x how much, y how bright
  vec2 cloud(vec2 p, float lo, float hi){ float a = fb(p), b = fb(p - normalize(uSunDir.xz)*0.018); float c = smoothstep(lo, hi, a); return vec2(c, clamp(0.5 + (a-b)*6.0, 0.0, 1.0)); }
  float lineAA(float d, float w){ float f = fwidth(d); return 1.0 - smoothstep(w-f, w+f, abs(d)); }
  void main(){
    vec3 o = cameraPosition, d = normalize(vP - o); float down = max(-d.y, 0.02);
    #define AT(h) (o + d*((o.y + h)/down)).xz
    vec3 S = normalize(uSunDir); float az = max(0.0, dot(normalize(d.xz), normalize(S.xz))); float sunny = pow(az, 3.0);
    float t = smoothstep(0.98, 0.36, down); vec3 c = mix(uNear, uFar, t*0.85); c = mix(c, uGlow, sunny*t*0.75);
    if(uAct < 0.5 || uAct > 2.5){ // dawn: a town asleep in mist, its lamps still lit
      if(uAct < 0.5){
        vec2 p = rot(AT(130.0), 0.5); vec4 wn = texture2D(uNoise, p*0.0021); p += (wn.xy-0.5)*46.0; float town = smoothstep(0.44, 0.62, wn.z);
        vec2 g = p/19.0, f = abs(fract(g)-0.5), gi = floor(g); float near = max(f.x, f.y); vec2 q = p/2.1, qf = fract(q)-0.5, qi = floor(q); float r2 = dot(qf,qf);
        float on = step(0.30, hash1(qi))*smoothstep(0.445, 0.47, near) + step(0.90, hash1(qi+5.0))*0.6; vec3 lc = mix(vec3(1.0,0.82,0.55), vec3(1.0,0.62,0.76), step(0.6, hash1(gi+3.0)));
        c = mix(c, vec3(0.44,0.38,0.78), town*0.35*(1.0-t)); c += lc*exp(-near*0.0)*smoothstep(0.40,0.5,near)*town*0.09*(1.0-t); c += lc*on*town*exp(-r2*22.0)*1.0*(1.0-t);
      }
      vec2 k = cloud(AT(75.0)*0.0016 + uTime*0.0004, 0.42, 0.80); c = mix(c, mix(vec3(0.60,0.54,0.90), vec3(1.0,0.90,0.90), k.y), k.x*0.85);
      k = cloud(AT(34.0)*0.0030 + 0.3 + uTime*0.0009, 0.54, 0.95); c = mix(c, mix(vec3(0.70,0.63,0.94), vec3(1.0,0.93,0.92), k.y), k.x*0.72);
      c = mix(c, uHazeC, t*0.35);
    } else if(uAct < 1.5){ // noon: other motorways far down, full too
      for(int L=0; L<3; L++){ float fl = float(L); vec2 p = rot(AT(150.0 - fl*42.0), 0.35 + fl*0.95); p.y += sin(p.x*0.012 + fl*2.0)*26.0;
        float row = floor(p.y/120.0+0.5); float y = p.y - row*120.0; float w = 11.0; float f = fwidth(y);
        float sh = 1.0 - smoothstep(w-2.0, w+9.0, abs(y+7.0)); c = mix(c, c*vec3(0.50,0.62,0.86), sh*0.55);
        float road = 1.0 - smoothstep(w-f, w+f, abs(y)); vec3 rc = mix(vec3(0.42,0.55,0.86), vec3(0.62,0.74,0.96), fl*0.4); 
        float edge = lineAA(abs(y)-w+0.9, 0.5) + lineAA(y, 0.5); rc = mix(rc, vec3(0.95,0.98,1.0), clamp(edge,0.0,1.0)*0.8);
        float lane = floor(y/3.6), dir = y > 0.0 ? 1.0 : -1.0; float s = p.x/9.0 + dir*uTime*(0.35+0.1*hash1(vec2(lane, fl))) + hash1(vec2(lane, row+fl))*9.0; float ci = floor(s), cf = fract(s)-0.5; float ly = fract(y/3.6)-0.5;
        float car = step(0.35, hash1(vec2(ci, lane+fl*7.0)))*step(abs(cf), 0.17)*step(abs(ly), 0.24)*step(1.2, abs(y))*step(abs(y), w-1.6);
        float hc = hash1(vec2(ci*1.7, lane)); vec3 cc = hc < 0.3 ? vec3(1.0) : hc < 0.5 ? vec3(1.0,0.76,0.12) : hc < 0.68 ? vec3(0.86,0.16,0.28) : hc < 0.84 ? vec3(0.10,0.62,0.42) : vec3(0.95,0.55,0.75);
        rc = mix(rc, cc, car); c = mix(c, mix(rc, uHazeC, 0.34 - fl*0.10 + t*0.4), road); 
        if(L==1){ vec2 k = cloud(AT(80.0)*0.0019 + uTime*0.0006, 0.60, 0.70); c = mix(c, mix(vec3(0.62,0.78,0.99), vec3(1.0), k.y), k.x*0.92); } }
      vec2 k = cloud(AT(30.0)*0.0026 + 0.55 + uTime*0.0012, 0.70, 0.79); c = mix(c, mix(vec3(0.70,0.84,1.0), vec3(1.0), k.y), k.x*0.9);
      c = mix(c, uHazeC, t*0.45);
    } else { // sunset: the sea, a long way down
      vec2 p = AT(34.0); float far = smoothstep(0.72, 0.36, down);
      float swell = texture2D(uNoise, p*0.006 + vec2(uTime*0.002, 0.0)).r, n2 = texture2D(uNoise, p*0.030 - vec2(0.0, uTime*0.004)).g, n3 = texture2D(uNoise, vec2(p.x*0.075, p.y*0.16) + uTime*0.006).b, n4 = texture2D(uNoise, vec2(p.x*0.21, p.y*0.46) - uTime*0.012).r;
      c = mix(vec3(0.13,0.17,0.46), vec3(0.42,0.27,0.62), smoothstep(0.0, 0.55, far)); c = mix(c, vec3(0.93,0.45,0.55), smoothstep(0.45, 1.0, far)*0.85);
      c = mix(c, c*vec3(1.18,1.10,1.12)+vec3(0.05,0.03,0.05), smoothstep(0.40,0.70,n2)*0.8); c *= 0.86 + 0.32*swell;
      float path = pow(max(0.0, dot(normalize(d.xz + vec2(0.0, 0.0)), normalize(S.xz))), 9.0); float w = n3*0.55 + n4*0.45; float edge = mix(0.70, 0.44, path*(0.35+0.65*far));
      float gl = smoothstep(edge, edge+0.07, w)*path; c = mix(c, vec3(1.0,0.72,0.42), path*0.42*(0.3+0.7*far)); c += vec3(1.0,0.78,0.42)*gl*0.85; c += vec3(1.0,0.62,0.60)*smoothstep(0.66,0.74,w)*0.16;
      c = mix(c, uGlow, sunny*far*0.30);
    }
    gl_FragColor = vec4(c, 1.0);
  }`

export function makeStage(renderer, act = 'dawn', { shadow = 2048, reach = 34 } = {}) {
  const A = ACTS[act], scene = new T.Scene(), sun = new T.DirectionalLight(col(A.sunC), A.sunI), S = new T.Vector3(...A.sun).normalize()
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.BasicShadowMap
  sun.castShadow = true; sun.shadow.mapSize.set(shadow, shadow); sun.shadow.bias = -0.0007; sun.shadow.normalBias = 0.035
  const cam = sun.shadow.camera; cam.left = -reach; cam.right = reach; cam.top = reach * 0.72; cam.bottom = -reach * 0.72; cam.near = 5; cam.far = 130
  sun.position.copy(S).multiplyScalar(70); scene.add(sun, sun.target)
  const hemi = new T.HemisphereLight(col(A.sky), col(A.ground), A.hemi), rim = new T.DirectionalLight(col(A.rimC), A.rimI); rim.position.set(...A.rim).multiplyScalar(50); scene.add(hemi, rim)
  const uni = { ...U, uAct: { value: A.id }, uNear: { value: col(A.near) }, uFar: { value: col(A.far) }, uGlow: { value: col(A.glow) } }
  const dome = new T.Mesh(new T.SphereGeometry(400, 32, 24), new T.ShaderMaterial({ uniforms: uni, side: T.BackSide, depthWrite: false, depthTest: false, vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vP = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }', fragmentShader: DEEP }))
  dome.renderOrder = -100; dome.frustumCulled = false; dome.name = 'deep'; scene.add(dome)
  // what chrome and glass see
  const es = new T.Scene(), eg = new T.SphereGeometry(50, 24, 16)
  es.add(new T.Mesh(eg, new T.ShaderMaterial({ side: T.BackSide, uniforms: { a: { value: col(A.env[0]) }, b: { value: col(A.env[1]) }, g: { value: col(A.env[2]) }, s: { value: S }, sc: { value: col(A.sunC) } }, vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }', fragmentShader: 'varying vec3 p; uniform vec3 a,b,g,s,sc; void main(){ vec3 d = normalize(p); float y = d.y; vec3 c = y > 0.0 ? mix(b, a, smoothstep(0.0, 0.55, y)) : mix(b*0.62, g*0.45, smoothstep(0.0, -0.25, y)); c = mix(c, g*0.22, smoothstep(0.07,0.0,abs(y+0.03))*0.9); float k = max(0.0, dot(d, s)); c += sc*(pow(k, 60.0)*9.0 + pow(k, 6.0)*0.7); c += vec3(1.0)*smoothstep(0.93,0.95,dot(d, normalize(vec3(-s.x, 0.9, 0.5))))*2.2; gl_FragColor = vec4(c, 1.0); }' })))
  const pm = new T.PMREMGenerator(renderer), env = pm.fromScene(es, 0.02); scene.environment = env.texture; scene.environmentIntensity = 0.42; pm.dispose()
  const use = () => {
    U.uNoise.value = noiseTex(); U.uWin.value = A.win; U.uHazeC.value.copy(col(A.haze)); U.uHaze.value.set(...A.hazeV); U.uShade.value.copy(col(A.shade)); U.uSunDir.value.copy(S)
    U.uSunC.value.copy(col(A.sunC)).multiplyScalar(A.sunI / Math.PI); U.uSkyC.value.copy(col(A.sky)).multiplyScalar(A.hemi / Math.PI); U.uGroundC.value.copy(col(A.ground)).multiplyScalar(A.hemi / Math.PI)
    // penumbra: how wide a shadow's edge grows for each step of depth, in the map's own units
    U.uSoft.value.set(A.soft * (cam.far - cam.near) / (2 * reach), 0.9 / shadow, A.soft * 9 / (2 * reach), 0)
  }
  return {
    act, A, scene, sun, dome, use, sunDir: S,
    /** keep the shadows round this place */
    look(x, z) { sun.target.position.set(x, 0, z); sun.position.copy(S).multiplyScalar(70).add(sun.target.position) },
    render(finish, camera, time = 0) { use(); U.uTime.value = time; dome.position.copy(camera.position); finish.render(scene, camera, A) },
  }
}

// ---------------------------------------------------------------- the last step: bloom above 1.25 only, then a tone curve that keeps colours
const FS = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }'
export function makeFinish(renderer, { samples = 4, levels = 5, bloom = true } = {}) {
  const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); tri.setAttribute('uv', new T.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2))
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), mesh = new T.Mesh(tri), sc = new T.Scene(); mesh.frustumCulled = false; sc.add(mesh)
  const mat = (frag, u, o = {}) => new T.ShaderMaterial({ uniforms: u, vertexShader: FS, fragmentShader: `varying vec2 v; ${frag}`, depthTest: false, depthWrite: false, ...o })
  const down = mat('uniform sampler2D t; uniform vec2 px; uniform float first; vec3 q(vec2 o){ vec3 c = min(texture2D(t, v+o*px).rgb, vec3(12.0)); if(first>0.5){ float m = max(c.r, max(c.g, c.b)); c *= smoothstep(2.1, 3.6, m); } return c; } void main(){ vec3 c = q(vec2(0.0))*0.25; c += (q(vec2(-1.0,-1.0))+q(vec2(1.0,-1.0))+q(vec2(-1.0,1.0))+q(vec2(1.0,1.0)))*0.1875; gl_FragColor = vec4(c, 1.0); }', { t: { value: null }, px: { value: new T.Vector2() }, first: { value: 0 } })
  const upm = mat('uniform sampler2D t; uniform vec2 px; uniform float k; void main(){ vec3 c = texture2D(t, v).rgb*4.0; c += (texture2D(t, v+vec2(px.x,0.0)).rgb+texture2D(t, v-vec2(px.x,0.0)).rgb+texture2D(t, v+vec2(0.0,px.y)).rgb+texture2D(t, v-vec2(0.0,px.y)).rgb)*2.0; c += texture2D(t, v+px).rgb+texture2D(t, v-px).rgb+texture2D(t, v+vec2(px.x,-px.y)).rgb+texture2D(t, v+vec2(-px.x,px.y)).rgb; gl_FragColor = vec4(c/16.0*k, 1.0); }', { t: { value: null }, px: { value: new T.Vector2() }, k: { value: 1 } }, { blending: T.AdditiveBlending })
  const last = mat(`uniform sampler2D t, b; uniform float expo, k; 
    vec3 neutral(vec3 c){ float x = min(c.r, min(c.g, c.b)); float o = x < 0.08 ? x - 6.25*x*x : 0.04; c -= o; float p = max(c.r, max(c.g, c.b)); if(p < 0.72) return c; float d = 1.0 - 0.72; float np = 1.0 - d*d/(p + d - 0.72); c *= np/p; float g = 1.0 - 1.0/(0.12*(p-np)+1.0); return mix(c, vec3(np), g); }
    void main(){ vec3 c = texture2D(t, v).rgb*expo + texture2D(b, v).rgb*k; c = neutral(max(c, 0.0)); c = mix(c*12.92, 1.055*pow(max(c, 1e-5), vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453)-0.5)/255.0; gl_FragColor = vec4(c, 1.0); }`, { t: { value: null }, b: { value: null }, expo: { value: 1 }, k: { value: bloom ? 0.85 : 0 } })
  let main, mips = []
  const pass = (m, to, clear) => { mesh.material = m; const a = renderer.autoClear; renderer.autoClear = clear; renderer.setRenderTarget(to); renderer.render(sc, cam); renderer.autoClear = a }
  return {
    size(w, h) { main?.dispose(); mips.forEach((m) => m.dispose()); main = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples, stencilBuffer: true }); mips = []; for (let i = 0, a = w, b = h; i < levels; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); mips.push(new T.WebGLRenderTarget(a, b, { type: T.HalfFloatType, depthBuffer: false })) } },
    render(scene, camera, A) {
      const sh = renderer.shadowMap.autoUpdate; renderer.setRenderTarget(main); renderer.clear(); renderer.render(scene, camera); this.info = { tris: renderer.info.render.triangles, calls: renderer.info.render.calls }
      renderer.shadowMap.autoUpdate = false
      if (bloom) {
        let src = main.texture, w = main.width, h = main.height
        mips.forEach((m, i) => { down.uniforms.t.value = src; down.uniforms.px.value.set(1 / w, 1 / h); down.uniforms.first.value = i ? 0 : 1; pass(down, m, true); src = m.texture; w = m.width; h = m.height })
        for (let i = mips.length - 1; i > 0; i--) { upm.uniforms.t.value = mips[i].texture; upm.uniforms.px.value.set(1 / mips[i].width, 1 / mips[i].height); upm.uniforms.k.value = 0.72; pass(upm, mips[i - 1], false) }
      }
      last.uniforms.t.value = main.texture; last.uniforms.b.value = mips[0].texture; last.uniforms.expo.value = A.expo; pass(last, null, true); renderer.shadowMap.autoUpdate = sh
    },
  }
}
