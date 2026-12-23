// node build.mjs: page.js and all it uses, the style and two typefaces, into index.html.
import { rolldown } from '../../../../node_modules/.pnpm/rolldown@1.3.4/node_modules/rolldown/dist/index.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
const here = dirname(fileURLToPath(import.meta.url)), mods = join(here, '../../../../node_modules/.pnpm')
const b = await rolldown({ input: join(here, 'page.js'), logLevel: 'warn' })
const { output } = await b.generate({ format: 'iife', minify: true })
const face = (name, file) => `@font-face{font-family:"${name}";src:url(data:font/woff2;base64,${readFileSync(join(mods, file)).toString('base64')}) format("woff2")}`
const faces = face('League Gothic', '@fontsource+league-gothic@5.3.0/node_modules/@fontsource/league-gothic/files/league-gothic-latin-400-normal.woff2') + face('Source Serif 4', '@fontsource+source-serif-4@5.3.1/node_modules/@fontsource/source-serif-4/files/source-serif-4-latin-400-normal.woff2')
const css = readFileSync(join(here, 'page.css'), 'utf8'), js = output[0].code.replaceAll('</script', '<\\/script')
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>The Lamplighter: orders and answers</title><style>${faces}\n${css}</style></head><body><div id="root"></div><script>${js}</script></body></html>`
writeFileSync(join(here, 'index.html'), html)
console.log('index.html', (html.length / 1e6).toFixed(2), 'MB')
