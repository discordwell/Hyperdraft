import { execSync } from 'node:child_process'
import fs from 'node:fs'
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
execSync('~/Hyperdraft/frontend/node_modules/.bin/esbuild /tmp/pkm3/gal/gal.ts --bundle --format=iife --outfile=/tmp/pkm3/gal/gal.js', { cwd: '~/wt/pokemon/frontend' })
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 420 * 6, height: 250 * 7 } })
const want = process.argv[2] ? process.argv[2].split(',') : null
await p.setContent('<body style="margin:0"><div id=g style="display:grid;grid-template-columns:repeat(6,420px)"></div>')
await p.addScriptTag({ content: fs.readFileSync('/tmp/pkm3/gal/gal.js', 'utf8') })
const names = want ?? await p.evaluate(() => window.names)
fs.mkdirSync('/tmp/pkm3/gal/out', { recursive: true })
for (let i = 0; i < names.length; i += 7) {
  await p.evaluate((ns) => { const g = document.getElementById('g'); g.innerHTML = ''; ns.forEach((n, j) => [0.3, 0.55, 0.8, 0.97, 1.12, 1.35].forEach((t) => { const d = document.createElement('div'); g.append(d); window.cell(d, n, t, n === 'Hail Blade' ? 300 : 180, j % 2 === 0) })) }, names.slice(i, i + 7))
  await p.waitForTimeout(100)
  await p.screenshot({ path: `/tmp/pkm3/gal/out/${want ? 'w' : 'g'}${i / 7}.png` })
}
await b.close()
