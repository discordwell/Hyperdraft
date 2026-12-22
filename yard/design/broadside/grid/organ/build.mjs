// node build.mjs: index.html, the sample's fight with her in it, on the board as join.mjs would have it. The board's own files stay as they are: the lines are changed in memory, on the way into the page.
// WARN=plain|cold|hatch|both node build.mjs /tmp/x.html: the same with one of the four warnings that were tried
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { COLD, JOIN, warning } from './join.mjs'
const here = dirname(fileURLToPath(import.meta.url)), yard = join(here, '../../../..'), pnpm = join(yard, 'node_modules/.pnpm'), out = resolve(process.argv[2] ?? join(here, 'index.html'))
const { rolldown } = await import(pathToFileURL(join(pnpm, readdirSync(pnpm).find((d) => /^rolldown@\d/.test(d)), 'node_modules/rolldown/dist/index.mjs')).href)
const CHANGES = { ...JOIN, 'table.js': warning(process.env.WARN) }
const change = (code, id) => { for (const [a, b] of CHANGES[id.split('/board/')[1]] ?? []) { if (!code.includes(a)) throw new Error(`the board no longer says: ${a.trim().slice(0, 80)}`); code = code.replaceAll(a, () => b) } return code }
const b = await rolldown({ input: join(here, 'page.js'), logLevel: 'warn', resolve: { alias: { three: join(yard, 'packages/shell/node_modules/three/build/three.module.js') } }, plugins: [{ name: 'join', transform: (code, id) => (id.includes('/grid/board/') ? change(code, id) : null) }] })
const { output } = await b.generate({ format: 'iife', minify: true }), html = readFileSync(join(here, '../sample/index.html'), 'utf8') // the letters and the shell of the page are the sample's
const i = html.indexOf('<script>'), css = (t) => (['cold', 'both', undefined].includes(process.env.WARN) ? t.replaceAll('#ff6673', COLD) : t)
writeFileSync(out, css(html.slice(0, i)).replace(/<title>.*?<\/title>/, '<title>The organ on the table</title>') + `<script>${output[0].code.replaceAll('</script', () => '<\\/script')}</script></body></html>`)
console.log(out, Math.round(readFileSync(out).length / 1024), 'KB', existsSync(out))
