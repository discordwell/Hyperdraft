// see.mjs <game> desk|phone <port> <id> : opens a match that is over, shows it as it was before its last blow, lets the blow and the end come, and looks. (see-end)
import { open, SIZES } from '~/tools/browse.mjs'
import { listenIn } from '~/tools/film.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
const [, , game, size, port, id] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, problems, close } = await open({ size, delay: 0 }); await listenIn(page); if (process.env.STILL) await page.emulateMedia({ reducedMotion: 'reduce' })
await page.addInitScript((g) => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])); localStorage.setItem('hyperdraft:table:record', localStorage.getItem('hyperdraft:table:record') ?? '') } catch { /* no storage yet */ } }, game)
await page.addInitScript(() => { if (!localStorage.getItem('hyperdraft:table:record')) localStorage.removeItem('hyperdraft:table:record') })
// The page is told the match without its last move, then, when it stands, the rest as if they had just made it.
const dress = (q) => { if (process.env.PATCH === 'watch') q.watch = true; if (process.env.PATCH === 'guest') q.guest = { side: 'foe', name: 'Claude the Great', here: true }; return q }
let let_go; const held = new Promise((r) => { let_go = r }); let first = true
await page.route(`**/api/table/${id}?since=*`, async (route) => {
  if (!first) { await held; const a = await route.fetch(), q = await a.json(); if (q.over && process.env.PATCH === 'none') q.over.won = null; dress(q); return route.fulfill({ response: a, json: q }).catch(() => {}) }
  first = false; const answer = await route.fetch(), p = dress(await answer.json()), n = p.steps.map((s) => s.by !== null && s.undoes === null).lastIndexOf(true)
  if (n < 1) return route.fulfill({ response: answer, json: p })
  await route.fulfill({ response: answer, json: { ...p, steps: p.steps.slice(0, n), last: p.steps[n - 1].n, over: null, turn: 'foe', moving: 'foe', moves: [] } })
})
const said = [], tell = (s) => said.push(s)
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 30000 }); await wait(4500)
await (size === 'phone' ? page.touchscreen.tap(3, SIZES[size].height - 3) : page.mouse.click(3, SIZES[size].height - 3)); await page.keyboard.press('Escape') // a page nobody has touched makes no sound
const cdp = await page.context().newCDPSession(page), frames = [], end = '.t-ending, .t-over'
cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => { frames.push([metadata.timestamp * 1000, data]); cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {}) })
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80, maxWidth: size === 'phone' ? 390 : 864, maxHeight: 844, everyNthFrame: 1 })
await page.evaluate((end) => { new MutationObserver((_, o) => { if (document.querySelector(end)) { window.__came = performance.timeOrigin + performance.now(); o.disconnect() } }).observe(document.body, { childList: true, subtree: true }) }, end)
let_go(); await page.waitForSelector(end, { timeout: 45000 }).catch(() => tell('the end never came')); await wait(3500)
await cdp.send('Page.stopScreencast'); const came = await page.evaluate(() => window.__came ?? 0); mkdirSync('frames', { recursive: true })
let last = -1e9; for (const [t, data] of frames) { const at = Math.round(t - came); if (at < -1500 || at - last < 90) continue; last = at; writeFileSync(`frames/${String(at + 10000).padStart(5, '0')}.jpg`, Buffer.from(data, 'base64')) }
const heard = await page.evaluate(() => (window.__film?.log ?? []).map((s) => [Math.round(s.ms - (window.__came ?? 0)), s.name])); tell(`HEARD, ms from the words: ${heard.filter(([t]) => t > -4000).sort((a, b) => a[0] - b[0]).map(([t, n]) => `${n}@${t}`).join(' ') || 'nothing'}`)
const count = () => page.evaluate(() => new Promise((done) => { let n = 0; const t0 = performance.now(); const f = () => { n++; performance.now() - t0 < 1000 ? requestAnimationFrame(f) : done((n / 1).toFixed(1)) }; requestAnimationFrame(f) }))
const rates = []; for (let i = 0; i < 12; i++) { await page.evaluate(() => document.getElementById('no')?.remove()); rates.push('all ' + await count()); await page.addStyleTag({ content: '.fi-last-words i { animation: none !important }' }).then((t) => t.evaluate((e) => { e.id = 'no' })); rates.push('letters still ' + await count()); await page.evaluate(() => { document.getElementById('no').textContent = '@keyframes slides { from { transform: translateY(-3px) } to { transform: translateY(6px) } } .fi-last-words i { animation-name: slides !important }' }); rates.push('slide ' + await count()) }
const of = (k) => rates.filter((r) => r.startsWith(k)).map((r) => Number(r.split(' ').pop())), mid = (a) => [...a].sort((x, y) => x - y)[6]; tell('PICTURES A SECOND ' + ['all', 'letters still', 'slide'].map((k) => `${k}: middle ${mid(of(k))} of ${of(k).join(' ')}`).join(' // ')); await page.evaluate(() => document.getElementById('no')?.remove())
await page.screenshot({ path: 'end.png' })
const look = await page.evaluate(([end, W, H, phone]) => {
  const box = document.querySelector(end), out = []; if (!box) return out
  const h = box.querySelector('h2'); out.push(`the words: ${h ? h.getAttribute('aria-label') ?? h.textContent : 'NO <h2>'}`); out.push(`has the focus: ${document.activeElement?.textContent}`)
  for (const b of box.querySelectorAll('button')) { const r = b.getBoundingClientRect(), name = b.textContent.trim() || b.getAttribute('aria-label')
    if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1) out.push(`STICKS OUT: ${name}`)
    if (phone && (r.width < 43.5 || r.height < 43.5)) out.push(`SMALL FOR A FINGER: ${name} ${Math.round(r.width)}x${Math.round(r.height)}`)
    if (!b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))) out.push(`SOMETHING LIES OVER: ${name}`) }
  return out }, [end, SIZES[size].width, SIZES[size].height, size === 'phone'])
said.push(...look); for (const p of await problems()) tell(p)
if (process.env.SHUT !== '1') {
  await page.getByRole('button', { name: 'Look back', exact: true }).click({ timeout: 4000 }).catch(() => tell('LOOK BACK cannot be pressed')); await wait(700); await page.screenshot({ path: 'aside.png' }); await page.locator('.t-log .t-close, .t-sheet .t-close').first().click({ timeout: 1500 }).catch(() => {})
  await page.locator('.t-strip .t-button.t-main').last().click({ timeout: 4000 }).catch(() => tell('THERE IS NO WAY BACK to the end')); await wait(500); await page.screenshot({ path: 'again.png' })
  const was = page.url(); await page.locator('.t-end-again, .t-over .t-main').click({ timeout: 4000 }).catch(() => tell('AGAIN cannot be pressed')); await page.waitForURL((u) => String(u) !== was, { timeout: 15000 }).then(() => tell('again: a new match'), () => tell('AGAIN led nowhere'))
}
console.log(`${game} ${size}: ${said.join(' | ')}`); await close()
