// node build.mjs: page.js and all it uses, the style and two font files, into index.html.
import { rolldown } from '../../../node_modules/.pnpm/rolldown@1.3.4/node_modules/rolldown/dist/index.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
const here = dirname(fileURLToPath(import.meta.url)), mods = join(here, '../../../node_modules/.pnpm')
const b = await rolldown({ input: join(here, 'page.js'), resolve: { alias: { three: join(mods, 'three@0.180.0/node_modules/three/build/three.module.min.js') } }, logLevel: 'warn' })
const { output } = await b.generate({ format: 'iife', minify: true })
const font = readFileSync(join(mods, '@fontsource+league-gothic@5.3.0/node_modules/@fontsource/league-gothic/files/league-gothic-latin-400-normal.woff2')).toString('base64')
const css = readFileSync(join(here, 'page.css'), 'utf8'), js = output[0].code.replaceAll('</script', '<\\/script')
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>Crossfire</title><style>@font-face{font-family:"League Gothic";src:url(data:font/woff2;base64,${font}) format("woff2")}
${css}</style></head><body><div id="root"></div><script>${js}</script></body></html>`
writeFileSync(join(here, 'index.html'), html)
console.log('index.html', (html.length / 1e6).toFixed(2), 'MB')
