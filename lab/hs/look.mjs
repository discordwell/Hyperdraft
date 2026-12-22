// far -s ~/lab/hs node ~/lab/hs/look.mjs <port> desk|phone <scene>
import { open } from '~/tools/browse.mjs'
const [, , port, size, scene] = process.argv, base = `http://127.0.0.1:${port}`
const { page, shot, problems, close } = await open({ size, delay: 30 })
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), touch = size === 'phone'
await page.goto(`${base}/draft/hearthstone`); await page.waitForSelector('.t-start, .t-door-ready', { timeout: 60000 })
if (scene === 'door') { await wait(1500); await shot(`hs-door-${size}`); console.log(await problems()); await close(); process.exit() }
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'hearthstone', level: 'regular', seed: 9000 + Number(scene) })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(5000)
const state = () => page.evaluate(async (i) => await (await fetch(`/api/table/${i}?since=-1`)).json(), id)
const at = (t, k = '[data-thing]') => page.evaluate(([id]) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === id); if (!e) return null; const r = e.getBoundingClientRect(); const ss = [[.5,.5],[.3,.5],[.15,.4],[.12,.8]].map(([a,b])=>({x:r.left+r.width*a,y:r.top+r.height*b})); return ss.find((s)=>document.elementFromPoint(s.x,s.y)?.closest('[data-thing]')===e) ?? ss[0] }, [t])
const place = (n) => page.evaluate((n) => { const r = document.querySelector(`.t-board [data-place="${n}"]`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, n)
const cdp = touch ? await page.context().newCDPSession(page) : null
const to = async (p, type) => { if (!touch) return type === 'start' ? (await page.mouse.move(p.x, p.y), await page.mouse.down()) : type === 'move' ? page.mouse.move(p.x, p.y) : page.mouse.up(); await cdp.send('Input.dispatchTouchEvent', { type: `touch${type[0].toUpperCase()}${type.slice(1)}`, touchPoints: type === 'end' ? [] : [{ x: p.x, y: p.y }] }) }
const drag = async (a, b, name, n = 12) => { await to(a, 'start'); for (let i = 1; i <= n; i++) { await to({ x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n }, 'move'); await wait(16) } await wait(900); if (name) await shot(name); return () => to(b, 'end') }
const film = async (name, n = 9, gap = 260) => { for (let i = 0; i < n; i++) { await shot(`${name}-${i}`); await wait(gap) } }
const watch = () => page.evaluate(() => { const t0 = performance.now(); window.__line = []; let was = ''; window.__w = setInterval(() => {
  const row = (w) => [...document.querySelectorAll(`.hs-half[data-who=${w}] .hs-minion`)].map((e) => e.dataset.thing + (e.dataset.ghost !== undefined ? 'ghost' : '') + ':' + (e.querySelector('.hs-health')?.getAttribute('aria-label') ?? '')).join(' ')
  const held = [...document.querySelectorAll('.t-shows, .t-shown, .t-over [data-thing], .t-held-up')].map((e) => e.className + e.textContent.slice(0, 20)).join('|'), life = [...document.querySelectorAll('.hs-hero .hs-health')].map((e) => e.getAttribute('aria-label')).join(',')
  const is = `you[${row('you')}] foe[${row('foe')}] ${life} down:${document.querySelectorAll('.hs-trough[data-who=foe] [data-down]').length} ${held}`; if (is !== was) { was = is; window.__line.push(`${Math.round(performance.now() - t0)} ${is}`) } }, 30) })
const line = () => page.evaluate(() => (clearInterval(window.__w), window.__line.join('\n')))
const s = await state(), b = s.steps.at(-1).board, by = (zone, name) => zone.find((i) => b.cards[i]?.name === name)
const name = `hs${scene}-${size}`; await shot(name)
export { }
if (scene === '1') {
  const q = b.foe.face_down.find((i) => !b.cards[i]), qp = await at(q); if (touch) await page.touchscreen.tap(qp.x, qp.y); else await page.mouse.move(qp.x, qp.y); await wait(500); await shot(`${name}-maybe`); if (!touch) await page.mouse.move(700, 500); await wait(300)

  const fox = b.you.hand.map((i) => [i, b.cards[i].name]); console.log(fox, b.foe.answers)
  let drop = await drag(await at(b.you.minions[0]), await at(b.foe.hero), `${name}-attack`); await to(await at(b.you.minions[0]), 'move'); await wait(300); await drop?.call; await to(await at(b.you.minions[0]), 'end'); await wait(400); await page.keyboard.press('Escape'); await wait(300)
  drop = await drag(await at(b.you.hand[1]), await place('table'), `${name}-play`); await watch(); await drop(); await wait(9000); console.log(await line()); await shot(`${name}-after`)
  console.log(JSON.stringify((await state()).steps.at(-1).beats.map((x) => [x.kind, x.says, Object.keys(x.set)])))
}
if (scene === '2') {
  const drop = await drag(await at(b.you.hand[0]), await place('table'), `${name}-rite`); await drop(); await wait(3500); await shot(`${name}-asked`)
  const t = await state(), c = t.steps.at(-1).board, h = c.you.hand
  const d2 = await drag(await at(h[0]), await place('hearth'), `${name}-asked-held`); await d2(); await wait(2500); await shot(`${name}-burned`)
  console.log(t.steps.at(-1).board.ask, (await state()).steps.at(-1).label)
}
if (scene === '3') {
  const drop = await drag(await at(b.you.minions[0]), await at(b.foe.hero), `${name}-attack`); await watch(); await drop(); await wait(9000); console.log(await line()); await shot(`${name}-after`)
  console.log(JSON.stringify((await state()).steps.at(-1).beats.map((x) => [x.kind, x.says, Object.keys(x.set)])))
}
if (scene === '4') {
  let drop = await drag(await at(b.you.hand[0]), await at(b.you.hearth[1]), `${name}-hands`); await drop(); await wait(3000); await shot(`${name}-asked`)
  const h = (await state()).steps.at(-1).board.you.hand; drop = await drag(await at(h[1]), await place('hearth'), `${name}-asked-held`); await drop(); await wait(2500); await shot(`${name}-after`)
  console.log((await state()).steps.slice(-3).map((x) => [x.kind, x.label]))
}
console.log(await problems()); await close()
