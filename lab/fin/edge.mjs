// edge.mjs <port> <tables dir> : on a phone, how far each balloon's picture reaches past the page's sides, over many tables as they stand
import { readdirSync } from 'node:fs'
import { open } from '../../tools/browse.mjs'
const [, , port, dir] = process.argv, { page, close, shot } = await open({ size: 'phone', delay: 0 }), base = `http://127.0.0.1:${port}`
await page.goto(`${base}/draft/finance`); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', '["finance"]'))
const out = []; let seen = 0
for (const f of readdirSync(dir)) { const id = f.replace(/\..*$/, ''); const s = await page.evaluate(async (i) => { const r = await fetch(`/api/table/${i}?since=0`); return r.ok ? r.json() : null }, id); if (!s?.steps?.length) continue; seen++
  const b = s.steps[s.steps.length - 1].board; if (!['you', 'foe'].some((w) => b[w].floor.some((c) => (b.cards[c].debt ?? 0) >= 3))) continue
  await page.goto(`${base}/play/${id}`); try { await page.waitForSelector('.fi-trader', { timeout: 8000 }) } catch { continue }; await page.waitForTimeout(1200)
  const far = await page.evaluate(() => { let worst = [0, '']; const n = {}; for (const t of document.querySelectorAll('.t-thing.fi-trader, [data-thing].fi-trader')) for (const i of t.querySelectorAll('.fi-air > img')) { const r = i.getBoundingClientRect(); const o = Math.max(-r.left, r.right - innerWidth); if (o > worst[0]) worst = [Math.round(o), t.dataset.thing] } return worst })
  out.push([far[0], id, ['you', 'foe'].map((w) => b[w].floor.map((c) => `${b.cards[c].name}+${b.cards[c].debt}`).join(' ')).join(' | '), far[1]]); if (far[0] > 0) await shot(`edge-${id}`) }
out.sort((a, b) => b[0] - a[0]); for (const o of out.slice(0, 25)) console.log(o.join('  ')); console.log(seen, 'open', out.length, 'tables', out.filter((o) => o[0] > 0).length, 'over the edge'); await close()
