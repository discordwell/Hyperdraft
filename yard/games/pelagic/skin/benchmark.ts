import { world } from '../../../packages/shell/src/cinema/scene.tsx'
import { boxFor } from '../../../packages/shell/src/layout/screens.ts'
import { sparks } from './theatre.ts'

// Fixed Sparks encounter. The stage occupies the design box between
// the top bar and hand. world.size applies the shell's own buffer caps.
export function benchmark(width: number, height: number, frames: number) {
  const layout = boxFor({ w: width, h: height }, 'desk')
  if (!layout.ok) throw Error('No desk layout for this size')
  const { size, scale } = layout.box
  const surface = document.createElement('canvas')
  const heightPx = size.h * (1 - (54 + 196) / 768)
  surface.style.cssText = `position:absolute;inset:0;width:${size.w}px;height:${heightPx}px`
  document.body.append(surface)
  let live: ReturnType<typeof world> | undefined
  try {
    const stage = live = world(surface, sparks, 'sparks')
    stage.size(scale)
    const gl = surface.getContext('webgl2')!, pixel = new Uint8Array(4)
    if (!gl.getContextAttributes()?.antialias) throw Error('Cinema requires multisampling')
    const cast = [
      ['hero', -.72, -.37, 1.91], ['whisk', -.32, .94, .71], ['bosun', -.32, -.92, 1.05],
      ['pack_squid', .57, .81, .89], ['gulper', .39, -.69, 1.24]
    ] as const
    function draw(i: number) {
      const t = i / 60
      const pulse = (at: number) => Math.max(0, 1 - Math.abs(i - at) / 7)
      for (const [key, x, y, h] of cast) {
        const attack = key === 'bosun' ? pulse(15) : 0
        const hit = key === 'gulper' ? pulse(17) : 0
        stage.place(key, key, x * stage.camera.right + attack * .46, y, h, t, attack, hit, 0, 1)
      }
      stage.draw(t)
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
    }
    for (let i = -5; i < 0; i++) draw(i)
    const start = performance.now()
    for (let i = 0; i < frames; i++) draw(i)
    return { stageMs: (performance.now() - start) / frames, buffer: [surface.width, surface.height] }
  } finally {
    live?.destroy()
    surface.remove()
  }
}
