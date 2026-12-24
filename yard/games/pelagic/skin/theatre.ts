import type { Cinema } from '../../../packages/shell/src/cinema/scene.tsx'
import { makeCast } from './cast.ts'
import { makeWorld } from './seabed.ts'

/** The Sparks' sea and its figures in the shell's cinema, for the packet's own page and its frame time (benchmark.ts); the fight's stage is client/board/stage.tsx. */
export const sparks: Cinema = {
  makeWorld, makeCast: key => makeCast(key, 'sparks'),
  rim: 0xcfef8c, key: 0xfcfff5, accent: 0xb8e05a,
  titleX: -.39, titleY: .41, titleHeight: 1.48, turn: 0, float: 0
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
    // A page opened with `?nowebgl` asks for the flat drawings.
    const flat = typeof location !== 'undefined' && new URLSearchParams(location.search).has('nowebgl')
    const gl = flat || typeof document === 'undefined' ? null : document.createElement('canvas').getContext('webgl2')
    webgl2 = gl !== null && gl !== undefined
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    webgl2 = false
  }
  return webgl2
}
/** Forget the answer (a test's). */
export const forgetWebgl2 = (): void => { webgl2 = null }
