// node scene.mjs MATCH SIZE OUT step...    films what a hand does in a match on 8451 (PORT=). Steps: 'hover:Burst Lightning' 'drag:Shock>them' 'pull:Shock>them' (and hold it there) 'up' 'esc' 'wait:900'
//  'press:Attack' (a button) 'tap:Hired Claw' 'shot:name'.  Targets: a card's name (Name#2 the second), them, me, board, hand
import { open } from '../table/lead/browse.mjs'
import { film, listenIn } from '../table/lead/film.mjs'
const [, , id, size, out, ...steps] = process.argv, base = `http://127.0.0.1:${process.env.PORT ?? 8451}`
const { page, touch, close, context, problems } = await open({ size, delay: 20, dir: out })
await listenIn(page)
const wait = (ms) => page.waitForTimeout(ms)
await page.goto(`${base}/draft/mtg`)
if (process.env.DOOR_SHOT) { await page.waitForSelector('.t-start'); await wait(5000); await page.screenshot({ path: `${out}/door.png` }) }
await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["mtg"]'); localStorage.setItem('hyperdraft:table:lesson', '{"mtg":null}'); localStorage.setItem('hyperdraft:table:seasoned', '["mtg","draft"]') })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 30000 }); await wait(5000)
const board = () => page.evaluate(async (i) => { const p = await (await fetch(`/api/table/${i}`)).json(); return p.steps.at(-1).board }, id)
const where = async (what) => {
  if (what === 'board') { const v = page.viewportSize(); return { x: v.width * 0.62, y: v.height * 0.42 } }
  if (what === 'hand') return page.evaluate(() => { const r = document.querySelector('[data-hand]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.7 } })
  const b = await board(), [name, nth = '1'] = what.split('#')
  const ids = what === 'them' ? [b.foe.id] : what === 'me' ? [b.you.id] : [...b.you.hand, ...b.you.creatures, ...b.foe.creatures, ...b.you.lands, ...b.you.others, ...b.foe.others, ...b.you.graveyard].filter((i) => b.cards[i]?.name === name)
  return page.evaluate((i) => { const e = [...document.querySelectorAll(`[data-thing="${CSS.escape(i)}"]`)].find((x) => x.getBoundingClientRect().width), r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + Math.min(r.height / 2, innerHeight - r.top - 18) } }, ids[Number(nth) - 1])
}
const cdp = await context.newCDPSession(page), send = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] })
let at = { x: 5, y: 300 }
const go = async (p, n = 14) => { const from = at; for (let i = 1; i <= n; i++) { at = { x: from.x + (p.x - from.x) * i / n, y: from.y + (p.y - from.y) * i / n }; await (touch ? send('touchMove', at) : page.mouse.move(at.x, at.y)); await wait(16) } }
const reel = await film(page, `${out}/film`)
for (const step of steps) {
  const [is, what = ''] = [step.split(':')[0], step.slice(step.indexOf(':') + 1)], [a, b] = what.split('>')
  reel.mark(step)
  if (is === 'wait') await wait(Number(what))
  else if (is === 'shot') await page.screenshot({ path: `${out}/${what}.png` })
  else if (is === 'gone') await page.evaluate(() => { window.__gone = []; new MutationObserver((all) => { for (const m of all) { for (const e of m.addedNodes) if (e.dataset?.gone || e.closest?.('.t-moving')) window.__gone.push([Math.round(performance.now()), e.className?.baseVal ?? e.className, JSON.stringify(e.dataset ?? {})].join(' ')); if (m.type === 'attributes' && m.target.closest?.('.t-moving')) window.__gone.push(`${Math.round(performance.now())} ${m.attributeName} ${JSON.stringify(m.target.dataset)}`) } }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-unravels', 'data-gone'] }) })
  else if (is === 'told') console.log('GONE', (await page.evaluate(() => window.__gone)).join('\nGONE '))
  else if (is === 'eval') console.log('EVAL', JSON.stringify(await page.evaluate(what).catch((e) => String(e)))?.slice(0, 9000))
  else if (is === 'esc') { await page.keyboard.press('Escape'); await wait(500) }
  else if (is === 'press') { await page.locator('button:visible').filter({ hasText: what }).first().click({ timeout: 4000 }).catch(() => console.log('no button', what)); await wait(300) }
  else if (is === 'jump') { const [x, y] = /^\d/.test(what) ? what.split(',').map(Number) : Object.values(await where(what)); await page.mouse.move(x, y, { steps: 3 }); await page.mouse.click(x, y); at = { x, y }; await wait(700); console.log('jump', x, y, await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return `${e?.className?.baseVal ?? e?.className} in ${e?.closest('[data-thing]')?.dataset.thing}; note ${document.querySelector('.t-note')?.textContent}` }, [x, y])) }
  else if (is === 'point') { const [x, y] = what.split(',').map(Number); await go({ x, y }); await wait(1100) }
  else if (is === 'on') { const to = await where(what); await go(to, 26); await wait(500) }
  else if (is === 'up') { await (touch ? send('touchEnd') : page.mouse.up()); await wait(700) }
  else {
    const p = await where(a).catch(() => null); if (!p) { console.log('not there:', a); continue }
    if (is === 'hover') { await go(p); await wait(500) }
    else if (is === 'tap') { if (touch) { await page.touchscreen.tap(p.x, p.y) } else { await go(p); await page.mouse.click(p.x, p.y) } await wait(500) }
    else {
      if (touch) { at = p; await send('touchStart', p); await wait(is === 'held' ? 900 : 60) } else { await go(p, 8); await wait(350); await page.mouse.down() }
      const to = await where(b); await go(to, 26); await wait(450)
      if (is === 'drag') { await (touch ? send('touchEnd') : page.mouse.up()); await wait(1600) }
    }
  }
}
await reel.end(); for (const p of await problems()) console.log('PROBLEM', p); await close()
