// cost.mjs <desk|phone> <game> [css to add]: what the page's own thread does while a door only hangs there
import { lab, wait } from './lab.mjs'
const [size = 'desk', game = 'mtg', ...csss] = process.argv.slice(2), l = await lab(size, { storage: { 'hyperdraft:table:intro': `["mtg","draft"]` } })
await l.go('/draft/' + game, 0); await l.p.waitForSelector('.t-ways', { timeout: 60000 }); await wait(8000)
const cdp = await l.p.context().newCDPSession(l.p); await cdp.send('Performance.enable')
const m = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]))
for (const css of ['', ...csss]) { const h = css && await l.p.addStyleTag({ content: css }); await wait(800)
const a = await m(), n0 = await l.p.evaluate(() => new Promise((r) => { let n = 0; const t = performance.now(), f = () => (n++, performance.now() - t < 4000 ? requestAnimationFrame(f) : r(n)); f() })), b = await m()
console.log(size, game, css.slice(0, 60), '| pictures a second', n0 / 4, '| ms a picture', ((b.TaskDuration - a.TaskDuration) * 1000 / n0).toFixed(2), 'script', ((b.ScriptDuration - a.ScriptDuration) * 1000 / n0).toFixed(2), 'style', ((b.RecalcStyleDuration - a.RecalcStyleDuration) * 1000 / n0).toFixed(2), 'layout', ((b.LayoutDuration - a.LayoutDuration) * 1000 / n0).toFixed(2))
if (h) await h.evaluate((e) => e.remove()) }
console.log(JSON.stringify(await l.p.evaluate(() => { const c = {}; document.getAnimations().forEach((a) => { const k = a.animationName ?? '?'; c[k] = (c[k] ?? 0) + 1 }); return c }))); await l.end()
