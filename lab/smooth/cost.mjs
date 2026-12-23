// cost.mjs <game[:phone]>[,..] name=port ... : what a picture costs in four moments, the same match on each server by turns. TABLES=<shared folder of matches>
import { createRequire } from 'module'
import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'fs'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), T = process.env.TABLES, ROUNDS = Number(process.env.R ?? 1), TURN = Number(process.env.TURN ?? 4), SEED = Number(process.env.SEED ?? 7)
const [gamesArg, ...sides] = process.argv.slice(2), servers = sides.map((s) => s.split('=')), CSS = process.env.CSS ? JSON.parse(process.env.CSS) : {} // CSS={"name":"css"} for a side
const hex = () => [...Array(16)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')
const J = async (u, b) => (await fetch(u, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json()
async function prepare(base, game, TURN = Number(process.env.TURN ?? 4), SEED = Number(process.env.SEED ?? 7)) {
  const keep = `${T}/kept-${game}-${process.env.SEED ?? 7}-${process.env.TURN ?? 4}.txt`; if (existsSync(keep)) return readFileSync(keep, 'utf8')
  const id = (await J(`${base}/api/table`, { game, level: 'regular', seed: SEED })).id; let moves = 0, mine = 0, was = -1, n = 0; const t0 = Date.now(); let ended = false
  while (Date.now() - t0 < 90000) {
    const p = await J(`${base}/api/table/${id}?since=999999`); if (p.over) break
    if (p.turn !== 'you' || !p.moves.length) { await wait(120); continue }
    const ms = p.moves.filter((m) => !m.why_not); if (!ms.length) { await wait(120); continue }
    if (ended && !ms.some((m) => /keep/.test(m.kind))) { mine++; ended = false; n = 0 }
    if (game === 'cats' ? ++moves > TURN * 2 + 2 && ms.length > 1 : mine >= TURN && ms.some((m) => /end|pass/.test(m.kind)) && !ms.some((m) => m.kind === 'answer')) break
    const rank = (m) => /concede|undo|^toss|^stop|^hold|^swap|put_back|mulligan/.test(m.kind) ? 10 : /end|pass|done|keep/.test(m.kind) ? 9 : m.kind === 'attack' ? 4 : 2, m = [...ms].sort((a, b) => rank(a) - rank(b))[n > 14 ? ms.length - 1 : 0], pick = n++ > 14 ? ms.find((m) => /end|pass|done/.test(m.kind)) ?? m : m
    if (/end|pass/.test(pick.kind)) ended = true
    await J(`${base}/api/table/${id}/move`, { move: pick.id, at: p.last })
  }
  const p = await J(`${base}/api/table/${id}?since=999999`); console.log(game, 'prepared', id, 'own turns', mine, 'over', !!p.over, p.turn, p.moves.map((m) => m.kind).join(' ').slice(0, 200)); if ((p.over || p.turn !== 'you') && TURN > 1) return prepare(base, game, TURN - 1, SEED + 1)
  await wait(500); writeFileSync(`${T}/kept-${game}-${process.env.SEED ?? 7}-${process.env.TURN ?? 4}.txt`, id); return id }
if (process.env.PREPARE) { const [g, port] = process.argv.slice(2); await Promise.all(g.split(',').map((x) => prepare(`http://127.0.0.1:${port}`, x))); process.exit() }
const copy = (id) => { const to = hex(); writeFileSync(`${T}/${to}.json`, readFileSync(`${T}/${id}.json`, 'utf8').replaceAll(id, to)); if (existsSync(`${T}/${id}.steps`)) copyFileSync(`${T}/${id}.steps`, `${T}/${to}.steps`); return to }
const b = await chromium.launch({ args: ['--mute-audio'] })
const sums = (events, from = -Infinity, to = Infinity) => {
  const ms = {}, n = {}; let quads = 0
  for (const e of events) if (e.ph === 'X' && e.ts >= from && e.ts <= to) { ms[e.name] = (ms[e.name] ?? 0) + (e.tdur ?? e.dur) / 1000; n[e.name] = (n[e.name] ?? 0) + 1 }
  const d = n['DirectRenderer::DrawFrame'] ?? 0, per = (x) => d ? Math.round(x / d * 10) / 10 : 0
  const secs = (Math.min(to, events.reduce((a, e) => Math.max(a, e.ts), 0)) - Math.max(from, events.reduce((a, e) => Math.min(a, e.ts || Infinity), Infinity))) / 1e6
  return { pics: d, secs: Math.round(secs * 10) / 10, draw: per(ms['DirectRenderer::DrawFrame'] ?? 0), passes: per(n['DirectRenderer::DrawRenderPass'] ?? 0), quads: per(n['SoftwareRenderer::DoDrawQuad'] ?? 0), raster: per(ms.RasterTask ?? 0), script: per((ms.FunctionCall ?? 0) + (ms.FireAnimationFrame ?? 0) * 0), style: per((ms.UpdateLayoutTree ?? 0) + (ms.Layout ?? 0)), paint: per((ms.PrePaint ?? 0) + (ms.Paint ?? 0) + (ms.Layerize ?? 0) + (ms.Commit ?? 0)), pic: per(ms['ImageDecodeTask'] ?? 0) } }
const line = (s) => `${String(s.pics).padStart(4)} pics/${s.secs}s  draw ${String(s.draw).padStart(6)}  passes ${String(s.passes).padStart(5)}  quads ${String(s.quads).padStart(5)}  raster ${String(s.raster).padStart(6)}  script ${String(s.script).padStart(5)}  style ${String(s.style).padStart(5)}  paint ${String(s.paint).padStart(5)}  decode ${s.pic}`
async function once(which, name, port) {
  const [game, size] = which.split(':'), phone = size === 'phone', base = `http://127.0.0.1:${port}`, id = copy(await prepare(`http://127.0.0.1:${servers.at(-1)[1]}`, game))
  const c = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)))
  await p.addInitScript((g) => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])) } catch { } window.__long = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push([Math.round(e.startTime), Math.round(e.duration)]) }).observe({ type: 'longtask', buffered: true }) } catch { } }, game)
  await p.goto(`${base}/play/${id}`); await p.waitForSelector('.t-play', { timeout: 30000 }); await wait(5000)
  if (CSS[name]) await p.addStyleTag({ content: CSS[name] })
  await p.evaluate(() => { let up = false; new MutationObserver(() => { const is = !!document.querySelector('.t-announce-card'); if (is !== up) { up = is; performance.mark(is ? 'card-up' : 'card-down') } }).observe(document.body, { childList: true, subtree: true }); for (const k of ['t-blow', 't-lands']) document.addEventListener(k, () => performance.mark(k), true) })
  const cdp = await c.newCDPSession(p); let events = []; cdp.on('Tracing.dataCollected', ({ value }) => events.push(...value))
  const trace = async (f) => { events = []; await cdp.send('Tracing.start', { transferMode: 'ReportEvents', categories: 'devtools.timeline,cc,viz,blink.user_timing' }); await f(); const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done; return events }
  const say = (what, s) => { out.push({ which, name, what, ...s }); console.log(`${which.padEnd(18)} ${what.padEnd(9)} ${name.padEnd(4)} ${line(s)}`) }
  await p.mouse.move(4, 400); await wait(500)
  const only = process.env.ONLY ?? 'rest,held,turn'
  if (only.includes('rest')) say('rest', sums(await trace(() => wait(3000))))
  if (only.includes('held')) {
    const r = await p.evaluate(() => { const e = [...document.querySelectorAll('.t-hand-card[data-can=use], .t-hand-card')].find((x) => { const r = x.getBoundingClientRect(); return r.width && r.left + r.width / 2 > 0 && r.left + r.width / 2 < innerWidth }) ?? document.querySelector('.t-board [data-can=use][data-thing]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width * .4, y: r.top + Math.min(r.height / 3, 60) } })
    if (!r) console.log(which, name, 'nothing to hold'); else {
      const v = p.viewportSize(), touch = phone ? await c.newCDPSession(p) : null
      const put = async (t, x, y) => touch ? touch.send('Input.dispatchTouchEvent', { type: t === 'down' ? 'touchStart' : t === 'up' ? 'touchEnd' : 'touchMove', touchPoints: t === 'up' ? [] : [{ x, y }] }) : t === 'down' ? (await p.mouse.move(x, y), await p.mouse.down()) : t === 'up' ? p.mouse.up() : p.mouse.move(x, y)
      await put('down', r.x, r.y); if (phone) await wait(80); for (let i = 1; i <= 8; i++) { await put('move', r.x + (v.width / 2 - r.x) * i / 8, r.y + (v.height * .5 - r.y) * i / 8); await wait(16) } await wait(600); let k = 0
      say('held', sums(await trace(async () => { const t0 = Date.now(); while (Date.now() - t0 < 3000) { k++; await put('move', v.width * (.5 + .12 * Math.sin(k / 6)), v.height * (.5 + .06 * Math.cos(k / 6))); await wait(12) } })))
      if (process.env.SHOT) await p.screenshot({ path: `${process.env.HOME}/lab/smooth/held-${game}-${size ?? 'desk'}-${name}.png` })
      for (let i = 1; i <= 6; i++) { await put('move', v.width / 2 + (r.x - v.width / 2) * i / 6, v.height * .5 + (r.y - v.height * .5) * i / 6); await wait(16) } await put('up', r.x, r.y); await wait(200); await p.keyboard.press('Escape'); await wait(900) } }
  if (only.includes('turn')) {
    const st = async () => J(`${base}/api/table/${id}?since=999999`), s = await st(), m = s.moves.filter((m) => !m.why_not).find((m) => /end|pass/.test(m.kind)); if (!m) console.log(which, name, 'no end', JSON.stringify(s.moves.map((m) => m.kind)).slice(0, 200)); else {
      const long0 = await p.evaluate(() => window.__long.length)
      const ev = await trace(async () => { const e = p.locator('.t-controls .t-end').first(); await e.click({ timeout: 3000, force: true }).catch(() => {}); await wait(500); if ((await st()).last === s.last) await e.click({ timeout: 1500, force: true }).catch(() => {}); const t0 = Date.now(); await wait(1500); while (Date.now() - t0 < Number(process.env.LONG ?? 16000)) { await wait(250); if (await p.evaluate(() => !document.querySelector('.t-play')?.hasAttribute('data-watching')) && (await st()).turn === 'you') break } })
      say('turn', sums(ev)); const marks = ev.filter((e) => /^(card-up|card-down|t-blow|t-lands)$/.test(e.name)).sort((a, b) => a.ts - b.ts)
      const windows = (on, before, after) => marks.filter((m) => m.name === on).map((m) => [m.ts - before * 1000, m.ts + after * 1000])
      const joined = (ws) => { const evs = ev.filter((e) => ws.some(([a, z]) => e.ts >= a && e.ts <= z)); const s = sums(evs); s.secs = Math.round(ws.reduce((t, [a, z]) => t + z - a, 0) / 1e5) / 10; return s }
      const ups = marks.filter((m) => m.name === 'card-up').map((m) => [m.ts, (marks.find((d) => d.name === 'card-down' && d.ts > m.ts)?.ts ?? m.ts + 1e6)]); if (ups.length) say('card up', joined(ups))
      const blows = windows('t-blow', 350, 900); if (blows.length) say('blow', joined(blows))
      console.log(`${which.padEnd(18)} long tasks in their turn ${name}: ${JSON.stringify((await p.evaluate((n) => window.__long.slice(n).map((l) => l[1]), long0)).sort((a, b) => b - a).slice(0, 8))}`)
      if (process.env.DUMP) writeFileSync(`${process.env.HOME}/lab/smooth/trace-${game}-${name}.json`, JSON.stringify(ev)) } }
  if (errs.length) console.log(which, name, 'errors', errs.slice(0, 3)); await c.close() }
const out = []
for (const which of gamesArg.split(',')) for (let r = 0; r < ROUNDS; r++) for (const [name, port] of servers) try { await once(which, name, port) } catch (e) { console.log(which, name, 'FAILED', String(e).slice(0, 300)) }
if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify(out)); await b.close()
