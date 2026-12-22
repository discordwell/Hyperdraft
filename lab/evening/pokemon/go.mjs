// node go.mjs size url|new:Level:me:foe step step ...
// s:name | c:sel | t:button text | k:key | w:ms | d:A>>B drag | dh:A>>B hold,shot,release | dk hold & cancel | h:sel | r | log | st | e:js | film:n,ms,name | end | foe
// A,B: x,y | css | hand:Text | mine:Text (my board pokemon) | theirs:Text
import { open } from '~/tools/browse.mjs'
const cdpish = (s) => s === 'phone'
const [size, where, ...steps] = process.argv.slice(2)
const { page, shot, problems, close } = await open({ size })
if (where.startsWith('new')) {
  const [, level, me, foe] = where.split(':')
  await page.goto('http://127.0.0.1:8141/draft/pokemon'); await page.waitForTimeout(2500)
  if (me) await page.locator('.t-seat-deck', { hasText: me }).first().click()
  if (foe) await page.locator('.t-seat-deck', { hasText: foe }).last().click()
  await page.locator('.t-button', { hasText: level }).first().click(); await shot('door-' + size); await page.click('.t-start'); await page.waitForTimeout(4000)
} else { await page.goto('http://127.0.0.1:8141/play/' + where); await page.waitForTimeout(4500) }
console.log(page.url()); await page.locator('.t-intro .t-close').waitFor({ timeout: 8000 }).catch(() => {}); if (await page.locator('.t-intro .t-close').count()) { await (cdpish(size) ? page.locator('.t-intro .t-close').tap() : page.locator('.t-intro .t-close').click()); await page.waitForTimeout(600) }
const cdp = size === 'phone' ? await page.context().newCDPSession(page) : null
const box = async (s) => {
  let m
  if (/^\d+,\d+$/.test(s)) { const [x, y] = s.split(',').map(Number); return { x, y } }
  let l
  if (m = s.match(/^hand:(.*)$/)) l = page.locator('.pk-hand .t-thing', { hasText: m[1] }).first()
  else if (m = s.match(/^hn:(\d+)$/)) l = page.locator('.pk-hand .t-thing').nth(+m[1])
  else if (m = s.match(/^mine:(.*)$/)) l = page.locator('.pk-front[data-who=you] .t-thing, .pk-bench[data-who=you] .t-thing', { hasText: m[1] }).first()
  else if (m = s.match(/^theirs:(.*)$/)) l = page.locator('.pk-front[data-who=foe] .t-thing, .pk-bench[data-who=foe] .t-thing', { hasText: m[1] }).first()
  else if (s === 'front') l = page.locator('.pk-front[data-who=you]')
  else if (s === 'foe') l = page.locator('.pk-front[data-who=foe]')
  else l = page.locator(s).first()
  const b = await l.boundingBox({ timeout: 3000 }); return { x: b.x + (/^hand:/.test(s) ? 36 : b.width / 2), y: b.y + b.height / 2 }
}
const pt = async (type, p) => cdp ? cdp.send('Input.dispatchTouchEvent', { type: { down: 'touchStart', move: 'touchMove', up: 'touchEnd' }[type], touchPoints: type === 'up' ? [] : [{ x: p.x, y: p.y }] }) : type === 'move' ? page.mouse.move(p.x, p.y) : page.mouse[type]()
const said = () => page.evaluate(() => (document.querySelector('.t-strip-turn')?.innerText || '') + ' / ' + (document.querySelector('.t-strip-said')?.innerText || ''))
const state = () => page.evaluate(() => { const T = (e) => (e.innerText || '').replace(/\s+/g, ' ').trim(); const q = (s) => [...document.querySelectorAll(s)]; return ['said ' + T(document.querySelector('.t-strip')), 'foe front: ' + q('.pk-front[data-who=foe]').map(T), 'foe bench: ' + q('.pk-bench[data-who=foe] .t-thing').map(T).join(' || '), 'my front: ' + q('.pk-front[data-who=you]').map(T), 'my bench: ' + q('.pk-bench[data-who=you] .t-thing').map(T).join(' || '), 'hand: ' + q('.pk-hand .t-thing').map((e, i) => i + ':' + (e.getAttribute('aria-label') || T(e)).slice(0, 60)).join(' || '), 'spread: ' + q('.pk-spread').map(T), 'asked: ' + q('.pk-asked').map(T), 'end: ' + q('.pk-end').map(T), 'prizes left you/foe: ' + ['you', 'foe'].map(w => q(`.pk-prizes[data-who=${w}] > *`).length).join('/')].join('\n') })
let n = 0
for (const st of steps) { const i = st.indexOf(':'), op = i < 0 ? st : st.slice(0, i), a = st.slice(i + 1)
  try {
    if (op === 's') await shot(a)
    else if (op === 'c') { const p = await box(a); if (cdp) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y); await page.waitForTimeout(900) }
    else if (op === 't') { const l = page.locator('button', { hasText: a }).last(); if (cdp) await l.tap({ timeout: 4000 }); else await l.click({ timeout: 4000 }); await page.waitForTimeout(1200) }
    else if (op === 'pick') { for (const x of a.split('+')) { const l = page.locator('.pk-spread .t-thing, .pk-spread [role=button]', { hasText: x }).first(); const b = await l.boundingBox({ timeout: 4000 }); const p = { x: b.x + b.width / 2, y: b.y + b.height / 2 }; if (cdp) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y); await page.waitForTimeout(500) } const m = page.locator('.pk-spread .t-main'); if (await m.count()) { console.log('button', await m.last().innerText()); if (cdp) await m.last().tap(); else await m.last().click() } await page.waitForTimeout(1800) }
    else if (op === 'k') { await page.keyboard.press(a); await page.waitForTimeout(700) }
    else if (op === 'w') await page.waitForTimeout(+a)
    else if (op === 'h') { const p = await box(a); if (cdp) { await pt('down', p); await page.waitForTimeout(900) } else { await page.mouse.move(p.x, p.y); await page.waitForTimeout(1000) } }
    else if (op === 'up') { await pt('up', {}); await page.waitForTimeout(500) }
    else if (op === 'd' || op === 'dh' || op === 'dk') { const [x, y] = a.split('>>'); const p = await box(x), q = await box(y); if (!cdp) { await page.mouse.move(p.x, p.y); await page.waitForTimeout(250) } await pt('down', p); for (let j = 1; j <= 12; j++) { await pt('move', { x: p.x + (q.x - p.x) * j / 12, y: p.y + (q.y - p.y) * j / 12 }); await page.waitForTimeout(25) } await page.waitForTimeout(500); if (op !== 'd') await shot('held' + n++); if (op === 'dk') { await pt('move', { x: 5, y: 300 }); await page.waitForTimeout(100) } await pt('up', q); await page.waitForTimeout(1800) }
    else if (op === 'film') { const [k, ms, name] = a.split(','); for (let j = 0; j < +k; j++) { await shot(name + '-' + j); console.log(name + '-' + j, await said()); await page.waitForTimeout(+ms) } }
    else if (op === 'quick') { const p = await box(a), q = { x: 860, y: 400 }; await page.mouse.move(p.x, p.y); await page.waitForTimeout(250); await page.mouse.down(); for (let j = 1; j <= 8; j++) { await page.mouse.move(p.x + (q.x - p.x) * j / 8, p.y + (q.y - p.y) * j / 8); await page.waitForTimeout(20) } await page.mouse.up(); const t0 = Date.now(); for (let j = 0; j < 14; j++) { await page.waitForTimeout(150); const v = await page.evaluate(() => [...document.querySelectorAll('.pk-shown, .pk-looked')].map(e => e.className + ':' + e.innerText + e.querySelectorAll('img').length).join()); console.log(Date.now() - t0, v); if (v && !globalThis.done) { globalThis.done = 1; await shot('gen') } } }
    else if (op === 'foe') { const t0 = Date.now(); let last = '', j = 0, still = 0; while (Date.now() - t0 < 60000) { await page.waitForTimeout(200); const x = await said(); if (x !== last) { last = x; still = 0; console.log(((Date.now() - t0) / 1000).toFixed(1), x); await page.waitForTimeout(300); await shot((a !== 'foe' ? a : 'f') + '-' + j++) } else still++; const ask = await page.evaluate(() => document.querySelector('.pk-asked')?.innerText); const mine = await page.evaluate(() => document.querySelector('.pk')?.dataset.turn); if (still > 8 && Date.now() - t0 > 2500 && (ask || mine === 'you' || mine === 'mine')) break; if (still > 60) break } console.log('took', ((Date.now() - t0) / 1000).toFixed(1), 'frames', j) }
    else if (op === 'r') console.log((await page.evaluate(() => document.body.innerText)).replace(/\n+/g, ' | ').slice(0, 3500))
    else if (op === 'log') console.log(await said())
    else if (op === 'st') console.log(await state())
    else if (op === 'e') console.log(JSON.stringify(await page.evaluate(a)))
  } catch (e) { console.log('FAILED', st, String(e).slice(0, 200)) } }
console.log(await problems()); await close()
