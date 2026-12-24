#!/usr/bin/env node
// The run on the built page, by the mouse and on a phone by the finger: node grid/board/road.check.mjs [desk|phone] [alone|meets|takes|lists|ice|walk: only these] [fought] [whole] [say] [pics=where/name] from yard/games/broadside/play. One browser.
// From the lessons, if there are any, through the menu onto the map, then act 1 through every kind of stop to its end and over into the next: every button that can be pressed there is looked for under the pointer, the stop is answered, and she goes on.
// With `whole` it goes on through all three acts to the last page. With `pics` there is a picture of every stop.
// The fights are settled and not fought, for the table has a check of its own (../shadow/mouse.check.mjs); with `fought` the test player fights them on the page, order by order.
// Then some runs by random presses in the page itself, for what one run does not meet. Exits 1 at the first error of the page, at a button that something lies on, and at a word like "undefined"; 2 when something does not stand whole on the page.
// (22 December: a stop that was not a fight could not be named and the page stood still; every test was green, for none of them opened the page.)
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { road } from '../../run/road.mjs'
import { ways } from '../../run/chart.mjs'
import { ACTS } from '../../run/table.mjs'
import { answer } from '../players/captain.mjs'
import { REGULAR } from '../players/match.mjs'
import { player } from '../players/who.mjs'
import * as table from '../shadow/rules.mjs'

const here = dirname(fileURLToPath(import.meta.url)), cache = join(homedir(), '.cache/ms-playwright'), KINDS = ['fight', 'captain', 'signal', 'yard', 'wreck', 'quiet'], DESK = { width: 1728, height: 934 }, PHONE = { width: 844, height: 390 }
const { chromium } = createRequire(join(here, '../../../../../packages/shell/package.json'))('@playwright/test')
const shell = existsSync(cache) ? readdirSync(cache).filter((d) => /^chromium-/.test(d)).sort().reverse().flatMap((d) => readdirSync(join(cache, d)).map((e) => join(cache, d, e, 'chrome'))).find(existsSync) : undefined
const browser = await chromium.launch({ executablePath: shell, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })

/** A run whose first act has a way through every kind of stop. */
function whole(R) { for (let seed = 1; seed < 500; seed++) { const s = R.start(seed, 'hard'), way = [...ways(s.chart)].find((w) => KINDS.every((k) => w.some((l, r) => s.chart.rows[r][l].kind === k))); if (way) return { seed, way } } assert.fail('no chart has a way through every kind of stop') }

// ------------------------------------------------ what is done in the page
const helpers = () => {
  /** A fight as it stands when the last of them is gone: every great one is out, and nobody comes any more. */
  window.beaten = (fight) => ({ ...structuredClone(fight), over: 'won' })
  window.clicks = 0; addEventListener('click', () => window.clicks++, true)
  window.odd = (sel) => document.querySelector(sel).innerText.match(/.{0,40}(undefined|NaN|\[object).{0,20}/)?.[0] ?? null
  /** What does not stand whole on the page as long as nothing is scrolled. Only a list of the deck's cards may be longer than its place, and then it says so. (A fresh player, 23 December: the way out of a signal lay half below the edge, and a list ended there without a word.) */
  window.cut = () => [...[...document.querySelectorAll('.road .has .card')].filter((e) => e.getClientRects().length).flatMap((e) => { const c = e.getBoundingClientRect(), over = Math.round(Math.max(...[...e.children].filter((q) => q.getClientRects().length).map((q) => q.getBoundingClientRect().bottom - c.bottom), c.top - e.firstElementChild.getBoundingClientRect().top)); return over > 2 ? [`the card ${e.querySelector('header').innerText} is cut off by ${over} px`] : [] }), ...[...document.querySelectorAll('.road .here [data-road], .road .rd-top [data-road]')].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').flatMap((e) => {
    const q = e.getBoundingClientRect(), list = e.closest('.tale,.has'), w = list?.getBoundingClientRect() ?? { left: 0, top: 0, right: innerWidth, bottom: innerHeight }, down = list?.scrollTop ?? 0, by = Math.round(Math.max(w.left - q.left, w.top - q.top - down, q.right - Math.min(w.right, innerWidth), q.bottom + down - Math.min(w.bottom, innerHeight)))
    const says = list && (list.matches('.more') || down + list.clientHeight >= list.scrollHeight - 2)
    return by <= 2 || (says && /^(refit|strike|strip|build|plates)/.test(e.dataset.road)) ? [] : [`${e.dataset.road || 'sail'} is cut off by ${by} px${says ? '' : ', and nothing says so'}`]
  }), ...plates(), ...(document.querySelector('.phone') ? drags() : [])]
  /** Every plate over his wreck stands whole on the page with all its words, and neither Go nor the name of one of her bays lies on it. */
  const plates = () => [...[...document.querySelectorAll('.hangs .how')].filter((e) => e.offsetHeight > 30).map((e) => `what the fight has left is cut off by the beam: ${e.innerText}`), ...[...document.querySelectorAll('.hangs .hang')].filter((e) => e.getClientRects().length).flatMap((e) => { const q = e.getBoundingClientRect(), name = `the plate ${e.querySelector('header').innerText}`, on = [...document.querySelectorAll('.sail, .bays button')].find((b) => { const r = b.getBoundingClientRect(); return r.left < q.right - 1 && r.right > q.left + 1 && r.top < q.bottom - 1 && r.bottom > q.top + 1 }); return [...(q.left < 0 || q.right > innerWidth || q.bottom > innerHeight ? [`${name} is cut off by the page`] : []), ...[...e.querySelectorAll('header,p:not(.whole),footer')].filter((r) => r.scrollWidth > r.clientWidth + 1).map((r) => `${name} is cut off by ${r.scrollWidth - r.clientWidth} px in its ${r.tagName}`), ...(on ? [`${name} is cut off by ${on.innerText.split('\n')[0]}, which lies on it`] : [])] })]
  /** Every list that is longer than its place goes along under a finger, wherever in it the finger lies. (A player on the phone, 23 December: the cards to refit "won't scroll under a finger drag", for in the hand a card is held and not scrolled.) */
  const drags = () => [...document.querySelectorAll('.road *, .tb-panel *')].filter((e) => e.getClientRects().length && /auto|scroll/.test(getComputedStyle(e).overflow)).flatMap((e) => [['pan-y', e.scrollHeight - e.clientHeight], ['pan-x', e.scrollWidth - e.clientWidth]].filter(([, by]) => by > 2).flatMap(([way]) => { const stuck = [e, ...e.querySelectorAll('*')].find((q) => { const t = getComputedStyle(q).touchAction; return !(t === 'auto' || t === 'manipulation' || t.includes(way)) }); return stuck ? [`${e.className || e.tagName} does not go along under a finger on ${stuck.className || stuck.tagName}`] : [] }))
  /** What can be pressed on the road's page now: where it is, and whether it lies on top there. */
  window.buttons = () => [...document.querySelectorAll('.road [data-road]')].filter((b) => b.dataset.road && !b.disabled && getComputedStyle(b).visibility !== 'hidden' && b.getClientRects().length).map((b) => {
    if (b.closest('.tale,.has')) b.scrollIntoView({ block: 'nearest' }); const q = b.getBoundingClientRect(), x = q.x + q.width / 2, y = q.y + Math.min(q.height / 2, b.matches('.stop') ? 20 : 999), top = document.elementFromPoint(x, y)
    return { key: b.dataset.road, x, y, free: b.contains(top), under: b.contains(top) ? '' : top?.outerHTML.slice(0, 90) }
  })
}
/** In the page: a whole run by random presses, and the stops of the map pointed at. */
async function wanders(seed) {
  const r = window.table.road, R = r.rules, bad = []; let n = seed * 7919 + 1
  const die = () => { n = (Math.imul(n, 1103515245) + 12345) >>> 0; return (n >>> 8) / 16777216 }, look = (sel) => { const q = window.odd(sel); if (q) bad.push(q) }
  r.state = R.start(seed, seed % 2 ? 'hard' : 'regular')
  for (let i = 0; i < 1500 && !r.state.end; i++) {
    const s = r.state, keys = R.legal(s), go = keys.find((k) => k.kind === 'go'), key = (go && die() < 0.4 ? go : keys[Math.floor(die() * keys.length)]).key; look('.road'); bad.push(...window.cut().map((q) => `${R.see(s).stop.kind}: ${q}`))
    if (die() < 0.05) for (const at of [...document.querySelectorAll('.road [data-stop]')].map((e) => e.dataset.stop)) { document.querySelector(`.road [data-stop="${at}"] *`).dispatchEvent(new PointerEvent('pointerover', { bubbles: true })); look('.road .tip') }
    if (key !== 'sail') { r.act(key); continue }
    const t = R.step(s, key).state; r.state = t.place !== 'fight' || t.end ? t : R.stands(t, seed % 3 === 0 && (t.act || t.at > 4) ? { ...t.fight, over: 'lost' } : window.beaten(t.fight), true)
  }
  return { end: r.state.end, bad: bad.concat(window.odd('.tb-panel') ?? []) }
}

/** The test player: one order at a time, on the page. A sound turn is all it is asked for here, so it looks no further than one ahead. */
const looks = player('looks', { far: 1, wide: 0.5 })
async function goes(size, touch, fought) {
  const rules = await import('../shadow/rules.mjs'), R = road(rules), { seed, way } = whole(R), name = touch ? 'phone' : 'desk', began = Date.now()
  const page = await (await browser.newContext({ viewport: size, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce' })).newPage(), errors = [], seen = new Set(); page.on('pageerror', (e) => errors.push(e.stack)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  const tap = (x, y) => (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)), state = () => page.evaluate(() => { const { chart, fight, ...s } = window.table.road.state; return s }), fine = (at) => assert.deepEqual(errors, [], `${name}, ${at}`)
  /** Pressed where it stands on the page, and only if it lies on top there. */
  const press = async (sel, at) => {
    const q = await page.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find((b) => !b.disabled && b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden'); if (!e) return null; if (e.closest('.tale,.has')) e.scrollIntoView({ block: 'nearest' }); const b = e.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + Math.min(b.height / 2, e.matches('.stop') ? 20 : 999), top = document.elementFromPoint(x, y); return { x, y, free: e.contains(top), twice: e.matches('.cards .one:not(.seen)'), under: top?.outerHTML.slice(0, 120) } }, sel)
    assert.ok(q, `${name}, ${at}: there is no ${sel}`); assert.ok(q.free, `${name}, ${at}: ${sel} cannot be pressed at ${Math.round(q.x)}, ${Math.round(q.y)}, under ${q.under}`); for (const q of await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok(window.cut())))))) if (!later.includes(`${name}, ${at}: ${q}`)) later.push(`${name}, ${at}: ${q}`); const before = await page.evaluate(() => window.clicks); if (touch && q.twice) { await tap(q.x, q.y); await page.waitForTimeout(40) } /* the first tap on a card of a list shows it large, the second takes it */ await tap(q.x, q.y); await page.waitForFunction((n) => window.clicks > n, before + (touch && q.twice), { polling: 20 }); await page.evaluate(() => new Promise((ok) => setTimeout(ok, 20))); fine(`${at}, after ${sel}`) // the press has been answered, and what goes on by itself after it (the map comes up over a wreck) has too
  }
  await page.goto(`file://${join(here, '../shadow/index.html')}?ship=block`); await page.waitForFunction(() => window.table?.road, null, { polling: 50 }); await page.evaluate(helpers); await page.waitForTimeout(300)
  if (await page.evaluate(() => !!document.querySelector('.tb-guide .skip'))) await press('.tb-guide .skip', 'the lessons'); if (await page.evaluate(() => document.querySelector('.tb-panel').hidden)) await press('[data-do=menu]', 'the first page')
  await press('.tb-panel [data-road=new]', 'the menu'); await page.waitForFunction(() => !document.querySelector('.road').hidden && !document.querySelector('.road').matches('.coming'), null, { polling: 50 })
  await page.evaluate((seed) => { const r = window.table.road; r.state = r.rules.start(seed, 'hard') }, seed)
  const pics = args.find((a) => a.startsWith('pics='))?.slice(5), pic = async (what) => { if (pics) { await page.waitForTimeout(400); await page.screenshot({ path: `${pics}-${name}-${what}.png` }) } }
  const view = async (to) => { if (await page.evaluate((to) => !!document.querySelector(`.rd-top [data-road="side:${to}"]`) && !document.querySelector('.road').matches(`.see-${to}`), to)) await press(`.rd-top [data-road="side:${to}"]`, `the tab ${to}`) }

  for (let n = 0; n < 200; n++) {
    const s = await state(); if (s.end || (!args.includes('whole') && s.act === 1 && s.at === 2 && s.place === 'stop')) break
    if (s.place === 'fight') {
      const board = !seen.has('the board') || fought; seen.add('the board') // settled ones are over before they are drawn
      if (board) await page.waitForFunction(() => document.querySelector('.road').hidden && !window.table.busy, null, { timeout: 60000, polling: 50 })
      if (board) { const end = await page.evaluate(() => { const e = document.querySelector('.tb-end'), b = e.getBoundingClientRect(), top = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return e.contains(top) ? '' : top?.outerHTML.slice(0, 120) }); assert.equal(end, '', `${name}, stop ${s.at}: something lies on End turn`) }
      if (!fought || s.act) { await page.evaluate(() => { const r = window.table.road; r.state = r.rules.stands(r.state, window.beaten(r.state.fight), true) }); fine(`the fight at stop ${s.at}`); continue }
      while ((await state()).place === 'fight') {
        await page.waitForFunction(() => window.table.road.state.place !== 'fight' || !window.table.busy, null, { timeout: 60000, polling: 50 }); const f = await page.evaluate(() => { const { place, fight } = window.table.road.state; return place === 'fight' ? fight : null }); if (!f) break
        if (rules.over(f)) { await tap(size.width / 2, size.height / 2); await page.waitForTimeout(300); continue }
        for (const key of [...(f.captain ? answer(rules.veiled(f), undefined, REGULAR) : looks(f)), 'end']) { if (await page.evaluate((key) => window.table.state.over || !window.table.keys().includes(key), key)) break; await page.evaluate((key) => window.table.press(key), key); if (key !== 'end') await page.waitForFunction(() => !window.table.busy, null, { timeout: 60000, polling: 20 }) }
        await page.waitForTimeout(100); await page.evaluate(() => window.table.skip()); fine(`the fight at stop ${s.at}, turn ${f.turn}`)
      }
      const q = await state(); console.log(`${name}: stop ${s.at}, ${s.fighting}: ${q.end === 'lost' ? 'lost' : `${q.log.at(-1).left} of ${q.of} hull left`}`); if (q.end) { assert.equal(await page.evaluate(() => window.odd('.tb-panel')), null); console.log(`${name}: the test player lost the run at stop ${s.at}, and the last page stands`); break }
      continue
    }
    await page.waitForFunction(() => !document.querySelector('.road').hidden && !document.querySelector('.road').matches('.sailing,.coming'), null, { polling: 50 })
    const kind = await page.evaluate(() => { const r = window.table.road; return r.rules.see(r.state).stop.kind }), at = `act ${s.act + 1}, stop ${s.at}, ${kind}`; seen.add(kind); if (args.includes('say')) console.log(`${name}, ${at}, ${Math.round((Date.now() - began) / 1000)} s`); assert.equal(await page.evaluate(() => window.odd('.road')), null, `${name}, ${at}`)
    const wreck = !!s.here?.won && !s.here.won.away && !!s.here.offer; for (const side of touch || wreck ? ['chart', 'stop'] : ['stop']) { await view(side); await pic(`${s.act + 1}-${s.at}-${kind}${touch ? `-${side}` : ''}`); for (const b of await page.evaluate(() => window.buttons())) assert.ok(b.free, `${name}, ${at}: ${b.key} cannot be pressed at ${Math.round(b.x)}, ${Math.round(b.y)}, under ${b.under}`) }
    // one of each thing that lies there, and then whatever is still asked for
    const tried = new Set(), name_ = (k) => (k.startsWith('list') ? k : k.split(':')[0])
    for (let i = 0; i < 9; i++) { const key = (await page.evaluate(() => window.buttons().map((b) => b.key))).find((k) => !/^(next|after|side|view|sail|look|not|further|lot|list:$)/.test(k) && !tried.has(name_(k))); if (!key) break; tried.add(name_(key)); await press(`.road [data-road="${key}"]`, at) }
    if (await page.evaluate(() => !!document.querySelector('.road [data-road="list:"]'))) await press('.road [data-road="list:"]', at) // out of a list at a foundry
    for (let i = 0; i < 12; i++) {
      const { asks, want, nexts, afters } = await page.evaluate(() => { const r = window.table.road, v = r.rules.see(r.state); return { asks: v.asks, want: r.state.want, nexts: v.course.nexts, afters: v.course.afters } }); if (!asks) break
      const to = (list, lane) => (s.act === 0 && list.includes(lane) ? lane : list[s.at % list.length]), lane = s.at === 0 && want.next === undefined ? `next:${to(nexts, way[0])}` : `after:${to(afters, way[s.at + 1])}`; await view(asks === 'course' ? 'chart' : 'stop')
      await press(asks === 'course' ? `.stop[data-road="${lane}"]` : asks === 'one' ? ':is(.road .has .lots>div:last-child .pick,.hangs .hang:is([data-road^="part:"],[data-road="none"]))' : `.road :is(.has,.hangs) [data-road^="${asks}:"]`, `${at}, asked for ${asks}`)
    }
    // where the way needs another lane than the only one that was open, it is ordered already; else it is ordered here
    if (!s.act && s.at && s.at + 1 < way.length && await page.evaluate((k) => !!document.querySelector(`.stop[data-road="${k}"]`) && window.table.road.rules.legal(window.table.road.state).some((q) => q.key === k), `after:${way[s.at + 1]}`)) { await view('chart'); await press(`.stop[data-road="after:${way[s.at + 1]}"]`, at) }
    assert.equal(await page.evaluate(() => window.odd('.road')), null, `${name}, ${at}`)
    if (wreck) await view('chart'); await press('.road [data-road="sail"]', at); await page.waitForTimeout(120); await tap(size.width / 2, size.height / 2)
    await page.waitForFunction(() => !document.querySelector('.road').matches('.sailing'), null, { polling: 50 }); const now = await state(); assert.ok(now.at === s.at + 1 || now.place === 'fight', `${name}, ${at}: she has not gone on`)
  }
  if (args.includes('whole')) { const { end, act } = await state(); assert.equal(await page.evaluate(() => window.odd('.tb-panel')), null); await pic(`end-${end}`); console.log(`${name}: the whole run, ${end} in act ${act + 1}, ${Math.round((Date.now() - began) / 1000)} s`) }
  if (!fought) for (const k of ['start', ...KINDS, 'gap']) assert.ok(seen.has(k), `${name}: the run had no ${k}`)
  for (const seed of [2, 3]) { const { end, bad } = await page.evaluate(wanders, seed); later.push(...new Set(bad.filter((q) => /is cut off by/.test(q)).map((q) => `${name}, run ${seed} by chance: ${q}`))); assert.deepEqual([...errors, ...bad.filter((q) => !/is cut off by/.test(q))], [], `${name}, run ${seed} by chance`); assert.ok(end); if (args.includes('say')) console.log(`${name}, run ${seed} by chance: ${end}, ${Math.round((Date.now() - began) / 1000)} s`) }
  await press('.tb-panel [data-road=new]', 'the last page'); assert.equal((await state()).at, 0)
  console.log(`${name}: holds, ${Math.round((Date.now() - began) / 1000)} s`); await page.context().close()
}
/** The map has the lights of her own hull and no others, whoever stood on the stage before it: a short fight, or a captain who lives. (His flames and his row of lamps hung beside her when a saved run was opened from the first page, where he waits: found in the film of 23 December.) */
async function alone(size, touch) {
  const page = await (await browser.newContext({ viewport: size, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce' })).newPage(), rules = await import('../shadow/rules.mjs'), fights = ['road.swarm', 'match.carrier'].map((id) => rules.start(5, id, 'hard')), run = road(rules).start(5, 'hard'), lit = []
  await page.goto(`file://${join(here, '../shadow/index.html')}?ship=block`); await page.waitForFunction(() => window.table?.road, null, { polling: 50 })
  const burning = () => page.evaluate(async () => { let n = -1, same = 0; while (same < 6) { await new Promise((go) => requestAnimationFrame(() => setTimeout(go, 40))); const now = window.table.scene.lit(); same = now === n ? same + 1 : 0; n = now } return n }) // counted in pictures and not in time: on a busy machine none was drawn in 0.6 s
  for (const f of fights) { await page.evaluate((f) => { document.querySelector('.tb-guide .skip')?.click(); document.querySelector('.tb-panel').hidden = true; window.table.begin(f) }, f); const both = await burning(); await page.evaluate((s) => { window.table.road.state = s }, run); await page.waitForFunction(() => { const e = document.querySelector('.road'); return !e.hidden && !e.matches('.unseen') }, null, { polling: 50 }); lit.push([both, await burning()]) }
  assert.ok(lit[1][0] > lit[0][0] && lit[0][1] > 0, `lamps in the two fights: ${lit}`); assert.equal(lit[1][1], lit[0][1], `${touch ? 'phone' : 'desk'}: on the map there are ${lit[1][1]} lamps after a captain and ${lit[0][1]} after a short fight`)
  // whoever opens the menu at the stop after a captain and closes it is at that stop again, and is not told once more that he is beaten (played by hand, 23 December)
  await page.evaluate(([f, s]) => { window.table.begin({ ...f, over: 'won' }); window.table.road.state = s; document.querySelector('.tb-panel').hidden = true; document.querySelector('.rd-top [data-do=menu]').click() }, [fights[1], run]); assert.match(await page.evaluate(() => document.querySelector('.tb-panel').innerText), /Back to the run/); await page.keyboard.press('Escape'); await page.waitForTimeout(100)
  assert.equal(await page.evaluate(() => { const e = document.querySelector('.tb-panel'); return e.hidden ? '' : e.innerText }), '', `${touch ? 'phone' : 'desk'}: the menu is closed at a stop`); await page.context().close()
}
/** With everything that moves, which the walk above does without: a captain comes before her, and a press is the end of that. She comes from a signal, and nothing of the place she has left is there any more when he comes. Then the fight stands there whole, and no box says anything before one has pointed at something. (The owner's group, 23 December: two boxes said eight lines by themselves.) */
async function meets(size, touch) {
  const page = await (await browser.newContext({ viewport: size, hasTouch: touch, isMobile: touch })).newPage(), errors = [], name = `${touch ? 'phone' : 'desk'}, a captain comes`; page.on('pageerror', (e) => errors.push(e.stack))
  await page.goto(`file://${join(here, '../shadow/index.html')}?ship=block`); await page.waitForFunction(() => window.table?.road, null, { polling: 50 })
  await page.evaluate(() => { document.querySelector('.tb-guide .skip')?.click(); document.querySelector('.tb-panel').hidden = true; const r = window.table.road, R = r.rules; let s = R.start(5, 'hard'), n = 5; const die = () => { n = (Math.imul(n, 1103515245) + 12345) >>> 0; return (n >>> 8) / 16777216 }
    for (let i = 0; i < 900 && !s.end; i++) { if (s.place === 'fight') { s = R.stands(s, { ...structuredClone(s.fight), over: 'won' }, true); continue } const keys = R.legal(s).map((k) => k.key), go = keys.includes('sail'); if (go && R.see(s).stop.kind === 'signal' && s.chart.rows[s.at]?.[R.see(s).course.next]?.kind === 'captain') break; s = R.step(s, go ? 'sail' : keys[Math.floor(die() * keys.length)]).state }
    r.state = s; r.act('side:stop'); if (R.see(s).stop.kind !== 'signal' || !r.place) throw new Error('she is at no signal'); r.act('sail'); const looks = () => { if (!document.querySelector('.tb').matches('.flies')) { window.left = !!r.place; window.hung = +getComputedStyle(document.querySelector('.road .hangs') ?? document.head).opacity > 0 && !!document.querySelector('.road .hangs'); requestAnimationFrame(looks) } }; looks() })
  await page.waitForFunction(() => document.querySelector('.tb').matches('.flies'), null, { timeout: 60000, polling: 50 }); assert.equal(await page.evaluate(() => window.left), false, `${name}: the signal is still there when he comes`); assert.equal(await page.evaluate(() => window.hung), false, `${name}: the plates of the signal hang there all the way`); await page.waitForTimeout(300); await (touch ? page.touchscreen.tap(size.width / 2, size.height / 2) : page.mouse.click(size.width / 2, size.height / 2)); if (!touch) await page.mouse.move(size.width / 2, 4) /* the pointer lies on nobody */; await page.waitForFunction(() => !window.table.busy && !document.querySelector('.tb').matches('.flies'), null, { timeout: 20000, polling: 50 })
  assert.deepEqual(await page.evaluate(() => { const b = [...document.querySelectorAll('.tb-info,.tb-first')].filter((e) => !e.hidden && e.offsetHeight && e.textContent.trim()); return { cards: document.querySelectorAll('.tb-hand .card').length > 0, boxes: b.map((e) => e.textContent.slice(0, 40)) } }), { cards: true, boxes: [] }, name)
  assert.deepEqual(errors, [], name); await page.context().close()
}
/** Over his wreck, with everything that moves: a press that was meant for the way there ends it and takes nothing of what then lies under it, the next one takes; and when nothing is open any more the map comes up by itself. (The lead, 2026-12-23: "No plate is ever chosen by a press that was meant to pass over a picture".) */
async function takes(size, touch) {
  const page = await (await browser.newContext({ viewport: size, hasTouch: touch, isMobile: touch })).newPage(), errors = [], name = `${touch ? 'phone' : 'desk'}, over his wreck`; page.on('pageerror', (e) => errors.push(e.stack))
  await page.goto(`file://${join(here, '../shadow/index.html')}?ship=block`); await page.waitForFunction(() => window.table?.road, null, { polling: 50 })
  const tap = (at) => (touch ? page.touchscreen.tap(...at) : page.mouse.click(...at)), want = () => page.evaluate(() => window.table.road.state.want); let at
  for (let i = 0, was = false; !was; i++) { // on a slow machine she is there before the press is: then once more
    assert.ok(i < 9, `${name}: no press came while she was on her way`)
    await page.evaluate(() => { document.querySelector('.tb-guide .skip')?.click(); document.querySelector('.tb-panel').hidden = true; const r = window.table.road; r.state = r.rules.start(5, 'hard') }); await page.waitForFunction(() => { const e = document.querySelector('.road'); return !e.hidden && !e.matches('.unseen,.sailing,.coming') }, null, { polling: 50 }); await page.waitForTimeout(500) // the map of this act is there, and the eye comes down from it
    at = await page.evaluate(() => { const r = window.table.road, R = r.rules; let s = R.start(5, 'hard'), n = 5; const die = () => { n = (Math.imul(n, 1103515245) + 12345) >>> 0; return (n >>> 8) / 16777216 }
      for (let i = 0; i < 900 && !s.end; i++) { if (s.place === 'fight') { s = R.stands(s, { ...structuredClone(s.fight), over: 'won' }, true); if (R.see(s).stop.kind === 'captain' && s.here.one?.parts.length) break; continue } const keys = R.legal(s).map((k) => k.key); s = R.step(s, keys.includes('sail') ? 'sail' : keys[Math.floor(die() * keys.length)]).state }
      window.was = null; addEventListener('pointerdown', () => { window.was = document.querySelector('.road').matches('.lands') }, { capture: true, once: true })
      r.state = s; const b = document.querySelector('.hangs .hang')?.getBoundingClientRect(); return b && document.querySelector('.road').matches('.lands') ? [b.x + b.width / 2, b.y + b.height / 2] : null })
    assert.ok(at, `${name}: she does not come there`); await tap(at); await page.waitForFunction(() => window.was !== null && !document.querySelector('.road').matches('.lands'), null, { timeout: 20000, polling: 50 }); was = await page.evaluate(() => window.was)
  }
  await page.waitForTimeout(100); assert.equal((await want()).card, undefined, `${name}: the press that ended the way there has taken a card`)
  await tap(at); await page.waitForFunction(() => window.table.road.state.want.card === 0, null, { timeout: 5000, polling: 50 }); await page.waitForFunction(() => !!document.querySelector('.hang[data-road="none"]'), null, { timeout: 20000, polling: 50 }); await page.evaluate(() => document.querySelector('.hang[data-road="none"]').click()); await page.waitForFunction(() => document.querySelector('.road').matches('.see-chart'), null, { timeout: 20000, polling: 50 })
  assert.deepEqual(errors, [], name); await page.context().close()
}
/** Every list of cards, with every card there is in it: what can be refitted, what is broken up, struck off or built again, her deck, a captain's, the piles. Each card of a list is read whole and at no less than 16 px, equal ones stand there once, and what is shown large lies over none of them, nor over Go. A finger's first tap takes nothing, the second does. (The owner, 23 December: "seeing the list of cards (e.g. when to upgrade) just doesn't work very well".) */
async function lists(size, touch) {
  if (!touch && size.width === DESK.width) await lists({ width: 1440, height: 900 }, false)
  const page = await (await browser.newContext({ viewport: size, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce' })).newPage(), errors = [], name = `${size.width}x${size.height}, the list`, bad = []; page.on('pageerror', (e) => errors.push(e.stack))
  await page.goto(`file://${join(here, '../shadow/index.html')}?ship=block`); await page.waitForFunction(() => window.table?.road, null, { polling: 50 })
  /** She stands at a stop of this kind, with every card in her deck, and some of them three times. */
  const stands = (kind) => page.evaluate((kind) => { document.querySelector('.tb-guide .skip')?.click(); document.querySelector('.tb-panel').hidden = true; const r = window.table.road, R = r.rules
    for (let seed = 1; seed < 60; seed++) { let s = R.start(seed, 'hard'), n = seed; const die = () => { n = (Math.imul(n, 1103515245) + 12345) >>> 0; return (n >>> 8) / 16777216 }
      for (let i = 0; i < 900 && !s.end; i++) {
        if (s.place === 'fight') { s = R.stands(s, { ...structuredClone(s.fight), over: 'won' }, true); continue }
        if (R.see(s).stop.kind === kind && !Object.keys(s.want).length) { const all = [...new Set(Object.entries(R.REFITTED).flat())]; s = { ...s, hull: 5, steel: 500, wrecked: all.filter(R.isShip), deck: [...all, 'jammed', ...all.slice(0, 5), ...all.slice(0, 5)] }; const wants = kind === 'signal' && R.legal(s).find((k) => { const q = R.see(R.step(s, k.key).state).asks; return k.key.startsWith('pick') && (q === 'refit' || q === 'strike') }); if (kind !== 'signal' || wants) { r.state = wants ? R.step(s, wants.key).state : s; return s.deck.length } }
        const keys = R.legal(s).map((k) => k.key); s = R.step(s, keys.includes('sail') ? 'sail' : keys[Math.floor(die() * keys.length)]).state } }
    throw new Error(`no ${kind} was found`) }, kind)
  const reads = async (what) => { await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))); bad.push(...(await page.evaluate(() => {
    const all = [...document.querySelectorAll('.cards')].at(-1), at = all?.querySelector('.all'), out = []; if (!at) return ['there is no list']
    const ones = [...all.querySelectorAll('.one:not(.gone)')], box = (e) => e.getBoundingClientRect(), over = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1, sees = (e) => { const a = box(e), b = box(at); return { left: a.left, right: a.right, top: Math.max(a.top, b.top), bottom: Math.min(a.bottom, b.bottom) } }
    const whole = (e, who) => { const a = box(e); for (const q of e.querySelectorAll('header>*,p,footer>*,strong,small')) { if (!q.getClientRects().length) continue; const r = document.createRange(); r.selectNodeContents(q); const b = r.getBoundingClientRect(); if (b.left < a.left || b.right > a.right + 1 || b.top < a.top || b.bottom > a.bottom + 1) out.push(`${who}: "${q.textContent}" does not stand whole on its plate`); if (q.matches('p') && parseFloat(getComputedStyle(q).fontSize) * (q.currentCSSZoom ?? 1) < 16) out.push(`${who} is written smaller than 16 px`) } }
    if (!ones.length) out.push('nothing is in it'); for (const lot of all.querySelectorAll('.rows')) { const names = [...lot.querySelectorAll('.one:not(.gone)')].map((e) => `${e.querySelector('header span').textContent} ${e.querySelector('p').textContent} ${e.matches('.on')}`); if (new Set(names).size < names.length) out.push('the same card stands there twice') }
    for (const e of ones) { const who = e.querySelector('header span').textContent; e.scrollIntoView({ block: 'nearest' }); whole(e, who); e.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' })); const big = [...all.querySelectorAll('.large>*')]; if (!e.matches('.seen') || !big.some((q) => q.textContent.includes(who))) out.push(`${who} is not shown large`)
      for (const q of big) { whole(q, `${who}, large`); const b = box(q); if (b.bottom > innerHeight || b.right > innerWidth || b.top < 0) out.push(`${who}, large, is cut off by the edge of the page`); if (ones.some((o) => over(b, sees(o)))) out.push(`${who}, large, lies over the list`); const go = !q.closest('.over') && document.querySelector('.road:not([hidden]) .sail'); if (go && over(b, box(go))) out.push(`${who}, large, lies over Go`) } const [a, b] = [all.querySelector('.big'), all.querySelector('.take')].map((q) => q && box(q)); if (a && b && over(a, b)) out.push(`${who}, large, lies over what takes it`) }
    return [...new Set(out)] })).map((q) => `${name} of ${what}: ${q}`)) }
  const act = (key) => page.evaluate((key) => window.table.road.act(key), key)
  await stands('quiet'); await reads('refits at Cover')
  if (touch) { const want = () => page.evaluate(() => window.table.road.state.want.does?.length ?? 0), tap = async () => { const [x, y] = await page.evaluate(() => { const e = document.querySelectorAll('.cards .one')[1]; e.scrollIntoView({ block: 'nearest' }); const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2] }); await page.touchscreen.tap(x, y); await page.waitForTimeout(300) }; await tap(); assert.equal(await want(), 0, `${name}: the first tap has taken a card`); await tap(); assert.equal(await want(), 1, `${name}: the second tap has taken none`) }
  await act('list:strip'); await reads('ships to break up'); await act('view:deck'); await reads('her deck'); await act('view:')
  await act(await page.evaluate(() => `view:him.${window.table.road.state.chart.rows.flat().find((q) => q.kind === 'captain').id}`)); await reads("a captain's cards"); await act('view:')
  await stands('yard'); await act('list:strike'); await reads('cards to strike off'); await act('list:build'); await reads('ships to build again'); await stands('signal'); await reads('cards a signal wants')
  assert.deepEqual(errors, [], name); assert.deepEqual(bad, [], name); await page.context().close()
}
/** What lies under the game is seen on the map: where she has gone the ice is open as wide as she is, and the freighters of the stops she has come to follow her. A run that is opened in its middle has the same lane and the same freighters as one that was gone stop by stop. Far off the other ship has pushed one plate into the last gap for every stop, and pointed at he is told as every captain is. */
async function ice(size, touch) {
  const open = async () => { const page = await (await browser.newContext({ viewport: size, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce' })).newPage(); page.on('pageerror', (e) => errors.push(e.stack)); await page.goto(`file://${join(here, '../shadow/index.html')}?ship=block`); await page.waitForFunction(() => window.table?.road, null, { polling: 50 }); await page.evaluate(() => { document.querySelector('.tb-guide .skip')?.click(); document.querySelector('.tb-panel').hidden = true }); return page }
  const errors = [], name = `${touch ? 'phone' : 'desk'}, the ice`, run = (() => { const all = []; let s = road(table).start(5, 'hard'), n = 5; const R = road(table), die = () => { n = (Math.imul(n, 1103515245) + 12345) >>> 0; return (n >>> 8) / 16777216 }; while (s.at < 4 && !s.end) { if (s.place === 'fight') { s = R.stands(s, { ...structuredClone(s.fight), over: 'won' }, true); all.push(s); continue } const keys = R.legal(s).map((k) => k.key), go = keys.includes('sail'); if (!s.at && go) all.push(s); s = R.step(s, go ? 'sail' : keys[Math.floor(die() * keys.length)]).state; if (go && s.place === 'stop') all.push(s) } return all })()
  const shows = (page, s) => page.evaluate(async (s) => { window.table.road.state = s; for (let i = 0; i < 400 && !window.table.road.map; i++) await new Promise((go) => setTimeout(go, 25)); return window.table.road.map.tells() }, s), page = await open(), told = []; for (const s of run) told.push(await shows(page, s))
  assert.equal(told[0].file, 0, `${name}: somebody follows her before the first stop`); assert.ok(told.at(-1).file > told[1].file && told[1].file > 0, `${name}: ${told.map((q) => q.file)} follow her, stop by stop`); assert.ok(told.every((q) => q.file + q.fast === told[0].fast), `${name}: a freighter is lost on the way`); for (const q of told.slice(1)) assert.ok(q.clear >= 36, `${name}: the ice comes as near as ${q.clear} to the middle of her lane`)
  told.forEach((q, i) => { assert.equal(q.laid, i, `${name}: at stop ${i} there are ${q.laid} plates in the last gap`); assert.ok(!i || q.open < told[i - 1].open, `${name}: the last gap is as open at stop ${i} as before it`) })
  const him = await page.evaluate(() => { const r = window.table.road; if (!document.querySelector('.road').matches('.see-chart')) r.act('side:chart'); const b = document.querySelector('.stop.last').getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2; return { x, y, free: !!document.elementFromPoint(x, y)?.closest('.stop.last') } }); assert.ok(him.free, `${name}: something lies on the last one`); await (touch ? page.touchscreen.tap(him.x, him.y) : page.mouse.move(him.x, him.y, { steps: 4 })); await page.waitForFunction(() => /The Other One/.test(document.querySelector('.road .tip:not([hidden])')?.innerText ?? ''), null, { timeout: 20000, polling: 50 })
  await page.context().close(); const again = await open(); assert.deepEqual(await shows(again, run.at(-1)), told.at(-1), `${name}: opened in the middle it is another`);   for (const was of JSON.parse(readFileSync(join(here, '../../../test/saved-before-guns.json'), 'utf8'))) { const R = road(table), old = R.migrate(was), s = old.fight ? R.stands(old, { ...structuredClone(old.fight), over: 'won' }, true) : old, q = await shows(again, s), at = `${name}, a run of an earlier build at stop ${s.at} of act ${s.act + 1}`; assert.equal(q.laid, ACTS.slice(0, s.act).reduce((n, a) => n + a.rows, s.at), `${at}: ${q.laid} plates in the last gap`); assert.ok(q.file > 0 && q.clear >= 36, `${at}: ${q.file} follow her, and the ice is ${q.clear} from the middle of her lane`) }
  assert.deepEqual(errors, [], name); await again.context().close()
}
const CASES = { alone, meets, takes, lists, ice, walk: goes }, args = process.argv.slice(2), only = args.filter((a) => a in CASES), later = [] // what does not stand whole on the page: told at the end, with exit code 2, when everything has been walked. It advises and holds no build back
try { for (const screen of ['desk', 'phone']) if (!args.includes(screen === 'desk' ? 'phone' : 'desk')) { const at = [screen === 'desk' ? DESK : PHONE, screen === 'phone']; for (const [name, one] of Object.entries(CASES)) if (!only.length || only.includes(name)) await one(...at, args.includes('fought')) } } finally { await browser.close() }
if (later.length) { console.error(later.join('\n')); process.exitCode = 2 }
