import * as T from 'three'
import { p, water, type Act } from './palette.ts'
import { depthOf, plateKind, type Place } from './places.ts'
import { figure } from './figures.ts'
import { Joint } from './sculpt.ts'
import { relief } from './relief.ts'
import { turns, waterOf } from './waters.ts'

const { exp, sin, max, min } = Math
const rgb = (ink: string) => new T.Color(ink).convertLinearToSRGB()

// The broad light is sampled once at the vertices. No per-pixel lighting pass on the scenery.
export function beamColors(act: Act) {
  const w = water[act]
  const top = rgb(w.high), mid = rgb(w.mid), foot = rgb(w.low)
  const core = rgb(p.core), light = rgb(p.light), gold = rgb('#fff79b')
  return (u: number, v: number) => {
    const y = min(1,v*1.92), x = u-.5
    const c = y < .5 ? top.clone().lerp(mid, y*2) : mid.clone().lerp(foot, y*2-1)
    if (act === 'blue') {
      const ray = x+v*.33-.12
      const rays = sin(41*ray)*.08+sin(109*ray)*.04 + sin(19*ray)*.09
      c.lerp(light, (.78+rays)*exp(-ray*ray*6-y*y*.7))
      c.lerp(gold, .91*exp(-ray*ray*23-y*y*5))
      c.lerp(core, max(0,sin(ray*53))**8*.43*(1-y))
    } else if (act === 'sparks') {
      const ray = x-.22*(y-.4)
      c.lerp(rgb('#70d961'), .84*exp(-ray*ray*27-(y-.52)**2*3))
      c.lerp(core,.38*exp(-ray*ray*61-(y-.24)**2*16))
    } else {
      const edge = Math.abs(x)-.39
      c.lerp(rgb('#ad6ca5'), .67*exp(-x*x*6-(y-.63)**2*11))
      c.lerp(gold, .95*exp(-edge*edge*102-(y-.62)**2*4))
      c.lerp(core, .14*exp(-x*x*11-y*y*9))
    }
    if (act !== 'bottom') c.lerp(light, .84*exp(-x*x*6-(y-1)**2*13))
    return c
  }
}

const base = { blue: '#247b70', sparks: '#554261', bottom: '#aaa2b4' }
function poolColors(act: Act, kind: Place) {
  const silt = rgb(water[act].ground), shade = rgb(base[act])
  const green = rgb(act === 'sparks' ? '#b8e34b' : p.light)
  const center = rgb(act === 'blue' ? '#fcf3a3' : act === 'bottom' ? p.glow : '#f4f38f')
  return (u: number, v: number) => {
    const x = u-.5, y = v-.712
    const ripple = sin(v*137+sin(u*16))*.018 + sin(v*47+u*11)*.013
    const c = silt.clone().lerp(shade, min(1,(v-.76)**2*10+x*x*1.2))
    if (act === 'blue') c.lerp(rgb('#339d93'), .96*exp(-x*x*2-(y-.28)**2*138))
    if (act === 'bottom') c.lerp(rgb('#af94be'),.58)
    const width = act === 'sparks' ? 3.25 : act === 'bottom' ? 4.95 : 4.1
    const pool = exp(-1*((x*x*width+y*y*13)**2))
    if (act !== 'blue') {
      const reflected = rgb(act === 'sparks' ? '#3ba769' : '#4ad18e')
      c.lerp(reflected,.84*exp(-x*x*2-y*y*12))
    }
    if (act === 'bottom') c.lerp(rgb('#438f71'), .75*exp(-x*x*3-(y-.24)**2*111))
    c.lerp(green, min(1,pool*.99+ripple))
    c.lerp(center, (kind === 'boss' ? .9 : .77)*exp(-x*x*12-y*y*66))
    if (act === 'bottom') c.lerp(rgb(p.heat),.75*exp(-1*(Math.abs(x)-.44)**2*111-(y+.16)**2*99))
    return c
  }
}

// In Cinema, the perspective camera sits at z=5 and sees one unit of height per unit of distance.
// A sloping surface reaches both rows of shadows. Subdivide towards the vanishing line.
function surface(act: Act, kind: Place, ground: boolean, material: T.Material) {
  const paint = ground ? poolColors(act,kind) : beamColors(act)
  const mesh = new T.PlaneGeometry(1, 1, ground ? 32 : act === 'blue' ? 88 : 32, ground ? 13 : 10)
  const points = mesh.getAttribute('position')
  const dye = new T.Float32BufferAttribute(new Float32Array(points.count*4),4)
  for (let i=0; i<points.count; i++) {
    const u = .5+points.getX(i)*(ground ? 1.06 : 1.01), t = .5-points.getY(i)
    const swell = sin(u*22+t*3)*.007+sin(u*51)*.003
    const v = ground ? .486+t**1.5*.55+swell : -.01+.516*t
    const d = ground ? .8/(v-.442-swell) : 42
    points.setXYZ(i,(u-.5)*2*d,(.5-v)*d,0)
    points.setZ(i,(ground ? 5 : 42)-d)
    const c = paint(u,v)
    dye.setXYZW(i,c.r,c.g,c.b,0)
  }
  mesh.setAttribute('pigment', dye)
  const panel = new T.Mesh(mesh,material)
  panel.name = ground ? 'pool' : 'shafts'
  panel.position.z = ground ? 0 : -37
  panel.renderOrder = ground ? 3 : 43
  panel.frustumCulled = false
  return panel
}

export function mist(distance: number) {
  return T.MathUtils.smoothstep(distance, 2, 32)*.78
}

function stone(act: Act, own = turns(null)) {
  return new T.ShaderMaterial({
    uniforms: { bounce: { value: rgb(act === 'blue' ? '#aedd88' : '#b8df58') }, fog: { value: rgb(water[act].fog) } },
    vertexShader: `
      uniform vec3 fog;
      uniform vec3 bounce;
      attribute vec4 pigment;
      varying vec3 hue;
      ${own}
      void main() {
        vec4 view = modelViewMatrix * vec4(position,1.);
        vec3 n = normalize(normalMatrix * normal);
        float key = clamp(dot(n,vec3(-.59,.73,.38)),0.,1.);
        float veil = smoothstep(2.,32.,-view.z)*.78;
        vec3 lit = pigment.rgb * (.82+.26*key) + vec3(.08,.08,.052)*key*key;
        hue = mix(max(lit,vec3(.17,.22,.21)), fog, veil);
        float edge = abs(view.x / view.z);
        float light = smoothstep(-.29,.02,view.y / view.z) * (1.-smoothstep(.38,.96,edge));
        hue = mix(hue,bounce, light * ${act === 'bottom' ? '.18' : '.86'});
        gl_Position = projectionMatrix * view;
        gl_Position.x = view.x;
        hue = turned(hue,gl_Position);
      }`,
    fragmentShader: `varying vec3 hue; void main() { gl_FragColor = vec4(hue,1.); }`
  })
}

function waterLight(ground: boolean, own = turns(null)) {
  return new T.ShaderMaterial({
    depthWrite: ground,
    vertexShader: `
      attribute vec4 pigment;
      varying vec3 hue;
      ${own}
      void main() {
        vec4 view = modelViewMatrix*vec4(position,1.);
        gl_Position = projectionMatrix*view;
        gl_Position.x = view.x;
        hue = turned(pigment.rgb,gl_Position);
      }`,
    fragmentShader: `varying vec3 hue; void main() { gl_FragColor = vec4(hue,1.); }`
  })
}

const travel = new T.Vector3(.053, .009, .012)

// The drift is a translation. In each 800-unit layer the eye stays inside a small
// box around (800,-400,800). Cull a face only if it stays hidden over that whole box.
function visibleFaces(g: T.BufferGeometry, distance: number) {
  const eye = new T.Vector3(800,-400,800)
  const margin = travel.clone().multiplyScalar(800/distance)
  const position = g.getAttribute('position')
  const points = Array.from({ length: position.count }, (_,i) => new T.Vector3().fromBufferAttribute(position,i))
  const outside = points.map(({x,y,z}) => {
    const w = eye.z-z+margin.z, h = w/2
    if (x < eye.x-w-margin.x) return 1
    if (x > eye.x+w+margin.x) return 2
    if (y < eye.y-h-margin.y) return 3
    if (y > eye.y+h+margin.y) return 4
    return 0
  })
  const normal = new T.Vector3(), offset = new T.Vector3()
  const faces = []
  const indices = g.index!.array
  for (let i=0; i<indices.length; i+=3) {
    const a = indices[i]!, b = indices[i+1]!, c = indices[i+2]!
    if (outside[a] && outside[a] === outside[b] && outside[a] === outside[c]) continue
    normal.crossVectors(normal.subVectors(points[b]!,points[a]!), offset.subVectors(points[c]!,points[a]!))
    const facing = normal.dot(offset.subVectors(eye,points[a]!))
    const shift = Math.abs(normal.x)*margin.x + Math.abs(normal.y)*margin.y + Math.abs(normal.z)*margin.z
    if (facing + shift > 0) faces.push(a,b,c)
  }
  g.setIndex(faces)
}

function fallen(root: T.Group) {
  const model = figure('whale', 'bottom')
  model.root.scale.set(-.059,.059,.059)
  model.root.position.set(3.24,2.55,-5)
  model.root.name = 'whale'
  model.material.uniforms['water']!.value = rgb(water.bottom.fog)
  model.material.uniforms['mist']!.value = .68
  root.add(model.root)
}

export function makeWorld(backdrop: string, title = false) {
  const act = title ? 'blue' : depthOf(backdrop)
  const kind = title ? 'home' : plateKind(backdrop)
  const own = turns(title ? null : waterOf(backdrop))
  const root = new T.Group(), solid = stone(act,own)
  root.add(surface(act,kind,false,waterLight(false,own)), surface(act,kind,true,waterLight(true,own)))
  const forms = new Map<Joint,number>()
  relief(act,kind,(name,d) => {
    const part = new Joint(false)
    part.distant = true
    part.name = name
    forms.set(part,d)
    return part
  })
  for (const [part,d] of forms) {
    part.build(solid)
    part.scale.setScalar(d/800)
    part.position.set(-d,d*.5,5-d)
    part.traverse(child => {
      // Group order supersedes mesh order in Three. Keep all the opaque forms
      // in one group order so the shaft plane is drawn last, behind the rocks.
      if (!(child instanceof T.Mesh)) return
      visibleFaces(child.geometry,d)
      child.frustumCulled = false
      child.renderOrder = d
    })
    root.add(part)
  }
  if (act === 'bottom' && kind === 'boss') fallen(root)
  function animate(time: number) {
    const drift = sin(time*.81)
    root.position.set(travel.x*drift,travel.y*sin(time*1.62),travel.z*drift)
  }
  return { root, animate }
}
