import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
const { chromium } = createRequire('~/tools/x.js')('playwright')
mkdirSync('shots', { recursive: true })
const S = 'http://127.0.0.1:8131', post = async (p, b) => (await fetch(S + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
for (const [name, args] of [['none', ['--disable-gpu']], ['swift', ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']]]) {
  const b = await chromium.launch({ args }); const p = await b.newPage({ viewport: { width: 1200, height: 750 } })
  p.on('console', (m) => m.type() === 'error' && console.log(name, m.text().slice(0, 160)))
  await p.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', '["hearthstone","draft"]'))
  const m = await post('/api/table', { game: 'hearthstone', level: 'regular', seed: 7 })
  await p.goto(`${S}/play/${m.id}`); await p.waitForTimeout(6000); await p.screenshot({ path: `shots/hs-${name}.png` })
  console.log(name, await p.evaluate(() => [...document.querySelectorAll('canvas')].map((c) => `${c.width}x${c.height}`).join() + ' webgl ' + !!document.createElement('canvas').getContext('webgl2')))
  if (name === 'swift') { const r = await post('/api/draft', { level: 'hard' }); await p.goto(`${S}/draft/draft/run/${r.id}`); await p.waitForTimeout(5000); await p.screenshot({ path: 'shots/draft-pick.png' }) }
  await b.close()
}
