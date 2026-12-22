// node build.mjs <entry.js> <out.html>: a toy's page with the board in it, as one file with no network. The entry imports './board/mount.js'; pictures, card faces and letters come from the game itself.
import { readFileSync, writeFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join, resolve } from 'node:path'
const here = dirname(fileURLToPath(import.meta.url)), yard = join(here, '../../../..'), pnpm = join(yard, 'node_modules/.pnpm'), game = join(yard, 'games/broadside/client'), shell = join(yard, 'packages/shell/node_modules'), at = readdirSync(pnpm).find((d) => /^rolldown@\d/.test(d))
const { rolldown } = await import(pathToFileURL(join(pnpm, at, 'node_modules/rolldown/dist/index.mjs')).href)
/** the game's own pictures, as the marks inside an svg */
async function pictures() {
  const dir = mkdtempSync(join(tmpdir(), 'grid-')), src = readFileSync(join(game, 'pictures.tsx'), 'utf8'), names = [...new Set([...src.slice(src.indexOf('PICTURES'), src.indexOf('export type PictureName')).matchAll(/^ {2}"?([a-zA-Z]+)"?:/gm)].map((m) => m[1]))]
  const b = await rolldown({ input: 'in', platform: 'node', logLevel: 'silent', resolve: { modules: [shell, 'node_modules'] }, plugins: [{ name: 'in', resolveId: (id) => (id === 'in' ? '\0in' : null), load: (id) => (id === '\0in' ? `import { renderToStaticMarkup as r } from 'react-dom/server'; import { marksOf } from ${JSON.stringify(join(game, 'pictures.tsx'))}; export const all = Object.fromEntries(${JSON.stringify(names)}.map((n) => [n, r(marksOf(n) ?? null)]))` : null) }] })
  const { output } = await b.generate({ format: 'esm' }), f = join(dir, 'p.mjs'); writeFileSync(f, output[0].code); try { return (await import(pathToFileURL(f).href)).all } finally { rmSync(dir, { recursive: true }) }
}
export async function build(entry, out, { title = 'Student Driver' } = {}) {
  const pics = await pictures(), b = await rolldown({ input: resolve(entry), logLevel: 'warn', resolve: { alias: { three: join(shell, 'three/build/three.module.js') } }, plugins: [{ name: 'pictures', resolveId: (id) => (id === 'pictures' ? '\0pictures' : null), load: (id) => (id === '\0pictures' ? `export default ${JSON.stringify(pics)}` : null) }] })
  const { output } = await b.generate({ format: 'iife', minify: true }), face = /export const FACE = `([\s\S]*?)`/.exec(readFileSync(join(game, 'board/face.tsx'), 'utf8'))[1]
  const fonts = [['Barlow', 500], ['Barlow', 600], ['Barlow Condensed', 600], ['Barlow Condensed', 700]].map(([f, w]) => `@font-face{font-family:"${f}";font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(join(game, 'fonts', `${f.toLowerCase().replace(' ', '-')}-${w}.woff2`)).toString('base64')}) format("woff2")}`).join('')
  const css = readFileSync(join(here, 'board.css'), 'utf8').replace('/*FONTS*/', () => fonts) + face
  writeFileSync(out, `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${title}</title><style>${css}</style><body><div id="fight"></div><script>${output[0].code.replaceAll('</script', '<\\/script')}</script></body></html>`)
  return Math.round(readFileSync(out).length / 1024)
}
if (process.argv[2]) console.log(await build(process.argv[2], process.argv[3]), 'KB')
