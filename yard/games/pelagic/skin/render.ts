// Run from yard/. Bundle in memory so the only output is the requested pictures and their index.
import { mkdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, basename, join, relative, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { build } from '../../../packages/shell/node_modules/vite/dist/node/index.js'
import { openInSlot } from '../../../packages/lock/src/index.ts'
import { SOFTWARE } from '../../../loops/picture-diff.ts'
import { TARGETS } from '../../../harness/targets.ts'
import type { Job } from './page.ts'

const yard = resolve(import.meta.dirname, '../../..')
const repo = dirname(yard)
const shell = join(yard, 'packages/shell')
const { chromium } = createRequire(join(shell, 'package.json'))('@playwright/test') as typeof import('@playwright/test')
const { values } = parseArgs({ options: {
  only: { type: 'string' }, out: { type: 'string' }, work: { type: 'string' }
} })
const root = join(repo, 'art-runs/yard-pelagic')
const out = resolve(values.out ?? join(root, 'final/lime-mat'))
const style = values.out ? undefined : join(root, 'style/lime-mat')
const work = resolve(values.work ?? tmpdir())
const filters = values.only?.split(',').map(s => s.trim())
const frames = 36
type Render = {
  path: string, kind: string, width: number, height: number, pose: string | null,
  ms?: number, words?: number, stageMs?: number, buffer?: number[]
}
const rendered: Render[] = [], copies: Render[] = []
const command = [
  'node', relative(yard, import.meta.filename),
  ...(values.only ? ['--only', JSON.stringify(values.only)] : []),
  ...(values.out ? ['--out', JSON.stringify(relative(yard, out))] : []),
  ...(values.work ? ['--work', JSON.stringify(relative(yard, work))] : [])
].join(' ')

async function bundle() {
  const built = await build({
    root: shell, configFile: false, publicDir: false, logLevel: 'error',
    define: { 'process.env.NODE_ENV': '"production"' },
    resolve: { alias: { three: join(shell, 'node_modules/three'), react: join(shell, 'node_modules/react') } },
    build: {
      write: false, target: 'esnext', minify: false,
      lib: { entry: join(import.meta.dirname, 'page.ts'), name: 'LimeMat', formats: ['iife'] }
    }
  })
  const result = Array.isArray(built) ? built[0] : built
  if (!result || !('output' in result)) throw Error('No browser bundle')
  return result.output.find((part: { type: string }) => part.type === 'chunk')!.code
}

async function save(name: string, image: Buffer, info: Omit<Render, 'path'>) {
  async function put(dir: string, list: Render[]) {
    const file = join(dir, name + '.png')
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, image)
    list.push({ path: relative(repo, file), ...info })
  }
  await put(out, rendered)
  if (style && name.includes('/')) await put(style, copies)
}

async function index(dir: string, list: Render[]) {
  if (!list.length) return
  const data = { command, frames, rendered: list }
  await writeFile(join(dir, 'renders.json'), JSON.stringify(data, null, 2) + '\n')
}

function matches({ name }: Job) {
  return !filters || filters.some(f => {
    const match = (s: string) => f.endsWith('*') ? s.startsWith(f.slice(0, -1)) : s === f
    return match(name) || match(basename(name).replace(/-\d+x\d+$/, ''))
  })
}

async function photograph(script: string) {
  // Keep Chromium's socket name short even when the scratch directory is deep.
  await mkdir(work, { recursive: true })
  process.chdir(work)
  const temp = process.platform === 'linux' ? '/proc/' + process.pid + '/cwd' : work
  process.env['TMPDIR'] = temp
  const env = { ...process.env, XDG_CONFIG_HOME: temp, XDG_CACHE_HOME: temp }
  const browser = await openInSlot('Pelagic lime mat', () =>
    chromium.launch({ headless: true, args: SOFTWARE, env }))
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1 })
    const errors: string[] = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
    await page.addScriptTag({ content: script })
    const jobs = await page.evaluate(() => window.__look.list())
    for (const job of jobs.filter(matches)) {
      const { name, width, height } = job
      const kind = name.split(/[./]/)[0]!
      const pose = kind === 'char' ? name.split('.')[2]! : kind === 'person' ? 'idle' : null
      await page.setViewportSize({ width, height })
      await page.evaluate(key => window.__look.draw(key), name)
      const png = await page.screenshot({ omitBackground: job.transparent ?? false })
      const result: Omit<Render, 'path'> = { kind, width, height, pose }
      if (job.frameTime) {
        const words = await page.evaluate(() => Array.from(document.querySelectorAll('svg text'))
          .filter(el => el.getClientRects().length > 0)
          .reduce((sum, el) => sum + (el.textContent?.match(/[\p{L}]+/gu)?.length ?? 0), 0))
        if (words > TARGETS['screen.words-at-rest-fight'].value) throw Error(name + ' has too many words')
        result.words = words
        result.ms = await page.evaluate(([key, n]) => window.__look.frameTime(key, n), [name, frames] as const)
        if (name.startsWith("screens/fight-sparks-")) {
          const stage = await page.evaluate(([w, h, n]) => window.__look.benchmark(w, h, n),
            [width, height, frames] as const)
          Object.assign(result, stage)
        }
      }
      await save(name, png, result)
      if (job.mask) {
        await page.evaluate(key => window.__look.mask(key), name)
        await save(join(dirname(name), 'masks', basename(name)), await page.screenshot(),
          { kind: 'mask', width, height, pose: null })
      }
      if (errors.length) throw Error(name + ' ' + errors.join('\n'))
      console.log(name, result.ms === undefined ? '' : result.ms.toFixed(2) + ' ms')
    }
    if (!rendered.length) throw Error('No matching jobs')
    await index(out, rendered)
    if (style) await index(style, copies)
  } finally { await browser.close() }
}

await photograph(await bundle())
