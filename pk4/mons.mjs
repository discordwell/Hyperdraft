// mons.mjs <port> size=desk name= only=Raikou,Gardevoir : every Pokémon as the Active, on a real board
import { open } from '~/tools/browse.mjs'
import { mkdirSync, readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const [, , port, ...rest] = process.argv
const o = { name: 'mons', size: 'desk', only: '', cols: 7, w: 330, ...Object.fromEntries(rest.map((r) => r.split(/=(.*)/s).slice(0, 2))) }
const { page, problems, close } = await open({ size: o.size, delay: 0 }), base = `http://127.0.0.1:${port}`
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', '["pokemon"]') } catch {} })
const all = JSON.parse(readFileSync('/tmp/pk4/mons.json')).filter((m) => !o.only || o.only.split(',').some((n) => m.name.startsWith(n))); if (all.length % 2) all.push(all[0])
let pair = []
await page.route(/\/api\/table\/rec~/, async (r) => {
  if (/since=\d/.test(r.request().url())) return new Promise(() => {})
  const a = await r.fetch(), d = await a.json()
  for (const st of d.steps) for (const [i, who] of ['you', 'foe'].entries()) { const b = st.board, id = b[who].active, c = id && b.cards[id]; if (c) Object.assign(c, pair[i], { hp_left: pair[i].hp, damage: 0, ability_used: false, tool: null, under: [] }) }
  d.moves = []
  return r.fulfill({ response: a, json: d })
})
await fetch(`${base}/api/hold`); const dir = `/tmp/pk4/out/${o.name}`; mkdirSync(dir, { recursive: true }); const files = []
for (let i = 0; i < all.length; i += 2) {
  pair = all.slice(i, i + 2)
  await page.goto(`${base}/play/rec~gard~50~51`); await page.waitForSelector('.pk-active'); await page.waitForTimeout(1500)
  await page.waitForFunction(() => [...document.querySelectorAll('.pk-active img')].every((e) => e.complete))
  await page.waitForTimeout(300)
  for (const who of ['you', 'foe']) { const f = `${dir}/${String(files.length).padStart(2, '0')}.png`; const b = await page.locator(`.pk-active[data-side=${who}]`).boundingBox(); await page.screenshot({ path: f, clip: { x: b.x - 10, y: b.y - 6, width: b.width + 20, height: b.height + 22 } }); files.push(f) }
}
execFileSync('montage', [...files, '-tile', `${o.cols}x`, '-geometry', `${o.w}x+4+4`, `/tmp/pk4/out/${o.name}.jpg`])
const bad = await problems(); if (bad.length) console.log(bad.slice(0, 5).join('\n')); await close()
