// One act of the run sailed on the built page (site.check.mjs --act): the strong player says what to do, and what it says is pressed where
// it stands, by the mouse or the finger. At a stop every key is a button of the page; in a fight the orders go in by their keys, and End turn
// and Undo are pressed. The runs that are put in come from here too: she is dealt to an act with every fight on the way won, so that her
// deck and her parts are what a run has there.
// `learns` is the tutorial from its first lesson to its last, with the finger. `whole` (site.check.mjs --run) is one run in a row: three acts, the page read again at the end of the
// first two, the wiki opened on the map and in a match, and the last page. A fight she loses is named, and she goes on as if she had won it.
import { answer } from '../play/grid/players/captain.mjs'
import { player } from '../play/grid/players/who.mjs'
import { opens } from '../play/grid/board/refresher.js'
import { lessons } from '../play/grid/shadow/lessons.mjs'
import * as fight from '../play/grid/shadow/rules.mjs'
import { road } from '../play/run/road.mjs'
import { sailor } from '../play/run/sailor.mjs'

const R = road(fight), easy = road({ ...fight, over: () => 'won' }), sails = sailor(R, fight, 'knows'), looks = player('looks'), must = (is, why) => { if (!is) throw new Error(why) }
/** What of two states is not the same, for whoever reads the log; nothing when they are alike. */
export const differs = (a, b) => Object.keys({ ...a, ...b }).filter((k) => JSON.stringify(a?.[k]) !== JSON.stringify(b?.[k])).map((k) => `${k} is ${JSON.stringify(a?.[k])?.slice(0, 300)} and not ${JSON.stringify(b?.[k])?.slice(0, 300)}`).join('; ')
/** A run that has come to this stop of this act, whole. */
export function dealt(seed, act, at = 0) {
  const by = sailor(easy, fight, 'knows'); let s = easy.start(seed, 'hard')
  while (!s.end && (s.act < act || (s.act === act && s.at < at) || s.place === 'fight')) s = s.place === 'fight' ? easy.stands(s, { ...s.fight, over: 'won' }, true) : by(s)
  must(s.act === act && s.at === at, `no run was dealt to act ${act + 1}, stop ${at}: it stands in act ${s.act + 1}, stop ${s.at}`); return s
}
const orders = (f) => (f.captain ? answer(fight.veiled(f)) : looks(f)), where = (s) => `act ${s.act + 1}, stop ${s.at}`

const BEGAN = Date.now(), say = (t) => console.log(`${String(Math.round((Date.now() - BEGAN) / 1000)).padStart(4)} s  ${t}`)
/** The hand on the page. p: what site.check.mjs drives it with. */
function hand({ page, phone, T, shot }) {
  /** Pressed where it stands on the page, if it lies on top there. */
  const press = async (sel, at) => {
    const q = await T((sel) => { const e = [...document.querySelectorAll(sel)].find((b) => !b.disabled && b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden'); if (!e) return null; if (e.closest('.tale,.has,.tb-panel')) e.scrollIntoView({ block: 'nearest' }); const b = e.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + Math.min(b.height / 2, e.matches('.stop') ? 20 : 999), top = document.elementFromPoint(x, y); return { x, y, free: e.contains(top), under: top?.outerHTML.slice(0, 120) } }, sel)
    if (q && !q.free) { const was = await T(() => document.querySelector('.road').className); await page.waitForTimeout(3000); console.log('DIAG', was, '| 3 s later', await T((sel) => { const e = document.querySelector(sel), b = e.getBoundingClientRect(); return document.querySelector('.road').className + ' free ' + e.contains(document.elementFromPoint(b.x + b.width / 2, b.y + 20)) }, sel)) }
    if (!q || !q.free) await shot('cannot be pressed'); must(q, `${at}: nothing there can be pressed for ${sel}`); must(q.free, `${at}: ${sel} cannot be pressed at ${Math.round(q.x)}, ${Math.round(q.y)}, it lies under ${q.under}`)
    if (phone) await page.touchscreen.tap(q.x, q.y); else await page.mouse.click(q.x, q.y)
  }
  const until = async (f, a, why, ms = 30000) => { for (const end = Date.now() + ms; ;) { if (await T(f, a)) return; if (Date.now() > end) { await shot('stood still'); throw new Error(`${why}: the page stands still, ${JSON.stringify(await T(() => ({ road: document.querySelector('.road')?.className, hidden: document.querySelector('.road')?.hidden, panel: !document.querySelector('.tb-panel').hidden, busy: window.table.busy, place: window.table.road.state.place, at: window.table.road.state.at })))}`) } await page.waitForTimeout(60) } }
  const stopped = () => { const r = document.querySelector('.road'); return !r.hidden && !r.matches('.sailing,.coming,.unseen,.backs') && !document.querySelector('.tb.flies') } // backs: the eye draws back from a fight, and the stops are not there yet. flies: the eye is still on its way here from the first page, and a press only ends that
  /** The stop, its lists and the map are pages of their own, at the desk too: the one is opened on which this order stands (as reach.js in play/grid/board does it). */
  const turnsTo = async (key, at) => {
    for (let i = 0; i < 4; i++) {
      const by = await T((key) => { const is = (k) => `.road [data-road="${k}"]`, there = (sel) => [...document.querySelectorAll(sel)].some((b) => !b.disabled && !b.matches('.early') && b.checkVisibility({ opacityProperty: true, visibilityProperty: true })), [what] = key.split(':'); return there(is(key)) ? null : [/^(next|after|sail)$/.test(what) ? 'side:chart' : 'side:stop', `list:${what}`, 'list:', 'view:'].map(is).find(there) ?? null }, key)
      if (!by) return; await press(by, `${at}, on the way to ${key}`); await page.waitForTimeout(300); await until(stopped, null, `${at}, on the way to ${key}`)
    }
  }
  return { press, until, stopped, turnsTo }
}
/** Sails from stop `from` of the act to stop `to`, or over its end. begun: on from where the run stands. visits(s): at every place she comes to. */
export async function sail(p, { seed, act, from = 0, to = 99, begun = false, done = { undo: false, match: 0, back: false }, visits = () => {} }) {
  const { page, phone, T, saved, mine, agree, again, rest, shot, errors } = p, { press, until, stopped, turnsTo } = hand(p), began = Date.now(), lost = []
  const fine = (at) => must(!errors.length, `${at}: the page broke`)

  /** The stop is answered as the sailor would, button by button, and she goes on. */
  async function stop(s) {
    const { kind } = R.see(s).stop, at = `${where(s)}, ${kind}`, keys = sails.keys(s); say(`${at}: ${keys.join(' ')}`); let now = s
    await page.waitForTimeout(50); await until(stopped, null, at); if (!done[kind]) { done[kind] = true; await shot(`act ${s.act + 1} ${kind}`) }
    for (const key of keys) {
      await turnsTo(key, at)
      await press(`.road [data-road="${key}"]`, `${at}, for ${key}`); now = R.step(now, key).state; const is = key === 'sail' ? null : JSON.stringify(now.want)
      const wants = () => T((is) => JSON.stringify(window.table.road.state.want) === is, is)
      if (is) for (let i = 0; i < 30 && !(await wants()); i++) await page.waitForTimeout(100)
      if (is && !(await wants())) await press(`.road [data-road="${key}"]`, `${at}, for ${key} once more`) // while the wreck still slides in, the first press is only the end of that (road.js, `goes`)
      if (is) await until((is) => JSON.stringify(window.table.road.state.want) === is, is, `${at}, after ${key}`)
    }
    await page.waitForTimeout(150); if (await T(() => document.querySelector('.road').matches('.sailing'))) await (phone ? page.touchscreen.tap(400, 190) : page.mouse.click(800, 400)) // a press shows the end of the way
    for (let i = 0; i < 40 && JSON.stringify(await saved()) !== JSON.stringify(now); i++) await page.waitForTimeout(200) // on a machine with much to do the press comes late
    await until(() => !document.querySelector('.road').matches('.sailing'), null, `${at}, she sails`); must(JSON.stringify(await saved()) === JSON.stringify(now), `${at}: she has not come where the button said`); fine(at)
  }
  /** One order is given, the page is read again, and Undo takes it back all the same. */
  async function undone(f, key) {
    const before = JSON.stringify(f); await T((k) => void window.table.press(k), key); await page.waitForTimeout(300); const after = await saved(); must(JSON.stringify(after.fight) !== before, `${key} was not taken`)
    await again(); await rest(); must(JSON.stringify(await mine()) === JSON.stringify(after), 'the fight did not open where it stood'); await shot('before Undo'); await press('[data-do=undo]', `${where(after)}, Undo after the page was read again`); await page.waitForTimeout(400)
    const now = differs((await mine()).fight, JSON.parse(before)); must(!now, `Undo after the page was read again did not take ${key} back: ${now}`); must(await T(() => document.querySelector('[data-do=undo]').disabled), 'more could be taken back than was ordered'); await agree('after Undo'); say(`${where(after)}: ${key} was given, the page read again, and Undo took it back`)
  }
  /** The look back from whatever page stands there: one turn is played, it is closed, and the page stands there again. */
  async function looksBack(at, stands) {
    const is = JSON.stringify(await saved()); await press('.tb-panel [data-do=review]', `${at}, Look back`); await until(() => !!document.querySelector('.tb-guide.back'), null, `${at}, the look back`); await page.waitForTimeout(500); if (!done.back) await shot('look back')
    await press('.back [data-go=play]', `${at}, the look back, Play`); await page.waitForTimeout(300); await T(() => void window.table.skip()); await rest(); await press('.back [data-go=out]', `${at}, the look back, Done`); await until(stands, null, `${at} after the look back`)
    must(JSON.stringify(await saved()) === is && await T(() => !document.querySelector('.back')), 'the look back has changed the run'); done.back = true; say(`${at}: the look back opened, one turn played, closed, and what comes after it stands there`)
  }
  /** The page of a match that is over: Go on leads on. The first of them is looked back over, and then the run goes on by itself. */
  async function ended(name) {
    const at = `the end of the match, ${name}`, stands = () => !!document.querySelector('.tb-panel:not([hidden]) [data-do=on]'); await until(stands, null, at); const text = await T(() => document.querySelector('.tb-panel').innerText); must(!/undefined|NaN|\[object/.test(text), `${at} says ${text}`)
    const q = await saved(), next = q.at === 0 && !q.end; if (!done.page && !next) { done.page = true; await page.waitForTimeout(300); await shot('end of a match'); await looksBack(at, () => { const r = document.querySelector('.road'); return (!r.hidden && !r.matches('.unseen')) || !!document.querySelector('.tb-panel:not([hidden]) [data-road=new]') }) } else await press('.tb-panel [data-do=on]', `${at}, Go on`)
    // (23 December: the press on Go on that began the way into the next act was taken for one that ends it, and the map stood there with a cut.)
    if (next) await until(() => document.querySelector('.road').matches('.along') && !window.table.moves, null, `${at}, the way into act ${q.act + 1}`)
  }
  /** Turn by turn to its end. Gives how it ended. */
  async function fights(s) {
    const name = R.lineup(s.fighting).name, t0 = Date.now(); let turns = 0
    for (let q = s; q.place === 'fight' && !q.end; q = await saved()) {
      must(turns++ < 40, `${where(s)}, ${name}: the fight never ends`); await rest(); q = await saved(); if (q.place !== 'fight') break
      let f = q.fight, keys = orders(f); if (turns === 1 && !done[f.captain ? 'his' : 'short']) { done[f.captain ? 'his' : 'short'] = true; await shot(f.captain ? 'match' : 'short fight') }
      if (!done.undo && f.captain && turns > 1) { const key = keys.find((k) => { const { events } = fight.step(f, k); return !events.some((e) => e.t === 'draw') }); if (key) { done.undo = true; await undone(f, key) } }
      for (const key of keys) { if (fight.over(f)) break; await T((k) => void window.table.press(k), key); f = fight.step(f, key).state }
      if (!fight.over(f)) await press('[data-do=end]', `${where(s)}, ${name}, turn ${turns}, End turn`); await page.waitForTimeout(80); await T(() => void window.table.skip()); fine(`${where(s)}, ${name}, turn ${turns}, ${keys.join(' ')}`)
    }
    await rest(); if (s.fight.captain && !(await saved()).end) await ended(name) /* after the last match of a run its last page comes at once */; const q = await saved(), last = q.log.at(-1), ends = q.end === 'lost' && fight.see(R.replay(last.match).at(-1).state), how = q.end === 'lost' ? 'lost' : last.away ? 'got away' : 'won'; done.match += +!!s.fight.captain
    say(`${where(s)}, ${name}: ${how} in ${turns} turns, ${how === 'lost' ? `she came with ${last.before} of ${s.of} hull, he has ${ends.him ? `${ends.him.hull} of ${ends.him.hullMax}` : 'no ship'}` : `${last.left} of ${s.of} hull left`}, ${((Date.now() - t0) / turns / 1000).toFixed(1)} s a turn`); if (ends) lost.push(`${where(s)}, ${name}, turn ${ends.turn}: she came with ${last.before} of ${s.of} hull${ends.him ? `, he had ${ends.him.hull} of ${ends.him.hullMax} left` : ''}`); return q
  }
  /** The run's last page: the last match is looked back over, and then the page stands there again. */
  async function last() {
    const ends = () => !document.querySelector('.tb-panel').hidden && !!document.querySelector('.tb-panel [data-road=new]'); await until(ends, null, 'the last page'); await page.waitForTimeout(300); const is = JSON.stringify(await saved()); await shot(`last page ${JSON.parse(is).end}`); const words = JSON.parse(is).end === 'won' ? 'She is through.' : 'She is beaten.', text = await T(() => document.querySelector('.tb-panel').innerText); must(text.startsWith(words) && !/undefined|NaN|\[object/.test(text), `the last page says ${text}`)
    await looksBack('the last page', ends); done.last = true
  }

  const first = begun ? await saved() : dealt(seed, act, from); if (!begun) await again(first); say(`${begun ? 'she goes on' : 'put in'} at ${where(first)}: ${first.hull} of ${first.of} hull, ${first.deck.length} cards, ${first.parts.join(', ') || 'no parts'}, ${first.steel} steel`); let sunk = null
  for (let s = await saved(); s.act === act && !s.end && (s.at < to || s.place === 'fight');) {
    await visits(s); if (s.place === 'stop') { await stop(s); s = await saved(); continue }
    if (s.fight.captain) sunk = s; const q = await fights(s); if (q.end !== 'lost') { if (!q.end) await until(stopped, null, `${where(s)}, after the fight`, 15000); else await until(() => !!document.querySelector('.box.ends'), null, 'the last page of a run that is won') /* the page takes the end of the run when it has been seen */; await agree('after a fight'); s = q; continue }
    if (!done.last && s.fight.captain) await last() // she goes on as if she had won it, with half her hull
    // The last match of an act is not taken as won, for the way into the next act comes after it, or the page of a run that is won: it is fought again, and he has 1 hull.
    s = s.at > R.rows(s) ? { ...sunk, hull: s.of, fight: { ...sunk.fight, lights: s.of, him: { ...sunk.fight.him, lights: 1 } } } : easy.stands(s, { ...s.fight, lights: Math.ceil(s.of / 2), over: 'won' }, true); await again(s)
  }
  const s = await saved(); if (s.end === 'won') await last(); else if (!done.last && sunk && !begun) { await again({ ...sunk, hull: 1, fight: { ...sunk.fight, lights: 1 } }); await rest(); for (let i = 0; i < 40 && (await saved()).place === 'fight' && !(await saved()).end; i++) { await press('[data-do=end]', 'End turn'); await page.waitForTimeout(80); await T(() => void window.table.skip()); await rest() } if ((await saved()).end) await last() }
  const over = s.act > act || s.end === 'won'; fine('at the end')
  done.lost = [...done.lost ?? [], ...lost]; if (begun) return over
  console.log(`${over ? `act ${act + 1} done` : `act ${act + 1}, stop ${from} to ${s.at}: done`}, ${phone ? 'by touch' : 'on the desk'}, ${Math.round((Date.now() - began) / 1000)} s, ${done.match} matches${lost.length ? `, lost and taken as won: ${lost.join('; ')}` : ', none lost'}; Undo after a reload ${done.undo ? 'held' : 'NOT TRIED'}, the look back ${done.last ? 'opened and closed' : 'NOT TRIED'}`)
}

/** The tutorial, every order and every End turn given where the finger gives it. */
export async function learns(p) {
  const { page, phone, T, rest, shot } = p, { press, until } = hand(p), tap = ([x, y]) => (phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y))
  /** The keys that get a lesson right. */
  const right = (l, s = l.state, keys = []) => { if (fight.see(s).waits) s = fight.step(s, 'his:').state; const open = fight.legal(s).map((k) => k.key).filter((k) => opens(l, s, k)); if (!open.length) return l.good(s, l.state) ? keys : null; for (const k of open) { const all = right(l, fight.step(s, k).state, [...keys, k]); if (all) return all } return null }
  for (const [i, l] of lessons.entries()) {
    const at = `lesson ${i + 1}, ${l.over}`, keys = right(l); must(keys, `${at} cannot be got right`); await until((n) => document.querySelector('.tb-guide small')?.textContent.startsWith(`${n} of `), i + 1, at); await rest(); await page.waitForTimeout(900)
    for (const key of keys) {
      const [what, id] = key.split(':'), was = await T(() => JSON.stringify(window.table.state))
      if (key === 'end') { await press('[data-do=end]', at); await page.waitForTimeout(400); await rest(); await page.waitForTimeout(600); continue }
      if (what === 'card') await press(`.tb-hand .card[data-uid="${id}"]`, at); else if (what === 'send') await tap(await T((id) => { const t = window.table, q = t.seen.ships.find((q) => q.id === id); return t.scene.px(t.scene.flat(q.cell)) }, id)); else { await press(`.tb-left [data-key="${key}"]`, at); await page.waitForTimeout(300); continue }
      await page.waitForTimeout(250); const to = await T((key) => window.table.spots().find((q) => q.key === key)?.pts.find(([x, y]) => x > 0 && y > 0 && x < innerWidth && y < innerHeight && document.elementFromPoint(x, y)?.tagName === 'CANVAS') ?? null, key); if (!to) await shot('no place'); must(to, `${at}: there is no place to press for ${key}`)
      await tap(to); await until((was) => JSON.stringify(window.table.state) !== was, was, `${at}, ${key}`, 8000)
    }
    await until(() => document.querySelector('.tb-guide')?.dataset.tone === 'good', null, `${at}, ${keys.join(' ')}`, 12000); if (!i) await shot('first lesson'); say(`${at}: ${keys.join(' ')}`); await press('.tb-guide .on', at)
  }
}
/** The wiki from where she is and back: a page is read, and the run stands as it stood and takes the next press. */
async function reads(p, at) {
  const { page, phone, saved, agree, shot } = p, { press } = hand(p), go = (sel) => { const l = page.locator(sel).first(); return phone ? l.tap() : l.click() }, was = JSON.stringify(await saved())
  await press('[data-do=menu]', at); await page.locator('[data-region^=drawer]').waitFor(); await page.waitForTimeout(300); await go('[data-region^=drawer] [data-control=rules]'); await page.locator('[data-region=wiki] [data-wiki-link^="t:"]').first().waitFor(); await page.waitForTimeout(400); await shot(`wiki ${at}`)
  await go('[data-region=wiki] [data-wiki-link^="t:"]'); await page.waitForTimeout(500); const text = await page.locator('[data-region=wiki]').innerText(); must(text.length > 60 && !/undefined|\[object/.test(text), `${at}: the wiki's page says ${text}`); await shot(`wiki page ${at}`)
  await go('[data-wiki-close]'); await page.locator('[data-region=wiki]').waitFor({ state: 'detached' }); if (await page.locator('[data-control=drawer-close]').count()) await go('[data-control=drawer-close]'); await page.waitForTimeout(500); must(JSON.stringify(await saved()) === was, `${at}: the run is another one after the wiki`); await agree('after the wiki'); say(`${at}: the wiki was opened, a page read, and she stands where she stood`)
}
export async function whole(p) {
  const { page, saved, mine, again, rest, shot, errors } = p, { until, stopped } = hand(p), done = { undo: false, match: 0, back: false }, read = {}
  await until(stopped, null, 'the map'); await shot('map')
  for (const act of [0, 1, 2]) {
    must(await sail(p, { act, begun: true, done, visits: async (s) => { if (s.act !== 1 || read[s.place] || (s.place === 'fight' && !s.fight.captain)) return; read[s.place] = true; if (s.place === 'fight') await rest(); else await until(stopped, null, where(s)); await page.waitForTimeout(600); await reads(p, s.place === 'fight' ? 'in a match' : 'on the map') } }), `act ${act + 1} was not sailed to its end`)
    if (act === 2) break; await until(stopped, null, `the end of act ${act + 1}`, 15000); await shot(`end of act ${act + 1}`); const was = JSON.stringify(await saved()); await again(); await until(stopped, null, `the end of act ${act + 1}, read again`, 15000); must(JSON.stringify(await mine()) === was && JSON.stringify(await saved()) === was, `the run is another one after a reload at the end of act ${act + 1}`); await shot(`end of act ${act + 1} read again`); say(`the page read again at the end of act ${act + 1}: the same run`)
  }
  must(read.fight && read.stop, 'the wiki was not opened in both places'); must((await saved()).end === 'won', 'the run was not won'); must(!errors.length, 'the page broke')
  console.log(`the whole run holds, ${Math.round((Date.now() - BEGAN) / 1000)} s, ${done.match} matches; lost and taken as won: ${done.lost.join('; ') || 'none'}; Undo after a reload ${done.undo ? 'held' : 'NOT TRIED'}`)
}
