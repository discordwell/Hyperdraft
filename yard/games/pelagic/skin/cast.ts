import * as T from 'three'
import type { Act } from './palette.ts'
import { animals, figure, foes } from './figures.ts'
import type { Motion } from './poses.ts'
import { outline } from './palette.ts'
import { reachesOf, reaching } from './reach.ts'

const missing = new Set<string>()
const aliases: Record<string, string> = {
  hero: 'maren', villain: 'carmine', squid: 'pack_squid', 'pack-squid': 'pack_squid',
  'hairy-crab': 'hairy_crab', crab: 'hairy_crab', 'auntie-glim': 'glim'
}

export function subjectOf(key: string) {
  const bare = key.split('/').at(-1)!.replace(/^(char|person)\./, '').split('.')[0]!.replace(/-late$/, '')
  const name = Object.hasOwn(aliases, bare) ? aliases[bare] : bare.replace(/^(ally|foe)_/, '')
  const id = name === 'whale' ? name : animals.find(a => a === name)
  if (!id) return null
  const flip = bare.startsWith('foe_') || (!bare.startsWith('ally_') && foes.includes(id))
  return { id, flip } as const
}

// Cinema sets the opacity of its attack streak, flash and ring after animate().
// At matrix update the current frame's values are ready, before the render list
// is built. Skip only fully transparent additive draws with no depth writes.
class ActorGroup extends T.Group {
  private skipped = new Set<T.Material>()

  override updateMatrixWorld(force?: boolean) {
    super.updateMatrixWorld(force)
    for (const effect of this.parent?.children ?? []) {
      if (!(effect instanceof T.Sprite || effect instanceof T.Mesh)) continue
      const mat = effect.material
      if (!(mat instanceof T.Material) || mat.blending !== T.AdditiveBlending || mat.depthWrite) continue
      if (mat.opacity === 0 && mat.visible) {
        mat.visible = false
        this.skipped.add(mat)
      } else if (mat.opacity > 0 && this.skipped.delete(mat)) {
        mat.visible = true
      }
    }
  }
}

export function makeCast(key: string, act: Act = 'blue', torn = false) {
  const subject = subjectOf(key)
  if (!subject && !missing.has(key)) {
    missing.add(key)
    console.warn('Unknown Pelagic animal ' + key + ', using pack_squid')
  }
  const { id, flip } = subject ?? { id: 'pack_squid', flip: true }
  const late = key.endsWith('-late')
  const depth = late && id === 'maren' ? 'bottom' : act
  const model = figure(id, depth, false, false, act !== 'blue' || torn || late, true, act)
  // Cinema adjusts a surface's colour for concealed and dimmed actors.
  const color = new T.Color()
  Object.assign(model.material, { color })
  model.material.uniforms['light'] = { value: color }
  // How pale it has gone: one that will die (the fight's stage). From 1 to 2 it is lit instead, as it is struck.
  const pale = { value: 0 }
  model.material.uniforms['pale'] = pale
  // How far it has turned to glass, and how dark it is inside that: a skin with another in it (the Pram Bug's Prams).
  const [glass, gloom] = [{ value: 0 }, { value: 0 }]
  // How much of it is only its shape against the water: all but what shines on it by itself.
  const shape = { value: 0 }
  Object.assign(model.material.uniforms, { glass, gloom, shape })
  const cases = new Set<T.Material>()
  model.root.traverse(node => { if (node instanceof T.Mesh && node.material !== model.material && node.parent instanceof T.Mesh) { cases.add(node.material); node.renderOrder = 9 } })
  model.material.vertexShader = wetVertex
  model.material.fragmentShader = wetFragment
  // The shell sets the outer group's rise every frame. Centre the rig inside it.
  const root = new ActorGroup()
  model.root.scale.x = flip ? -1 : 1
  const bounds = new T.Box3().setFromObject(model.root, true)
  model.root.position.copy(bounds.getCenter(new T.Vector3())).negate()
  root.scale.setScalar(1 / (bounds.max.y - bounds.min.y))
  root.add(model.root)
  // Its parts and how each stands on the body, while they are away from it (`parts`).
  let loose: { part: T.Object3D, at: T.Vector3, turn: T.Quaternion }[] = []
  const middles = new Map<T.Object3D, T.Vector3>()
  return {
    root, animate: model.animate, body: model.body,
    // What it strikes with, in its own skin and ink; hung on nothing yet (client/board/cast.ts).
    reaches: () => reachesOf(model.body).map(r => reaching(r, model.material, outline[act])),
    // What is many comes apart: each part of its body, whose middle is at x, y from the body's own, so far from its place in
    // the view, turned on its own middle, with so much of its light. It holds until the next `hold`, which has it whole again.
    parts(of: (i: number, n: number, x: number, y: number) => { x: number, y: number, rot: number, light: number }) {
      const { body } = model, all = body.children.filter(x => x.children.length > 0), whole = color.clone(), z = new T.Vector3(0,0,1)
      loose = all.map(part => ({ part, at: part.position.clone(), turn: part.quaternion.clone() }))
      const [here, there] = [body.getWorldPosition(new T.Vector3()), new T.Vector3()]
      loose.forEach(({ part }, i) => {
        let mid = middles.get(part)
        if (!mid) middles.set(part, mid = body.worldToLocal(new T.Box3().setFromObject(part).getCenter(new T.Vector3())))
        const set = body.localToWorld(there.copy(mid)), q = of(i, all.length, set.x-here.x, set.y-here.y)
        const off = body.worldToLocal(there.set(here.x+q.x,here.y+q.y,here.z)), spin = new T.Quaternion().setFromAxisAngle(z,q.rot)
        part.position.sub(mid).applyQuaternion(spin).add(mid).add(off)
        part.quaternion.premultiply(spin)
        part.traverse(node => {
          if (node instanceof T.Mesh && node.material === model.material) node.onBeforeRender = () => {
            color.copy(whole).multiplyScalar(q.light)
            model.material.uniformsNeedUpdate = true
          }
        })
      })
    },
    // The fight holds a posture of its own making, and tints the whole animal by it.
    hold(m: Motion, light: number, ghost: number, clear = 0, dark = 0, shaped = 0) {
      for (const { part, at, turn } of loose) { part.position.copy(at); part.quaternion.copy(turn) }
      loose = []
      model.hold(m)
      glass.value = clear
      gloom.value = dark
      shape.value = shaped
      // Clear, it is laid over the water after what is solid of it, and its case last, so that only its edge shows through.
      for (const mat of [model.material, ...cases]) if (mat.transparent !== clear > .01) {
        mat.transparent = clear > .01
        mat.needsUpdate = true
      }
      // One that has gone red with what it ate (cephalopods.ts) is so all over.
      const flush = Number(model.body.userData['flush'] ?? 0)
      color.setRGB(light * (1 - .12 * flush), light * (1 - .7 * flush), light * (1 - .62 * flush))
      pale.value = ghost
    }
  }
}

// Move the broad wash, rim and pigment to vertices in Cinema. Keep the narrow crest of
// specular light and the skin spots in the pixel shader so neither swims across joints.
const wetVertex = `
  attribute vec4 pigment;
  varying vec4 dye;
  varying vec3 pos, N;
  void main(){
    pos = position;
    N = normalize(normalMatrix*normal);
    float key = dot(N,vec3(-.38,.79,.49));
    float shade = clamp(.53+.53*key,0.,1.);
    vec3 c = pigment.rgb*(.54+.53*shade)+vec3(.044,.018,.096)*(1.-shade);
    c += vec3(.11,.105,.125)*smoothstep(.62,1.,key);
    c += vec3(.10,.12,.06)*smoothstep(.58,1.,-N.y);
    if (pigment.a>.5 && pigment.a<1.5) c = pigment.rgb;
    // Maren's skin takes the light as it does on the title (title.ts, lit).
    if (pigment.a>2.5 && pigment.a<3.5) {
      float day = dot(N,vec3(-.36,.85,.4)), face = clamp(.5+.5*day,0.,1.);
      c = pigment.rgb*(mix(vec3(.42,.4,.6),vec3(1.2,1.17,1.05),face*face*(3.-2.*face))+vec3(.15,.035,.05)*smoothstep(-.55,.1,day)*(1.-smoothstep(.1,.7,day)));
      float cloud = .5+.5*sin(position.x*.1+1.3*sin(position.y*.11)+.8*sin(position.z*.08));
      c *= mix(vec3(1.),vec3(.8,.66,.8),.7*cloud);
    }
    dye = vec4(c,pigment.a);
    gl_Position = projectionMatrix*modelViewMatrix*vec4(pos,1.);
  }`
const wetFragment = `
  uniform float time;
  uniform float pale, glass, gloom, shape;
  uniform vec3 light;
  varying vec4 dye;
  varying vec3 pos, N;
  vec4 clear(vec3 c, vec3 n){
    float rim = pow(1.-abs(n.z), 1.6);
    float shine = pow(max(0.,dot(n,normalize(vec3(-.3,.7,.62)))), 30.);
    vec3 skin = mix(mix(vec3(.62,.93,.86), vec3(.14,.11,.23), gloom*(1.-rim)), vec3(.95,1.,.94), clamp(rim*.6+shine,0.,1.))*light;
    float through = clamp(mix(.16,.74,gloom)+.62*rim+.8*shine, 0., .96);
    return vec4(mix(c,skin,glass), mix(1.,through,glass));
  }
  vec3 wan(vec3 c){ return mix(mix(c*light, vec3(.90,.92,.83)*(.62+.38*dot(c,vec3(.3,.5,.2))), pale > 1. ? 0. : pale), vec3(1.,.99,.88), max(0.,pale-1.)); }
  // One freckle in each cell of her skin, none reaching out of its own.
  float freckles(vec3 q, float size){
    vec3 at = floor(q), r = fract(at*vec3(.1031,.103,.0973));
    r += dot(r,r.yxz+33.33);
    r = fract((r.xxy+r.yxx)*r.zyx);
    float k = size*(.35+.65*r.y);
    return 1.-smoothstep(k*.62,k,length(fract(q)-.32-.36*r));
  }
  void main(){
    vec3 c = dye.rgb;
    if (dye.a>.5 && dye.a<1.5) { gl_FragColor = clear(wan(c),normalize(N)); return; }
    if (dye.a>2.5 && dye.a<3.5) {
      vec3 n = normalize(N);
      vec3 q = mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*pos*.145+.4*sin(pos.yzx*.27);
      // An arm without strength has none (cephalopods.ts, spent).
      c = mix(c, c*vec3(.42,.3,.44), smoothstep(.03,.15,c.r-c.g)*max(.62*freckles(q,.42), .42*freckles(q*2.2+7.,.38)));
      float shine = max(0.,dot(n,vec3(-.22,.53,.82))), edge = 1.-clamp(n.z,0.,1.), wide = shine*shine;
      edge *= edge*edge;
      wide *= wide; wide *= wide;
      float small = wide*wide; small *= small; small *= small;
      c += .09*wide+.24*small;
      // Where she turns away she is deeper, up to her ink, and cooler below. A pale edge ran round her as a ragged line (2026-12-23).
      c = mix(c, vec3(.36,.44,.62), .22*edge*(1.-smoothstep(-.4,.4,n.y)))*(1.-.3*edge);
      gl_FragColor = clear(wan(c),n);
      return;
    }
    if (dye.a>3.5 && dye.a<4.5) {
      vec2 p = (pos.xy+pos.z*vec2(.42,-.31))*.14;
      vec2 t = fract(p)-.5+.22*sin(floor(p.yx)*3.7+floor(p)*.7);
      c *= .77+.23*smoothstep(.004,.085,dot(t,t));
    }
    vec3 n = normalize(N);
    float spec = max(0.,dot(n,vec3(-.22,.46,.86)));
    float rim = 1.-abs(n.z);
    spec *= spec;
    spec *= spec;
    spec *= spec;
    float hot = spec*spec*spec;
    hot *= hot;
    c += .085*spec + .39*hot*hot;
    c = mix(c,vec3(.92,.96,.81),rim*rim*.81);
    if (dye.a>1.5 && dye.a<2.5)
      c = mix(vec3(.87,.81,.85),c,.74+.26*cos(time*5.+pos.x*.32));
    gl_FragColor = clear(mix(wan(c),vec3(.012,.035,.045),shape),n);
  }`
