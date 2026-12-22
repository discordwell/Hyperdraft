// node prove.mjs <phase>...   Browser proof of the shelf on 8131, the roguelikes passed through from the live site.
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
const { chromium } = createRequire('~/tools/x.js')('playwright')
const LIVE = 'https://hyperdraft.discordwell.com', AT = 'http://127.0.0.1:8131'
mkdirSync('shots', { recursive: true })
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms))
const kept = new Map()
export async function fresh({ width = 1728, height = 934, bf = false, slowDoc = 0, api = 0, phone = false, dpr = 1 } = {}) {
  const browser = await chromium.launch({ channel: bf ? 'chromium' : undefined, ignoreDefaultArgs: bf ? ['--disable-back-forward-cache'] : [], args: ['--mute-audio', '--disable-gpu'] })
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: phone, isMobile: phone, deviceScaleFactor: dpr })
  await context.addInitScript(() => { navigator.sendBeacon = () => true })
  await context.route(/runlog/, (r) => r.abort())
  await context.route(/\/roguelike\/.+/, async (route) => {
    const u = new URL(route.request().url())
    if (/runlog/.test(u.href)) return route.abort()
    let got = kept.get(u.pathname)
    if (!got) { const a = await fetch(LIVE + u.pathname); got = { status: a.status, contentType: a.headers.get('content-type') ?? undefined, body: Buffer.from(await a.arrayBuffer()) }; kept.set(u.pathname, got) }
    if (slowDoc && u.pathname.endsWith('/')) await wait(slowDoc)
    await route.fulfill(got).catch(() => {})
  })
  if (api) await context.route(/\/api\/(table|match)/, async (route) => { await wait(typeof api === 'function' ? api(route.request()) : api); await route.continue().catch(() => {}) })
  const page = await context.newPage()
  page.on('pageerror', (e) => console.log('   page error', String(e).slice(0, 200)))
  return { browser, context, page }
}
const press = async (p, re) => { const b = p.locator('button,[role=button],a').filter({ hasText: re }).filter({ visible: true }).first(); await b.click({ timeout: 15000, force: true }) }
const words = (p) => p.evaluate(() => [...document.querySelectorAll('button,[role=button],a')].filter((b) => b.getBoundingClientRect().width).map((b) => b.textContent.trim().replace(/\s+/g, ' ').slice(0, 28)).slice(0, 14).join(' | '))
const buttonOf = (p, id) => p.locator(`[data-testid=shelf-${id}] .shelf-play`).textContent()
const phases = {
  async runs() {
    const ids = process.env.IDS?.split(',') ?? (await (await fetch(LIVE + '/roguelike/games.json')).json()).games.map((g) => g.id)
    for (const id of ids) {
      const { browser, page } = await fresh({ width: 1200, height: 750 })
      try {
        await page.goto(`${AT}/roguelike/${id}/`, { waitUntil: 'load', timeout: 90000 }); await wait(2500)
        const title = await words(page)
        await press(page, /new (run|case|game)|^play$|begin|start/i); await wait(1500)
        const next = await words(page)
        await press(page, id === 'four-dollars' ? /^regular$/i : /^(start|begin|go|set out|play|take the case|start .*)$/i).catch(() => {}); await wait(id === 'four-dollars' ? 9000 : 3500)
        const key = await page.evaluate(() => Object.entries(localStorage).filter(([k]) => k.endsWith('.save')).map(([k, v]) => k + ' ' + Object.keys(JSON.parse(v).state ?? {})))
        await page.goto(AT + '/', { waitUntil: 'domcontentloaded' }); await page.waitForSelector(`[data-testid=shelf-${id}]`, { timeout: 60000 }); await wait(2000)
        const says = await buttonOf(page, id)
        await page.goto(`${AT}/roguelike/${id}/`, { waitUntil: 'load', timeout: 90000 }); await wait(2500)
        const now = await words(page)
        console.log(`${id}: shelf "${says}", title ${/continue/i.test(now) ? 'offers CONTINUE' : 'does not: ' + now}; saved ${key}`)
        if (!key.length) console.log('   title:', title, '\n   next:', next, '\n   after:', await words(page))
      } catch (e) { console.log(id, String(e).split('\n')[0], await words(page).catch(() => '')) } finally { await browser.close() }
    }
  },
  async back() {
    for (const id of ['delve', 'beast']) {
      const { browser, page } = await fresh({ width: 1200, height: 750, bf: true })
      await page.goto(AT + '/'); await page.waitForSelector(`[data-testid=shelf-${id}]`); await wait(1000)
      await page.evaluate(() => { window.kept = 'yes' })
      const before = await buttonOf(page, id)
      await page.locator(`[data-testid=shelf-${id}] .shelf-play`).click(); await wait(4000)
      await press(page, /new run/i); await wait(1200); await press(page, /^start/i); await wait(3500)
      await page.goBack({ waitUntil: 'commit' }).catch((e) => console.log(String(e).slice(0, 100))); await wait(2500)
      console.log(`back ${id}: "${before}" then "${await buttonOf(page, id)}", page kept whole: ${await page.evaluate(() => window.kept ?? 'no')}`)
      await browser.close()
    }
  },
  async leave() {
    for (const ms of (process.env.MS ?? "400,1000,2000").split(",").map(Number)) {
      const { browser, page } = await fresh({ api: ms })
      await page.goto(AT + '/draft'); await wait(500)
      await page.getByRole('button', { name: 'Play Cats' }).click(); await wait(150)
      await page.locator('[data-testid=shelf-hearthstone] .shelf-picture').click(); await wait(6000)
      console.log(`leave ${ms}: Play Cats then Hearthstone's picture ->`, new URL(page.url()).pathname)
      await page.goto(AT + '/draft'); await wait(500)
      await page.getByRole('button', { name: 'Play Magic' }).click(); await wait(150)
      await page.locator('[data-testid=shelf-cats] .shelf-picture').click(); await wait(8000)
      console.log(`leave ${ms}: Play Magic then Cats' picture ->`, new URL(page.url()).pathname)
      await page.goto(AT + '/'); await page.goto(AT + '/draft'); await wait(500)
      await page.getByRole('button', { name: 'Play Cats' }).click(); await wait(150); await page.goBack(); await wait(6000)
      console.log(`leave ${ms}: Play Cats then Back ->`, new URL(page.url()).pathname)
      await page.goto(AT + '/draft'); await wait(500)
      await page.getByRole('button', { name: 'Play Nine Fires' }).click(); await page.getByRole('button', { name: 'Play Cats' }).click(); await wait(ms * 2 + 4000)
      console.log(`leave ${ms}: Play Hearthstone, Play Cats ->`, new URL(page.url()).pathname, '|', await page.title())
      await page.goto(AT + '/draft/cats'); await page.locator('.t-start').click({ timeout: 20000 }); await wait(150); await page.getByRole('link', { name: 'All card games' }).first().click(); await wait(6000)
      console.log(`leave ${ms}: Cats' own Play then All card games ->`, new URL(page.url()).pathname)
      await browser.close()
    }
  },
  async out() {
    const { browser, page } = await fresh({ api: 1500, slowDoc: 4000 })
    await page.goto(AT + '/'); await page.waitForSelector('[data-testid=shelf-delve]'); await wait(500)
    const seen = []; page.on('framenavigated', (f) => f === page.mainFrame() && seen.push(new URL(f.url()).pathname))
    await page.getByRole('button', { name: 'Play Cats' }).click(); await wait(100)
    await page.locator('[data-testid=shelf-delve] .shelf-play').click({ noWaitAfter: true }); await wait(9000)
    console.log('out: Play Cats then Play Delve! on a slow line ->', new URL(page.url()).pathname, 'through', seen.join(' '), 'history', await page.evaluate(() => history.length))
    await browser.close()
  },
  async silent() {
    for (const [what, re] of [['the games list', /\/api\/table\/games/], ['the match itself', /\/api\/table$/]]) {
      const { browser, context, page } = await fresh()
      await context.route(re, () => {})
      await page.goto(AT + '/draft'); await wait(800)
      for (const name of what === 'the games list' ? ['Magic', 'Cats', 'Finance'] : ['Cats']) {
        const t = Date.now(); await page.getByRole('button', { name: `Play ${name}` }).click()
        const end = await Promise.race([page.waitForURL(/\/(play|game)\//, { timeout: 40000 }).then(() => new URL(page.url()).pathname), page.waitForSelector('[role=alert]', { timeout: 40000 }).then((e) => e.textContent())]).catch(() => 'nothing')
        console.log(`silent, ${what}: Play ${name} -> ${end} after ${Date.now() - t} ms; Play buttons off: ${await page.locator('.shelf-play:disabled').count()}`)
        await page.goto(AT + '/draft'); await wait(500)
      }
      if (what === 'the games list') {
        await page.goto(AT + '/draft/mtg'); await wait(1500); console.log('   Magic\'s own page:', (await page.textContent('h1').catch(() => 'none')))
        await page.goto(AT + '/draft/cats'); await page.waitForSelector('h1', { timeout: 40000 }); console.log('   Cats\' own page:', await page.textContent('h1'))
      }
      await browser.close()
    }
  },
  async phone() {
    for (const dpr of [1, 3]) for (const w of ['held line', 'free line']) {
      const { browser, context, page } = await fresh({ width: 390, height: 844, phone: true, dpr })
      const cdp = await context.newCDPSession(page); await cdp.send('Network.enable')
      if (w === 'held line') await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 300, downloadThroughput: 100000, uploadThroughput: 100000 })
      const asked = []; let bytes = 0; const t = Date.now()
      page.on('request', (r) => /webp|api\/pic/.test(r.url()) && asked.push([Date.now() - t, r.url().split('/').pop().slice(0, 40)]))
      cdp.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength })
      await page.goto(AT + '/', { waitUntil: 'commit' })
      await page.waitForFunction(() => { const i = document.querySelector('.shelf-picture img'); return i && i.complete && i.naturalWidth > 0 }, null, { timeout: 60000 })
      const first = Date.now() - t; await wait(12000)
      console.log(`phone x${dpr}, ${w}: first picture after ${first} ms; ${asked.length} pictures asked for, ${Math.round(bytes / 1024)} KB in all:`, asked.map((a) => a.join(' ')).join(', '))
      if (w === 'free line') {
        await page.screenshot({ path: `shots/phone-x${dpr}.png` })
        for (let y = 0; y < 4400; y += 420) { await page.mouse.wheel(0, 420); await wait(250) }
        await wait(1500); console.log('   scrolled to the end:', asked.length, 'asked for; boxes without a picture:', await page.evaluate(() => document.querySelectorAll('.shelf-ahead').length), 'broken:', await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).length))
      }
      await browser.close()
    }
  },
  async now() {
    for (const [name, o] of [['desk', {}], ['small', { width: 1280, height: 720 }], ['tablet', { width: 820, height: 1100 }], ['phone', { width: 390, height: 844, phone: true, dpr: 2 }]]) {
      const { browser, page } = await fresh(o)
      for (const [at, to] of [['cards', '/draft'], ['older', '/draft/older']]) {
        await page.goto(AT + to); await wait(1500)
        if (name === 'phone') { for (let y = 0; y < 2400; y += 400) { await page.mouse.wheel(0, 400); await wait(200) } }
        await wait(800); await page.screenshot({ path: `shots/now-${name}-${at}.png`, fullPage: true })
        console.log(name, to, await page.evaluate(() => `${document.documentElement.scrollWidth}x${document.documentElement.scrollHeight} broken pictures ${[...document.images].filter((i) => i.complete && !i.naturalWidth).length}`))
      }
      await page.goto(AT + '/'); await wait(2500)
      if (name === 'desk') { await page.locator('[data-testid=shelf-cats]').scrollIntoViewIfNeeded(); await page.mouse.wheel(0, 2000); await wait(1500); await page.screenshot({ path: 'shots/now-desk-end.png' }) }
      console.log(name, '/', await page.evaluate(() => `${document.documentElement.scrollWidth}x${document.documentElement.scrollHeight}`))
      await browser.close()
    }
  },
  async doors() {
    for (const width of [740, 820, 1000, 1280]) for (const id of ['hearthstone', 'pokemon', 'cats', 'draft']) {
      const { browser, page } = await fresh({ width, height: 1000 })
      await page.goto(`${AT}/draft/${id}`); await page.waitForSelector('.t-seat-words strong', { timeout: 60000 }); await wait(2500)
      if (width < 1000 || id === 'pokemon') await page.screenshot({ path: `shots/door-${width}-${id}.png` })
      console.log(width, id, await page.evaluate(() => { const over = []; for (const seat of document.querySelectorAll('.t-seat')) { const s = seat.getBoundingClientRect(); for (const e of seat.querySelectorAll('strong, p, small, .t-seat-face')) { const r = document.createRange(); r.selectNodeContents(e); const b = e.matches('.t-seat-face') ? e.getBoundingClientRect() : r.getBoundingClientRect(); if (b.right > s.right + 1) over.push(`${e.className || e.tagName} "${e.textContent.slice(0, 20)}" by ${Math.round(b.right - s.right)}`) } } return `page ${document.documentElement.scrollWidth}; out of its seat: ${over.join('; ') || 'nothing'}` }))
      await browser.close()
    }
  },
  async plays() {
    const { browser, page } = await fresh()
    await page.goto(AT + '/draft'); await wait(800)
    const ids = await page.evaluate(() => [...document.querySelectorAll('.shelf-box')].map((b) => b.dataset.testid.slice(6)))
    for (const id of ids) {
      await page.goto(AT + '/draft'); await wait(600)
      const t = Date.now(); await page.locator(`[data-testid=shelf-${id}] .shelf-play`).click()
      await page.waitForURL(/\/(play|run)\//, { timeout: 60000 }); await page.waitForSelector('.t-table h1, .t-board, .t-intro, .t-overlay, main', { timeout: 60000 }); await wait(2500)
      const went = new URL(page.url()).pathname, said = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 90)
      await page.goto(AT + '/draft'); await wait(1500)
      const box = page.locator(`[data-testid=shelf-${id}] .shelf-play`)
      console.log(`${id}: Play -> ${went} in ${Date.now() - t} ms "${said}"; then the box says ${await box.textContent()} -> ${await box.getAttribute('href')}`)
    }
    await page.goto(AT + '/draft/older'); await wait(500)
    const older = await page.evaluate(() => [...document.querySelectorAll('.shelf-list a')].map((a) => [a.textContent, a.getAttribute('href')]))
    for (const [name, href] of older) {
      await page.goto(AT + href); await page.getByRole('button', { name: 'Play', exact: true }).click({ timeout: 30000 })
      const end = await Promise.race([page.waitForURL(/\/game\//, { timeout: 60000 }).then(() => new URL(page.url()).pathname), page.waitForSelector('[role=alert]', { timeout: 60000 }).then((e) => e.textContent())]).catch(() => 'nothing')
      console.log('older', name, '->', end)
    }
    await browser.close()
  },
  async look() {
    for (const [name, o] of [['desk', {}], ['small', { width: 1280, height: 720 }]]) {
      const { browser, page } = await fresh(o)
      await page.goto(AT + '/'); await page.waitForSelector('[data-testid=shelf-delve]'); await wait(2500)
      await page.screenshot({ path: `shots/${name}-top.png` })
      console.log(name, await page.evaluate(() => ({ high: document.documentElement.scrollHeight, wide: document.documentElement.scrollWidth, pictures: [...document.images].map((i) => i.currentSrc.split('/').pop()).slice(0, 12) })))
      await page.mouse.wheel(0, 900); await wait(1500); await page.screenshot({ path: `shots/${name}-mid.png` })
      await page.mouse.wheel(0, 2000); await wait(1500); await page.screenshot({ path: `shots/${name}-end.png` })
      await browser.close()
    }
  },
}
for (const p of process.argv.slice(2)) { try { await phases[p]() } catch (e) { console.log(p, 'FAILED', String(e).slice(0, 1800)) } }
process.exit(0)
