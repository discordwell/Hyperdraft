#!/usr/bin/env node
// Pictures of the pages' sets alone, without building the game: node _bench/sets.mjs kerb,garage:noon [desk|phone|both] [--data '{"a":1}'] [--eye '{"at":[..],"to":[..]}'] [--out /tmp/sets]
// Several at once, three at a time, each in its own page.
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { parseArgs } from 'node:util'
const { positionals: [list = 'kerb', form = 'desk'], values: o } = parseArgs({ allowPositionals: true, options: { data: { type: 'string', default: '{}' }, eye: { type: 'string', default: 'null' }, out: { type: 'string', default: '/tmp/sets' }, tag: { type: 'string', default: '' } } })
const here = dirname(fileURLToPath(import.meta.url)), yard = join(here, '../../..'), pnpm = join(yard, 'node_modules/.pnpm'), place = join(yard, 'games/broadside/client/place')
const { rolldown } = await import(join(pnpm, readdirSync(pnpm).find((d) => d.startsWith('rolldown@')), 'node_modules/rolldown/dist/index.mjs'))
mkdirSync(o.out, { recursive: true }); const entry = join(o.out, 'entry.js')
writeFileSync(entry, `import { makePlace } from ${JSON.stringify(join(place, 'place.js'))}\nimport { SETS } from ${JSON.stringify(join(place, 'sets.js'))}\nglobalThis.go = (name, act, data, eye, phone) => { if (eye) { const was = SETS[name].eye; SETS[name].eye = (...a) => ({ ...was(...a), ...eye }) } const c = document.querySelector('canvas'), p = makePlace(c, { phone, still: true }); p.resize(innerWidth, innerHeight); p.show(name, act, data); globalThis.place = p }`)
const b = await rolldown({ input: entry, resolve: { alias: { three: join(yard, 'packages/shell/node_modules/three/build/three.module.js') } }, logLevel: 'warn' }), js = (await b.generate({ format: 'iife' })).output[0].code
const { chromium } = createRequire(join(yard, 'packages/shell/package.json'))('@playwright/test')
const root = join(homedir(), '.cache/ms-playwright'), shell = readdirSync(root).filter((d) => d.startsWith('chromium_headless_shell-')).sort().reverse().flatMap((d) => readdirSync(join(root, d)).map((e) => join(root, d, e, 'chrome-headless-shell'))).find(existsSync)
const browser = await chromium.launch({ executablePath: shell, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const jobs = list.split(',').flatMap((x) => (form === 'both' ? ['desk', 'phone'] : [form]).map((f) => [x, f]))
await Promise.all([0, 1, 2].map(async () => {
  for (let j = jobs.shift(); j; j = jobs.shift()) {
    const [[name, act = 'dawn'], phone] = [j[0].split(':'), j[1] === 'phone'], file = join(o.out, `${name}-${act}${phone ? '-phone' : ''}${o.tag}.png`)
    const ctx = await browser.newContext(phone ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), page = await ctx.newPage(), bad = []
    page.on('pageerror', (e) => bad.push(String(e))); page.on('console', (m) => m.type() === 'error' && bad.push(m.text().slice(0, 600)))
    await page.setContent('<body style="margin:0"><canvas style="position:fixed;inset:0;width:100vw;height:100vh"></canvas>'); await page.addScriptTag({ content: js })
    await page.evaluate(([n, a, d, e, p]) => globalThis.go(n, a, d, e, p), [name, act, JSON.parse(o.data), JSON.parse(o.eye), phone]).catch((e) => bad.push(String(e)))
    await page.waitForFunction(() => document.querySelector('canvas').dataset.drawn === 'yes', undefined, { timeout: 40000 }).catch(() => bad.push('not drawn')); await page.screenshot({ path: file })
    console.log(file, JSON.stringify(await page.evaluate(() => globalThis.place?.info).catch(() => null)), ...bad); await ctx.close()
  }
}))
await browser.close()
