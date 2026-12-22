// look.mjs <desk|phone> <scene tag> : opens a match in the scene, drags, and says what the banners say
import { open } from '~/tools/browse.mjs'
const [, , size, scene] = process.argv, base = 'http://127.0.0.1:8311', wait = (ms) => new Promise((r) => setTimeout(r, ms))
import { writeFileSync } from 'node:fs'
writeFileSync('/tmp/finmend/scene', scene)
const post = async (u, b) => (await fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
const { page, shot, problems, close } = await open({ size, delay: 60 })
const made = await post('/api/table', { game: 'finance', level: 'hard', seed: +(process.argv[4] ?? 8), deck: 'Vulture Fund', foe_deck: 'Bear Raid' }), id = made.id
if (!id) console.log(JSON.stringify(made).slice(0, 400))
await page.goto(base + '/draft'); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', '["finance"]') })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.fi-trader'); await wait(3500)
const says = async () => page.evaluate(() => [...document.querySelectorAll('.fi-banner')].map((b) => b.dataset.who + ' ' + [...b.querySelectorAll('.fi-gold,.fi-black,.fi-red')].map((e) => e.innerText.replace(/\s+/g, '>')).join(' ')).join(' | ') + ' || ' + [...document.querySelectorAll('.fi-flag')].map((f) => f.innerText.replace(/\s+/g, ' ')).join(' / ') + ' || bell ' + document.querySelector('.fi-controls')?.innerText.replace(/\s+/g, ' '))
const box = async (l) => { const r = await page.locator(l).first().boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height * .45 } }
const trader = (label) => `.fi-trader[aria-label^="${label},"]`, card = (label) => `.t-hand-card[aria-label^="${label}"]`
const cdp = size === 'phone' ? await page.context().newCDPSession(page) : null
const t = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] })
const lift = async (a, b, ms = 900) => { if (cdp) { await t('touchStart', a); await wait(60); for (let i = 1; i <= 14; i++) { await t('touchMove', { x: a.x + (b.x - a.x) * i / 14, y: a.y + (b.y - a.y) * i / 14 }); await wait(16) } } else { await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 6 }); await page.mouse.move(b.x, b.y, { steps: 6 }) } await wait(ms) }
const letgo = async () => { if (cdp) await t('touchEnd'); else await page.mouse.up() }
const press = async (p) => { if (cdp) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y) }
const T = `${size}-${scene}`
await shot(T + '-0'); console.log('start  ', await says())
if (scene === 'block') {
  await lift(await box(trader('Baby Roach')), await box(trader('their Black Swan'))); await shot(T + '-1'); console.log('held   ', await says())
  await letgo(); await wait(1500); await shot(T + '-2'); console.log('blocked', await says())
  await press(await box('.t-end')); await wait(700); for (let k = 0; k < 40; k++) { if (await page.evaluate(() => /End turn/.test(document.querySelector('.t-end')?.innerText ?? ''))) break; await wait(500) }
  await wait(1200); await shot(T + '-3'); console.log('my turn', await says())
} else {
  await lift(await box(trader('Zombie Company')), await box('.fi-cash'), 520); await shot(T + '-1'); 
  for (let k = 0; k < 5; k++) { console.log('coin   ', await page.evaluate(() => { const s = document.querySelector('.fi-cash small'), r = s.getBoundingClientRect(); return `${s.innerText} ${Math.round(r.left)}..${Math.round(r.right)} of ${innerWidth}` })); await wait(250) }
  await shot(T + '-2'); console.log(await says())
  await lift(await box('.fi-cash'), await box('.fi-half[data-who=you]'), 200); await letgo()
}
console.log(await problems(), id); await close()
