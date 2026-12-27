// lag.mjs <desk|phone>: ms from the press to the cloth being there, and what the page's own thread does while the door only hangs there
import { lab, wait } from './lab.mjs'
const [size = 'desk'] = process.argv.slice(2), l = await lab(size, { storage: { 'hyperdraft:table:intro': `["mtg","draft"]` } })
await l.go('/draft/mtg', 0); await l.p.waitForSelector('.t-ways', { timeout: 60000 }); await wait(8000)
const cdp = await l.p.context().newCDPSession(l.p); await cdp.send('Performance.enable')
const m = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]))
const a = await m(), n0 = await l.p.evaluate(() => new Promise((r) => { let n = 0; const t = performance.now(), f = () => (n++, performance.now() - t < 4000 ? requestAnimationFrame(f) : r(n)); f() })), b = await m()
console.log(size, 'pictures a second', n0 / 4, 'own thread ms a picture', ((b.TaskDuration - a.TaskDuration) * 1000 / n0).toFixed(2), 'script', ((b.ScriptDuration - a.ScriptDuration) * 1000 / n0).toFixed(2), 'style+layout', ((b.RecalcStyleDuration + b.LayoutDuration - a.RecalcStyleDuration - a.LayoutDuration) * 1000 / n0).toFixed(2))
await l.p.evaluate(() => { window.__log = []; const t = () => performance.now(); addEventListener('click', () => { window.__t = t(); requestAnimationFrame(() => window.__log.push(['frame1', t() - window.__t])) }, true)
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((x) => x.className === 'ty-fore' && (window.__log.push(['fore', t() - window.__t]), requestAnimationFrame(() => requestAnimationFrame(() => window.__log.push(['moves', t() - window.__t]))))))).observe(document.body, { childList: true })
  new PerformanceObserver((list) => list.getEntries().forEach((e) => window.__log.push(['long', e.startTime - (window.__t ?? 0), e.duration]))).observe({ entryTypes: ['longtask'] }) })
await l.p.locator('.t-ways').first().getByRole('button', { name: 'Regular', exact: true }).click(); await wait(3500)
console.log(JSON.stringify(await l.p.evaluate(() => window.__log.map((x) => x.map((v) => typeof v === 'number' ? Math.round(v) : v))))); await l.end()
