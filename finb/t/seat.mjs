// seat.mjs size deck foe level seed [port] [ctl] : a page that stays open; commands by POST to 127.0.0.1:<ctl>, one a line
import http from 'node:http'
import { open } from '~/tools/browse.mjs'
const [,, size='desk', deck='Bear Raid', foe='Quick Money', level='hard', seed='7', port='8301', ctl='8399'] = process.argv
const base = `http://127.0.0.1:${port}`, touch = size === 'phone'
const post = async (u, b) => (await fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
const id = process.env.MATCH || (await post('/api/table', { game: 'finance', level, seed: +seed, deck, foe_deck: foe })).id
let { page, shot, problems, close, browser, context } = await open({ size, delay: 60, dir: '/tmp/finb/shots' })
let began = 0
if (process.env.VIDEO) { const v = page.viewportSize(); await context.close(); context = await browser.newContext({ viewport: v, hasTouch: touch, isMobile: touch, recordVideo: { dir: '/tmp/finb/video', size: v } }); page = await context.newPage(); began = Date.now()
  shot = async (n) => { const path = `/tmp/finb/shots/${n}.png`; await page.screenshot({ path }); return path }; const was = close; close = async () => { const v = page.video(); await context.close(); await v.saveAs('/tmp/finb/video/last.webm'); await was() } }
await page.goto(base + '/draft'); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["finance"]'); localStorage.setItem('hyperdraft:table:pace', '"normal"') })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play')
const get = async () => (await fetch(`${base}/api/table/${id}?since=999999`)).json()
const wait = (n) => page.waitForTimeout(n)
const at = (what) => page.evaluate((w) => {
  let e = null
  const things = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')]
  if (/^(street|home|pump|cash)$/.test(w)) e = document.querySelector(`[data-place=${w}]`)
  else { const m = /^(foe:|hand:)?(.*?)(#(\d+))?$/.exec(w), n = +(m[4] ?? 1), foe = m[1] === 'foe:', hand = m[1] === 'hand:'
    e = things.filter(x => (x.getAttribute('aria-label') ?? '').replace(/^their /, '').startsWith(m[2]) && (foe ? x.dataset.who === 'foe' || x.closest('[data-who=foe]') : hand ? x.closest('[data-hand]') : x.dataset.who !== 'foe' && !x.closest('[data-who=foe]')))[n - 1] }
  if (!e) return null
  const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * (w === 'street' ? .3 : .45) }
}, what)
const settle = async () => { for (let i = 0; i < 200; i++) { const t = await page.evaluate(() => document.querySelector('.t-end')?.textContent ?? ''); if (!/^(Next|Thinking)/.test(t)) return t; await wait(200) } return '?' }
let k = 0
const run = async (line) => {
  const [verb, ...rest] = line.trim().split(' '), arg = rest.join(' ')
  if (verb === 'shot') return shot(arg || `s${k++}`)
  if (verb === 'press') { const b = page.locator(`button:has-text("${arg}")`).last(); touch ? await b.tap() : await b.click(); await wait(500); return 'pressed' }
  if (verb === 'end') { await settle(); const b = await page.evaluate(() => { const r = [...document.querySelectorAll('.t-end')].at(-1).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }); touch ? await page.touchscreen.tap(b.x, b.y) : await page.mouse.click(b.x, b.y); await wait(300); return 'pressed end' }
  if (verb === 'time') return String((Date.now() - began) / 1000)
  if (verb === 'wait') { await wait(+arg || 500); return '' }
  if (verb === 'settle') return `button: ${await settle()}`
  if (verb === 'hover') { const a = await at(arg); if (!a) return `no ${arg}`; await page.mouse.move(a.x, a.y, { steps: 4 }); await wait(700); return 'over' }
  if (verb === 'hold' || verb === 'drag') { const [from, to] = arg.split(' > '); const a = await at(from); if (!a) return `no ${from}`; const b = /^\d+,\d+$/.test(to) ? { x: +to.split(',')[0], y: +to.split(',')[1] } : null
    if (touch) { const c = await page.context().newCDPSession(page); const T = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
      await T('touchStart', a.x, a.y); await wait(60); for (let i = 1; i <= 4; i++) { await T('touchMove', a.x, a.y - 20 * i); await wait(20) }
      const z = b ?? await at(to); if (!z) { await T('touchEnd'); return `no ${to}` } for (let i = 1; i <= 8; i++) { await T('touchMove', a.x + (z.x - a.x) * i / 8, a.y - 80 + (z.y - a.y + 80) * i / 8); await wait(20) }
      await wait(600); if (verb === 'drag') { await T('touchEnd'); await wait(500) } return 'done' }
    await page.mouse.move(a.x, a.y); await wait(60); await page.mouse.down(); await page.mouse.move(a.x, a.y - 60, { steps: 4 }); await wait(120)
    const z = b ?? await at(to); if (!z) { await page.mouse.up(); return `no ${to}` } await page.mouse.move(z.x, z.y, { steps: 8 }); await wait(600)
    if (verb === 'drag') { await page.mouse.up(); await wait(400) } return 'done' }
  if (verb === 'drop') { await page.mouse.up(); await wait(400); return '' }
  if (verb === 'click') { const a = /^\d+,\d+$/.test(arg) ? { x: +arg.split(',')[0], y: +arg.split(',')[1] } : await at(arg); if (!a) return `no ${arg}`; touch ? await page.touchscreen.tap(a.x, a.y) : await page.mouse.click(a.x, a.y); await wait(400); return '' }
  if (verb === 'key') { await page.keyboard.press(arg); await wait(300); return '' }
  if (verb === 'move') { const s = await get(); const m = s.moves.find(x => !x.why_not && x.label === arg); if (!m) return `no move ${arg}`; await post(`/api/table/${id}/move`, { move: m.id, at: s.last }); return 'by api (reload to see)' }
  if (verb === 'log') { return page.evaluate(() => document.querySelector('.t-log')?.innerText ?? 'closed') }
  if (verb === 'text') { return page.evaluate((q) => [...document.querySelectorAll(q)].map(e => e.innerText).join(' | '), arg) }
  if (verb === 'problems') return JSON.stringify(await problems())
  if (verb === 'js') return JSON.stringify(await page.evaluate(arg))
  if (verb === 'goto') { await page.goto(base + arg); await wait(1500); return '' }
  if (verb === 'quit') { setTimeout(async () => { await close(); process.exit() }, 100); return 'bye' }
  if (verb === 'state') { const s = await get(), b = s.steps?.at(-1)?.board ?? (await (await fetch(`${base}/api/table/${id}?since=-1`)).json()).steps.at(-1).board
    const T = (c) => { const x = b.cards[c]; return `${x.called ?? x.name}${x.kind === 'trader' ? ` ${x.attack}/${x.health} D${x.debt}/${x.credit}${x.spent ? ' spent' : ''}${x.can_attack ? ' ready' : ''}${x.keywords?.length ? ' ' + x.keywords.join(',') : ''}${x.gear?.length ? ' wears ' + x.gear.map(g => g.name) : ''}` : x.holds_cash ? ` holds ${x.holds_cash}` : ''}` }
    const S = (q) => `${q.capital} Capital, ${q.cash} Cash (${q.cash_next_turn} next), Debt ${q.debt}, bill ${q.bill} day ${q.bill_day}, hand ${q.hand_size}, library ${q.library}\n   ${q.floor.map(T).join('; ')}\n   fixtures ${q.fixtures.map(T).join('; ')} | down ${q.face_down.map(T).join('; ')}`
    const H = b.you.hand.map(c => { const x = b.cards[c]; return `${x.name}(${x.cost}${x.attack !== undefined ? `: ${x.attack}/${x.health} C${x.credit}` : ''}${x.keywords?.length ? ' ' + x.keywords : ''}) ${x.text ?? ''}` })
    return `day ${b.turn} ${b.active} ${b.phase}, Rates ${b.tape.map(d => d.rate).join(' ')}, turn ${s.turn}${s.over ? ' OVER ' + JSON.stringify(s.over) : ''}\nTHEY ${S(b.foe)}\nYOU ${S(b.you)}\nHAND\n  ${H.join('\n  ')}` }
  return `? ${verb}`
}
http.createServer((q, a) => { let t = ''; q.on('data', d => { t += d }); q.on('end', async () => { const out = []; for (const l of t.split('\n').filter(Boolean)) { try { out.push(`${l} -> ${await run(l)}`) } catch (e) { out.push(`${l} !! ${String(e).slice(0, 200)}`) } } a.end(out.join('\n') + '\n') }) }).listen(+ctl, '127.0.0.1', () => console.log('sits at', id))
