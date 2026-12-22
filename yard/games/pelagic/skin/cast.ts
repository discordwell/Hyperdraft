import * as T from 'three'
import type { Act } from './palette.ts'
import { animals, figure, foes } from './figures.ts'
import type { Motion } from './poses.ts'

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
  const model = figure(id, depth, false, false, act !== 'blue' || torn || late, true)
  // Cinema adjusts a surface's colour for concealed and dimmed actors.
  const color = new T.Color()
  Object.assign(model.material, { color })
  model.material.uniforms['light'] = { value: color }
  // How pale it has gone: one that will die (the fight's stage).
  const pale = { value: 0 }
  model.material.uniforms['pale'] = pale
  model.material.vertexShader = wetVertex
  model.material.fragmentShader = wetFragment
  // The shell sets the outer group's rise every frame. Centre the rig inside it.
  const root = new ActorGroup()
  model.root.scale.x = flip ? -1 : 1
  const bounds = new T.Box3().setFromObject(model.root, true)
  model.root.position.copy(bounds.getCenter(new T.Vector3())).negate()
  root.scale.setScalar(1 / (bounds.max.y - bounds.min.y))
  root.add(model.root)
  return {
    root, animate: model.animate,
    // The fight holds a posture of its own making, and tints the whole animal by it.
    hold(m: Motion, light: number, ghost: number) {
      model.hold(m)
      color.setRGB(light, light, light)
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
    dye = vec4(c,pigment.a);
    gl_Position = projectionMatrix*modelViewMatrix*vec4(pos,1.);
  }`
const wetFragment = `
  uniform float time;
  uniform float pale;
  uniform vec3 light;
  varying vec4 dye;
  varying vec3 pos, N;
  vec3 wan(vec3 c){ return mix(c*light, vec3(.90,.92,.83)*(.62+.38*dot(c,vec3(.3,.5,.2))), pale); }
  void main(){
    vec3 c = dye.rgb;
    if (dye.a>.5 && dye.a<1.5) { gl_FragColor = vec4(wan(c),1.); return; }
    if (dye.a>2.5 && dye.a<4.5) {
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
    gl_FragColor = vec4(wan(c),1.);
  }`
