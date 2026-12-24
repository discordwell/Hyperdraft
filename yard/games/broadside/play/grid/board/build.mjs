// node build.mjs <toy folder>: the toy's rules.mjs and words.mjs on the table, with three 0.180 and the letters, into the toy's own index.html. One file, no network.
// A toy that wants more than mountTable gives puts a page.js beside its rules; then that is the entry.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { lettered } from './letters.js'
const here = dirname(fileURLToPath(import.meta.url)), yard = join(here, '../../../../..'), pnpm = join(yard, 'node_modules/.pnpm'), toy = resolve(process.argv[2] ?? join(here, '../sample'))
const { rolldown } = await import(pathToFileURL(join(pnpm, readdirSync(pnpm).find((d) => /^rolldown@\d/.test(d)), 'node_modules/rolldown/dist/index.mjs')).href)
const entry = `import { mountTable } from ${JSON.stringify(join(here, 'table.js'))}; import * as rules from ${JSON.stringify(join(toy, 'rules.mjs'))}; import { WORDS } from ${JSON.stringify(join(toy, 'words.mjs'))}; window.table = mountTable(document.getElementById('table'), rules, WORDS)`
const own = join(toy, 'page.js'), b = await rolldown({ input: existsSync(own) ? own : 'toy', logLevel: 'warn', resolve: { alias: { three: join(yard, 'packages/shell/node_modules/three/build/three.module.js') } }, plugins: [{ name: 'toy', resolveId: (id, from) => (id === 'toy' ? '\0toy' : id.endsWith('.css?inline') ? join(dirname(from), id.slice(0, -7)) : null), load: (id) => (id === '\0toy' ? entry : id.endsWith('.css') ? { code: `export default ${JSON.stringify(readFileSync(id, 'utf8'))}`, moduleType: 'js' } : null) }] })
const { output } = await b.generate({ format: 'iife', minify: true })
const fonts = [['Barlow', 500], ['Barlow', 600], ['Barlow Condensed', 600], ['Barlow Condensed', 700]].map(([f, w]) => `@font-face{font-family:"${f}";font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(join(here, '../../kit/fonts', `${f.toLowerCase().replace(' ', '-')}-${w}.woff2`)).toString('base64')}) format("woff2")}`).join('')
const { WORDS } = await import(pathToFileURL(join(toy, 'words.mjs')).href)
writeFileSync(join(toy, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover"><title>${WORDS.title}</title><style>${fonts}${lettered(readFileSync(join(here, 'table.css'), 'utf8'))}</style></head><body><div id="table"></div><script>${output[0].code.replaceAll('</script', () => '<\\/script')}</script></body></html>`)
console.log(join(toy, 'index.html'), Math.round(readFileSync(join(toy, 'index.html')).length / 1024), 'KB')
