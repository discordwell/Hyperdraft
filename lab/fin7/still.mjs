// still.mjs <size> <port> <name> "<cmd>;<cmd>"   one browser, stills:  scene:212  tap:<sel or Trader>  drag:<Trader>:<Trader>  shot:<n>  wait:<ms>  go:/path  js:<code>   touch by finger on a phone; DPR=2
import { open } from './browse.mjs'
const [, , size, port, name, cmds] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, shot, problems, close } = await open({ size, delay: 0 }); page.setDefaultTimeout(30000)
const cdp = size !== 'desk' ? await page.context().newCDPSession(page) : null; let hx = 0, hy = 0
const T = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: hx, y: hy }] })
const hand = { down: async (x, y) => { [hx, hy] = [x, y]; if (cdp) await T('touchStart'); else { await page.mouse.move(x, y); await page.mouse.down() } }, to: async (x, y) => { const [ax, ay] = [hx, hy]; for (let i = 1; i <= 10; i++) { hx = ax + (x - ax) * i / 10; hy = ay + (y - ay) * i / 10; cdp ? await T('touchMove') : await page.mouse.move(hx, hy); await wait(16) } }, up: async () => { cdp ? await T('touchEnd') : await page.mouse.up() } }
const at = async (a) => { const p = await page.evaluate((a) => { let e = null; try { e = /^[.#\[]/.test(a) ? document.querySelector(a) : null } catch {} e ??= document.querySelector(`.fi-trader[aria-label*="${a}"]`) ?? document.querySelector(`.t-hand-card[aria-label^="${a}"]`) ?? [...document.querySelectorAll('button, a')].find((b) => (b.getAttribute('aria-label') ?? b.textContent).trim().startsWith(a)); if (!e) return null; const r = (e.querySelector('.fi-body') ?? e).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, a); if (!p) console.log('nothing called', a); return p }
for (const c of cmds.split(';').filter(Boolean)) { const i = c.indexOf(':'), k = c.slice(0, i), a = c.slice(i + 1)
  if (k === 'scene') { const [seed, deck, foe] = a.split(','); await page.goto(base + '/draft'); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["finance"]') })
    const { id } = await (await fetch(base + '/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game: 'finance', level: 'regular', seed: +seed, deck: deck ?? 'The Deep End', foe_deck: foe ?? 'Vulture Fund' }) })).json(); await page.goto(`${base}/play/${id}`); await page.waitForSelector('.fi'); await wait(3500) }
  else if (k === 'go') { await page.goto(base + a); await wait(2500) }
  else if (k === 'tap') { const p = await at(a); if (p) { await hand.down(p.x, p.y); await wait(60); await hand.up(); await wait(450) } }
  else if (k === 'drag') { const [f, t] = a.split('>'), p = await at(f), q = /^-?\d+,-?\d+$/.test(t) ? { x: +t.split(',')[0], y: +t.split(',')[1] } : await at(t); if (p && q) { await hand.down(p.x, p.y); await wait(50); await hand.to(q.x, q.y); await wait(300); await hand.up(); await wait(900) } }
  else if (k === 'hold') { const [f, t] = a.split('>'), p = await at(f), q = /^-?\d+,-?\d+$/.test(t) ? { x: +t.split(',')[0], y: +t.split(',')[1] } : await at(t); if (p && q) { await hand.down(p.x, p.y); await wait(50); await hand.to(q.x, q.y); await wait(600) } }
  else if (k === 'wait') await wait(+a)
  else if (k === 'shot') console.log(await shot(`${name}-${a}`), (await problems()).join(' | '))
  else if (k === 'js') console.log(JSON.stringify(await page.evaluate(a)))
}
await close()
