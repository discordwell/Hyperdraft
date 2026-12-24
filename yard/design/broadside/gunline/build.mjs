// node build.mjs : puts the rules, the page and three.js into one file, index.html
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { join, dirname } from 'node:path'
const here = dirname(fileURLToPath(import.meta.url)), yard = join(here, '../../..'), pnpm = join(yard, 'node_modules/.pnpm')
const at = readdirSync(pnpm).find((d) => /^rolldown@\d/.test(d))
const { rolldown } = await import(pathToFileURL(join(pnpm, at, 'node_modules/rolldown/dist/index.mjs')).href)
const b = await rolldown({ input: join(here, 'page.js'), resolve: { alias: { three: join(yard, 'packages/shell/node_modules/three/build/three.module.js') } }, logLevel: 'warn' })
const { output } = await b.generate({ format: 'esm', minify: true })
const js = output[0].code.replace(/<\/script/g, '<\\/script')
const html = readFileSync(join(here, 'page.html'), 'utf8').replace('/*CSS*/', () => readFileSync(join(here, 'page.css'), 'utf8')).replace('/*JS*/', () => js)
writeFileSync(join(here, 'index.html'), html)
console.log(`index.html ${(html.length / 1024).toFixed(0)} KB`)
