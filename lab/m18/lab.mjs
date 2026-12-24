// lab.mjs: a page of this worktree (5997), its clock slowed when asked; pictures and films of one moment.
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
export const wait = (ms) => new Promise((r) => setTimeout(r, ms))
export const BASE = process.env.BASE ?? 'http://127.0.0.1:5997', OUT = '~/lab/m18/out'
export async function lab(size = 'desk', { calm = false, storage = {} } = {}) {
  const phone = size === 'phone' || size === 'side' || size === '360x640', W = /^\d+x\d+$/.test(size) ? +size.split('x')[0] : size === 'side' ? 844 : phone ? 390 : 1728, H = /^\d+x\d+$/.test(size) ? +size.split('x')[1] : size === 'side' ? 390 : phone ? 844 : 934
  const b = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
  const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: phone, isMobile: phone, deviceScaleFactor: 1, reducedMotion: calm ? 'reduce' : 'no-preference' })
  const p = await c.newPage(), cdp = await c.newCDPSession(p), wrong = []
  p.on('pageerror', (e) => wrong.push('ERROR ' + String(e).slice(0, 300))); p.on('console', (m) => m.type() === 'error' && !/Future Flag|favicon/.test(m.text()) && wrong.push('console ' + m.text().slice(0, 600)))
  await p.addInitScript((s) => { for (const k in s) localStorage.setItem(k, s[k]) }, storage)
  await p.addInitScript(([c, t]) => { window.__crowd = c; window.__try = t }, [process.env.CROWD, process.env.TRY ? JSON.parse(process.env.TRY) : undefined])
  await p.addInitScript(() => {
    let k = 1, r0 = 0, f0 = 0; const real = performance.now.bind(performance), now = () => f0 + (real() - r0) / k, T = performance.timeOrigin
    performance.now = now; const D = Date.now.bind(Date), d0 = D() - real(); Date.now = () => Math.round(d0 + now())
    const st = window.setTimeout.bind(window), si = window.setInterval.bind(window), raf = window.requestAnimationFrame.bind(window)
    window.setTimeout = (f, ms = 0, ...a) => st(f, ms * k, ...a); window.setInterval = (f, ms = 0, ...a) => si(f, ms * k, ...a); window.requestAnimationFrame = (f) => raf(() => f(now()))
    window.__slow = (n) => { const f = now(); r0 = real(); f0 = f; k = n; return T + r0 }
  })
  const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
  const at = async (sel, n = 0) => { const r = await p.locator(sel).nth(n).boundingBox(); if (!r) throw new Error('not there: ' + sel); return [r.x + r.width / 2, r.y + r.height / 2] }
  const spot = async (s) => (Array.isArray(s) ? s : at(s))
  const me = {
    p, b, phone, at, wrong,
    go: async (u, ms = 2500) => { await p.goto(BASE + u); await p.waitForSelector('.t-play, .t-table, main', { timeout: 60000 }); await wait(ms) },
    tap: async (s) => { const [x, y] = await spot(s); if (phone) await p.touchscreen.tap(x, y); else { await p.mouse.move(x, y, { steps: 5 }); await wait(120); await p.mouse.down(); await wait(40); await p.mouse.up() } },
    move: async (s) => { const [x, y] = await spot(s); await p.mouse.move(x, y, { steps: 6 }) },
    drag: async (from, to, { drop = true, steps = 14 } = {}) => { const [x, y] = await spot(from), [X, Y] = await spot(to)
      if (phone) { await T('touchStart', x, y); await wait(60); for (let i = 1; i <= steps; i++) { await T('touchMove', x + (X - x) * i / steps, y + (Y - y) * i / steps); await wait(25) } await wait(250); if (drop) await T('touchEnd') }
      else { await p.mouse.move(x, y, { steps: 5 }); await wait(160); await p.mouse.down(); for (let i = 1; i <= steps; i++) { await p.mouse.move(x + (X - x) * i / steps, y + (Y - y) * i / steps); await wait(20) } await wait(250); if (drop) await p.mouse.up() } },
    hold: async (s, ms = 900) => { const [x, y] = await spot(s); await T('touchStart', x, y); await wait(ms) }, up: async () => (phone ? T('touchEnd') : p.mouse.up()),
    shot: async (name, clip) => { mkdirSync(OUT, { recursive: true }); await p.screenshot({ path: `${OUT}/${name}.png`, clip }); return `${OUT}/${name}.png` },
    mine: async (max = 60000) => { const t = Date.now(); await wait(700); while (Date.now() - t < max && await p.evaluate(() => !!document.querySelector('.t-play[data-watching]'))) await wait(200); await wait(400) },
    // film(name, act, ms, k): does `act` with the page's clock k times slower and keeps a picture every `every` ms of the page's time
    film: async (name, act, ms = 3000, k = 5, every = 120, cols = phone ? 9 : 5) => {
      const dir = `${OUT}/${name}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true })
      await cdp.send('Animation.enable'); await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / k }); const t0 = await p.evaluate((n) => window.__slow(n), k)
      const frames = []; const on = ({ data, metadata, sessionId }) => { frames.push([(metadata.timestamp * 1000 - t0) / k, data]); cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {}) }
      cdp.on('Page.screencastFrame', on); await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: phone ? 390 : 864, maxHeight: 844, everyNthFrame: 1 })
      await act(); await wait(ms * k); await cdp.send('Page.stopScreencast'); cdp.off('Page.screencastFrame', on)
      let next = -Infinity, n = 0; for (const [t, d] of frames) if (t >= next) { writeFileSync(`${dir}/${String(n++).padStart(3, '0')}_${Math.round(t)}.jpg`, Buffer.from(d, 'base64')); next = t + every }
      await p.evaluate(() => window.__slow(1)); await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 })
      execFileSync('~/venv/bin/python', ['~/lab/small14/lay.py', dir, String(cols)]); console.log(`${name}: ${frames.length} pictures, ${n} kept`)
    },
    end: async () => { if (wrong.length) console.log([...new Set(wrong)].join('\n')); await b.close() },
  }
  return me
}
