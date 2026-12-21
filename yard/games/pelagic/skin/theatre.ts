import { createElement, useEffect, useLayoutEffect } from 'react'
import type { StageProps, StageScene, Theatre as Stage } from '../../../packages/shell/src/game.ts'
import { makeStage } from '../../../packages/shell/src/cinema/stage.tsx'
import { StageFallback } from '../../../packages/shell/src/stage/fallback.tsx'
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
// Cinema normalises by height alone. A bill or a whip tail still has to fit its row. The client fits its scene with
// this as it lays the fight out (client/table.tsx `layoutFor`), so the page's plates, intents and drop targets stand on
// the figures as drawn; the stage draws the scene it is given (T7 r2's fixer, 2026-12-20: fitted here again, the page
// placed every intent over a head 120 px above the drawn one and every target in a column a squid's tail ran out of).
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

/** A figure's drawing's width at a height, by the drawing's own proportions (a squid's tail and all); upright, 0.6 of it. */
export function widthAt(art: string, backdrop: string, height: number): number {
  const subject = subjectOf(art)
  if (!subject) return height * 0.6
  const size = profile(subject.id, depthOf(backdrop), true)
  return height * size.w / size.h
}

/**
 * Whether this browser makes a WebGL2 context, asked once a page by making one and letting it go. The shell asks only
 * whether `WebGL2RenderingContext` exists (cinema/available.ts), which it does where WebGL is switched off or the GPU is
 * blocked; there the 3D stage failed outside React's render, the shell's fallback never took over, and the fight showed
 * no figure (the slice's p1 looker-rules, 2026-12-20; LN2038; ask T7-webgl-context to the harness).
 */
let webgl2: boolean | null = null
export function makesWebgl2(): boolean {
  if (webgl2 !== null) return webgl2
  try {
    const gl = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('webgl2')
    webgl2 = gl !== null && gl !== undefined
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    webgl2 = false
  }
  return webgl2
}
/** Forget the answer (a test's). */
export const forgetWebgl2 = (): void => { webgl2 = null }

/**
 * The stage where this browser makes no WebGL2 context (LN2038, LN2049): the same figures and places drawn flat in code,
 * the game's own drawings (client/flat.tsx, the art table's stand-ins) laid as the shell's stage without WebGL lays them
 * (stage/fallback.tsx), every figure in its place at once and still, as that stage stands them. It threw in render
 * before, for the shell's 2D stage to take over; that stage asks for WebGL too, and threw on every frame with nothing on
 * the stage (T7 r2's looker-rules, finding 1; ask T7-webgl-context to the harness).
 */
export function FlatStage(props: StageProps) {
  const scene = props.scene
  const { rect } = scene
  const { onApi, onPresent } = props
  useEffect(() => onApi(null), [onApi])
  useLayoutEffect(() => onPresent(scene.figures.map(f => f.id)), [onPresent, props.scene])
  return createElement('div', { 'data-region': 'stage', 'data-flat': '', 'aria-hidden': 'true', style: { position: 'absolute', left: rect.x, top: rect.y, width: rect.w, height: rect.h, overflow: 'hidden' } },
    createElement(StageFallback, { scene, table: props.table, art: props.art, tokens: props.tokens }))
}

export const Theatre: Stage = (props: StageProps) => {
  if (!makesWebgl2()) return createElement(FlatStage, props)
  const backdrop = props.scene.backdrop
  const stage = backdrop.includes('broadbill') ? shelfBoss : stages[depthOf(backdrop)]
  return createElement(stage, props)
}
export const Title = makeTitle(limeMat)
