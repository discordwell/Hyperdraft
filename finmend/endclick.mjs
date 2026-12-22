// endclick.mjs <desk|phone> <gap ms>... : play a card, press End turn so long after; does the turn end?
import { open } from '~/tools/browse.mjs'
import { writeFileSync } from 'node:fs'
const [, , size, ...gaps] = process.argv, base = 'http://127.0.0.1:8311', wait = (ms) => new Promise((r) => setTimeout(r, ms))
writeFileSync('/tmp/finmend/scene', 'mine')
const post = async (u, b) => (await fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
const plays = [['Dove', '.fi-half[data-who=you]'], ['Forced Sale', '.fi-trader[aria-label^="their Hawk,"]'], ['Rate Hike', '.fi-half[data-who=you]'], ['Bailout', '.fi-half[data-who=you]']]
await Promise.all(gaps.map(async (gap) => { for (const [card, to] of plays) {
  const { page, shot, problems, close } = await open({ size, delay: 60 })
  const id = (await post('/api/table', { game: 'finance', level: 'regular', seed: 8, deck: 'Vulture Fund', foe_deck: 'Bear Raid' })).id
  await page.goto(base + '/draft'); await page.evaluate(() => localStorage.setItem('hyperdraft:table:intro', '["finance"]'))
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.fi-trader'); await page.waitForFunction(() => /End turn/.test(document.querySelector('.t-end')?.innerText ?? ''), null, { timeout: 40000 }); await wait(700)
  const at = async (sel, y = .45) => { const r = await page.locator(sel).first().boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height * y } }
  const a = await at(`.t-hand-card[aria-label^="${card}"]`), b = await at(to), end = await at('.t-end', .5)
  const cdp = size === 'phone' ? await page.context().newCDPSession(page) : null, t = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] })
  const state = async () => (await fetch(`${base}/api/table/${id}?since=0`)).json()
  if (cdp) { await t('touchStart', a); await wait(40); for (let i = 1; i <= 10; i++) { await t('touchMove', { x: a.x + (b.x - a.x) * i / 10, y: a.y + (b.y - a.y) * i / 10 }); await wait(16) } await wait(200); await t('touchEnd') }
  else { await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 5 }); await page.mouse.move(b.x, b.y, { steps: 5 }); await wait(200); await page.mouse.up() }
  await wait(+gap)
  const word = await page.evaluate(() => document.querySelector('.t-end')?.innerText.replace(/\s+/g, ' ') ?? 'none')
  if (gap === gaps[0]) await shot(`end-${size}-${card.replace(' ', '')}`)
  if (cdp) await page.touchscreen.tap(end.x, end.y); else await page.mouse.click(end.x, end.y)
  await wait(150); const said = await page.evaluate(() => document.querySelector('[role=status]')?.textContent ?? '')
  await wait(6500); const s = await state(), mine = s.steps.filter((x) => x.by === 'you').map((x) => x.kind)
  console.log(size, gap, card, '| bell read:', word, '| said:', said, '| made:', mine.join(), mine.includes('end') ? 'ENDED' : 'NOT ENDED', (await problems()).join())
  await close() } }))
