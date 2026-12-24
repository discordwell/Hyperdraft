#!/usr/bin/env node
// Whatever Undo can take back is named whole on its button, with air on every side, in a fight and on the pages of a run: node grid/board/undo.check.mjs [page.html] [desk|phone] [say] [pics=where/name] from yard/games/broadside/play, on the built page. One browser, half a minute. `say` tells the fullest of each.
// All the names there are, and not only the ones that a run happens to bring: those of a fight are what the rules call their orders (rules.mjs, undo), every card with every place that a card of its kind was sent to; those of a run are asked of run/undo.mjs for every card, part, stop and captain.
// (The lead, 2026-12-24: "The longest one fills its button to the edge.")
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { browserPath } from '../../_bench/hand.mjs'
import { road } from '../../run/road.mjs'
import { SIGNALS, STOPS } from '../../run/table.mjs'
import { undoNames } from '../../run/undo.mjs'
import { CARDS } from '../shadow/cards.mjs'
import * as rules from '../shadow/rules.mjs'
import { BAYS, WORDS } from '../shadow/words.mjs'
import { takesBack } from './named.js'

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), arg = (name) => args.find((a) => a.startsWith(`${name}=`))?.slice(name.length + 1), { chromium } = createRequire(join(here, '../../../../../packages/shell/package.json'))('@playwright/test'), R = road(rules)
const ids = Object.keys(CARDS).filter((id) => WORDS.cards[id]), captains = Object.keys(rules.CAPTAIN_OF)

/** What an order of a fight is called. */
function ofFights() {
  const kinds = new Map(), all = new Set(['the turn']); let n = 1; const die = (k) => Math.floor((n = (n * 1103515245 + 12345) % 2147483648) / 2147483648 * k), like = (id) => { const K = CARDS[id]; return [K.mine, K.order, K.gun, K.torp, K.pulls, K.clears].map(Boolean).join() }
  for (const lineup of captains) { let s = rules.start(3, lineup, 'hard', { deck: Array.from({ length: 24 }, () => ids[die(ids.length)]) })
    for (let i = 0; i < 24 && !rules.over(s); i++) { const keys = rules.legal(s), go = keys.filter((k) => /^(card|send)$/.test(k.kind))
      for (const k of keys) { const id = k.kind === 'card' ? s.hand.find((c) => c.uid === k.card).id : k.kind === 'send' ? s.ships.find((p) => k.ship === `s${p.id}`)?.card : null; if (!id) { if (!/^(end|his)$/.test(k.kind)) all.add(k.undo ?? k.text); continue } const kind = `${k.kind} ${like(id)}`; if (!kinds.has(kind)) kinds.set(kind, { cards: new Set(ids.filter((q) => like(q) === like(id))), places: new Set() }); kinds.get(kind).places.add(k.undo.slice(k.undo.indexOf(','))) }
      s = rules.step(s, (go.length && die(5) ? go[die(go.length)] : keys.find((k) => /^(end|his)$/.test(k.kind))).key).state } }
  for (const { cards, places } of kinds.values()) for (const id of cards) for (const where of places) all.add(WORDS.cards[id].name + where)
  return [...all]
}
/** And a choice at a stop: every key of run/undo.mjs with everything it can be about. */
function ofRuns() {
  const all = new Set(), stop = { place: 'stop', at: 0, wrecked: [], here: {}, want: {}, chart: { rows: [] } }
  const names = (key, s, bays) => { all.add(undoNames(bays === undefined ? R : { ...R, see: () => ({ seats: { open: bays } }) }, WORDS, BAYS)({ ...stop, ...s }, key)) }
  for (const id of ids) { names('card:0', { here: { offer: [id] } }); names('leave:0', { here: { finds: [{ card: id }] } }); names(`buy:${id}`, { want: { buys: [id] } }); names('build:0', { wrecked: [id] }); names('build:0', { wrecked: [id], want: { builds: [0] } }); names(`strike:${id}`, {}); names(`strike:${id}`, { here: { stock: [] }, want: { strike: id } }); for (const what of ['refit', 'strip']) { names(`${what}:${id}`, {}); names('not:0', { want: { does: [`${what}:${id}`] } }) } }
  for (const id of Object.keys(WORDS.parts)) { names('part:0', { here: { one: { parts: [id] } } }); names('leave:0', { here: { finds: [{ part: id }] } }); names(`buy:${id}`, { want: { buys: [id] } }); for (let b = 0; b < 6; b++) names(`place:${b}`, {}, id) }
  for (const q of [...Object.keys(STOPS).filter((k) => k !== 'captain').map((kind) => ({ kind })), ...captains.map((id) => ({ kind: 'captain', id }))]) for (const key of ['next:0', 'after:0']) names(key, { chart: { rows: [[q], [q]] } })
  for (const [id, q] of Object.entries(SIGNALS)) for (const k of Object.keys(q.choices)) names(`pick:${k}`, { here: { signal: id } })
  for (const key of ['card:none', 'crew', 'none', 'further', 'plates:1', 'mend', 'clear', 'sail', 'look']) names(key, {}); names('not:0', { want: { does: ['clear'] } })
  return [...all]
}

/** Each text on the button as the page writes it: what stands too near an edge, or is cut off. */
const looks = ([sel, inner, texts, tall]) => {
  const b = document.querySelector(sel), at = inner ? b.querySelector(inner) : b, r = document.createRange(), was = [at.innerHTML, b.disabled], bad = [], full = [], zoom = b.getBoundingClientRect().width / b.offsetWidth; b.disabled = false
  for (const [text, html] of texts) { at.innerHTML = html; r.selectNodeContents(at); const q = b.getBoundingClientRect(), all = [...r.getClientRects()].filter((e) => e.width), air = { left: Math.min(...all.map((e) => e.left)) - q.left, right: q.right - Math.max(...all.map((e) => e.right)), top: Math.min(...all.map((e) => e.top)) - q.top, bottom: q.bottom - Math.max(...all.map((e) => e.bottom)) }
    const cut = at.scrollHeight > at.clientHeight + 1 && getComputedStyle(at).overflow !== 'visible', near = Object.entries(air).filter(([side, n]) => n / zoom < (/left|right/.test(side) ? 6 : 2)), high = q.height / zoom > tall
    full.push([Math.min(air.left, air.right), Math.min(air.top, air.bottom), q.height, text]); if (cut) bad.push(`"Undo ${text}" is cut off`); else if (near.length) bad.push(`"Undo ${text}" has ${near.map(([side, n]) => `${Math.round(n / zoom)} px at the ${side}`).join(', ')}`); if (high) bad.push(`"Undo ${text}" makes it ${Math.round(q.height / zoom)} px high`) }
  const most = full.reduce((a, q) => (q[2] > a[2] || q[2] === a[2] && q[1] < a[1] ? q : a)), wide = full.reduce((a, q) => (q[0] < a[0] ? q : a)); const show = (q) => { at.innerHTML = texts.find(([t]) => t === q[3])[1] }; show(bad.length ? full.find((q) => bad[0].includes(`"Undo ${q[3]}"`)) : most)
  return { bad, most, wide, was, font: getComputedStyle(at).fontSize }
}
const FIGHT = ofFights(), RUN = ofRuns(), bad = []
if (args.includes('say')) console.log(`${FIGHT.length} names in a fight, ${RUN.length} in a run`)
for (const [name, viewport] of [['desk', { width: 1728, height: 934 }], ['phone', { width: 844, height: 390 }]]) { if (args.some((a) => /^(desk|phone)$/.test(a)) && !args.includes(name)) continue
  const phone = name === 'phone', html = (all) => all.map((t) => [t, takesBack(t, phone)]), browser = await chromium.launch({ executablePath: browserPath(), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] })
  try { const page = await (await browser.newContext({ viewport, hasTouch: phone, isMobile: phone, reducedMotion: 'reduce' })).newPage(); page.setDefaultTimeout(60000)
    await page.goto(`${pathToFileURL(resolve(args.find((a) => a.endsWith('.html')) ?? join(here, '../shadow/index.html'))).href}#fight`); await page.waitForFunction(() => window.table?.state); await page.evaluate(() => document.fonts.ready)
    const tells = async (where, ...what) => { const q = await page.evaluate(looks, what); bad.push(...q.bad.slice(0, 6).map((t) => `${name}, ${where}: ${t}`), ...(q.bad.length > 6 ? [`${name}, ${where}: and ${q.bad.length - 6} more`] : [])); if (args.includes('say')) console.log(`${name}, ${where}, ${q.font}: the highest ${JSON.stringify(q.most)}, the widest ${JSON.stringify(q.wide)}`); if (arg('pics')) await page.screenshot({ path: `${arg('pics')}-${name}-${where.replaceAll(' ', '-')}.png` }) }
    // that the page writes it so: an order is given and a choice is made, and the button says that
    const wrote = async (where, sel, text) => { const [is, want] = await page.evaluate(([sel, html]) => { const e = document.createElement('i'); e.innerHTML = html; return [document.querySelector(sel).textContent, e.textContent] }, [sel, takesBack(text, phone)]); if (is !== want) bad.push(`${name}, ${where}: the button says "${is}" and not "${want}"`) }
    const order = rules.legal(await page.evaluate(() => window.table.state)).filter((k) => k.kind === 'card' && !k.key.endsWith(':me')).sort((a, b) => b.undo.length - a.undo.length)[0]; await page.evaluate((k) => { window.table.press(k) }, order.key); await wrote('in a fight', '.tb-right [data-do=undo]', order.undo)
    await tells('in a fight', '.tb-right [data-do=undo]', '', html(FIGHT), 90)
    await page.evaluate((s) => { window.table.road.state = s }, R.start(3, 'hard')); await page.waitForFunction(() => document.querySelector('.road:not([hidden])>.undo') && !window.table.road.moves && window.table.scene.still); await page.waitForTimeout(400)
    for (const what of ['card:', 'next:', 'after:']) { const was = await page.evaluate(() => window.table.road.state), { key } = R.legal(was).find((k) => k.key.startsWith(what)); await page.evaluate((k) => { window.table.road.act(k) }, key); await page.waitForFunction(() => !window.table.road.moves); await wrote('at a stop', '.road>.undo span', undoNames(R, WORDS, BAYS)(was, key)); if (arg('pics')) await page.screenshot({ path: `${arg('pics')}-${name}-${what.slice(0, -1)}.png` }) }
    await tells('at a stop', '.road>.undo', 'span', html(RUN), 60)
  } finally { await browser.close() } }
if (bad.length) { console.error(bad.join('\n')); process.exitCode = 1 } else console.log(`Undo names ${FIGHT.length + RUN.length} things, and each has air on every side`)
