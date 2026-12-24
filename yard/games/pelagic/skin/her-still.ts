// Makes skin/her.webp: Maren as she comes on the title (title.ts at its first moment), by herself. It stands on the page
// before the script, inside the page itself, so she is what is seen first; the living one takes its place without a step.
// Make it anew when how she looks or lies at first is changed. Run from yard/: node games/pelagic/skin/her-still.ts
import { spawnSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { launch } from '../../../packages/shell/gfx/browser.ts'
import { build } from '../../../packages/shell/node_modules/vite/dist/node/index.js'
import { REACH } from './her.ts'

/** How tall she is in it, and its WebP quality: it is in the page, and nothing of the page shows before all of it has come. */
const [TALL, QUALITY] = [480, 30]
/** It is drawn this much larger, and made small. */
const LARGER = 3
/** Her edge in this many steps from clear to whole: a WebP holds that part of a picture without loss, and it was most of it. */
const EDGE = 4

const shell = resolve(import.meta.dirname, '../../../packages/shell')
const built = await build({
  root: shell, configFile: false, publicDir: false, logLevel: 'error',
  resolve: { alias: { three: join(shell, 'node_modules/three') } },
  build: { write: false, target: 'esnext', lib: { entry: join(import.meta.dirname, 'title.ts'), name: 'Her', formats: ['iife'] } },
})
const [out] = [built].flat() as { readonly output: readonly { readonly type: string; readonly code?: string }[] }[]
const browser = await launch()
try {
  const page = await browser.newPage()
  await page.addScriptTag({ content: out!.output.find(o => o.type === 'chunk')!.code! })
  const { png, w, h, cut, far } = await page.evaluate(([tall, larger, r]) => {
    const { meet } = (globalThis as unknown as { Her: typeof import('./title.ts') }).Her
    const [w, h] = [Math.round((r.left + r.right) * tall), Math.round((r.top + r.bottom) * tall)]
    const canvas = document.createElement('canvas'), flat = document.createElement('canvas')
    const her = meet(canvas, true, true)
    her.size({ w: w * larger, h: h * larger, ratio: 1, x: r.left / (r.left + r.right), y: r.top / (r.top + r.bottom), tall: 1 / (r.top + r.bottom) })
    her.draw(0)
    ;[flat.width, flat.height] = [canvas.width, canvas.height]
    const on = flat.getContext('2d')!
    on.drawImage(canvas, 0, 0)
    const { data } = on.getImageData(0, 0, flat.width, flat.height)
    let [x0, x1, y0, y1] = [flat.width, 0, flat.height, 0]
    for (let y = 0; y < flat.height; y++) for (let x = 0; x < flat.width; x++) if (data[(y * flat.width + x) * 4 + 3]! > 0) [x0, x1, y0, y1] = [Math.min(x0, x), Math.max(x1, x), Math.min(y0, y), Math.max(y1, y)]
    const far = [r.left - x0 / tall / larger, x1 / tall / larger - r.left, r.top - y0 / tall / larger, y1 / tall / larger - r.top]
    const cut = x0 === 0 || y0 === 0 || x1 === flat.width - 1 || y1 === flat.height - 1
    return { png: flat.toDataURL('image/png'), w, h, cut, far }
  }, [TALL, LARGER, REACH] as const)
  console.log(`she reaches ${far.map(v => v.toFixed(3)).join(', ')} (left, right, top, bottom)`)
  if (cut) throw new Error('that is over the edge of her picture: her.ts REACH is too small')
  const file = join(import.meta.dirname, 'her.webp')
  const made = spawnSync('ffmpeg', ['-v', 'error', '-i', '-', '-vf', `scale=${w}:${h}:flags=lanczos,format=rgba,lutrgb=a='round(val*${EDGE}/255)*255/${EDGE}'`, '-c:v', 'libwebp', '-quality', String(QUALITY), '-compression_level', '6', '-f', 'webp', '-'], { input: Buffer.from(png.split(',')[1]!, 'base64'), maxBuffer: 1e8 })
  if (made.status !== 0) throw new Error(made.stderr.toString())
  writeFileSync(file, made.stdout)
  console.log(`${file}: ${w} by ${h}, ${(made.stdout.length / 1024).toFixed(1)} KB`)
} finally {
  await browser.close()
}
