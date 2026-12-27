// pages.mjs <port> <base>: a browser that stays; POST js, evaluated with the names in env. Pictures and films in ~/lab/clankers19/out/
import http from 'node:http'; import { createRequire } from 'node:module'; import { mkdirSync, rmSync } from 'node:fs'; import { film, listenIn } from '~/tools/film.mjs'
const { chromium } = createRequire('~/tools/')('playwright'), [, , PORT, B] = process.argv, L = '~/lab/clankers19/out'; mkdirSync(L, { recursive: true })
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] }), SIZES = { desk: { width: 1728, height: 934 }, phone: { width: 390, height: 844 } }, S = {}
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
S.pages = {}
// one page a size; reload keeps it
S.page = async (size, o = {}) => { if (S.pages[size] && !o.fresh) return S.pages[size]; await S.pages[size]?.context().close(); const phone = size === 'phone'
  const c = await browser.newContext({ viewport: SIZES[size], hasTouch: phone, isMobile: phone, deviceScaleFactor: 1, reducedMotion: o.still ? 'reduce' : 'no-preference' }), page = await c.newPage(); await listenIn(page); page.wrong = []; page.size = size
  await c.addInitScript(() => { localStorage.setItem('hyperdraft:table:intro', '["clankers"]'); localStorage.setItem('hyperdraft:table:lesson', '{"clankers":null}'); localStorage.setItem('hyperdraft:shelf:opened', 'true') })
  page.on('pageerror', (e) => page.wrong.push('PAGE ' + String(e).slice(0, 300))); page.on('console', (m) => m.type() === 'error' && page.wrong.push(m.text().slice(0, 200)))
  await page.goto(B + '/shelf'); return (S.pages[size] = page) }
S.scene = async (size, seed, deck, foe, o = {}) => { const page = await S.page(size, o); const id = await page.evaluate(async (m) => (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id, { game: 'clankers', level: o.level ?? 'regular', seed, deck, foe_deck: foe })
  page.id = id; await page.goto(`${B}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 60000 }); await wait(o.ms ?? 2600); if (o.shot !== false) await S.shot(page, `${seed}-${size}`); return page }
S.shot = async (page, n, clip) => { await page.screenshot({ path: `${L}/${n}.jpg`, type: 'jpeg', quality: 90, ...(clip ? { clip: { x: clip[0], y: clip[1], width: clip[2], height: clip[3] } } : {}) }); return n }
S.api = async (page, since = 999999) => (await (await page.request.get(`${B}/api/table/${page.id}?since=${since}`)).json())
S.at = (page, i) => page.evaluate((i) => { const r = document.querySelector(`.t-board [data-thing="${i}"]`)?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, i)
S.tap = async (page, w, ms = 350) => { const p = typeof w === 'object' ? w : (await S.at(page, w)); await (page.size === 'phone' ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y)); await wait(ms) }
S.end = async (page) => { const b = page.locator('.t-controls .t-end').first(); await (page.size === 'phone' ? b.tap() : b.click()); if (page.size !== 'phone') await page.mouse.move(5, 5) }
S.bare = (page) => page.evaluate(() => { const b = document.querySelector('.t-board').getBoundingClientRect(); return [0.52, 0.44, 0.6, 0.36, 0.66, 0.28].flatMap((h) => [0.5, 0.3, 0.7, 0.12, 0.88, 0.04, 0.96].map((w) => ({ x: b.left + b.width * w, y: b.top + b.height * h }))).find((s) => !document.elementFromPoint(s.x, s.y)?.closest('[data-thing], button, a')) })
// plays a card by its name, on a target if it needs one
S.run = async (page, name, target) => { const s = await S.api(page), m = s.moves.find((m) => m.kind === 'run' && m.label.includes(name)); if (!m) return 'no ' + name + ': ' + s.moves.map((m) => m.label).join(', '); const p = await S.at(page, m.source), q = target || m.targets.length ? await S.at(page, target ?? m.targets[0]) : await S.bare(page)
  if (page.size === 'phone') { await page.touchscreen.tap(p.x, p.y); await wait(400); page.reel?.mark(`run ${name}`); await page.touchscreen.tap(q.x, q.y) } else { await page.mouse.move(p.x, p.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(p.x + (q.x - p.x) * i / 8, p.y + (q.y - p.y) * i / 8); await wait(20) } await wait(400); page.reel?.mark(`run ${name}`); await page.mouse.up(); await page.mouse.move(5, 5) } return 'ok' }
S.film = async (page, n) => { rmSync(`${L}/${n}`, { recursive: true, force: true }); page.reel = await film(page, `${L}/${n}`, { width: page.size === 'phone' ? 390 : 1100 }); return page.reel }
S.cut = async (page) => { const r = await page.reel.end(); page.reel = null; return r }
S.close = (page) => page.evaluate(() => [...document.querySelectorAll('.t-board .clk-duo, .t-board .clk-will, .t-board .clk-ring, .t-board .clk-sign, .t-board .clk-sums > *, .t-board .clk-pips')].map((e) => [String(e.className.baseVal ?? e.className).slice(0, 40), e.getBoundingClientRect()]).filter(([, r]) => r.width && (r.right > innerWidth - 7.5 || r.left < 7.5)).map(([c, r]) => `${c} ${r.left.toFixed(1)}..${r.right.toFixed(1)}`).join(' | '))
const AF = Object.getPrototypeOf(async () => {}).constructor, env = { S, B, L, wait, browser }
http.createServer(async (q, s) => { let b = ''; for await (const c of q) b += c; if (b.trim() === 'QUIT') { s.end('bye\n'); await browser.close(); process.exit(0) }
  try { const r = await new AF(...Object.keys(env), b)(...Object.values(env)); s.end((typeof r === 'string' ? r : JSON.stringify(r ?? 'ok')) + '\n') } catch (e) { s.end('ERR ' + String(e.stack).slice(0, 600) + '\n') } }).listen(+PORT, '127.0.0.1')
