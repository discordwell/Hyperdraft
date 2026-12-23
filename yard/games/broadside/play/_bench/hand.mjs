#!/usr/bin/env node
// A hand on a page that stays open between commands. Each session is one headless browser with one page.
//   node _bench/hand.mjs open <session> <toy or path or url>[#hash] [desk|phone] [smooth]
//   node _bench/hand.mjs shot <session> <file.png> [x y w h]
//   node _bench/hand.mjs click|hover|down|up|right <session> x y        (phone: click is a tap)
//   node _bench/hand.mjs drag <session> x1 y1 x2 y2 [hold]              (hold: stay pressed at the end, to see the preview; then: up)
//   node _bench/hand.mjs key <session> <key>
//   node _bench/hand.mjs eval <session> "<js>"                          prints the value as JSON
//   node _bench/hand.mjs errors <session>                               what the page complained of
//   node _bench/hand.mjs close <session>
// A session left alone for 30 minutes closes itself.
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, resolve, join } from 'node:path'
import { existsSync, mkdirSync, rmSync, readdirSync, openSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { spawn } from 'node:child_process'
import http from 'node:http'

const here = dirname(fileURLToPath(import.meta.url))
const mine = process.argv[1] === fileURLToPath(import.meta.url), [cmd, session, ...rest] = mine ? process.argv.slice(2) : []
const dir = '/tmp/broadside-hands'; if (mine) mkdirSync(dir, { recursive: true })
const sock = join(dir, (session || 'x') + '.sock'), logFile = join(dir, (session || 'x') + '.log'), pidFile = join(dir, (session || 'x') + '.pid')

// Playwright asks for one exact browser build; any installed one serves here.
export function browserPath() {
  const root = join(homedir(), '.cache/ms-playwright')
  const found = existsSync(root) ? readdirSync(root).filter((d) => d.startsWith('chromium_headless_shell-')).sort().reverse().flatMap((d) => readdirSync(join(root, d)).map((e) => join(root, d, e, 'chrome-headless-shell'))).find(existsSync) : null
  return found ?? ['/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync)
}

if (cmd === 'serve') {
  writeFileSync(pidFile, String(process.pid))
  const { chromium } = createRequire(join(here, '../../../../packages/shell/package.json'))('@playwright/test')
  const [what, size = 'desk'] = rest
  const [file, hash = ''] = what.split('#')
  const url = /^https?:/.test(what) ? what : pathToFileURL(existsSync(join(here, '..', file, 'index.html')) ? join(here, '..', file, 'index.html') : resolve(file)).href + (hash && `#${hash}`)
  const phone = size === 'phone'
  const browser = await chromium.launch({ executablePath: browserPath(), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] })
  const ctx = await browser.newContext(phone ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1728, height: 934 } })
  const page = await ctx.newPage(), errors = []
  page.on('pageerror', (e) => errors.push(String(e))); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  // Pages are drawn in software on a shared machine, where one busy canvas takes a whole core. So a page draws about fifteen
  // times a second while a command runs and for four seconds after it, and then not at all until the next command. Clocks keep real time.
  // For real speed (judging motion, or timing) add `smooth` after the size.
  const calm = rest[2] !== 'smooth'
  if (calm) await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window), caf = window.cancelAnimationFrame.bind(window), live = new Map(); let n = 0, awake = true, rest = 0
    const draw = (id) => { const e = live.get(id); if (e && !e.r) { clearTimeout(e.t); e.r = raf((now) => { live.delete(id); e.f(now) }) } }
    window.requestAnimationFrame = (f) => { const id = ++n; live.set(id, { f, t: awake ? setTimeout(draw, 50, id) : 0 }); return id }
    window.cancelAnimationFrame = (id) => { const e = live.get(id); if (!e) return; live.delete(id); clearTimeout(e.t); if (e.r) caf(e.r) }
    window.__hand = (on) => { clearTimeout(rest); if (!on) { rest = setTimeout(() => { awake = false }, 4000); return } awake = true; for (const id of [...live.keys()]) draw(id) }
  })
  await page.goto(url); await page.waitForTimeout(600)
  const cdp = await ctx.newCDPSession(page)
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
  let idle; const quit = async () => { rmSync(sock, { force: true }); await browser.close(); process.exit(0) }
  const alive = () => { clearTimeout(idle); idle = setTimeout(quit, 30 * 60e3) }
  const does = {
    async shot([file, x, y, w, h]) { await page.screenshot({ path: file, ...(w ? { clip: { x: +x, y: +y, width: +w, height: +h } } : {}) }); return file },
    async click([x, y]) { if (phone) await page.touchscreen.tap(+x, +y); else await page.mouse.click(+x, +y); await page.waitForTimeout(150); return 'ok' },
    async right([x, y]) { await page.mouse.click(+x, +y, { button: 'right' }); await page.waitForTimeout(150); return 'ok' },
    async hover([x, y]) { await page.mouse.move(+x, +y, { steps: 5 }); await page.waitForTimeout(250); return 'ok' },
    async down([x, y]) { if (phone) await touch('touchStart', +x, +y); else { await page.mouse.move(+x, +y); await page.mouse.down() } await page.waitForTimeout(200); return 'ok' },
    async up() { if (phone) await touch('touchEnd'); else await page.mouse.up(); await page.waitForTimeout(200); return 'ok' },
    async drag([a, b, c, d, hold]) {
      const n = 12
      if (phone) { await touch('touchStart', +a, +b); for (let i = 1; i <= n; i++) { await touch('touchMove', +a + (c - a) * i / n, +b + (d - b) * i / n); await page.waitForTimeout(16) } if (!hold) await touch('touchEnd') } else { await page.mouse.move(+a, +b); await page.mouse.down(); await page.mouse.move(+c, +d, { steps: n }); if (!hold) await page.mouse.up() }
      await page.waitForTimeout(250); return 'ok'
    },
    async key([k]) { await page.keyboard.press(k); await page.waitForTimeout(200); return 'ok' },
    async eval([js]) { return JSON.stringify(await page.evaluate(js), null, 1) ?? 'undefined' },
    async wait([ms]) { await page.waitForTimeout(+ms); return 'ok' },
    async errors() { return errors.join('\n') || 'none' },
    async close() { setTimeout(quit, 50); return 'closed' },
  }
  if (calm) await page.evaluate(() => window.__hand?.(false)).catch(() => {})
  rmSync(sock, { force: true })
  http.createServer((q, s) => { let b = ''; q.on('data', (d) => b += d); q.on('end', async () => { alive(); const { cmd, rest } = JSON.parse(b), wake = (on) => calm && cmd !== 'close' ? page.evaluate((v) => window.__hand?.(v), on).catch(() => {}) : null; await wake(true); try { s.end(String(await (does[cmd] ?? (() => { throw new Error('no such command: ' + cmd) }))(rest))) } catch (e) { s.statusCode = 500; s.end(String(e)) } await wake(false) }) }).listen(sock)
  alive()
} else if (mine) {
  const send = () => new Promise((ok, no) => { const r = http.request({ socketPath: sock, method: 'POST' }, (s) => { let b = ''; s.on('data', (d) => b += d); s.on('end', () => { console.log(b); s.statusCode === 200 ? ok() : no(new Error('failed')) }) }); r.on('error', no); r.end(JSON.stringify({ cmd, rest: cmd === 'open' ? [] : rest })) })
  if (cmd === 'open') {
    // The session this one replaces ends first, its browser with it: it leads a process group of its own.
    if (existsSync(pidFile)) {
      const pid = +readFileSync(pidFile, 'utf8')
      const ours = pid > 1 && existsSync(`/proc/${pid}/cmdline`) && readFileSync(`/proc/${pid}/cmdline`, 'utf8').includes('hand.mjs\0serve\0' + session + '\0')
      if (ours) try { process.kill(-pid, 'SIGKILL') } catch { }
      rmSync(pidFile, { force: true }); rmSync(sock, { force: true })
    }
    const out = openSync(logFile, 'w')
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), 'serve', session, ...rest], { detached: true, stdio: ['ignore', out, out] })
    let gone = false; child.on('exit', () => { gone = true }); child.unref()
    for (let i = 0; i < 150 && !gone && !existsSync(sock); i++) await new Promise((r) => setTimeout(r, 100))
    if (existsSync(sock)) console.log('open'); else { console.error('did not open:\n' + readFileSync(logFile, 'utf8').slice(0, 1500)); process.exit(1) }
    process.exit(0)
  } else await send().catch((e) => { console.error(String(e.message || e)); process.exit(1) })
}
