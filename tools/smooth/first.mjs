// first.mjs <game>[,game] name=port ... : shelf -> door -> table with an empty cache. LAT=60 ms, MBIT=50. What is fetched, what waits, the longest tasks.
import { createRequire } from 'module'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), [games, ...sides] = process.argv.slice(2), LAT = Number(process.env.LAT ?? 60), MBIT = Number(process.env.MBIT ?? 50), phone = process.env.PHONE
const b = await chromium.launch({ args: ['--mute-audio'] })
for (const game of games.split(',')) for (const side of sides) { const [name, port] = side.split('='), base = `http://127.0.0.1:${port}`
  const c = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage(), cdp = await c.newCDPSession(p)
  await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: LAT, downloadThroughput: MBIT * 125000, uploadThroughput: 1250000 })
  let reqs = new Map(), t0 = 0; cdp.on('Network.requestWillBeSent', (e) => { if (!t0) t0 = e.timestamp; reqs.set(e.requestId, { url: e.request.url.replace(base, ''), type: e.type, from: e.timestamp, k: 0, pri: e.request.initialPriority }) }); cdp.on('Network.loadingFinished', (e) => { const r = reqs.get(e.requestId); if (r) { r.to = e.timestamp; r.k = e.encodedDataLength / 1024 } }); cdp.on('Network.responseReceived', (e) => { const r = reqs.get(e.requestId); if (r) { r.enc = e.response.headers['content-encoding'] ?? ''; r.cache = e.response.headers['cache-control'] ?? '' } })
  await p.addInitScript(() => { window.__long = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push([Math.round(performance.timeOrigin + e.startTime), Math.round(e.duration)]) }).observe({ type: 'longtask', buffered: true }); window.__lcp = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp.push([Math.round(e.startTime), Math.round(e.size), (e.url || e.element?.className || '').toString().slice(-60)]) }).observe({ type: 'largest-contentful-paint', buffered: true }) })
  const say = async (what, since) => { const l = [...reqs.values()], sum = {}; for (const r of l) { const k = /\.js/.test(r.url) ? 'js' : /\.css/.test(r.url) ? 'css' : /\/api\/pic/.test(r.url) ? 'pictures' : /\/api\//.test(r.url) ? 'api' : /woff|fonts/.test(r.url) ? 'fonts' : /\.(png|jpg|webp|avif|svg)/.test(r.url) ? 'pictures' : /\.(mp3|ogg|m4a|wav|webm|opus)/.test(r.url) ? 'sounds' : 'rest'; const s = (sum[k] ??= [0, 0]); s[0]++; s[1] += r.k }
    const long = (await p.evaluate(() => window.__long)).filter(([t]) => t >= since).map(([t, d]) => `${d}@${t - since}`)
    console.log(`${game} ${name} ${what}: ${Object.entries(sum).map(([k, [n, kb]]) => `${k} ${n}/${Math.round(kb)}K`).join(' ')} | long tasks (ms@from the press) ${long.sort((a, b) => parseInt(b) - parseInt(a)).slice(0, 6).join(' ')}`)
    if (process.env.LIST) for (const r of l.sort((a, b) => a.from - b.from)) console.log(`   ${String(Math.round((r.from - t0) * 1000)).padStart(6)} ${String(Math.round(((r.to ?? NaN) - r.from) * 1000)).padStart(5)}ms ${String(Math.round(r.k)).padStart(5)}K ${r.enc || '-'} ${r.pri} ${r.url.slice(0, 110)} ${process.env.LIST > 1 ? r.cache : ''}`)
    reqs = new Map(); t0 = 0 }
  let at = Date.now(); await p.goto(`${base}/draft`); await p.waitForSelector('a[href*="/draft/"], .shelf, main', { timeout: 30000 }); const stood = Date.now() - at; await wait(5000)
  console.log(`${game} ${name} shelf stood after ${stood} ms; paints ${JSON.stringify(await p.evaluate(() => [...performance.getEntriesByType('paint').map((e) => [e.name.slice(6), Math.round(e.startTime)]), ...window.__lcp]))}`); await say('shelf', at)
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.HOME}/lab/smooth/shelf-${name}.png` })
  at = Date.now(); const link = p.locator(`a[href="/draft/${game}"]`).first(); if (await link.count()) await link.click(); else await p.goto(`${base}/draft/${game}`)
  await p.waitForSelector('.t-start, .t-door-ready', { timeout: 30000 }); const door = Date.now() - at; await wait(4000); await say(`door stood after ${door} ms,`, at)
  if (!(await p.locator('.t-door-foot .t-start').count())) { await p.locator('.t-door-ready .t-button').first().click(); await wait(800) }
  await p.evaluate((g) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])); localStorage.setItem(`hyperdraft:table:lesson`, '{}') }, game); at = Date.now(); reqs = new Map(); t0 = 0
  await p.locator('.t-door-foot .t-start').first().click(); await p.waitForSelector('.t-play', { timeout: 40000 }); const tbl = Date.now() - at; await p.waitForSelector('.t-hand-card, .t-hand [data-thing]', { timeout: 20000 }).catch(() => {}); const card = Date.now() - at; await wait(6000); await say(`table after ${tbl} ms, first card ${card} ms,`, at)
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.HOME}/lab/smooth/table-${game}-${name}.png` })
  await c.close() }
await b.close()
