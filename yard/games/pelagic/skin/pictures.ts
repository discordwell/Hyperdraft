import * as T from 'three'
import { place } from './figures.ts'
import { inkCloud, bottle } from './cephalopods.ts'
import { p, sequence, type Act } from './palette.ts'
import { eye, Joint, skin, type Knot } from './sculpt.ts'
import { makePlace } from './places.ts'

export const subjects = ['lanternfish', 'ink', 'comb_jelly', 'snow', 'hairy_crab', 'jet'] as const
export type Subject = typeof subjects[number]
export type Art = (id: Subject) => string
const { sin, cos, PI } = Math
const depths: Record<Subject, Act> = { lanternfish: 'blue', ink: 'blue', comb_jelly: 'sparks', snow: 'sparks', hairy_crab: 'bottom', jet: 'bottom' }

// Soft additive light attached to a particular organ or particle in the volume.
function glow(j: Joint, color: string, x: number, y: number, z: number, radius: number, strength = .7, aspect = 1) {
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    uniforms: { col: { value: new T.Color(color).convertLinearToSRGB() }, alpha: { value: strength } },
    vertexShader: `varying vec2 v;
      void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v;uniform vec3 col;uniform float alpha;
      void main(){gl_FragColor=vec4(col,alpha*pow(max(0.,1.-length(v)),2.4));}`
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(radius * 2, radius * 2 * aspect), m)
  mesh.position.set(x, y, z)
  j.add(mesh)
}

function lantern(j: Joint) {
  j.rotation.set(.1, -.27, .24)
  j.fin(p.grouper, [[-30, 4], [-51, 17], [-45, 5], [-40, 0], [-49, -17], [-31, -4]], 0, 1.2, 5)
  j.fin(p.grouper, [[-12, 10], [-13, 24], [-9, 23], [7, 13]], 0, 1.2, 5)
  j.fin(p.scale, [[-24, -4], [-20, -17], [-16, -19], [2, -12]], 0, 1.2, 5)
  j.tube('#496960', [[-35, 0, 0, 2], [-23, 0, 0, 6], [0, 0, 0, 14], [18, 1, 0, 16], [29, 2, 0, 13], [38, 2, 0, 5], [39, 1, 0, .3]], 4, '#b3c9b1')
  j.tube(p.scale, [[17, -9, 14, 0], [28, -5, 12, 1.4], [37, 0, 5, 1.1], [39, 1, 0, .1]])
  j.tube(p.grouper, [[16, 0, 15, 2], [4, -1, 16, 4], [-7, -4, 11, .1]])
  eye(j, 23, 6, 12.4, 7.8, p.glow)
  for (let i = 0; i < 11; i++) {
    const u = i / 10, x = -30 + 60 * u, y = -.6 - 9 * Math.pow(sin(PI * u * .89), 1.6)
    const z = 5 + 9 * sin(u * PI * .82)
    j.oval(p.core, x, y, z, 1.22, 1.26, 1, 0, 1)
    glow(j, p.leaf, x, y, z + 2, 5, .57)
  }
  glow(j, p.glow, 27, -2, 17, 10, .5)
}

function jelly(j: Joint) {
  j.rotation.z = .31
  const g = new T.SphereGeometry(1, 48, 32).scale(24, 31, 23)
  j.add(new T.Mesh(g, glass('#d8d3f5', .16)))
  glow(j, p.drift, 0, 1, 0, 49, .36)
  for (let i = 0; i < 9; i++) {
    const a = PI * 2 * i / 9, far = sin(a) < 0
    const rib: Knot[] = []
    for (let q = 0; q <= 38; q++) {
      const t = (q + 1) * PI / 40
      const x = 24 * sin(t) * cos(a), y = 31 * cos(t), z = 23 * sin(t) * sin(a)
      const col = far ? '#9f99b7' : [p.glow, '#e6a8da', p.foam, '#c8b6fc'][Math.floor(q / 6 + i) % 4]!
      j.oval(col, x, y, z, .55 + sin(t) * 1.01, .52, .86, .4 * cos(t), 1)
      if (!far) glow(j, col, x, y, z + 1, 4.2, .135)
      rib.push([x, y, z, .24])
    }
    j.tube(far ? p.dusk : p.drift, rib, 1, undefined, 1)
  }
  for (const side of [-1, 1]) {
    const trail = j.tube(p.drift, [[3 * side, -30, 0, .5], [6 * side, -37, 3, .37], [side * 17, -44, 5, .25], [side * 11, -55, 0, .03]], 1)
    for (let i = 0; i < 17; i++) {
      const v = trail.getPoint(i / 18)
      j.tube(p.opal, [[v.x, v.y, v.z, .14], [v.x - side, v.y - 4, v.z, .1], [v.x - side * 3, v.y - 7, v.z, .01]])
    }
  }
}

function marineSnow(j: Joint) {
  const rand = sequence(439)
  for (let i = 0; i < 154; i++) {
    const x = rand() * 142 - 71, y = rand() * 98 - 49, d = rand()
    const z = d * 90 - 54, r = .19 + d ** 5 * 2.9
    const col = d < .6 ? '#89869a' : '#b9b5c9'
    glow(j, col, x, y, z + 2 * r, r * 5.6, .16, 1.32)
    const flake = j.joint(x, y, z)
    flake.rotation.z = rand() * 1.45 - .72
    for (let n = 0; n < 7; n++) {
      flake.oval(col, (rand() - .5) * r, (rand() - .5) * r * 2.35, rand() * r, .57 * r, .1 + r * rand(), .44 * r, rand() * PI)
    }
  }
}

function jet(j: Joint) {
  const base = j.joint(0, -27)
  base.rotation.x = .18
  const rand = sequence(408)
  for (let i = 0; i < 38; i++) {
    const x = 35 * Math.sin(i * 2.4), z = 16 * Math.cos(i * 2.4)
    base.oval(i % 3 ? '#bcb8ca' : '#d9d2cf', x, -.7, z, 4 + rand() * 6, 1 + rand() * 3.6, 6)
  }
  const stone = [[0, 0], [17, 0], [16, 11], [17, 15], [16, 17], [13, 17], [12, 13], [0, 13]]
  base.paint(new T.LatheGeometry(stone.map(([x, y]) => new T.Vector2(x, y)), 56), '#d4cccf')
  for (let n = 0; n < 17; n++) {
    const a = n * 2.4, x = 16 * cos(a), z = 16 * sin(a)
    base.oval(p.lilac, x, 6, z, 2.6, 4 + n % 5, 2.6)
    base.oval(n % 2 ? p.cream : p.opal, x * 1.43, 2, z, 5, 2 + n % 4, 5)
  }
  base.oval(p.heat, 0, 16, 0, 13, 1, 13, 0, 1)
  glow(base, p.heat, 0, 17, 10, 36, .52)
  // Broken horizontal ripples. Water shows through between each fold.
  for (let i = 0; i < 12; i++) {
    const u = i / 12, wave: Knot[] = []
    for (let k = -8; k <= 8; k++) {
      const x = k / 8, y = 21 + u * 52 + sin(x * 5 + i * .69) * (1.2 + 2.6 * u)
      wave.push([x * (17 + 18 * u) + sin(i) * 4, y, 1, (1 - x * x) * (1.55 - .86 * u)])
    }
    base.tube(i % 3 ? p.heat : '#fff9a1', wave, 1, undefined, 2)
    glow(base, p.heat, 0, 21 + u * 52, 3, 37, .27 - u * .2, .25)
  }
}

export function picture(id: Subject) {
  const scene = makePlace(depths[id], id === 'hairy_crab' ? 'crab' : 'card', 800, 600)
  if (id === 'hairy_crab') {
    place(scene, 'bottom', { id, x: 437, y: 334, width: 490, height: 378 }, true)
    return scene
  }
  const j = new Joint()
  j.position.set(421, -300, 0)
  j.scale.setScalar(6.35)
  switch (id) {
    case 'lanternfish': lantern(j); j.scale.setScalar(6.76); break
    case 'ink': inkCloud(j); j.rotation.z = -.35; j.rotation.y = .38; j.scale.set(-6.52, 6, 6); j.position.set(684, -472, 0); break
    case 'comb_jelly': jelly(j); j.position.y = -248; j.scale.setScalar(6.38); break
    case 'snow': marineSnow(j); break
    case 'jet': jet(j); j.position.y = -314; break
  }
  j.build(skin(id === 'ink' || id === 'snow'))
  scene.add(j)
  return scene
}

// Fresnel edge and two elongated reflections for clear glass without a capture pass.
function glass(tint: string, opacity: number) {
  return new T.ShaderMaterial({
    uniforms: { tint: { value: new T.Color(tint).convertLinearToSRGB() }, opacity: { value: opacity } },
    transparent: true, depthWrite: false,
    vertexShader: `varying vec3 v;
      void main(){v=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 v; uniform vec3 tint; uniform float opacity;
      void main(){
        vec3 n=normalize(v);
        float rim=pow(1.-abs(n.z),1.36);
        float gleam=pow(max(0.,dot(n,normalize(vec3(-.57,.09,.81)))),72.);
        gl_FragColor=vec4(mix(tint,vec3(1.),rim*.76+gleam),min(1.,opacity+rim+gleam*.81));
      }`
  })
}

function spiral(j: Joint) {
  // Logarithmic whorls, ribs following the shell's growing aperture.
  j.oval(p.pink, 0, 0, 2, 6.1, 6.1, 3)
  const path: Knot[] = []
  for (let i = 0; i <= 160; i++) {
    const u = i / 160, a = u * 5.2 * PI - .14, r = 23 * Math.exp((u - 1) * 4.28)
    const w = (r * .68 + .31) * (1 + .046 * cos(183 * u))
    const x = -cos(a) * r, y = sin(a) * r, z = (1 - u) * 12
    path.push([x, y, z, w, w * .89])
    if (i % 3 === 0 || i === 160) {
      const ridge = new T.TorusGeometry(w, i === 160 ? .84 : w * .049, 9, 48)
      ridge.scale(1, .89, 1).rotateX(PI / 2).rotateZ(.26 - a).translate(x, y, z)
      j.paint(ridge, i % 6 === 0 ? '#dbacbf' : p.pearl)
    }
  }
  j.tube('#efe1e6', path, 0, p.pink, 2)
  const [x, y, z, w] = path[160]!
  const lip = j.joint(x, y, z)
  lip.rotation.z = .26 - 5.2 * PI + .14
  lip.oval('#cb9fb5', 0, 0, 0, w, 1.4, .89 * w)
  lip.oval(p.wine, 0, 1.04, 0, w * .81, 1, .75 * w)
}

export function relic(id: 'bottle' | 'shell') {
  const scene = new T.Scene(), j = new Joint()
  if (id === 'bottle') {
    bottle(j, glass(p.glass, .13))
    j.rotation.set(.19, .08, -.28)
    glow(j, p.light, 0, -2, 3, 4.3, .52)
    j.scale.setScalar(27)
    j.position.set(253, -274, 0)
  } else {
    spiral(j)
    j.rotation.set(-.44, .25, -.4)
    j.scale.setScalar(6.5)
    j.position.set(214, -199, 0)
  }
  j.build(skin())
  scene.add(j)
  return scene
}
