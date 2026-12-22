// A sheet of Hearthstone's panes beside the paintings they are drawn after.
//   node $LEAD/bin/glass-sheet.mjs <out.png> <painting name>...     (at most 9 on a sheet)
// For each: the painting, the pane lit, and small as it stands on the board, lit and unlit.
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { existsSync, readFileSync } from 'node:fs'

const { build } = createRequire(`${homedir()}/Hyperdraft/frontend/`)('esbuild'), { chromium } = createRequire(`${homedir()}/tools/`)('playwright')
const glass = process.env.GLASS ?? `${homedir()}/wt/glass/frontend/src/table/games/hearthstone/glass`
const arts = ["kamigawa","ravnica"].map((s) => `${homedir()}/pictures/assets/card_art/beyond/${s}`)
const [out, ...names] = process.argv.slice(2)
const missing = names.filter((n) => !existsSync(`${glass}/panes/${n}.ts`))
if (!out || !names.length || missing.length) { console.error(missing.length ? `no pane: ${missing.join(' ')}` : 'usage: glass_sheet.mjs <out.png> <painting name>...'); process.exit(2) }

const entry = `import { glaze } from '${glass}/glaze.ts'
${names.map((n, i) => `import p${i} from '${glass}/panes/${n}.ts'`).join('\n')}
const times = []
const show = (box, art, w, h, o, lit) => { const t = performance.now(), g = glaze(art, w, h, o); times.push(performance.now() - t); box.append(lit ? g.on : g.off) }
;[${names.map((_, i) => `p${i}`).join(', ')}].forEach((draw, i) => {
  const art = draw(), box = document.querySelectorAll('section')[i], tall = art.h > 400
  show(box.children[1], art, tall ? 290 : 450, 600, {}, true)
  const small = tall ? { frame: 'arch', rise: 40, view: [40, 60, 220, 290] } : { frame: 'arch', rise: 34, view: [0, 0, 300, 380] }
  show(box.children[2], art, 126, 160, small, true); show(box.children[2], art, 126, 160, small, false)
})
document.title = 'done ' + Math.round(Math.max(...times))`
const js = (await build({ stdin: { contents: entry, resolveDir: glass, loader: 'ts' }, bundle: true, write: false, format: 'iife' })).outputFiles[0].text
const picture = (n) => { const f = arts.map((a) => `${a}/${n}.png`).find(existsSync); return f ? `data:image/png;base64,${readFileSync(f).toString("base64")}` : "" }
const html = `<!doctype html><style>body{margin:0;background:#b9aa92;font:15px sans-serif;display:grid;grid-template-columns:repeat(${Math.min(3, names.length)},max-content);gap:10px;padding:10px}
section{display:flex;gap:6px;position:relative;padding-top:18px}section:before{content:attr(title);position:absolute;top:0}section img[hidden]{display:none}section img{height:440px;width:300px;object-fit:cover}div{display:flex;flex-direction:column;gap:8px}</style>
${names.map((n) => `<section title="${n}"><img hidden><div></div><div></div></section>`).join('')}`
const browser = await chromium.launch({ args: ['--disable-gpu'] })
const page = await browser.newPage({ viewport: { width: 800, height: 600 } })
page.on('pageerror', (e) => console.error(String(e)))
await page.setContent(html)
await page.addScriptTag({ content: js })
await page.screenshot({ path: out, fullPage: true })
console.log(out, 'slowest pane, ms:', (await page.title()).slice(5))
await browser.close()
