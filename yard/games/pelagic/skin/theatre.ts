import { createElement } from 'react'
import * as T from 'three'
import type { StageProps, Theatre as Stage } from '../../../packages/shell/src/game.ts'
import { makeStage } from '../../../packages/shell/src/cinema/stage.tsx'
import { makeTitle, type Cinema } from '../../../packages/shell/src/cinema/scene.tsx'
import { animals, figure, foes } from './figures.ts'
import type { Act } from './palette.ts'
import { backdropTexture, plateKind } from './places.ts'

export function depthOf(backdrop: string): Act {
  const parts = backdrop.split(/[./-]/)
  if (parts.some(x => ['bottom', 'plain', '3', 'a3', 'carmine'].includes(x))) return 'bottom'
  if (parts.some(x => ['sparks', 'canyon', '2', 'a2', 'glim'].includes(x))) return 'sparks'
  return 'blue'
}

export function makeWorld(backdrop: string, title = false) {
  const act = title ? 'blue' : depthOf(backdrop)
  const kind = title ? 'home' : plateKind(backdrop)
  const texture = backdropTexture(act, kind)
  // The sea camera is perspective. Project the held painting across its full viewport.
  const root = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: { painting: { value: texture } },
    vertexShader: `
      varying vec2 tex;
      void main() { tex = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: `
      varying vec2 tex;
      uniform sampler2D painting;
      void main() { gl_FragColor = texture2D(painting, tex); }`
  }))
  root.frustumCulled = false
  return { root, animate() {} }
}

const aliases: Record<string, string> = {
  hero: 'maren', villain: 'carmine', squid: 'pack_squid', 'pack-squid': 'pack_squid',
  'hairy-crab': 'hairy_crab', crab: 'hairy_crab', 'auntie-glim': 'glim'
}

export function makeCast(key: string, act: Act = 'blue', torn = false) {
  const bare = key.split('/').at(-1)!.replace(/^(char|person)\./, '').split('.')[0]!.replace(/-late$/, '')
  const name = aliases[bare] ?? bare
  const id = name === 'whale' ? name : animals.find(a => a === name)
  if (!id) throw Error('Unknown Pelagic animal ' + key)
  const late = key.endsWith('-late')
  const depth = late && id === 'maren' ? 'bottom' : act
  const model = figure(id, depth, false, false, act !== 'blue' || torn || late)
  // The shell sets the outer group's rise every frame. Centre the rig inside it.
  const root = new T.Group()
  model.root.scale.x = foes.includes(id) ? -1 : 1
  const bounds = new T.Box3().setFromObject(model.root, true)
  model.root.position.copy(bounds.getCenter(new T.Vector3())).negate()
  root.scale.setScalar(1 / (bounds.max.y - bounds.min.y))
  root.add(model.root)
  return { root, animate: model.animate }
}

function style(act: Act, torn = false): Cinema {
  return {
    makeWorld, makeCast: key => makeCast(key, act, torn),
    rim: 0xcfef8c, key: 0xfcfff5, accent: 0xb8e05a,
    titleX: -.39, titleY: .41, titleHeight: 1.48, turn: 0, float: 0
  }
}

export const limeMat = style('blue')
export const sparks = style('sparks')
export const bottom = style('bottom')
const stages = { blue: makeStage(limeMat), sparks: makeStage(sparks), bottom: makeStage(bottom) }
const shelfBoss = makeStage(style('blue', true))
export const Theatre: Stage = (props: StageProps) => {
  const backdrop = props.scene.backdrop
  const stage = backdrop.includes('broadbill') ? shelfBoss : stages[depthOf(backdrop)]
  return createElement(stage, props)
}
export const Title = makeTitle(limeMat)
