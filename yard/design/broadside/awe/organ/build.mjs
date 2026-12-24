// node build.mjs: page.js and all it uses, with three 0.180, into the one file index.html
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
const here = dirname(fileURLToPath(import.meta.url)), yard = join(here, '../../../..'), pnpm = join(yard, 'node_modules/.pnpm')
const { rolldown } = await import(join(pnpm, readdirSync(pnpm).find((d) => d.startsWith('rolldown@')), 'node_modules/rolldown/dist/index.mjs'))
const b = await rolldown({ input: join(here, 'page.js'), resolve: { alias: { three: join(yard, 'packages/shell/node_modules/three/build/three.module.js') } }, logLevel: 'warn' })
const { output } = await b.generate({ format: 'iife', name: 'page', minify: true })
const js = output[0].code.replaceAll('</script', '<\\/script'), css = readFileSync(join(here, 'page.css'), 'utf8'), body = readFileSync(join(here, 'page.html'), 'utf8')
writeFileSync(join(here, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover"><title>She is an instrument</title><style>${css}</style></head><body>${body}<script>${js}</script></body></html>`)
console.log(Math.round(readFileSync(join(here, 'index.html')).length / 1024), 'KB')
