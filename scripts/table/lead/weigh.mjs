// weigh.mjs PORT [GAME...]   How long somebody waits, and for which files: the first page, the door, the first hand, the last page; then the same on a second visit.
//   A phone's line (10 Mbit/s, 60 ms) and a processor four times slower, nothing kept from before; the pixels of real screens (desk 2, phone 3).
//   SIZES="desk side"   which.   FILES=12: so many of the largest files are named.   OUT=DIR: DIR/GAME-SIZE.json with every file, for a comparison.   LINE=10 CPU=4
//   BUDGET=1: one line a game, against `weigh.json` beside this file (MB: `way` from the press on its picture to the first hand, `then` in the twelve seconds after that); what is over it
//   is said. It never fails: advice. Bytes, for they are exact; the seconds of a crowded machine differ threefold from hour to hour.
// Scripts and styles as the build packs them: `node press.mjs dist/assets` first, or they weigh four times as much here as on the site.
// "Stands": it can be pressed, every picture and typeface on the page has come, and nothing says it is still arriving. The last page is reached by giving up at the first hand:
// the worst case, for whoever plays a match has given the page ten minutes to fetch it.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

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
    cdp.on('Network.loadingFinished', async (e) => {
      const f = files.get(e.requestId)
      if (!f || f.kept) return
      f.bytes = Math.max(f.bytes, e.encodedDataLength); f.came = phase
      if (!/\/api\/(?!pic)|\/$|\/(draft|play)\//.test(new URL(f.url).pathname) || f.bytes < 2000) return
      const { body } = await cdp.send('Network.getResponseBody', { requestId: e.requestId }).catch(() => ({ body: '' })) // the site's front packs these on the way, the server here does not: they weigh what is packed
      if (body) f.bytes = Math.min(f.bytes, gzipSync(body).length)
    })
    const bytes = () => [...files.values()].reduce((n, f) => n + (f.kept ? 0 : f.bytes), 0)
    const stands = async (name, ask, press) => {
      phase = name
      const from = Date.now(), had = bytes()
      await press()
      const there = await page.waitForFunction(whole, ask, { timeout: MOST_MS, polling: 100 }).then(() => true, () => false)
      const ms = there ? Date.now() - from : null, lacks = there ? undefined : await page.evaluate((ask) => { // what did not come, or still says that it arrives
        const on = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight }
        return [...[...document.images].filter((i) => on(i) && !(i.complete && i.naturalWidth)).map((i) => `${i.complete ? 'broken' : 'waits'} ${(i.currentSrc || i.src).replace(location.origin, '')} .${i.className}`), ...[...document.querySelectorAll('[data-arriving], .t-covered, .scp-fore[data-shut]')].map((e) => `arriving .${e.className}`), document.fonts.status !== 'loaded' && 'typefaces', !document.querySelector(ask) && 'nothing to press'].filter(Boolean).slice(0, 6)
      }, ask).catch(() => ['?'])
      phases.push({ name, ms, bytes: bytes() - had, lacks })
    }
    const tap = async (at) => { const l = page.locator(at).first(); await l.scrollIntoViewIfNeeded().catch(() => {}); await l.click({ timeout: 20_000 }).catch(() => {}) }
    if (visit === 1) await page.addInitScript((g) => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])); localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ [g]: null })) } catch { /* no storage */ } }, game)
    await stands('first page', '.shelf-play, .shelf a[href*="/draft/"]', () => page.goto(`${base}/`, { waitUntil: 'commit' }))
    await wait(1500) // somebody looks which game it will be
    await stands('door', '.t-start', () => tap(`[data-testid="shelf-${game}"] .shelf-picture`))
    await wait(3000) // and at the decks
    await stands('first hand', '.t-play [data-can], .t-choice button, .t-play .t-button:not(.t-undo, [aria-disabled=true])', () => tap('.t-start'))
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

const said = (one) => one.visits.flatMap(({ visit, phases }) => [ `${one.game.padEnd(12)}${one.form.padEnd(6)}visit ${visit}  ${phases.map((p) => `${p.name} ${p.name.startsWith('after') ? '' : `${s(p.ms)} s `}${mb(p.bytes)} MB`).join(' | ')}`, ...phases.flatMap((p) => (p.lacks ? [`    ${p.name} never stood: ${p.lacks.join('; ')}`] : []))])
const budget = process.env.BUDGET ? JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'weigh.json'), 'utf8')) : null
for (const form of (process.env.SIZES ?? (budget ? 'side' : 'desk side')).split(' ')) for (const game of games) {
  const one = await weigh(game, form)
  if (process.env.OUT) { mkdirSync(process.env.OUT, { recursive: true }); writeFileSync(join(process.env.OUT, `${game}-${form}.json`), JSON.stringify(one, null, 1)) }
  if (budget) {
    const by = Object.fromEntries(one.visits[0].phases.map((p) => [p.name, p])), way = [by.door, by['first hand']], weighs = way.reduce((n, p) => n + p.bytes, 0) / 1e6, then = by['after the first hand'].bytes / 1e6, of = { ...budget.any, ...budget[game] }
    const over = [weighs > of.way && `its way in weighs ${weighs.toFixed(1)} MB, meant are ${of.way}`, then > of.then && `${then.toFixed(1)} MB follow in the first seconds of the match, meant are ${of.then}`].filter(Boolean)
    const largest = one.visits[0].files.filter((f) => f.asked !== 'first page' && f.asked !== 'last page').slice(0, 4).map((f) => `${f.url.split('/').pop().replace(/-[\w-]{8}(?=\.)/, '').slice(0, 60)} ${mb(f.bytes)}`).join(', ')
    const took = `${s(way.every((p) => p.ms !== null) ? way.reduce((n, p) => n + p.ms, 0) : null)} s here`
    console.log(over.length ? `ADVICE ${game} (${form}): ${over.join('; ')} (${took}). Largest: ${largest}` : `${game} (${form}): ${weighs.toFixed(1)} MB on the way in, ${then.toFixed(1)} MB after it, within what is meant (${took})`)
    continue
  }
  console.log(said(one).join('\n'))
  for (const f of one.visits[0].files.slice(0, most)) console.log(`    ${mb(f.bytes).padStart(6)} MB  asked: ${f.asked.padEnd(20)} ${f.url.slice(0, 130)}`)
}
