#!/usr/bin/env node
// The road on the built pages, by the mouse and on a phone by the finger: node grid/board/road.check.mjs [toy ...] from yard/design/broadside, all three without a name. One browser.
// From the lessons through the menu to the quay, then one road through every kind of stop: every button that can be pressed there is looked for under the pointer, the stop is answered, and she sails; at the wall the last page has to let him go on. The fights are settled and not fought: each toy's own mouse.check.mjs plays one.
// Then some roads by random presses in the page itself, for what one road does not meet. Exits 1 at the first error of the page, at a button that something lies on, and at a word like "undefined".
// (22 December: a stop that was not a fight could not be named and the page stood still; every test was green, for none of them opened the page.)
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { road } from '../../run/road.mjs'
import { ways } from '../../run/chart.mjs'

const here = dirname(fileURLToPath(import.meta.url)), cache = join(homedir(), '.cache/ms-playwright'), KINDS = ['fight', 'hard', 'hail', 'works', 'wreck', 'quiet'], DESK = { width: 1728, height: 934 }, PHONE = { width: 844, height: 390 }
const { chromium } = createRequire(join(here, '../../../../packages/shell/package.json'))('@playwright/test')
const shell = existsSync(cache) ? readdirSync(cache).filter((d) => /^chromium-/.test(d)).sort().reverse().flatMap((d) => readdirSync(join(cache, d)).map((e) => join(cache, d, e, 'chrome'))).find(existsSync) : undefined
const browser = await chromium.launch({ executablePath: shell, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })

/** A road with a way through every kind of stop. */
function whole(R) { for (let seed = 1; seed < 500; seed++) { const s = R.start(seed, 'hard'), way = [...ways(s.chart)].find((w) => KINDS.every((k) => w.some((l, r) => s.chart.rows[r][l].kind === k))); if (way) return { seed, way } } assert.fail('no chart has a way through every kind of stop') }

// ------------------------------------------------ what is done in the page
const helpers = () => {
  window.beaten = (fight) => { const f = structuredClone(fight); if (f.over === null) f.over = 'won'; else { f.foes = f.foes.filter((q) => q.kind === 'hulk'); f.due = [] } return f }
  window.odd = (sel) => document.querySelector(sel).innerText.match(/.{0,40}(undefined|NaN|\[object).{0,20}/)?.[0] ?? null
  /** What does not stand whole on the page as long as nothing is scrolled. Only a list of the deck's cards may be longer than its place, and then it says so. (A fresh player, 23 December: the way out of a hail lay half below the edge, and a list ended there without a word.) */
  window.cut = () => [...[...document.querySelectorAll('.road .has .card')].filter((e) => e.getClientRects().length).flatMap((e) => { const c = e.getBoundingClientRect(), over = Math.round(Math.max(...[...e.children].map((q) => q.getBoundingClientRect().bottom - c.bottom), c.top - e.firstElementChild.getBoundingClientRect().top)); return over > 2 ? [`the card ${e.querySelector('header').innerText} is cut off by ${over} px`] : [] }), ...[...document.querySelectorAll('.road .here [data-road], .road .rd-top [data-road]')].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').flatMap((e) => {
    const q = e.getBoundingClientRect(), list = e.closest('.tale,.has'), w = list?.getBoundingClientRect() ?? { left: 0, top: 0, right: innerWidth, bottom: innerHeight }, down = list?.scrollTop ?? 0, by = Math.round(Math.max(w.left - q.left, w.top - q.top - down, q.right - Math.min(w.right, innerWidth), q.bottom + down - Math.min(w.bottom, innerHeight)))
    const says = list && (list.matches('.more') || down + list.clientHeight >= list.scrollHeight - 2)
    return by <= 2 || (says && /^(drill|strike|off)/.test(e.dataset.road)) ? [] : [`${e.dataset.road || 'sail'} is cut off by ${by} px${says ? '' : ', and nothing says so'}`]
  })]
  /** What can be pressed on the road's page now: where it is, and whether it lies on top there. */
  window.buttons = () => [...document.querySelectorAll('.road [data-road]')].filter((b) => b.dataset.road && !b.disabled && getComputedStyle(b).visibility !== 'hidden' && b.getClientRects().length).map((b) => {
    if (b.closest('.tale,.has')) b.scrollIntoView({ block: 'nearest' }); const q = b.getBoundingClientRect(), x = q.x + q.width / 2, y = q.y + Math.min(q.height / 2, b.matches('.stop') ? 20 : 999), top = document.elementFromPoint(x, y)
    return { key: b.dataset.road, x, y, free: b.contains(top), under: b.contains(top) ? '' : top?.outerHTML.slice(0, 90) }
  })
}
/** In the page: a whole road by random presses, and the stops of the chart pointed at. */
async function wanders(seed) {
  const r = window.table.road, R = r.rules, bad = []; let n = seed * 7919 + 1
  const die = () => { n = (Math.imul(n, 1103515245) + 12345) >>> 0; return (n >>> 8) / 16777216 }, look = (sel) => { const q = window.odd(sel); if (q) bad.push(q) }
  r.state = R.start(seed, seed % 2 ? 'hard' : 'regular')
  for (let i = 0; i < 1500 && !r.state.end; i++) {
    const s = r.state, keys = R.legal(s), go = keys.find((k) => k.kind === 'go'), key = (go && die() < 0.4 ? go : keys[Math.floor(die() * keys.length)]).key; look('.road'); bad.push(...window.cut().map((q) => `${R.see(s).stop.kind}: ${q}`))
    if (die() < 0.05) for (const at of [...document.querySelectorAll('.road [data-stop]')].map((e) => e.dataset.stop)) { document.querySelector(`.road [data-stop="${at}"] *`).dispatchEvent(new PointerEvent('pointerover', { bubbles: true })); look('.tip') }
    if (key !== 'sail') { r.act(key); continue }
    const t = R.step(s, key).state; r.state = t.place !== 'fight' || t.end ? t : seed % 3 === 0 && t.at > 4 ? { ...t, place: 'end', end: 'lost', districts: 0, log: [...t.log, { at: t.at, id: t.fighting, kind: 'fight', before: t.districts, left: 0 }] } : R.stands(t, window.beaten(t.fight), true)
  }
  return { end: r.state.end, bad }
}

async function sail(toy, size, touch) {
  const rules = await import(`../${toy}/rules.mjs`), R = road(rules), { seed, way } = whole(R), name = `${toy}, ${touch ? 'phone' : 'desk'}`, began = Date.now()
  const page = await (await browser.newContext({ viewport: size, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce' })).newPage(), errors = [], seen = new Set(); page.on('pageerror', (e) => errors.push(e.stack)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  const tap = (x, y) => (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)), state = () => page.evaluate(() => { const { chart, fight, ...s } = window.table.road.state; return s }), fine = (at) => assert.deepEqual(errors, [], `${name}, ${at}`)
  /** Pressed where it stands on the page, and only if it lies on top there. */
  const press = async (sel, at) => {
    const q = await page.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find((b) => !b.disabled && b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden'); if (!e) return null; if (e.closest('.tale,.has')) e.scrollIntoView({ block: 'nearest' }); const b = e.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + Math.min(b.height / 2, e.matches('.stop') ? 20 : 999), top = document.elementFromPoint(x, y); return { x, y, free: e.contains(top), under: top?.outerHTML.slice(0, 120) } }, sel)
    assert.ok(q, `${name}, ${at}: there is no ${sel}`); assert.ok(q.free, `${name}, ${at}: ${sel} cannot be pressed at ${Math.round(q.x)}, ${Math.round(q.y)}, under ${q.under}`); for (const q of await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok(window.cut())))))) if (!later.includes(`${name}, ${at}: ${q}`)) later.push(`${name}, ${at}: ${q}`); await tap(q.x, q.y); await page.waitForTimeout(30); fine(`${at}, after ${sel}`)
  }
  await page.goto(`file://${join(here, '..', toy, 'index.html')}?ship=block`); await page.waitForFunction(() => window.table?.road && window.table.guided, null, { polling: 50 }); await page.evaluate(helpers)
  await press('.tb-guide .skip', 'the lessons'); await press('.tb-panel [data-road=new]', 'the menu'); await page.waitForFunction(() => !document.querySelector('.road').hidden && !document.querySelector('.road').matches('.coming'), null, { polling: 50 })
  await page.evaluate((seed) => { const r = window.table.road; r.state = r.rules.start(seed, 'hard') }, seed)
  const view = async (to) => { if (touch && !(await page.evaluate((to) => document.querySelector('.road').matches(`.see-${to}`), to))) await press(`.rd-top [data-road="side:${to}"]`, `the tab ${to}`) }

  for (let n = 0; n < 60; n++) {
    const s = await state(); if (s.end) break
    if (s.place === 'fight') {
      const first = !seen.has('the board'); seen.add('the board') // the others are settled before they are drawn
      if (first) await page.waitForFunction(() => document.querySelector('.road').hidden && !window.table.busy, null, { timeout: 60000, polling: 50 })
      if (first) { const end = await page.evaluate(() => { const e = document.querySelector('.tb-end'), b = e.getBoundingClientRect(), top = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return e.contains(top) ? '' : top?.outerHTML.slice(0, 120) }); assert.equal(end, '', `${name}, stop ${s.at}: something lies on End turn`) }
      await page.evaluate(() => { const r = window.table.road; r.state = r.rules.stands(r.state, window.beaten(r.state.fight), true) }); fine(`stop ${s.at}, the fight`); continue
    }
    await page.waitForFunction(() => !document.querySelector('.road').matches('.unseen'), null, { timeout: 60000, polling: 50 }) // the marks wait for the first picture of the ice
    const kind = await page.evaluate(() => { const r = window.table.road; return r.rules.see(r.state).stop.kind }), at = `stop ${s.at}, ${kind}`; seen.add(kind)
    for (const side of touch ? ['chart', 'stop'] : ['']) { if (side) await view(side); for (const b of await page.evaluate(() => window.buttons())) assert.ok(b.free, `${name}, ${at}: ${b.key} cannot be pressed at ${Math.round(b.x)}, ${Math.round(b.y)}, under ${b.under}`) }
    // one of each thing that lies there, and then whatever is still asked for
    const tried = new Set()
    for (let i = 0; i < 6; i++) { const key = (await page.evaluate(() => window.buttons().map((b) => b.key))).find((k) => !/^(next|after|side|view|sail|look|off|not)/.test(k) && !tried.has(k.split(':')[0])); if (!key) break; tried.add(key.split(':')[0]); await press(`.road [data-road="${key}"]`, at) }
    for (let i = 0; i < 12; i++) {
      const { asks, want, off } = await page.evaluate(() => { const r = window.table.road, v = r.rules.see(r.state); return { asks: v.asks, want: r.state.want, off: r.rules.legal(r.state).find((k) => k.key.startsWith('off:'))?.key } }); if (!asks && !want.further && !want.again) break
      if (want.again) { await press('.road [data-road="ask"]', at); continue } // three others for goodwill: the big button says so in the place of Sail
      if (want.further) { await press('.road [data-road="look"]', at); continue }
      const lane = s.at === 0 && want.next === undefined ? `next:${way[0]}` : `after:${way[s.at + 1]}`; await view(asks === 'course' ? 'chart' : 'stop')
      await press(asks === 'course' ? `.stop[data-road="${lane}"]` : asks === 'off' ? `[data-road="${off}"]` : { card: '[data-road^="card:"]', answer: '[data-road^="answer:"]', drill: '[data-road^="drill:"]', keep: `[data-road="keep:${s.here?.finds?.findIndex((_, k) => want.keep?.[k] === undefined)}"]` }[asks], `${at}, asked for ${asks}`)
    }
    // where the way needs another lane than the only one that was open, the wheel has it already; else it is ordered here
    if (s.at && s.at + 1 < way.length && await page.evaluate((k) => !!document.querySelector(`.stop[data-road="${k}"]`) && window.table.road.rules.legal(window.table.road.state).some((q) => q.key === k), `after:${way[s.at + 1]}`)) { await view('chart'); await press(`.stop[data-road="after:${way[s.at + 1]}"]`, at) }
    assert.equal(await page.evaluate(() => window.odd('.road')), null, `${name}, ${at}`)
    await press('.road [data-road="sail"]', at); await page.waitForTimeout(120); await tap(size.width / 2, size.height / 2)
    await page.waitForFunction(() => !document.querySelector('.road').matches('.sailing'), null, { polling: 50 }); const now = await state(); assert.ok(now.at === s.at + 1 || now.place === 'fight', `${name}, ${at}: she has not sailed`)
  }
  assert.equal((await state()).end, 'won', name); for (const k of ['desk', ...KINDS, 'chain']) assert.ok(seen.has(k), `${name}: the road had no ${k}`)
  if (await page.waitForSelector('.tb-dawn button', { timeout: 15000 }).catch(() => null)) await page.waitForFunction(() => !!document.querySelector('.tb-dawn button')); for (let i = 0; i < 60 && await page.evaluate(() => document.querySelector('.tb-panel').hidden); i++) { await tap(size.width / 2, size.height * 0.88); await page.waitForTimeout(500) }
  assert.equal(await page.evaluate(() => window.odd('.tb-panel')), null, `${name}, the last page`); await press('.tb-panel [data-road=new]', 'the last page'); assert.equal((await state()).at, 0)
  for (let seed = 1; seed <= 4; seed++) { const { end, bad } = await page.evaluate(wanders, seed); later.push(...new Set(bad.filter((q) => /is cut off by/.test(q)).map((q) => `${name}, road ${seed} by chance: ${q}`))); assert.deepEqual([...errors, ...bad.filter((q) => !/is cut off by/.test(q))], [], `${name}, road ${seed} by chance`); assert.ok(end) }
  console.log(`${name}: holds, ${Math.round((Date.now() - began) / 1000)} s`); await page.context().close()
}
const screens = ['desk', 'phone'].filter((q) => !process.argv.includes(q === 'desk' ? 'phone' : 'desk')), asked = process.argv.slice(2).filter((q) => q !== 'desk' && q !== 'phone') // node road.check.mjs fullside phone: one toy, one screen
const later = [] // what does not stand whole on the page: told at the end, with exit code 2, when everything has been walked. It advises and holds no build back
try { for (const toy of asked.length ? asked : ['fullside', 'sixsides', 'shadow']) { if (screens.includes('desk')) await sail(toy, DESK, false); if (screens.includes('phone')) await sail(toy, PHONE, true) } } finally { await browser.close() }
if (later.length) { console.error(later.join('\n')); process.exitCode = 2 }
