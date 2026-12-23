// a blow and a landing felt in the meadow: played by the page's own way (an attack through the table), or by the frame's word that a card is down
import { createRequire } from 'module'
import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'fs'
const { chromium } = createRequire(process.env.HOME + '/tools/')('playwright')
const T = process.env.TABLES, port = process.argv[2], wait = (ms) => new Promise((r) => setTimeout(r, ms)), b = await chromium.launch()
for (const size of ['desk', 'phone']) { const phone = size === 'phone'
  const keep = readFileSync(`${T}/kept-pokemon-7-m4.txt`, 'utf8'), id = [...Array(16)].map(() => Math.floor(Math.random() * 16).toString(16)).join('')
  writeFileSync(`${T}/${id}.json`, readFileSync(`${T}/${keep}.json`, 'utf8').replaceAll(keep, id)); if (existsSync(`${T}/${keep}.steps`)) copyFileSync(`${T}/${keep}.steps`, `${T}/${id}.steps`)
  const c = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }), p = await c.newPage(); p.on('pageerror', (e) => console.log('ERROR', String(e).slice(0, 300)))
  await p.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', '["pokemon"]') } catch { }; window.__said = []; const was = Element.prototype.animate; Element.prototype.animate = function (f, o) { const a = was.call(this, f, o); if (this.closest?.('.pk-m')) { window.__said.push(`${Math.round(performance.now() / 100) / 10}s ${typeof this.parentElement.className === 'string' ? this.parentElement.className : ''}/${this.getAttribute('class') ?? ''} ${Math.round(o.duration)}`) } return a } })
  await p.goto(`http://127.0.0.1:${port}/play/${id}`); await p.waitForSelector('.t-play'); await wait(4500)
  const hold = async (ms, name) => { await p.evaluate((ms) => { window.__held = []; for (const a of document.querySelector('.pk-m').getAnimations({ subtree: true })) if (!a.animationName) { a.pause(); a.currentTime = (a.effect.getTiming().delay ?? 0) + ms; window.__held.push(a) } }, ms); await p.screenshot({ path: `${process.env.HOME}/lab/smooth/gust-${size}-${name}.png` }); await p.evaluate(() => window.__held.forEach((a) => a.play())) }
  await p.evaluate(() => { const m = document.querySelector('.pk-front[data-who=you] [data-thing]') ?? document.querySelector('.pk-front[data-who=you]'), r = m.getBoundingClientRect(); m.dispatchEvent(new CustomEvent('t-lands', { bubbles: true, detail: { id: 'x', heavy: 0.8, x: r.left + r.width / 2, y: r.bottom } })) }); await hold(200, 'laid'); await wait(1500)
  const at = `http://127.0.0.1:${port}/api/table/${id}`, s = await (await fetch(`${at}?since=999999`)).json(), hits = s.moves.filter((m) => m.kind === 'attack' && !m.why_not); console.log(size, 'attacks', hits.map((m) => m.label).join(' | ').slice(0, 300))
  // the other side's turn is watched, and yours: end the turn by the big button, then whatever strikes is seen
  const n0 = await p.evaluate(() => window.__said.length), e = p.locator('.t-controls .t-end').first(); await e.click({ force: true }).catch(() => {}); await wait(700); await e.click({ force: true, timeout: 800 }).catch(() => {})
  const t0 = Date.now(); let k = 0; while (Date.now() - t0 < 12000 && k < 2) { const n = await p.evaluate(() => window.__said.length); if (n > n0 + k * 21) { await hold(260, `blow${k}`); k++; await wait(700) } await wait(20) }
  const m = {}; for (const x of await p.evaluate(() => window.__said)) m[x] = (m[x] ?? 0) + 1; console.log(size, JSON.stringify(m).slice(0, 900)); await c.close() }
await b.close()
