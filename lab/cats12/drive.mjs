// drive.mjs <match id> <desk|phone> <name> "<steps>"   steps by |: hold=<cat>><place|mid> , let, move=<action id> (hold and let), go (the big button), wait=ms, mine (until it is mine again and still), shot=x[,x,y,w,h], film, cut, point=<selector>, read, leaks, eval=js
import { open } from '~/tools/browse.mjs'
import { film, listenIn } from '~/tools/film.mjs'
import { execFileSync } from 'node:child_process'
const [, , id, size, name, todo] = process.argv, base = process.env.BASE ?? 'http://127.0.0.1:8795', wait = (ms) => new Promise((r) => setTimeout(r, ms)), phone = size === 'phone', dir = '~/lab/cats12/shots'
const { page, problems, close, context } = await open({ size, delay: 0, dir }); page.setDefaultTimeout(60000)
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])); localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ cats: null })) } catch { /* */ } })
await listenIn(page); await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await page.waitForSelector('.cats-veil:not([data-veils])', { state: 'attached' }); await wait(+(process.env.READY ?? 3500))
const now = async () => (await fetch(`${base}/api/table/${id}?since=999999`)).json()
const mid = async (sel, h = 0.5) => { const b = await page.locator(sel).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height * h] }
const cdp = await context.newCDPSession(page), touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] })
let at = [860, 480], f = null
const hold = async (cat, to) => { const a = await mid(`[data-thing="${cat}"]:not([data-ghost])`, 0.4), z = to && to !== 'mid' ? await mid(`[data-place="${to}"]`) : phone ? [195, 300] : [760, 560]
  if (phone) await touch('touchStart', a); else { await page.mouse.move(...a, { steps: 3 }); await wait(200); await page.mouse.down() }
  for (let i = 1; i <= 12; i++) { const p = [a[0] + (z[0] - a[0]) * i / 12, a[1] + (z[1] - a[1]) * i / 12]; await (phone ? touch('touchMove', p) : page.mouse.move(...p)); await wait(16) } at = z; await wait(500) }
const let_ = async () => { if (phone) await touch('touchEnd'); else await page.mouse.up(); await wait(60) }
const still = () => page.evaluate(() => !document.querySelector('.t-play')?.hasAttribute('data-watching'))
for (const s of todo.split('|').filter(Boolean)) {
  const [what, ...r] = s.split('='), arg = r.join('=')
  if (what === 'hold') { const [c, t] = arg.split('>'); await hold(c, t) }
  if (what === 'let') await let_()
  if (what === 'move') { const [kind, c, t] = arg.split(':'); f?.mark(arg); if (kind === 'place') { const p = await mid(`[data-place="${c}"]`); await (phone ? page.touchscreen.tap(...p) : page.mouse.click(...p)); await wait(500); await page.locator('.t-end').first().click() } else { await hold(c, kind === 'answer' ? 'mid' : t); await let_() } }
  if (what === 'go') await page.locator('.t-end').first().click()
  if (what === 'wait') await wait(+arg)
  if (what === 'mine') { let quiet = 0; const t0 = Date.now(); while (Date.now() - t0 < 60000 && quiet < 3) { const p = await now(); quiet = (p.over || p.turn === 'you') && await still() ? quiet + 1 : 0; await wait(150) } console.log('mine after', Date.now() - t0) }
  if (what === 'shot') { const [n, x, y, w, h] = arg.split(','); await page.screenshot({ path: `${dir}/${name}-${n}.png`, ...(x ? { clip: { x: +x, y: +y, width: +w, height: +h } } : {}) }) }
  if (what === 'film') f = await film(page, `${dir}/${name}-film`, { width: +(arg || (phone ? 390 : 1000)) })
  if (what === 'cut') { console.log(JSON.stringify(await f.end())); f = null }
  if (what === 'point') { const p = await mid(arg); if (phone) { await touch('touchStart', p); await wait(900) } else { await page.mouse.move(p[0] - 3, p[1]); await page.mouse.move(...p, { steps: 2 }); await wait(900) } console.log(arg, '->', await page.evaluate(() => [...document.querySelectorAll('.t-read')].filter((e) => e.getBoundingClientRect().width).map((e) => e.innerText.replace(/\s*\n\s*/g, ' / ')).join(' --- '))); if (phone) await touch('touchEnd') }
  if (what === 'tickets') console.log(await page.evaluate(() => [...document.querySelectorAll('.cats-ticket')].map((e) => `${e.closest('[data-who]')?.dataset.who} ${e.closest('[data-place-sign]')?.dataset.placeSign ?? 'score'} ${e.dataset.way} ${e.getAttribute('aria-label')} | ${e.dataset.say}`).join('\n')))
  if (what === 'leaks') console.log(JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.cats-act')].flatMap((e) => e.getAnimations().filter((a) => a.effect?.getTiming().fill === 'forwards').map((a) => [e.closest('[data-thing]')?.dataset.thing, e.closest('[data-thing]')?.dataset.home, a.playState, getComputedStyle(e).translate, getComputedStyle(e).scale])))))
  if (what === 'eval') console.log(JSON.stringify(await page.evaluate(arg)))
}
if (f) console.log(JSON.stringify(await f.end()))
console.log((await problems()).join('\n')); await close()
