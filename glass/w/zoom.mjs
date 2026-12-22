// zoom.mjs out.png name [grid]  : one pane big (with a coordinate grid when asked), beside the painting and the small one
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { readFileSync } from 'node:fs'
const { build } = createRequire(`${homedir()}/Hyperdraft/frontend/`)('esbuild'), { chromium } = createRequire(`${homedir()}/tools/`)('playwright')
const glass = `${homedir()}/wt/glass/frontend/src/table/games/hearthstone/glass`, art = `${homedir()}/pictures/assets/card_art/beyond/kamigawa`
const [out, ...names] = process.argv.slice(2), grid = names.at(-1) === 'grid' && names.pop()
const js = (await build({ stdin: { contents: `import { glaze } from '${glass}/glaze.ts'
${names.map((n, i) => `import p${i} from '${glass}/panes/${n}.ts'`).join('\n')}
;[${names.map((_, i) => 'p' + i)}].forEach((d, i) => { const a = d(), s = document.querySelectorAll('section')[i], k = a.h > 400 ? 1.6 : 2.2, tall = a.h > 400
const b = s.children[0]; b.append(glaze(a, a.w * k, a.h * k, {}).on)
if (${!!grid}) { let g = ''; for (let x = 50; x < a.w; x += 50) g += '<path d="M' + x + ' 0V' + a.h + '"/><text x="' + x + '" y="8">' + x + '</text>'; for (let y = 50; y < a.h; y += 50) g += '<path d="M0 ' + y + 'H' + a.w + '"/><text x="0" y="' + y + '">' + y + '</text>'
b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 ' + a.w + ' ' + a.h + '" style="position:absolute;left:0;top:0;width:' + a.w * k + 'px;height:' + a.h * k + 'px" stroke="#fff" stroke-width=".5" stroke-opacity=".6" font-size="9">' + g.replace(/<text/g, '<text fill="#fff" stroke="#000" stroke-width="2" paint-order="stroke"') + '</svg>') }
const small = tall ? { frame: 'arch', rise: 40, view: [40, 60, 220, 290] } : { frame: 'arch', rise: 34, view: [0, 0, 300, 380] }, g = glaze(a, 126, 160, small)
s.children[1].append(g.on, g.off) })`, resolveDir: glass, loader: 'ts' }, bundle: true, write: false, format: 'iife' })).outputFiles[0].text
const html = `<!doctype html><style>body{margin:0;background:#b9aa92;display:flex;gap:10px;padding:6px;width:max-content}section{display:flex;gap:6px}div{position:relative}div+div{display:flex;flex-direction:column;gap:8px}</style>${names.map(() => '<section><div></div><div></div></section>').join('')}`
const b = await chromium.launch({ args: ['--disable-gpu'] }), p = await b.newPage({ viewport: { width: 800, height: 600 } })
p.on('pageerror', (e) => console.error(String(e)))
await p.setContent(html); await p.addScriptTag({ content: js }); await p.screenshot({ path: out, fullPage: true }); await b.close()
