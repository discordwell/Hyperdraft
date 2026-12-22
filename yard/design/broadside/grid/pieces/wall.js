// wall.js: the order that makes the lane. The wall is deliberately a different picture from dawn.
// It has the same guest interface as dawn(table), so the table can lend it the stage without knowing
// what is being shown. Every moving thing is a function of the seconds from the order.
import * as T from 'three'
import { lerp, smooth, U } from '../organ/look.js'
import { voice } from '../organ/voice.js'

/** The film is quiet for a long time after the broadside. The crack is allowed to take its time. */
export const WHEN = {
  first: 0.55,
  each: 0.24,
  whole: 2.45,
  stop: 5.65,
  crack: 10.5,
  open: 14.0,
  drift: 16.6,
  wide: 19.0,
  enter: 20.6,
  end: 25.0,
}

const SOUND = { first: WHEN.first, each: WHEN.each, whole: WHEN.whole, stop: WHEN.stop, takes: 7.1, hour: 8.8, bow: 12.0, stern: 22.0, says: 99, end: WHEN.end }
const BASE = -18
const WALL_FRONT = -330
const WALL_BACK = -120
const WALL_EDGE = 1900
const PLANET = new T.Vector3(0, 820, -4400)

const ease = (a, b, t) => smooth(a, b, t)
function heightAt(x) {
  // Broad ridges, with smaller shelves on them. It reads as a range when the ship is small.
  const q = x * 0.0027
  return 585 + 190 * Math.sin(q * 1.13 + 0.8) + 125 * Math.sin(q * 2.47 - 1.1) + 62 * Math.sin(q * 5.8 + 2.2)
}

function wallGeometry(a, b) {
  const n = 46, P = [], C = [], I = []
  const put = (x, y, z, c) => { P.push(x, y, z); C.push(c.r, c.g, c.b); return P.length / 3 - 1 }
  const front = [], back = []
  for (let i = 0; i <= n; i++) {
    const x = lerp(a, b, i / n), h = Math.max(340, heightAt(x)), shade = 0.82 + 0.14 * Math.sin(i * 3.71)
    const c = new T.Color(0.37 * shade, 0.53 * shade, 0.66 * shade)
    front.push([put(x, BASE, WALL_FRONT, c), put(x, h, WALL_FRONT, c)])
    back.push([put(x, BASE, WALL_BACK, c), put(x, h * 0.98, WALL_BACK, c)])
  }
  const quad = (a0, b0, c0, d0) => I.push(a0, b0, c0, a0, c0, d0)
  for (let i = 0; i < n; i++) {
    quad(front[i][0], front[i + 1][0], front[i + 1][1], front[i][1])
    quad(back[i + 1][0], back[i][0], back[i][1], back[i + 1][1])
    quad(front[i][1], front[i + 1][1], back[i + 1][1], back[i][1])
    quad(front[i + 1][0], front[i][0], back[i][0], back[i + 1][0])
  }
  // End faces make the opening feel like a real cut through the ice.
  quad(front[0][0], front[0][1], back[0][1], back[0][0])
  quad(front[n][0], back[n][0], back[n][1], front[n][1])
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3))
  g.setIndex(I); g.computeVertexNormals()
  return g
}

function wallPiece(a, b) {
  const m = new T.Mesh(wallGeometry(a, b), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0.02, flatShading: true }))
  m.castShadow = true; m.receiveShadow = true
  return m
}

function ridge() {
  const P = []
  for (let i = 0; i <= 92; i++) { const x = lerp(-WALL_EDGE, WALL_EDGE, i / 92); P.push(x, heightAt(x) + 2, WALL_FRONT - 2) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3))
  return new T.Line(g, new T.LineBasicMaterial({ color: '#d8f0fa', transparent: true, opacity: 0.68, depthWrite: false }))
}

function crackMesh() {
  // A single strip, made from both halves of a crack. aT runs from the first break to the ends.
  const P = [], T0 = [], I = [], W = 3.4
  const add = (side) => {
    const count = 40, pts = []
    for (let i = 0; i <= count; i++) {
      const u = i / count, x = side * u * WALL_EDGE, y = 375 + 42 * Math.sin(u * 8.0 + side * u * 1.6) + 18 * Math.sin(u * 21.0)
      // The camera is on the positive-z side of the wall, so the light must sit
      // just in front of the nearer ice face to read while the two halves are closed.
      pts.push([x, y, WALL_BACK + 5, u])
    }
    for (let i = 0; i < count; i++) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), nx = -dy / l * W, ny = dx / l * W
      const base = P.length / 3
      P.push(p[0] + nx, p[1] + ny, p[2], p[0] - nx, p[1] - ny, p[2], q[0] - nx, q[1] - ny, q[2], q[0] + nx, q[1] + ny, q[2])
      T0.push(p[3], p[3], q[3], q[3])
      I.push(base, base + 1, base + 2, base, base + 2, base + 3)
    }
  }
  add(-1); add(1)
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aT', new T.Float32BufferAttribute(T0, 1)); g.setIndex(I)
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uProgress: { value: 0 }, uAlpha: { value: 0 } },
    vertexShader: 'attribute float aT; varying float vT; void main(){vT=aT; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform float uProgress,uAlpha; varying float vT; void main(){float on=1.0-smoothstep(uProgress-0.08,uProgress,vT); float edge=0.55+0.45*(1.0-vT); gl_FragColor=vec4(vec3(0.55,0.86,1.0)*(0.75+1.4*edge),on*uAlpha*edge);}',
  })
  const mesh = new T.Mesh(g, m); mesh.renderOrder = 2; return mesh
}

function sky() {
  const m = new T.ShaderMaterial({ depthWrite: false, depthTest: true, toneMapped: false, uniforms: { uInv: { value: new T.Matrix4() }, uPlanet: { value: PLANET }, uR: { value: 2040 }, uReveal: { value: 0 } },
    vertexShader: 'varying vec2 v; void main(){v=position.xy;gl_Position=vec4(position.xy,1.0,1.0);}',
    fragmentShader: /* glsl */`varying vec2 v; uniform mat4 uInv; uniform vec3 uPlanet; uniform float uR, uReveal;
      float hash(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+41.3);return fract(p.x*p.y);}
      float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
      void main(){vec4 q=uInv*vec4(v,1.0,1.0);vec3 d=normalize(q.xyz/q.w-cameraPosition);vec3 col=mix(vec3(0.006,0.012,0.030),vec3(0.028,0.070,0.14),smoothstep(-0.2,0.65,d.y));col+=vec3(0.015,0.025,0.055)*noise(d.xz*7.0+d.y*3.0);
        vec3 o=cameraPosition-uPlanet;float b=dot(o,d),c=dot(o,o)-uR*uR,h=b*b-c,t0=-b-sqrt(max(h,0.0));
        vec3 n=normalize(o+d*t0);float sun=max(dot(n,normalize(vec3(-0.35,0.52,0.74))),0.0);float day=smoothstep(-0.15,0.35,sun);vec3 planet=mix(vec3(0.008,0.018,0.040),vec3(0.075,0.15,0.20),day)*(0.74+0.26*noise(n.xz*9.0+n.y*4.0)); planet+=vec3(0.035,0.075,0.12)*pow(1.0-max(dot(n,-d),0.0),3.0); if(h>0.0&&t0>0.0) col=mix(col,planet,uReveal);
        vec3 rn=normalize(vec3(0.13,0.92,0.20));float den=dot(d,rn);float tr=abs(den)>0.001?dot(uPlanet-cameraPosition,rn)/den:-1.0;vec3 rp=cameraPosition+d*tr;vec3 rv=rp-uPlanet;rv-=rn*dot(rv,rn);float rr=length(rv);float bands=0.0;for(int i=0;i<4;i++){float r=2500.0+float(i)*190.0;bands+=exp(-pow((rr-r)/34.0,2.0))*(0.55-0.08*float(i));}float ring=clamp(bands,0.0,0.95);if(tr>0.0&&ring>0.001&&(h<=0.0||tr<t0))col=mix(col,vec3(0.70,0.82,0.88),ring*uReveal);
        gl_FragColor=vec4(col,1.0);}` })
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), m); mesh.frustumCulled = false; mesh.renderOrder = -100; return mesh
}

function iceFloor() {
  const m = new T.Mesh(new T.PlaneGeometry(7000, 9000).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#1b3558', roughness: 0.82, metalness: 0.04 }))
  m.position.set(0, BASE, -1400); m.receiveShadow = true; m.renderOrder = -2; return m
}

function lane() {
  const m = new T.Mesh(new T.PlaneGeometry(1500, 9000).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#030913', roughness: 0.55, metalness: 0.25 }))
  m.position.set(0, BASE + 0.6, -1900); m.renderOrder = -1; return m
}

function salvo() {
  const g = new T.InstancedMesh(new T.SphereGeometry(2.2, 6, 4), new T.MeshBasicMaterial({ color: '#ffe0a4', transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }), 28)
  const q = new T.Object3D()
  for (let i = 0; i < 14; i++) for (const side of [-1, 1]) { q.position.set(-154 + i * 23.7, 13, side * 32); q.updateMatrix(); g.setMatrixAt(i * 2 + (side > 0 ? 1 : 0), q.matrix) }
  g.instanceMatrix.needsUpdate = true; g.frustumCulled = false; g.renderOrder = 4; return g
}

function prismGeometry(length, width, height) {
  const x = length / 2, z = width / 2, y = height, P = [[-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z], [-x, y, -z], [x, y, -z], [x, y, z], [-x, y, z]], I = [0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7, 4, 5, 6, 4, 6, 7]
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P.flat(), 3)); g.setIndex(I); g.computeVertexNormals(); return g
}

function debrisSet() {
  const cold = new T.MeshBasicMaterial({ color: '#9bbdcc', fog: false, side: T.DoubleSide })
  const old = new T.Mesh(prismGeometry(34, 8, 3.5), cold)
  const old2 = new T.Mesh(prismGeometry(22, 6, 2.8), cold)
  const street = new T.Mesh(prismGeometry(135, 38, 8), new T.MeshBasicMaterial({ color: '#839dad', fog: false, side: T.DoubleSide }))
  const all = [old, old2, street]
  all.forEach((o) => { o.castShadow = true; o.receiveShadow = true; o.visible = false })
  old.position.set(-430, 420, -230); old.rotation.y = 0.22; old.scale.setScalar(4.2)
  old2.position.set(390, 600, -260); old2.rotation.y = -0.5; old2.scale.setScalar(4.8)
  street.position.set(35, 260, -210); street.rotation.y = 0.16; street.rotation.z = 0.015; street.scale.setScalar(3.2)
  return { all, starts: all.map((o) => o.position.clone()), ends: [new T.Vector3(-190, 300, -430), new T.Vector3(200, 450, -480), new T.Vector3(25, 220, -390)] }
}

function stage({ R, cam, space, ship, her }) {
  const { scene, sun } = space
  const was = { fov: cam.fov, aspect: cam.aspect, near: cam.near, far: cam.far, sun: sun.position.clone(), to: sun.target.position.clone(), color: sun.color.clone(), intensity: sun.intensity, ground: scene.background, fog: scene.fog, seen: scene.children.map((o) => [o, o.visible]), auto: sun.shadow.autoUpdate }
  const mine = new Set(ship.stays?.() ?? [])
  for (const o of scene.children) if (o !== her && !o.isLight && o !== sun.target && !mine.has(o)) o.visible = false
  scene.background = null; scene.fog = null
  sun.color.set('#d7eaff'); sun.intensity = 2.6; sun.castShadow = true; sun.shadow.autoUpdate = false
  sun.target.position.set(-180, 0, -380); sun.position.set(-820, 1100, 620); sun.target.updateMatrixWorld()
  const back = sky(), ground = iceFloor(), road = lane(), leftWall = wallPiece(-WALL_EDGE, 0), rightWall = wallPiece(0, WALL_EDGE), snow = ridge(), crack = crackMesh(), guns = salvo(), bits = debrisSet()
  scene.add(back, ground, road, leftWall, rightWall, snow, crack, guns, ...bits.all)
  const clean = [back, ground, road, leftWall, rightWall, snow, crack, guns, ...bits.all]
  const W = WHEN, eye = {}, initial = { x: -560, y: 210, z: 1430, tx: 0, ty: 250, tz: -250, fov: 49 }
  let cast = null
  const camera = (t) => {
    const k = ease(W.wide - 1.8, W.enter + 2.6, t)
    eye.x = lerp(initial.x, -120, k); eye.y = lerp(initial.y, 520, k); eye.z = lerp(initial.z, 1760, k)
    const tx = lerp(initial.tx, 0, k), ty = lerp(initial.ty, 330, k), tz = lerp(initial.tz, -720, k)
    cam.fov = lerp(initial.fov, 43, k); cam.aspect = innerWidth / innerHeight; cam.near = 1; cam.far = 12000; cam.clearViewOffset(); cam.position.set(eye.x, eye.y, eye.z); cam.lookAt(tx, ty, tz); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); back.material.uniforms.uInv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse)
  }
  const shipAt = (t) => {
    const move = ease(W.enter, W.end + 1.2, t), z = lerp(0, -900, move), x = lerp(0, -42, move)
    ship.pose(her, { x, z, turn: 0 })
  }
  const at = (t) => {
    const T = Math.max(0, t), crackK = ease(W.crack, W.open, T), gap = 720 * ease(W.open - 0.8, W.wide, T), light = ease(W.enter - 1.0, W.end, T)
    camera(T); leftWall.position.x = -gap; rightWall.position.x = gap; snow.position.x = 0; back.material.uniforms.uReveal.value = ease(W.open - 1.0, W.wide, T); crack.material.uniforms.uProgress.value = crackK; crack.material.uniforms.uAlpha.value = T < W.crack ? 0 : (1 - ease(W.open, W.open + 1.3, T))
    bits.all.forEach((o, i) => { const k = ease(W.drift + i * 0.35, W.end + 1.4, T); o.visible = T >= W.drift + i * 0.35; o.position.lerpVectors(bits.starts[i], bits.ends[i], k); o.rotation.y += (i ? -1 : 1) * k * 0.42; o.rotation.x = (i - 1) * k * 0.16 })
    shipAt(T); guns.position.set(lerp(0, -42, ease(W.enter, W.end + 1.2, T)), 0, lerp(0, -900, ease(W.enter, W.end + 1.2, T)))
    const load = T < W.first ? ease(0, W.first, T) * 0.35 : T < W.whole ? 0.35 + 0.65 * ease(W.first, W.whole, T) : 1
    guns.material.opacity = 0.72 * load * (1 - ease(W.stop - 0.45, W.stop + 0.35, T)) + 0.35 * (1 - ease(W.stop, W.stop + 0.18, T))
    // A little of the cold night remains, so her warm windows and pipes can be read against it.
    U.uNight.value = 0; U.uGlow.value = light; U.uHush.value = T < W.crack ? 1 : 0
  }
  return { at, eyes: eye, frame(clock, t) {
    at(t); sun.updateMatrixWorld(); ship.frame(cam, clock)
    const moved = cast !== (t > W.open + 0.3); if (moved) { sun.shadow.needsUpdate = true; cast = t > W.open + 0.3 }
    R.render(scene, cam)
  }, leave() {
    for (const o of clean) { o.removeFromParent(); o.traverse((m) => { m.geometry?.dispose(); m.material?.dispose() }) }
    for (const [o, v] of was.seen) o.visible = v; scene.background = was.ground; scene.fog = was.fog; sun.position.copy(was.sun); sun.target.position.copy(was.to); sun.color.copy(was.color); sun.intensity = was.intensity; sun.shadow.autoUpdate = was.auto; sun.shadow.needsUpdate = true; cam.fov = was.fov; cam.aspect = was.aspect; cam.near = was.near; cam.far = was.far; cam.clearViewOffset(); cam.updateProjectionMatrix(); ship.pose(her, her.at0); U.uNight.value = 0; U.uGlow.value = 0; U.uHush.value = 0
  } }
}

/** The wall, on the table's own page. Fire begins the film. A later key or click skips to the last picture. */
export function wall(table) {
  const { root, scene } = table
  let q, t = -1, t0 = 0, held = false, hush = () => {}, over = false, done
  const el = (cls, html) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; root.append(e); return e }
  const box = el('tb-dawn', '<button data-wall>Fire</button>'), lids = el('tb-lids', ''), button = box.firstChild
  const press = () => { if (t >= 0) return; t = 0; t0 = performance.now(); root.classList.add('sounding'); button.blur(); hush = voice.dawn(SOUND) }
  const finish = () => { if (over) return; over = true; root.classList.add('risen'); done?.() }
  const skip = () => { if (t >= 0 && t < WHEN.end) { t = WHEN.end; held = true; t0 = performance.now() - t * 1000; hush(); finish() } }
  const keys = (e) => { if (e.metaKey || e.ctrlKey || e.altKey || over) return; if (t < 0) press(); else if (!e.repeat) skip(); e.stopImmediatePropagation() }
  button.addEventListener('click', (e) => { e.stopPropagation(); if (!table.loud) scene.hear(true); press() }); addEventListener('keydown', keys, true); root.classList.add('dawning', 'walling')
  scene.lend((s) => { q = stage(s); return {
    frame(dt, clock) { if (t >= 0 && !held) t = (performance.now() - t0) / 1000; q.at(t); if (t >= WHEN.end) finish(); q.frame(clock, t) },
    leave() { q?.leave(); hush(0.1); removeEventListener('keydown', keys, true); root.classList.remove('dawning', 'sounding', 'risen', 'walling'); for (const e of [box, lids]) e.remove(); delete table.walling; finish() },
  } })
  table.walling = { get eye() { return q.eyes }, press, skip, at(s) { held = true; t = s }, get seconds() { return t } }
  return new Promise((go) => { done = go })
}
