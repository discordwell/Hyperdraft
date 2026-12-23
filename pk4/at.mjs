// at.mjs <port> <rec> <from> <to> k=v...: a stretch of a kept match picture by picture on a clock of its own
// size=desk|phone dt=60 ms=3000 skip=0 (ms before the first picture) clip=x,y,w,h name= cols=6 w=430 pace=normal still=1 do="move label"(your own: dragged) prep=JS
import { open } from '~/tools/browse.mjs'
import { listenIn } from '~/tools/film.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const [, , port, rec, from, to, ...rest] = process.argv
const o = { size: 'desk', dt: 60, ms: 3000, skip: 0, cols: 6, w: 430, pace: 'normal', load: 3500, ...Object.fromEntries(rest.map((r) => r.split(/=(.*)/s).slice(0, 2))) }
const base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), name = o.name ?? `${rec}-${from}`, dir = `/tmp/pk4/out/${name}`; mkdirSync(dir, { recursive: true })
const { page, problems, close } = await open({ size: o.size, delay: 0 })
if (o.still) await page.emulateMedia({ reducedMotion: 'reduce' })
await listenIn(page)
await page.addInitScript((pace) => { try { localStorage.setItem('hyperdraft:table:intro', '["pokemon"]'); localStorage.setItem('hyperdraft:table:pace', JSON.stringify(pace)) } catch {} }, o.pace)
await page.clock.install()
await fetch(`${base}/api/hold`)
await page.goto(`${base}/play/rec~${rec}~${from}~${to}`, { timeout: 60000 }); await page.waitForSelector('.pk-mon', { timeout: 60000 }); await wait(+o.load)
await page.evaluate(() => { document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })) })
await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1500))
const stand = () => page.evaluate(async () => {
  const now = performance.now(), at = (window.__at ??= new WeakMap())
  for (const a of document.getAnimations()) {
    if (!at.has(a)) { at.set(a, now); a.pause() }
    const t = now - at.get(a), end = a.effect?.getComputedTiming().endTime ?? 0
    if (t >= end && end !== Infinity) a.finish(); else a.currentTime = t
  }
  await new Promise((ok) => { const m = new MessageChannel(); m.port1.onmessage = ok; m.port2.postMessage(0) })
})
const run = async (ms) => { for (let d = 0; d < ms; d += 20) { await page.clock.runFor(Math.min(20, ms - d)); await stand() } }
await stand()
if (o.prep) await page.evaluate(o.prep)
const clip = o.clip ? Object.fromEntries(o.clip.split(',').map((v, i) => [['x', 'y', 'width', 'height'][i], +v])) : undefined
const box = (id) => page.evaluate((i) => { const e = [...document.querySelectorAll('.t-play [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === i); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height } }, id)
if (o.do) { // from=source to=target
  const [s, t] = o.do.split('>'), a = await box(s), b = await box(t), y = a.y - a.h * 0.2
  await page.mouse.move(a.x, y); await run(100); await page.mouse.down(); for (let i = 1; i <= 10; i++) { await page.mouse.move(a.x + (b.x - a.x) * i / 10, y + (b.y - y) * i / 10); await run(40) }
  await wait(300); await run(600); await page.mouse.up(); await wait(300)
} else if (o.tap) { const b = await page.locator(o.tap).first().boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2; await page.mouse.move(x, y); await run(200); for (let i = 0; i < 2; i++) { await page.mouse.down(); await run(40); await page.mouse.up(); await wait(200); await run(500) } } else await fetch(`${base}/api/go`)
await wait(300); if (+o.skip) await run(+o.skip)
await page.evaluate(() => window.__film?.log.splice(0))
const t0 = await page.evaluate(() => performance.timeOrigin + performance.now()), list = []
for (let t = 0, i = 0; t <= +o.ms; t += +o.dt, i++) {
  await run(+o.dt)
  const path = `${dir}/${String(i).padStart(3, '0')}.jpg`; await page.screenshot({ path, type: 'jpeg', quality: 85, ...(clip && { clip }) })
  list.push([t + +o.dt + +o.skip, path, await page.evaluate(() => document.querySelector('.t-strip-said')?.textContent ?? '')])
}
const heard = await page.evaluate(() => (window.__film?.log ?? []))
writeFileSync(`${dir}/list.json`, JSON.stringify({ list, cols: +o.cols, w: +o.w, heard: heard.map((h) => [Math.round(h.ms - t0) + +o.skip, h.name, h.gain]) }))
execFileSync(`${process.env.HOME}/venv/bin/python`, ['/tmp/pk4/lay.py', dir])
console.log(name, 'heard', heard.map((h) => `${Math.round(h.ms - t0) + +o.skip} ${h.name}`).join(' | ')); const bad = await problems(); if (bad.length) console.log(bad.join('\n'))
await close()
