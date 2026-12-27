// rounds.mjs <page.json> desk|phone <port> <out dir> <round,round,...> [name]: how the room stands when a lead is asked for in these rounds
import { open } from '~/tools/browse.mjs'
import { readFileSync, mkdirSync } from 'node:fs'
const [, , file, size, port, dir, rs, name = 'r'] = process.argv, P = JSON.parse(readFileSync(file, 'utf8')), id = P.id, wait = (ms) => new Promise((r) => setTimeout(r, ms))
mkdirSync(dir, { recursive: true })
for (const r of rs.split(',').map(Number)) {
  const { page, problems, close } = await open({ size, delay: 0 })
  await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])) } catch { /* */ } })
  const n = P.steps.findIndex((s) => s.board.turn === r && s.board.phase === 'lead') + 1 || P.steps.findIndex((s) => s.board.turn === r) + 1
  await page.route(`**/api/table/${id}**`, async (route) => route.request().url().includes('since=0') || !route.request().url().includes('since=') || /since=-1/.test(route.request().url()) ? route.fulfill({ contentType: 'application/json', body: JSON.stringify({ ...P, steps: P.steps.slice(0, n), last: n - 1, over: null, turn: 'foe', moving: 'foe', moves: [], ask: null }) }) : undefined)
  await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 60000 }); await wait(5000)
  await page.screenshot({ path: `${dir}/${name}-${size}-${r}.png` }); console.log(r, n, (await problems()).slice(0, 3).join(' | ')); await close()
}
