// cost.mjs <desk|phone> <port>: main-thread and compositor time a second of the door with and without what moves on it
import { open } from '~/lab/fin19/browse.mjs'
const [, , size, port] = process.argv, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, close, context } = await open({ size, delay: 0, dir: '~/lab/fin19/shots' })
await page.goto(`http://127.0.0.1:${port}/draft/finance`); await page.waitForSelector('.t-start, .t-ways'); await wait(4000)
const cdp = await context.newCDPSession(page); await cdp.send('Performance.enable')
const m = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]))
const go = async (what) => { await wait(800); const a = await m(); await wait(5000); const n = 300; const b = await m(); console.log(what, n, 'frames; ms a frame: main', ((b.TaskDuration - a.TaskDuration) * 1000 / n).toFixed(2), 'layout+style', ((b.LayoutDuration + b.RecalcStyleDuration - a.LayoutDuration - a.RecalcStyleDuration) * 1000 / n).toFixed(3)) }
const names = (n) => page.evaluate((n) => document.getAnimations().forEach((a) => (!n || n.includes(a.animationName)) ? a.play() : a.pause()), n)
await go('warm'); await go('all'); await names([]); await go('none'); await names(['fi-crowd']); await go('crowd'); await names(['fi-sways']); await go('balloons'); await names([]); await go('none'); await names(); await go('all'); await close()
