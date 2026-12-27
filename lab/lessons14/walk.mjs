// walk.mjs <game> <desk|phone> [port]: follows a tutorial by what breathes on the page, with a real pointer or finger, a picture for every line. Out: walk/<game>-<size>/
import { open, SIZES } from '~/tools/browse.mjs'
import { rmSync, mkdirSync } from 'node:fs'
const [, , game, size = 'desk', port = '5261'] = process.argv, base = `http://127.0.0.1:${port}`, dir = `~/lab/lessons14/walk/${game}-${size}`
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true })
const { page, problems, close, context } = await open({ size, delay: 20 }), phone = size === 'phone', { width: W, height: H } = SIZES[size]
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), cdp = phone ? await context.newCDPSession(page) : null
let n = 0
const shot = async (name) => { const file = `${dir}/${String(++n).padStart(2, '0')}-${name.replace(/[^\w]+/g, '_').slice(0, 40)}.jpg`; await page.screenshot({ path: file, quality: 82, type: 'jpeg' }) }
const point = async (type, x, y) => (phone
  ? cdp.send('Input.dispatchTouchEvent', { type: { down: 'touchStart', move: 'touchMove', up: 'touchEnd' }[type], touchPoints: type === 'up' ? [] : [{ x, y }] })
  : page.mouse[type === 'down' ? 'down' : type === 'up' ? 'up' : 'move'](...(type === 'move' ? [x, y] : [])))
const look = () => page.evaluate(() => {
  const slip = document.querySelector('.t-lesson'), css = [...document.querySelectorAll('style')].map((s) => s.textContent).find((t) => t.includes('t-lesson 1.7s')) ?? ''
  const all = (css.match(/no-preference\) \{ (.*) \{ --t-lesson/s)?.[1] ?? '').split(/,(?=\.t-play|\.t-end)/).filter(Boolean)
  const at = all.map((s) => { let e = null; try { e = [...document.querySelectorAll(s)].find((x) => { const r = x.getBoundingClientRect(); return r.width > 0 }) } catch { } if (!e) return { s, gone: true }
    const r = e.getBoundingClientRect(); return { s, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, top: r.top, left: r.left, hand: !!e.closest('.t-hand, .t-hand-card'), button: e.tagName === 'BUTTON' || /^\S+ \[data-move/.test(s) || s.includes('.t-end') } })
  const p = slip?.querySelector('p'), dots = slip?.querySelector('.t-lesson-steps')?.getBoundingClientRect(), r = p && document.createRange(); r?.selectNodeContents(p); const text = r?.getBoundingClientRect(), box = p?.getBoundingClientRect()
  const crowded = text && text.width && (text.bottom > box.bottom + 1 || box.bottom > slip.getBoundingClientRect().bottom + 1 || (dots && innerWidth < 701 && text.top + 4 < dots.bottom)) ? `${Math.round(text.top)}..${Math.round(text.bottom)} in ${Math.round(box.top)}..${Math.round(box.bottom)}, dots to ${Math.round(dots?.bottom)}, ${getComputedStyle(p).fontSize}` : null
  return { crowded, say: slip?.querySelector('p')?.textContent ?? null, ticked: slip?.hasAttribute('data-ticked'), step: slip?.querySelector('.t-lesson-steps')?.getAttribute('aria-label'), at, strip: document.querySelector('.t-strip')?.innerText.replace(/\s+/g, ' ').slice(0, 80) }
})
const hit = (a) => ({ x: a.hand && game !== 'clankers' ? Math.max(a.left + Math.min(a.w * .3, 26), 10) : a.x + (game === 'clankers' && a.hand ? 12 : 0), y: a.hand ? Math.min(a.top + a.h * .3, H - 30) : a.y })
const press = async (p) => { if (!phone) await page.mouse.move(p.x, p.y, { steps: 4 }); await wait(120); await point('down', p.x, p.y); await wait(60); await point('up', p.x, p.y) }
await page.goto(`${base}/draft/${game}`); await page.waitForSelector('.t-learn', { timeout: 90000 }); await wait(1200); await page.locator('.t-learn').first().click(); await page.mouse.move(1, 1)
if (game === 'draft') { // through the packs by the server's own door, then the first match on the page
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('hyperdraft:table:lesson') ?? '{}').draft, null, { timeout: 60000 }); await wait(1500); await shot('first pack')
  const to = await page.evaluate(async () => {
    const id = JSON.parse(localStorage.getItem('hyperdraft:table:lesson')).draft, at = `/api/draft/${id}`, ask = async (what, body) => { const r = await fetch(at + what, body === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); if (!r.ok) throw new Error(`${what} ${r.status} ${await r.text()}`); return r.json() }
    let run = await ask('')
    for (let i = 0; i < 60 && run.phase === 'pick'; i++) {
      const worth = (n) => { const c = run.cards[n] ?? {}, own = (c.colors ?? []).every((x) => 'WG'.includes(x)); return (own ? 10 : 0) + (/Creature/.test(c.line) ? 5 : 0) - Math.abs((c.value ?? 3) - 3) }
      run = await ask('/pick', { made: run.picks.made, cards: [...run.pack].sort((a, b) => worth(b) - worth(a)).slice(0, run.take) })
    }
    await ask('/deck', run.suggested); return (await ask('/play', {})).match
  })
  console.log('the first match', to); await page.goto(`${base}/play/${to}`)
}
await page.waitForSelector('.t-lesson', { timeout: 60000 }); await wait(2600)
let last = '', same = 0, dark = 0
for (let i = 0; i < 90; i++) {
  let now = await look()
  if (now.say === null) { console.log('the slip is gone'); await shot('gone'); break }
  const at = now.at.filter((a) => !a.gone)
  if (!at.length) { if (/^Answer this/.test(now.say) && last === now.say) { const e = await page.evaluate(() => { const b = document.querySelector('.t-end:not(:disabled)') ?? document.querySelector('.t-play [data-thing][data-can]'), r = b?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height / 2 } }); await shot('asked'); if (e) await press(e) } if (now.say !== last) { console.log(`      ${now.strip} | ${now.say}`); last = now.say; if (/their turn/.test(now.say)) await shot('theirs') } if (++dark === 6 && !/their turn/.test(now.say)) { console.log('DARK', now.strip, '|', now.say, '|', now.at.map((a) => a.s.slice(8, 70)), await page.evaluate(() => [...document.querySelectorAll('.t-hand-card, .t-end')].map((e) => (e.closest('[data-thing]') ?? e.querySelector('[data-thing]') ?? e).dataset?.thing ?? e.textContent).join())); await shot('dark'); await page.keyboard.press('Escape'); dark = 0; last = '' } await wait(700); continue } dark = 0
  same = now.say === last ? same + 1 : 0
  if (now.say !== last || same === 1) { console.log(`${now.step} | ${now.say} | lit ${at.length}${now.at.length - at.length ? `, ${now.at.length - at.length} not there: ${now.at.filter((a) => a.gone).map((a) => a.s.slice(8, 60))}` : ''}`); if (now.crowded) console.log('CROWDED', now.crowded); await shot(now.say) }
  last = now.say
  if (same > 6) { console.log('STUCK'); break }
  const first = at.find((a) => !a.button) ?? at[0], p = hit(first)
  if (first.button) { await press(p); await wait(1500); continue }
  const other = same > 0 ? at.find((a) => a.button) : null; if (other) { await press({ x: other.x, y: other.y }); await wait(1500); continue }
  if (/press Attach/.test(now.say)) { await press({ x: first.x, y: first.y }); await wait(900); await shot('laid'); const e = await page.evaluate(() => { const r = document.querySelector('.t-end')?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height / 2 } }); if (e) await press(e); await wait(1800); continue }
  const where = await page.evaluate((s) => { const e = document.querySelector(s); return { theirs: !!e?.closest('[data-thing]') && !e.closest('.t-hand, .t-hand-card'), place: !!e?.matches('[data-place]') } }, first.s)
  if (game === 'scp' && where.place) { // a match is carried there
    const m = await page.evaluate(() => { const r = [...document.querySelectorAll('.scp-token:not([data-spent])')].at(-1)?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height / 2 } })
    if (m) { if (!phone) { await page.mouse.move(m.x, m.y, { steps: 4 }); await wait(200) } await point('down', m.x, m.y); await wait(60); for (let k = 1; k <= 14; k++) { await point('move', m.x + (first.x - m.x) * k / 14, m.y + (first.y - m.y) * k / 14); await wait(25) } await wait(350); await shot(`held_${now.say}`); await point('up', first.x, first.y); await wait(1800); continue }
  }
  if (same > 0 || /^(A shadow|You see none|Touch )/.test(now.say)) { // not to be pulled: touched, and then what opens there
    await press(p); await wait(900); await shot(`touched_${now.say}`)
    const opened = await page.evaluate(() => { for (const e of document.querySelectorAll('[data-move^="look"], [data-move^="guess"], [data-move^="ability"], .t-end')) { const r = e.getBoundingClientRect(); if (r.width > 0 && !e.matches('.t-end')) return { x: r.left + r.width / 2, y: r.top + r.height / 2 } } return null })
    if (opened) { await press(opened); await wait(700); if (phone && await page.getByText('Tap again').count()) await press(opened); await wait(900) }
    const next = await look(), end = next.at.find((a) => !a.gone && a.s.includes('.t-end')); if (end && next.say === now.say) await press(end)
    await wait(1500); continue
  }
  if (!phone) { await page.mouse.move(p.x, p.y, { steps: 5 }); await wait(350) }
  const b = (await look()).at.find((a) => a.s === first.s && !a.gone), q = b ? hit(b) : p
  await point('down', q.x, q.y); await wait(60)
  for (let k = 1; k <= 6; k++) { await point('move', q.x + (phone ? 0 : 3 * k), q.y - 8 * k); await wait(25) }
  await wait(250)
  const held = (await look()).at.filter((a) => !a.gone), to = held.find((a) => !a.button && a.s !== first.s) ?? held.find((a) => a.s !== first.s && /place/.test(a.s))
  const goal = to ? { x: to.x, y: to.hand ? hit(to).y : to.y } : { x: W / 2, y: H * .55 }
  for (let k = 1; k <= 10; k++) { await point('move', q.x + (goal.x - q.x) * k / 10, q.y - 48 + (goal.y - q.y + 48) * k / 10); await wait(25) }
  await wait(350); if (same === 0) await shot(`held_${now.say}`)
  await point('up', goal.x, goal.y); await wait(900)
  const after = await look(), end = after.at.find((a) => !a.gone && a.s.includes('.t-end'))
  if (end && after.say === now.say) { await press(end); await wait(900) }
  await wait(900)
}
console.log((await problems()).slice(0, 6).join('\n')); await close()
