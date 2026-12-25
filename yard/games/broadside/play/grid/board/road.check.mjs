#!/usr/bin/env node
// A run by hand, on the built page: node grid/board/road.check.mjs [part of a name], from play/, after `node grid/board/build.mjs grid/shadow`. Its fights are settled and not fought: held.check.mjs has them.
import { holds } from '../../_bench/page.mjs'
import { run } from '../../_bench/moments.mjs'
import { road } from '../../run/road.mjs'
import * as rules from '../shadow/rules.mjs'
import { WORDS } from '../shadow/words.mjs'

const R = road(rules), kindOf = (s) => R.see(s).stop?.kind, keys = (s) => R.legal(s).map((k) => k.key), at = (test) => run((s) => s.place === 'stop' && test(s, kindOf(s))), rich = (s) => ({ ...s, hull: s.of - 2, steel: 99 })
const start = R.start(3, 'hard'), won = at((s, k) => s.here?.won && k === 'fight'), wreck = at((s, k) => s.here?.won && k === 'captain' && s.here.one), [signal, lost, cover, yard] = ['signal', 'wreck', 'quiet', 'yard'].map((kind) => rich(at((s, k) => k === kind)))
/** The stop before a fight, or before a captain, with everything said but Go. */
const before = (kind) => at((s) => keys(s).includes('sail') && ((q) => q.fighting && R.stopAt(q).kind === kind)(R.step(s, 'sail').state))
const both = (name, does, how) => Object.fromEntries([false, true].map((finger) => [`${finger ? 'a finger' : 'the mouse'}: ${name}`, [{ finger, at: '?ship=block', ...how }, does]]))

const rests = (hand) => hand.page.waitForFunction(() => { const t = window.table; return !t.road.moves && !t.busy && (t.road.state.place === 'fight' ? t.scene.still && !document.querySelector('.tb.enters,.tb.flies') : !document.querySelector('.road').matches('[hidden],.unseen')) }, null, { polling: 30 })
/** Without the lesson that is offered, and without what the page says first. */
const bare = (hand) => hand.page.evaluate(() => { document.querySelector('.tb-guide .skip')?.click(); document.querySelector('.tb-panel').hidden = true }), lay = async (hand, s) => { await bare(hand); await hand.page.evaluate((s) => { window.table.road.state = s }, s); await rests(hand) }
/** The middle of the first of these that is seen. */
const where = (hand, sel) => hand.page.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find((e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true })); e?.scrollIntoView({ block: 'nearest' }); const r = e?.getBoundingClientRect(); return r && [r.x + r.width / 2, r.y + r.height / 2] }, sel), tap = async (hand, sel) => { const p = await where(hand, sel); if (!p) throw new Error(`there is no ${sel}`); await hand.press(p); await rests(hand) }

await holds({
  // 22 December: a stop that was not a fight could not be named, and the page stood still; every test was green, for none of them had opened the page.
  'the next stop may be of any kind: the page names it, and she is ordered on from there': [{ at: '?ship=block' }, async (hand) => { for (const kind of ['fight', 'captain', 'signal', 'wreck', 'quiet', 'yard']) {
    const s = at((s) => { const v = R.see(s), n = v.asks === 'course' && v.course.next; return Number.isInteger(n) && s.chart.rows[s.at]?.[n]?.kind === kind }), key = keys(s).find((k) => k.startsWith('after:')); await lay(hand, s); if (await hand.gives(key, 'run') !== JSON.stringify(R.step(s, key).state)) return `after ${kind}: ${key} is not given` } return true }],
  // Every order there is, once, at the first stop that has it, and on from a stop of every kind.
  ...Object.assign({}, ...Object.entries({ 'the berth, after a fight, his wreck, a signal': [start, won, wreck, signal], 'a wreck, cover, a foundry': [lost, cover, yard] }).map(([stops, all]) => both(`${stops}: each order goes where the page says, nothing more is given with it, and she goes on`, async (hand) => { const wrong = [], done = new Set()
    for (const s of all) { let now = rich(s); const given = new Set()
      for (let i = 0; i < 40 && now.place === 'stop'; i++) { const key = keys(now).find((k) => !/^(side|view|sail|place:[0-4])/.test(k) /* the last of her bays: a phone had none of the starboard ones (2026-12-25) */ && !done.has(k.split(':')[0])) ?? keys(now).find((k) => k === 'sail') ?? keys(now).find((k) => (R.see(now).asks === 'course' ? /^(next|after)/ : /^(?!side|view|not|next|after)/).test(k) && !given.has(k)); given.add(key); done.add(key.split(':')[0])
        if (await hand.run() !== JSON.stringify(now)) await lay(hand, now); const is = await hand.gives(key, 'run'), then = R.step(now, key).state; if (is !== JSON.stringify(then)) wrong.push(`${kindOf(now)}, ${key}: ${is ? `${keys(now).find((k) => JSON.stringify(R.step(now, k).state) === is) ?? 'more'} was given` : 'none was'}`); now = then; if (key === 'sail') { await rests(hand); break } } }
    return !wrong.length && done.size > 5 || `${done.size} given; ${wrong.join('; ')}` }))),

  // The owner, 2026-12-24: "It should also let you undo shopping decisions and choices when you haven't moved on yet".
  ...both('Undo at a stop brings back what was there, one choice at a press, also when the page was opened again', async (hand) => { const was = []; await lay(hand, yard)
    for (const what of ['buy:', 'strike:', 'buy:']) { const s = JSON.parse(await hand.run()); was.push(JSON.stringify(s)); if (!await hand.gives(keys(s).find((k) => k.startsWith(what)), 'run')) return `${what} is not given` }
    const last = await hand.run(); await tap(hand, '.corner .cn-map'); await hand.page.reload(); await hand.page.waitForFunction(() => window.table?.road); await bare(hand); await rests(hand); if (await hand.run() !== last) return 'the page was opened again, and the run is another one'
    for (const [i, s] of was.reverse().entries()) { if (i === 2 && !hand.finger) { await hand.page.keyboard.press('z'); await hand.drawn() } else await tap(hand, '.road>.undo'); if (await hand.run() !== s) return `press ${i + 1} brings back something else` } return true }),

  // The owner, 2026-12-24: "You should always have a map button".
  ...both('the map comes from every page and goes again, and what was chosen or held is as it was', async (hand) => { const wrong = [], page = () => hand.page.evaluate(() => { const t = window.table; return { map: !!document.querySelector('.road:not([hidden]):is(.flat,.see-chart)'), is: JSON.stringify([t.road.state, t.state, t.held, [...document.querySelectorAll('.road:not([hidden]) .hang.on')].map((e) => e.dataset.road)]) } })
    for (const [name, s, key] of [['the berth', start, 'card:1'], ['his wreck', wreck, 'card:1'], ['the foundry', yard, 'plates:more'], ...['fight', 'captain'].map((k) => [`a ${k}`, R.step(before(k), 'sail').state])]) { await lay(hand, s); if (key) { await hand.page.evaluate((k) => window.table.road.act(k), key); await rests(hand) }
      if (s.place === 'fight') { await hand.press((await hand.page.evaluate(async () => { const t = window.table, k = t.keys().find((q) => /^card:.*:\d$/.test(q)); return t.hand(k) })).press); if (!await hand.page.evaluate(() => window.table.held)) wrong.push(`${name}: no card is held`) }
      const was = await page(), sign = () => tap(hand, '.corner .cn-map'); await sign(); const now = await page(); await sign(); const back = await page(); if (now.map === was.map || back.map !== was.map) wrong.push(`${name}: the map does not ${now.map === was.map ? 'come' : 'go'}`); if (back.is !== was.is) wrong.push(`${name}: the page is another one`) }
    return !wrong.length || wrong.join('; ') }),

  // 24 December: beside "Go: Cover" the map told of a match that was long over, for it had come up under a mouse that rests.
  'the map that comes under a mouse that rests tells of no stop but the next': [{ at: '?ship=block', size: { width: 1728, height: 934 } }, async (hand) => { const { page } = hand; await lay(hand, won); await page.keyboard.press('m'); await rests(hand); const stops = await page.evaluate(() => [...document.querySelectorAll('.road .stop[data-stop]')].map((e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] })); await page.keyboard.press('m'); await rests(hand)
    const spot = await page.evaluate((all) => all.find(([x, y]) => document.elementFromPoint(x, y)?.closest('.hang[data-road^="card:"]')), stops); if (!spot) return 'no card hangs where a stop lies'; await hand.move(spot); await hand.press(spot); await rests(hand); const told = () => page.evaluate(() => document.querySelector('.road .tip:not([hidden]) h3')?.innerText ?? ''); await hand.drawn(); const is = await told(); if (is && !(await page.locator('.road [data-road=sail]').innerText()).includes(is)) return `nobody points, and it tells of ${is}`
    await hand.move([spot[0] + 3, spot[1] + 1]); return page.waitForFunction(() => document.querySelector('.road .tip:not([hidden]) h3')?.innerText, null, { timeout: 5000 }).then(() => true, () => 'the mouse moves on a stop, and nothing is told') }],

  // 23 December: the first tap on a card of a list took it; there is no pointing with a finger, so the first shows it and the second takes it.
  'a finger: the first tap on a card of a list takes nothing, the second takes it': [{ finger: true, at: '?ship=block' }, async (hand) => { await lay(hand, yard); const card = '.cards .one[data-road^="strike:"]:not(.seen)'; await hand.page.evaluate(() => window.table.road.act('list:strike')); await rests(hand)
    const was = await hand.run(), p = await where(hand, card); await hand.press(p); await hand.drawn(); if (await hand.run() !== was) return 'the first tap takes it'; await hand.press(p); await hand.drawn(); return await hand.run() !== was || 'the second tap takes nothing' }],

  // 23 December: "No plate is ever chosen by a press that was meant to pass over a picture": with everything that moves.
  ...both('a press while she still comes to his wreck takes nothing of what lies there then', async (hand) => {
    for (let i = 0; i < 9; i++) { await lay(hand, R.start(wreck.seed, 'hard')) /* the eye comes from the map of that act */; await hand.page.evaluate((s) => { window.was = null; addEventListener('pointerdown', () => { window.was = document.querySelector('.road').matches('.lands') }, { capture: true, once: true }); window.table.road.state = s }, wreck)
      const p = await hand.page.evaluate(() => { const r = document.querySelector('.hangs .hang')?.getBoundingClientRect(); return r && [r.x + r.width / 2, r.y + r.height / 2] }) /* it cannot be seen yet */; if (!p) return 'nothing hangs there'; const was = await hand.run(); await hand.press(p); if (!await hand.page.evaluate(() => window.was)) continue /* she was there before the press */
      await rests(hand); return await hand.run() === was || 'it has taken a plate' } return 'no press came while she was on her way' }, { calm: false }),

  // The owner's group, 23 December: two boxes said eight lines by themselves as a captain came.
  ...both('a captain has come, and nothing speaks before it is pointed at', async (hand) => { await lay(hand, before('captain')); await hand.page.evaluate(() => window.table.road.act('sail')); if (!hand.finger) await hand.move([640, 4]); await hand.page.waitForFunction(() => window.table.road.state.place === 'fight'); await rests(hand); await hand.stands()
    const boxes = await hand.page.evaluate(() => [...document.querySelectorAll('.tb-info,.ic-box')].filter((e) => e.checkVisibility() && e.textContent.trim()).map((e) => e.textContent.slice(0, 60))); return !boxes.length || boxes.join('; ') }, { calm: false }),

  // 23 December: after a captain the menu closed onto his end once more; and Enter held on Go went on into the fight and ended turns there.
  'keys: the menu closes at the stop it was opened from, and Enter held goes on once': [{ at: '?ship=block' }, async (hand) => { const s = before('fight'), { keyboard } = hand.page; const after = R.step(before('captain'), 'sail').state; await lay(hand, after); await hand.page.evaluate((f) => window.table.begin(f), { ...after.fight, over: 'won' }); await lay(hand, s)
    const open = () => hand.page.evaluate(() => !document.querySelector('.tb-panel').hidden); await keyboard.press('Escape'); if (!await open()) return 'Escape opens no menu'; await keyboard.press('Escape'); await hand.drawn(); if (await open()) return 'the menu is closed, and something else stands there'
    for (let i = 0; i < 12; i++) { await keyboard.down('Enter'); await hand.page.waitForTimeout(80) } await rests(hand); for (let i = 0; i < 6; i++) { await keyboard.down('Enter'); await hand.drawn() } await keyboard.up('Enter')
    const now = JSON.parse(await hand.run()); return now.place === 'fight' && now.fight.turn === R.step(s, 'sail').state.fight.turn || `she stands at ${now.place}, turn ${now.fight?.turn}` }],

  // The owner, 2026-12-24, for every game: "cards should show if they have an upgrade or not. Little + next to the card title!"
  ...both('a refitted card has the + behind its name, in the hand and in her deck, and another has none', async (hand) => { const deck = Object.entries(R.REFITTED).slice(0, 4).flat(), name = (id) => WORDS.cards[id].name, all = (ids) => [...new Set(ids.map(name))].sort().join(), said = (sel) => hand.page.evaluate((sel) => [...new Set([...document.querySelectorAll(sel)].filter((e) => e.checkVisibility()).map((e) => e.textContent.trim()))].sort().join(), sel)
    const s = { ...before('fight'), deck }, sails = R.step(s, 'sail').state; await lay(hand, s); await hand.page.evaluate(() => window.table.road.act('view:deck')); await hand.drawn(); const list = await said('.road .over .one header span'); await lay(hand, sails); const held = await said('.tb-hand .card header span')
    return list === all(deck) && held === all(rules.see(sails.fight).hand.map((c) => c.id)) || `her deck: ${list}; in the hand: ${held}` }),
}, process.argv[2])
