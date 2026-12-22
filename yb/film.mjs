import { FILMS } from './films.mjs'
// node film.mjs <size> <name> : plays to a moment, then does a move through the API-held page and films it
import { createRequire } from 'module'
import { execSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { find } from './look.mjs'
const [, , size = 'desk', what = 'attack'] = process.argv, base = 'http://127.0.0.1:8251', wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright'), browser = await chromium.launch(), view = size === 'phone' ? { width: 390, height: 844 } : { width: 1728, height: 934 }
mkdirSync('./shots', { recursive: true })
for (const name of what.split(',')) {
  const f = FILMS[name]; let g; try { g = await find(f.want, f) } catch (e) { console.log(name, String(e)); continue }
  const context = await browser.newContext({ viewport: view, recordVideo: { dir: '/tmp/yb-film', size: size === 'phone' ? view : { width: 1152, height: 622 } } }), page = await context.newPage(), born = Date.now()
  page.on('pageerror', (e) => console.log('page error', String(e).slice(0, 300)))
  await page.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', '["yugioh"]'))
  await page.goto(`${base}/play/${g.id}`); await page.waitForSelector('.yg-court', { timeout: 20000 }); await wait(1500)
  const m = f.move(g.b, g.own), t0 = Date.now()
  // The page itself makes the move: with the keyboard-less way the frame has for a held thing and its spot.
  const th = async (id) => { const b = await page.locator(`.t-board [data-thing="${id}"]:not([data-ghost])`).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
  const [x, y] = await th(m.source); await page.mouse.move(x, y); await page.mouse.down()
  const spots = m.targets.length ? m.targets : [null]
  let [u, v] = spots[0] ? await th(spots[0]) : (m.kind === 'set' ? [size === 'phone' ? 195 : 864, size === 'phone' ? 400 : 420] : [size === 'phone' ? 195 : 864, size === 'phone' ? 180 : 200])
  for (let i = 1; i <= 10; i++) { await page.mouse.move(x + (u - x) * i / 10, y + (v - y) * i / 10); await wait(16) } await wait(300); await page.mouse.up()
  const from = (Date.now() - born) / 1000 - 0.3
  await wait(Number(process.env.FROM ?? 0) * 1000 + Number(process.env.FOR ?? 4) * 1000 + 300); const video = page.video(); await context.close(); const file = await video.path()
  execSync(`ffmpeg -y -loglevel error -ss ${(from + Number(process.env.FROM ?? 0)).toFixed(2)} -t ${process.env.FOR ?? 4} -i ${file} -vf "${process.env.VF ?? (size === 'phone' ? 'fps=5,scale=260:-1,tile=7x3' : 'fps=5,scale=690:-1,tile=4x5')}" -frames:v 1 ./shots/film-${size}-${name}.png`)
  console.log(name, m.label)
  if (process.env.KEEP) execSync(`cp ${file} ./shots/film-${size}-${name}.webm`)
}
await browser.close()
