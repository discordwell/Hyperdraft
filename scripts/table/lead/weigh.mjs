// weigh.mjs PORT [GAME...]   How long somebody waits, and for which files: the first page, the door, the first hand, the last page; then the same on a second visit.
//   A phone's line (10 Mbit/s, 60 ms) and a processor four times slower, nothing kept from before; the pixels of real screens (desk 2, phone 3).
//   SIZES="desk side"   which.   FILES=12: so many of the largest files are named.   OUT=DIR: DIR/GAME-SIZE.json with every file, for a comparison.   LINE=10 CPU=4
//   BUDGET=1: one line a game, against `weigh.json` beside this file; what is over it is said. It never fails: advice.
// "Stands": it can be pressed, every picture and typeface on the page has come, and nothing says it is still arriving. The last page is reached by giving up at the first hand:
// the worst case, for whoever plays a match has given the page ten minutes to fetch it.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const { chromium } = createRequire(join(process.env.PLAYWRIGHT_FROM ?? process.cwd(), 'x.js'))('playwright')
const [, , port, ...named] = process.argv, base = `http://127.0.0.1:${port}`, games = named.length ? named : ['kindling', 'pokemon', 'cats', 'hearthstone', 'clankers', 'scp']
const FORMS = { desk: { viewport: { width: 1728, height: 934 }, deviceScaleFactor: 2 }, side: { viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true }, phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true } }
const line = Number(process.env.LINE ?? 10), cpu = Number(process.env.CPU ?? 4), most = Number(process.env.FILES ?? 12), MOST_MS = 90_000
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), mb = (n) => (n / 1e6).toFixed(2), s = (ms) => (ms === null ? '  - ' : (ms / 1000).toFixed(1))

/** In the page: whether all that is on the screen is there. */
const whole = (ask) => {
  const seen = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight && e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false }
  const it = [...document.querySelectorAll(ask)].find((e) => seen(e) && !e.disabled)
  if (!it || document.fonts.status !== 'loaded' || document.querySelector('[data-arriving], .t-covered, .scp-fore[data-shut]')) return false
  return [...document.images].every((i) => !seen(i) || (i.complete && i.naturalWidth > 0))
}

async function weigh(game, form) {
  const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] }), context = await browser.newContext(FORMS[form]), out = { game, form, visits: [] }
  for (const visit of [1, 2]) {
    const page = await context.newPage(), cdp = await context.newCDPSession(page), files = new Map(), phases = []
    await cdp.send('Network.enable')
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: line * 125_000, uploadThroughput: line * 25_000 })
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu })
    let phase = 'first page'
    cdp.on('Network.requestWillBeSent', (e) => { if (/^https?:/.test(e.request.url)) files.set(e.requestId, { url: e.request.url, asked: phase, bytes: 0, kept: false, type: e.type }) })
    cdp.on('Network.requestServedFromCache', (e) => { const f = files.get(e.requestId); if (f) f.kept = true })
    cdp.on('Network.dataReceived', (e) => { const f = files.get(e.requestId); if (f) f.bytes += e.encodedDataLength })
    cdp.on('Network.loadingFinished', (e) => { const f = files.get(e.requestId); if (f && !f.kept) { f.bytes = Math.max(f.bytes, e.encodedDataLength); f.came = phase } })
    const bytes = () => [...files.values()].reduce((n, f) => n + (f.kept ? 0 : f.bytes), 0)
    const stands = async (name, ask, press) => {
      phase = name
      const from = Date.now(), had = bytes()
      await press()
      const there = await page.waitForFunction(whole, ask, { timeout: MOST_MS, polling: 100 }).then(() => true, () => false)
      phases.push({ name, ms: there ? Date.now() - from : null, bytes: bytes() - had })
    }
    const tap = async (at) => { const l = page.locator(at).first(); await l.scrollIntoViewIfNeeded().catch(() => {}); await l.click({ timeout: 20_000 }).catch(() => {}) }
    if (visit === 1) await page.addInitScript((g) => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])); localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ [g]: null })) } catch { /* no storage */ } }, game)
    await stands('first page', '.shelf-play, .shelf a[href*="/draft/"]', () => page.goto(`${base}/`, { waitUntil: 'commit' }))
    await wait(1500) // somebody looks which game it will be
    await stands('door', '.t-start', () => tap(`[data-testid="shelf-${game}"] .shelf-picture`))
    await wait(3000) // and at the decks
    await stands('first hand', '.t-play [data-can], .t-choice button, .t-controls .t-button:not([aria-disabled=true])', () => tap('.t-start'))
    phase = 'after the first hand'
    const had = bytes()
    await wait(12_000)
    phases.push({ name: phase, ms: null, bytes: bytes() - had })
    await tap('[data-opens=menu]'); await wait(400)
    await page.getByText('Give up', { exact: true }).click({ timeout: 8000 }).catch(() => {})
    await stands('last page', '.t-end-again', () => page.getByText('Yes, give up').click({ timeout: 8000 }).catch(() => {}))
    out.visits.push({ visit, phases, files: [...files.values()].filter((f) => !f.kept && f.bytes > 0).map((f) => ({ ...f, url: f.url.replace(base, '') })).sort((a, b) => b.bytes - a.bytes) })
    await page.close()
  }
  await browser.close()
  return out
}

const said = (one) => one.visits.map(({ visit, phases }) => `${one.game.padEnd(12)}${one.form.padEnd(6)}visit ${visit}  ${phases.map((p) => `${p.name} ${p.name.startsWith('after') ? '' : `${s(p.ms)} s `}${mb(p.bytes)} MB`).join(' | ')}`)
const budget = process.env.BUDGET ? JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'weigh.json'), 'utf8')) : null
for (const form of (process.env.SIZES ?? (budget ? 'side' : 'desk side')).split(' ')) for (const game of games) {
  const one = await weigh(game, form)
  if (process.env.OUT) { mkdirSync(process.env.OUT, { recursive: true }); writeFileSync(join(process.env.OUT, `${game}-${form}.json`), JSON.stringify(one, null, 1)) }
  if (budget) {
    const way = one.visits[0].phases.filter((p) => ['door', 'first hand'].includes(p.name)), ms = way.reduce((n, p) => n + (p.ms ?? MOST_MS), 0), weighs = way.reduce((n, p) => n + p.bytes, 0), of = budget[game] ?? budget.any
    const over = [ms / 1000 > of.seconds && `${s(ms)} s, meant are ${of.seconds}`, weighs / 1e6 > of.mb && `${mb(weighs)} MB, meant are ${of.mb}`].filter(Boolean)
    console.log(over.length ? `ADVICE ${game} (${form}): its way in takes ${over.join('; ')}. Largest: ${one.visits[0].files.filter((f) => ['door', 'first hand'].includes(f.asked)).slice(0, 4).map((f) => `${f.url.split('/').pop().slice(0, 60)} ${mb(f.bytes)}`).join(', ')}` : `${game} (${form}): its way in ${s(ms)} s, ${mb(weighs)} MB, within what is meant`)
    continue
  }
  console.log(said(one).join('\n'))
  for (const f of one.visits[0].files.slice(0, most)) console.log(`    ${mb(f.bytes).padStart(6)} MB  asked: ${f.asked.padEnd(20)} ${f.url.slice(0, 130)}`)
}
