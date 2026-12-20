import { createElement } from 'react'
import type { StageProps, StageScene, Theatre as Stage } from '../../../packages/shell/src/game.ts'
import { makeStage } from '../../../packages/shell/src/cinema/stage.tsx'
import { makeTitle, type Cinema } from '../../../packages/shell/src/cinema/scene.tsx'
import type { Act } from './palette.ts'
import { depthOf } from './places.ts'
import { profile } from './profile.ts'
import { makeCast, subjectOf } from './cast.ts'
import { makeWorld } from './seabed.ts'
export { depthOf, makeCast, makeWorld }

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
// Cinema normalises by height alone. A bill or a whip tail still has to fit its row.
export function fitRow(scene: StageScene) {
  const act = depthOf(scene.backdrop)
  const figures = scene.figures.map(f => {
    const subject = subjectOf(f.art)
    if (!subject) return f
    const size = profile(subject.id, act, true)
    const { x, y } = f.feet
    const boss = subject.id === 'broadbill' || subject.id === 'carmine' || subject.id === 'glim'
    // Cinema leaves a margin around the actor inside the requested height.
    let room = Math.min(x, scene.rect.w-x)*(boss ? 2.03 : 1.87)
    for (const other of scene.figures) {
      if (other === f || Math.abs(other.feet.y-y) > 2) continue
      const span = Math.abs(other.feet.x-x)
      const share = f.height / (f.height+other.height)
      room = Math.min(room, span * share * 2)
    }
    const height = Math.min(f.height, room * size.h / size.w)
    const art = subject.flip === (f.faces === 'left') ? f.art :
      (f.faces === 'left' ? 'foe_' : 'ally_') + subject.id
    return { ...f, art, height }
  })
  return { ...scene, figures }
}

export const Theatre: Stage = (props: StageProps) => {
  const backdrop = props.scene.backdrop
  const stage = backdrop.includes('broadbill') ? shelfBoss : stages[depthOf(backdrop)]
  return createElement(stage, { ...props, scene: fitRow(props.scene) })
}
export const Title = makeTitle(limeMat)
