// fps.mjs [size]: the door for ten seconds: how many pictures, how long the longest pause; then the same page asleep: what its thread does
import { createRequire } from 'module'
const { chromium } = createRequire('~/tools/')('playwright')
const base = process.env.BASE ?? 'http://127.0.0.1:8798', [w, h] = (process.argv[2] ?? '1728x934').split('x').map(Number)
const b = await chromium.launch({ args: ['--mute-audio', ...(process.env.GPU ? [] : ['--disable-gpu'])] }), c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +(process.env.DPR ?? 1) }), p = await c.newPage()
await p.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', '["cats"]'))
const cdp = await c.newCDPSession(p); await cdp.send('Performance.enable'); if (process.env.SLOW) await cdp.send('Emulation.setCPUThrottlingRate', { rate: +process.env.SLOW })
await p.goto(base + (process.argv[3] ?? '/draft/cats')); await p.waitForSelector('.t-start'); await p.waitForTimeout(+(process.env.STAY ?? 6000))
const m = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]))
const run = async (name, move) => { const a = await m(); const got = p.evaluate(() => new Promise((then) => { const t = [], began = performance.now(); const f = (n) => { t.push(n); performance.now() - began < 10000 ? requestAnimationFrame(f) : then(t) }; requestAnimationFrame(f) }))
  if (move) for (let i = 0; i < 60; i++) { await p.mouse.move(w * (0.2 + 0.6 * Math.random()), h * (0.4 + 0.5 * Math.random()), { steps: 4 }); await p.waitForTimeout(90) }
  const t = await got, z = await m(), gaps = t.slice(1).map((x, i) => x - t[i]).sort((x, y) => y - x)
  console.log(name, `${(t.length / 10).toFixed(1)} a second, longest pauses ${gaps.slice(0, 4).map((g) => g.toFixed(0)).join(' ')} ms; script ${((z.ScriptDuration - a.ScriptDuration) * 100).toFixed(1)} ms, layout+style ${((z.LayoutDuration + z.RecalcStyleDuration - a.LayoutDuration - a.RecalcStyleDuration) * 100).toFixed(1)} ms, all ${((z.TaskDuration - a.TaskDuration) * 100).toFixed(1)} ms a second`) }
await run('at rest'); await run('pointer over it', true)
await p.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => true }); document.dispatchEvent(new Event('visibilitychange')) }); await p.waitForTimeout(4000)
const a = await m(); await p.waitForTimeout(8000); const z = await m(); console.log('asleep: script', ((z.ScriptDuration - a.ScriptDuration) * 1000).toFixed(1), 'ms in 8 s')
await b.close()
