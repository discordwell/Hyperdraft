// look.mjs <desk|phone> <seed> <port> <tag>
import { open } from '~/tools/browse.mjs'
const [, , size, seed, port, tag] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const post = async (u, b) => (await fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
const { page, shot, problems, close } = await open({ size, delay: 60 })
const { id } = await post('/api/table', { game: 'finance', level: 'hard', seed: +seed, deck: 'The Deep End', foe_deck: 'Vulture Fund' })
await page.goto(base + '/draft'); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', '["finance"]'))
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.fi-trader'); await wait(3000)
const phone = size === 'phone', cdp = phone ? await page.context().newCDPSession(page) : null
const t = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] })
const says = () => page.evaluate(() => ({ notes: [...document.querySelectorAll('.t-note')].map((e) => e.innerText.trim()).filter(Boolean), cash: document.querySelector('.fi-cash')?.innerText.replace(/\s+/g, ' '), traders: [...document.querySelectorAll('.fi-trader[data-who=you]')].map((e) => e.getAttribute('aria-label') + ' [' + (e.dataset.can ?? '') + ']'), foe: [...document.querySelectorAll('.fi-trader[data-who=foe]')].map((e) => e.getAttribute('aria-label') + ' ' + (e.querySelector('.t-fate')?.dataset.kind ?? '')) }))
const mid = async (l) => { const r = await page.locator(l).first().boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height * .45 } }
const trader = (label) => `.fi-trader[aria-label^="${label},"]`
const lift = async (a, b, ms = 900) => { if (phone) { await t('touchStart', a); await wait(60); for (let i = 1; i <= 14; i++) { await t('touchMove', { x: a.x + (b.x - a.x) * i / 14, y: a.y + (b.y - a.y) * i / 14 }); await wait(16) } } else { await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 6 }); await page.mouse.move(b.x, b.y, { steps: 6 }) } await wait(ms) }
const letgo = async () => { if (phone) await t('touchEnd'); else await page.mouse.up() }
const press = async (p) => { if (phone) await page.touchscreen.tap(p.x, p.y); else { await page.mouse.move(p.x, p.y); await page.mouse.click(p.x, p.y) } }
const T = `${tag}-${size}-${seed}`, say = async (what) => console.log(what, JSON.stringify(await says()))
let n = 0; const pic = (what) => shot(`${T}-${n++}-${what}`)
await pic('start'); await say('start')
const steps = process.argv[6]?.split(';') ?? []
for (const s of steps) {
  const [what, a, b, ms] = s.split(':')
  const at = async (x) => (/^\d+,\d+$/.test(x) ? { x: +x.split(',')[0], y: +x.split(',')[1] } : x.startsWith('.') ? mid(x) : x.includes('#') ? mid(`${trader(x.split('#')[0])} .fi-credit > :nth-child(${x.split('#')[1]})`) : mid(trader(x)))
  if (what === 'hold') await lift(await at(a), await at(b), +(ms ?? 900))
  if (what === 'drop') { await letgo(); await wait(1200) }
  if (what === 'hover') { const p = await at(a); await page.mouse.move(p.x, p.y, { steps: 4 }); await wait(700) }
  if (what === 'press') { const p = await at(a); globalThis.last = p; await press(p); await wait(+(b ?? 900)) }
  if (what === 'again') { await press(globalThis.last); await wait(900) }
  if (what === 'wait') await wait(+a)
  if (what === 'log') { await page.locator('[aria-label="What happened"], [title="What happened"]').first().click(); await wait(600) }
  await pic(s.replace(/[^\w]+/g, '_').slice(0, 30)); await say(s)
}
console.log(await problems(), id); await close()
