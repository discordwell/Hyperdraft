// node see.mjs <port> <WxH> <mouse|finger> cmd...    seed:N[:deck:foe] | at:<css or x,y> (pointed at or held: what is told) | over:<label part of a move> (held there, not let go) | go:<label part> | put (let go) | esc | wait:ms | shot:name[:x,y,w,h] | mine (until I am asked) | press | eval:js | path:/url
import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
const [, , port, size, by, ...cmds] = process.argv, [W, H] = size.split('x').map(Number), touch = by === 'finger', base = `http://127.0.0.1:${port}`
const wait = (ms) => new Promise((r) => setTimeout(r, ms)); mkdirSync('./shots', { recursive: true })
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] })
const context = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 })
const page = await context.newPage(), cdp = await context.newCDPSession(page); let id = null
page.on('console', (m) => m.type() === 'error' && console.log('console:', m.text().slice(0, 200))); page.on('pageerror', (e) => console.log('PAGE ERROR', String(e).slice(0, 300)))
page.on('request', (r) => { if (/\/move$/.test(r.url())) console.log('   >>> MOVE', r.postData().slice(0, 120)) })
const finger = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, radiusX: 10, radiusY: 10 }] })
const xy = async (s) => (/^-?[\d.]+,-?[\d.]+$/.test(s) ? s.split(',').map(Number) : page.evaluate((s) => { const [q, n = 0] = s.split('#n'), e = [...document.querySelectorAll(q)].filter((e) => e.getBoundingClientRect().width)[+n]; if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, s))
const told = () => page.evaluate(() => { const e = document.querySelector('.t-read'); const n = document.querySelector('.t-note'); return (e ? [...e.querySelectorAll('.t-read-words > *')].map((x) => `${x.className.replace('t-read-', '').split(' ')[0]}: ${x.innerText.replace(/\n+/g, ' / ')}`).join(' || ') : '(nothing)') + (n ? `   NOTE: ${n.innerText}` : '') })
const now = () => page.evaluate(async (i) => (await (await fetch(`/api/table/${i}?since=999999`)).json()), id)
const thing = (t) => xy(`.dp [data-thing="${t}"]:not([data-ghost])`)
for (const c of cmds) {
  const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = i < 0 ? '' : c.slice(i + 1)
  try {
    if (k === 'seed') {
      const [seed, deck = 'wolfpack', foe_deck = 'silent'] = v.split(':'); await page.goto(`${base}/draft/depths`)
      id = await page.evaluate(async (m) => { if (!m.fresh) { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['depths'])); localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ depths: null })) } return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'depths', level: 'regular', seed: +seed, deck, foe_deck })
      await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 20000 }); await wait(4500)
    } else if (k === 'path') { await page.goto(base + v); await wait(2500) }
    else if (k === 'at') {
      const p = await xy(v); if (!p) { console.log(`${v}: not there`); continue }
      if (touch) { await finger('touchStart', ...p); await wait(850); console.log(`${v}: ${await told()}`); if (process.env.SHOT) await page.screenshot({ path: `./shots/${process.env.SHOT}-${cmds.indexOf(c)}.png` }); await finger('touchEnd'); await wait(150); if (await page.$('.t-read')) { await page.keyboard.press('Escape'); await wait(200) } }
      else { await page.mouse.move(p[0] + 30, p[1] - 40); await wait(150); await page.mouse.move(...p, { steps: 4 }); await wait(700); console.log(`${v}: ${await told()}`); if (process.env.SHOT) await page.screenshot({ path: `./shots/${process.env.SHOT}-${cmds.indexOf(c)}.png` }) }
    } else if (k === 'over' || k === 'go') {
      const m = (await now()).moves.filter((x) => !x.why_not).find((x) => x.label.includes(v)); if (!m) { console.log('no move', v, (await now()).moves.map((x) => x.label).join(' | ')); continue }
      const a = await thing(m.source), b = m.placement ? await xy(`[data-place=${m.placement}]`) : await thing(m.targets[0]); if (m.placement) b[0] = W * 0.35
      if (touch) { await finger('touchStart', ...a); await wait(60); await finger('touchEnd'); await wait(500); for (let j = 0; j < (k === 'go' ? 2 : 1); j++) { await finger('touchStart', ...b); await wait(60); await finger('touchEnd'); await wait(700) } }
      else { await page.mouse.move(...a, { steps: 4 }); await wait(250); await page.mouse.down(); await page.mouse.move(a[0] + 10, a[1] - 14, { steps: 3 }); await page.mouse.move(...b, { steps: 10 }); await wait(700); if (k === 'go') { await page.mouse.up(); await wait(700) } }
    } else if (k === 'move') { await page.mouse.move(...(await xy(v)), { steps: 8 }); await wait(700) }
    else if (k === 'tap') { const p = await xy(v); await finger('touchStart', ...p); await wait(60); await finger('touchEnd'); await wait(500) }
    else if (k === 'click') { const p = await xy(v); await page.mouse.move(...p); await wait(200); await page.mouse.down(); await page.mouse.up(); await wait(500) }
    else if (k === 'put') { touch ? await finger('touchEnd') : await page.mouse.up(); await wait(900) }
    else if (k === 'esc') { await page.keyboard.press('Escape'); await wait(300) }
    else if (k === 'press') { await page.locator('.t-controls .t-end').first().click({ force: true }); await wait(600) }
    else if (k === 'mine') { for (let j = 0; j < 160; j++) { if (await page.evaluate(() => !document.querySelector('.t-play')?.hasAttribute('data-watching'))) { await wait(600); if (await page.evaluate(() => !document.querySelector('.t-play')?.hasAttribute('data-watching'))) break } await wait(150) } }
    else if (k === 'wait') await wait(+v)
    else if (k === 'shot') { const [name, box] = v.split(':'), b = box?.split(',').map(Number); await page.screenshot({ path: `./shots/${name}.png`, ...(b ? { clip: { x: b[0], y: b[1], width: b[2], height: b[3] } } : {}) }) }
    else if (k === 'eval') console.log(JSON.stringify(await page.evaluate(v)))
    else if (k === 'moves') console.log((await now()).moves.map((m) => `${m.kind} | ${m.label}${m.why_not ? ' | NOT ' + m.why_not : ''}`).join('\n'))
  } catch (e) { console.log(`!! ${c}: ${String(e).slice(0, 300)}`) }
}
await browser.close()
