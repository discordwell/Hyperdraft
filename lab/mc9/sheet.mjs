// node sheet.mjs <out.png> [extra.json]: every sign of art.tsx at the sizes the page draws them, one colour, as a phone shows it (dpr 2), and the picture magnified
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { readFileSync, existsSync } from 'node:fs'
const src = readFileSync('~/wt/mend2-minecraft/frontend/src/table/games/minecraft/art.tsx', 'utf8')
const S = {}; for (const m of src.matchAll(/^ {2}(\w+): \[((?:'[.#]{9}',? ?){9})\]/gm)) S[m[1]] = m[2].match(/[.#]{9}/g)
for (const m of src.matchAll(/^SIGNS\.(\w+) = \[((?:'[.#]{9}',? ?){9})\]/gm)) S[m[1]] = m[2].match(/[.#]{9}/g)
if (process.argv[3]) for (const [k, v] of Object.entries(JSON.parse(readFileSync(process.argv[3])))) S[k] = v
const bad = Object.entries(S).filter(([, r]) => r.length !== 9 || r.some((x) => x.length !== 9)); if (bad.length) console.log('BAD', bad.map(([k, r]) => k + r.map((x) => x.length)))
const svg = (r, w) => `<svg viewBox="0 0 9 9" width="${w}" height="${w}" shape-rendering="crispEdges"><path fill="currentColor" d="${r.flatMap((row, y) => [...row.matchAll(/#+/g)].map((m) => `M${m.index} ${y}h${m[0].length}v1H${m.index}z`)).join('')}"/></svg>`
const html = `<body style="margin:0;background:#231a33;color:#fff6df;font:11px sans-serif"><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px 0;padding:8px;width:560px">${Object.entries(S).map(([k, r]) => `<div style="display:flex;align-items:center;gap:5px;height:26px">${[9, 12, 15, 23].map((w) => svg(r, w)).join('')}<span style="font-size:7px">${k}</span></div>`).join('')}</div></body>`
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 576, height: 34 + 30 * Math.ceil(Object.keys(S).length / 6) }, deviceScaleFactor: 2 })
await p.setContent(html); await p.screenshot({ path: process.argv[2] }); await b.close()
// how unlike each two are: squares that differ, best over small shifts
const at = (r, x, y) => (r[y]?.[x] === '#' ? 1 : 0), keys = Object.keys(S), near = []
for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) { let best = 1; for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) { let both = 0, any = 0; for (let y = -1; y < 10; y++) for (let x = -1; x < 10; x++) { const a = at(S[keys[i]], x, y), c = at(S[keys[j]], x + dx, y + dy); both += a & c; any += a | c } best = Math.min(best, 1 - both / any) } near.push([best.toFixed(2), keys[i], keys[j]].join(' ')) }
console.log(near.sort().slice(0, 14).join('\n'))
