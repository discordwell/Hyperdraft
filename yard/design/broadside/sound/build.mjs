// node build.mjs [page.ts index.html | look.ts <out.html>]: one entry and the game's own sound code, into one file.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'
const here = dirname(fileURLToPath(import.meta.url)), pnpm = join(here, '../../../node_modules/.pnpm')
const { rolldown } = await import(join(pnpm, readdirSync(pnpm).find((d) => d.startsWith('rolldown@')), 'node_modules/rolldown/dist/index.mjs'))
const [entry = 'page.ts', out = 'index.html'] = process.argv.slice(2)
const b = await rolldown({ input: join(here, entry), logLevel: 'warn' })
const { output } = await b.generate({ format: 'iife', minify: entry === 'page.ts' })
const js = output[0].code.replaceAll('</script', '<\\/script'), css = entry === 'page.ts' && existsSync(join(here, 'page.css')) ? readFileSync(join(here, 'page.css'), 'utf8') : ''
const fonts = join(here, '../../../games/broadside/client/fonts'), face = (name, weight, f) => `@font-face{font-family:"${name}";font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(join(fonts, f)).toString('base64')})}`
const faces = entry === 'page.ts' ? face('Barlow', 500, 'barlow-500.woff2') + face('Barlow', 600, 'barlow-600.woff2') + face('Barlow Condensed', 700, 'barlow-condensed-700.woff2') : ''
const file = resolve(here, out)
writeFileSync(file, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Student Driver: the sound</title><style>${faces}${css}</style></head><body><script>${js}</script></body></html>`)
console.log(file, Math.round(readFileSync(file).length / 1024), 'KB')
