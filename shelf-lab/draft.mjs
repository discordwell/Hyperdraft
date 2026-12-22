import { createRequire } from 'node:module'
const { chromium } = createRequire('~/tools/x.js')('playwright')
const S = 'http://127.0.0.1:8131', post = async (p, b) => (await fetch(S + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
const b = await chromium.launch({ args: ['--disable-gpu'] }); const p = await b.newPage({ viewport: { width: 1200, height: 750 } })
await p.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', '["hearthstone","draft"]'))
let r = await post('/api/draft', { level: 'hard', seed: 7 }); const shots = [0, 3, 8]
for (let n = 0; n < 9; n++) {
  if (shots.includes(n)) { await p.goto(`${S}/draft/draft/run/${r.id}`); await p.waitForTimeout(5000); await p.screenshot({ path: `shots/draft-pick-${n}.png` }) }
  r = await post(`/api/draft/${r.id}/pick`, { cards: r.pack.slice(0, r.take), made: r.picks.made }); if (r.phase !== 'pick') break
}
await b.close()
