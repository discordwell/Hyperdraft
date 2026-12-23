// rate.mjs <port> <size> rec:from:to ... : pictures a second while a step is told, on the real clock
import { open } from '~/tools/browse.mjs'
const [, , port, size, ...at] = process.argv
const { page, close } = await open({ size, delay: 0 })
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', '["pokemon"]') } catch {} })
for (const a of at) {
  const [rec, f, t, ms = 1800] = a.split(':'); await fetch(`http://127.0.0.1:${port}/api/hold`)
  await page.goto(`http://127.0.0.1:${port}/play/rec~${rec}~${f}~${t}`); await page.waitForSelector('.pk-mon'); await page.waitForTimeout(4000)
  await page.evaluate(() => { window.__t = []; const f = (n) => { window.__t.push(n); requestAnimationFrame(f) }; requestAnimationFrame(f) })
  await page.waitForTimeout(1000); await fetch(`http://127.0.0.1:${port}/api/go`); await page.waitForTimeout(+ms)
  const g = await page.evaluate(() => { const d = window.__t.slice(1).map((v, i) => [window.__t[i], v - window.__t[i]]), t0 = d[0][0]; const rest = d.filter(([s]) => s - t0 < 900).map((x) => x[1]), run = d.filter(([s]) => s - t0 > 1100).map((x) => x[1]); const m = (l) => [Math.round(1000 * l.length / l.reduce((x, y) => x + y, 0)), Math.round(Math.max(...l))]; return { rest: m(rest), run: m(run) } })
  console.log(size, a, JSON.stringify(g))
}
await close()
