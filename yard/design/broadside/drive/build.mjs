// node build.mjs: the rules of ../gunline untouched, the look of ../_look/opus, three 0.180 and the four faces, into the one file index.html
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'
const here = dirname(fileURLToPath(import.meta.url)), yard = join(here, '../../..'), pnpm = join(yard, 'node_modules/.pnpm'), at = readdirSync(pnpm).find((d) => /^rolldown@\d/.test(d)), text = (f) => readFileSync(join(here, f), 'utf8')
const { rolldown } = await import(pathToFileURL(join(pnpm, at, 'node_modules/rolldown/dist/index.mjs')).href)
const b = await rolldown({ input: join(here, 'page.js'), resolve: { alias: { three: join(yard, 'packages/shell/node_modules/three/build/three.module.js') } }, logLevel: 'warn' })
const { output } = await b.generate({ format: 'iife', minify: true })
const fonts = [['Barlow', 500], ['Barlow', 600], ['Barlow Condensed', 600], ['Barlow Condensed', 700]].map(([f, w]) => `@font-face{font-family:"${f}";font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(join(yard, 'games/broadside/client/fonts', `${f.toLowerCase().replace(' ', '-')}-${w}.woff2`)).toString('base64')}) format("woff2")}`).join('')
writeFileSync(join(here, 'index.html'), text('page.html').replace('/*CSS*/', () => text('page.css').replace('/*FONTS*/', () => fonts)).replace('/*JS*/', () => output[0].code.replaceAll('</script', '<\\/script')))
console.log(Math.round(readFileSync(join(here, 'index.html')).length / 1024), 'KB')
