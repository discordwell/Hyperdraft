import { match, wait } from './lib.mjs'
const [, , size = 'desk', seed = '9', turns = '4', deck, foe] = process.argv
const g = await match({ size, seed: Number(seed), turns: Number(turns), deck, foe })
const { page, shot, box, drag, now } = g
const n = (k) => `tour-${size}-${k}`
let s = await now()
const can = s.moves.filter((m) => !m.why_not)
const mid = await page.evaluate(() => ({ W: innerWidth, H: innerHeight }))
const tapping = size === 'phone'
const back = async () => { await page.mouse.move(mid.W * .5, mid.H - 12, { steps: 4 }); await wait(80); await page.mouse.up(); await wait(450) }
const kinds = {}
for (const m of can) (kinds[m.kind] ??= []).push(m)
console.log(Object.entries(kinds).map(([k, v]) => `${k}:${v.length}`).join(' '))
await shot(n('0-rest'))
// a card of the hand under the pointer
const hand = await page.evaluate(() => [...document.querySelectorAll('.t-hand [data-thing]')].map((e) => e.dataset.thing))
if (!tapping) {
  const c = await box(hand[1] ?? hand[0]); await page.mouse.move(c.x, c.y - 60, { steps: 5 }); await page.mouse.move(c.x, c.y - 20, { steps: 3 }); await wait(1100); await shot(n('1-hover-hand'))
  const foeB = s.moves.find((m) => m.kind === 'look')?.targets[0]; if (foeB) { const b = await box(foeB); await page.mouse.move(b.x - b.w * .3, b.y); await wait(900); await shot(n('2-hover-dark')) }
  await page.mouse.move(mid.W * .6, mid.H * .8); await wait(300)
  if (kinds.launch) { const m = kinds.launch.find((x) => x.placement === 'depth_2') ?? kinds.launch[0]; const a = await box(m.source); await drag({ x: a.x, y: a.y - a.h * .3 }, { x: mid.W * .4, y: mid.H * (.3 + .145 * Number(m.placement.slice(6))) }, { up: false, ms: 700 }); await shot(n('3-launch')); await back() }
  if (kinds.play) { const m = kinds.play[0]; const a = await box(m.source); await drag({ x: a.x, y: a.y - a.h * .3 }, { x: mid.W * .5, y: mid.H * .55 }, { up: false, ms: 700 }); await shot(n('4-play')); await back() }
  if (kinds.fire) { const m = kinds.fire[0]; const a = await box(m.source), b = await box(m.targets[0]); await drag(a, b, { up: false, ms: 800 }); await shot(n('5-fire')); await back() }
  if (kinds.dive) { const m = kinds.dive[0]; const a = await box(m.source); await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.up(); await wait(600); await shot(n('6-picked')); await page.mouse.move(a.x, a.y + 110, { steps: 6 }); await wait(500); await shot(n('7-dive-aim')); await page.keyboard.press('Escape'); await wait(300) }
  if (kinds.look) { const m = kinds.look.at(-1), b = await box(m.targets[0]), d = await page.locator('.dp-dial').boundingBox(); await drag({ x: d.x + 50, y: d.y + 50 }, b, { up: false, ms: 500 }); await shot(n('8-lens')); await page.mouse.up(); await wait(300); await shot(n('8-lens-go')); await wait(1500) }
  if (kinds.look) { s = await now(); const m = s.moves.find((x) => x.kind === 'look' && !x.why_not); if (m) { const b = await box(m.targets[0]); await page.mouse.move(b.x, b.y); await page.mouse.down(); await page.mouse.up(); await wait(100); await shot(n('8-arm-a')); await wait(500); await shot(n('8-arm-b')); console.log('armed plays?', (await now()).last !== s.last); await page.mouse.down(); await page.mouse.up(); await wait(350); await shot(n('9-look-go')); await wait(1200); await shot(n('9-looked')); console.log('looked', (await now()).last !== s.last) } }
}
if (tapping) {
  const cdp = await g.context.newCDPSession(page)
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
  const pull = async (a, b, name) => { await touch('touchStart', a.x, a.y); for (let i = 1; i <= 14; i++) { await touch('touchMove', a.x + (b.x - a.x) * i / 14, a.y + (b.y - a.y) * i / 14); await wait(16) } await wait(600); await shot(n(name)); return () => touch('touchEnd') }
  const tap = async (p) => { await page.touchscreen.tap(p.x, p.y); await wait(500) }
  const press = async (p, name) => { await touch('touchStart', p.x, p.y); await wait(700); await shot(n(name)); await touch('touchEnd'); await wait(200); await shot(n(name + '-after')) }
  if (hand[0]) { const c = await box(hand[0]); await press({ x: c.x - 10, y: c.y }, '1-hold-card'); await page.locator('.t-close').click().catch(() => {}); await wait(300) }
  if (kinds.launch) { const m = kinds.launch[0]; const a = await box(m.source); await tap({ x: a.x - 14, y: a.y }); await shot(n('2-tap-card')); const y = await page.evaluate((p) => { const r = document.querySelector(`[data-place="${p}"]`).getBoundingClientRect(); return r.top + r.height / 2 }, m.placement); await tap({ x: 110, y }); await shot(n('3-tap-depth')); await page.keyboard.press('Escape'); await wait(300)
    const up = await pull({ x: a.x - 14, y: a.y }, { x: 120, y }, '4-drag-card'); await pull({ x: 120, y }, { x: 150, y: 720 }, '4b-back'); await up(); await wait(500) }
  if (kinds.fire) { const m = kinds.fire[0]; const a = await box(m.source); const b = await box(m.targets[0]); await tap(a); await shot(n('5-tap-boat')); await tap(b); await shot(n('6-tap-target')); await page.keyboard.press('Escape'); await wait(300) }
  if (kinds.look) { const m = kinds.look.at(-1), b = await box(m.targets[0]), d = await page.locator('.dp-dial').boundingBox(); const up = await pull({ x: d.x + 30, y: d.y + 30 }, { x: b.x, y: b.y + 30 }, '7-lens'); await up(); await wait(1800); await shot(n('8-lens-done')) }
}
console.log(await g.problems())
await g.close()
