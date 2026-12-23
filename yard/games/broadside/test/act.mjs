// One act of the run sailed on the built page (site.check.mjs --act): the strong player says what to do, and what it says is pressed where
// it stands, by the mouse or the finger. At a stop every key is a button of the page; in a fight the orders go in by their keys, and End turn
// and Undo are pressed. The runs that are put in come from here too: she is dealt to an act with every fight on the way won, so that her
// deck and her parts are what a run has there.
import { answer } from '../play/grid/players/captain.mjs'
import { player } from '../play/grid/players/who.mjs'
import * as fight from '../play/grid/shadow/rules.mjs'
import { road } from '../play/run/road.mjs'
import { sailor } from '../play/run/sailor.mjs'

const R = road(fight), easy = road({ ...fight, over: () => 'won' }), sails = sailor(R, fight, 'knows'), looks = player('looks'), must = (is, why) => { if (!is) throw new Error(why) }
/** A run that has come to this stop of this act, whole. */
export function dealt(seed, act, at = 0) {
  const by = sailor(easy, fight, 'knows'); let s = easy.start(seed, 'hard')
  while (!s.end && (s.act < act || (s.act === act && s.at < at) || s.place === 'fight')) s = s.place === 'fight' ? easy.stands(s, { ...s.fight, over: 'won' }, true) : by(s)
  must(s.act === act && s.at === at, `no run was dealt to act ${act + 1}, stop ${at}: it stands in act ${s.act + 1}, stop ${s.at}`); return s
}
const orders = (f) => (f.captain ? answer(fight.veiled(f)) : looks(f)), where = (s) => `act ${s.act + 1}, stop ${s.at}`

/** p: what site.check.mjs drives the page with. Sails from `from` to stop `to` of the act, or over its end. */
export async function sail(p, { seed, act, from = 0, to = 99 }) {
  const { page, phone, T, saved, mine, agree, again, rest, shot, errors } = p, began = Date.now(), lost = [], done = { undo: false, match: 0, back: false }
  const say = (t) => console.log(`${String(Math.round((Date.now() - began) / 1000)).padStart(4)} s  ${t}`)
  const fine = (at) => must(!errors.length, `${at}: the page broke`)
  /** Pressed where it stands on the page, if it lies on top there. */
  const press = async (sel, at) => {
    const q = await T((sel) => { const e = [...document.querySelectorAll(sel)].find((b) => !b.disabled && b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden'); if (!e) return null; if (e.closest('.tale,.has,.tb-panel')) e.scrollIntoView({ block: 'nearest' }); const b = e.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + Math.min(b.height / 2, e.matches('.stop') ? 20 : 999), top = document.elementFromPoint(x, y); return { x, y, free: e.contains(top), under: top?.outerHTML.slice(0, 120) } }, sel)
    if (!q || !q.free) await shot('cannot be pressed'); must(q, `${at}: nothing there can be pressed for ${sel}`); must(q.free, `${at}: ${sel} cannot be pressed at ${Math.round(q.x)}, ${Math.round(q.y)}, it lies under ${q.under}`)
    if (phone) await page.touchscreen.tap(q.x, q.y); else await page.mouse.click(q.x, q.y)
  }
  const until = async (f, a, why, ms = 30000) => { for (const end = Date.now() + ms; ;) { if (await T(f, a)) return; if (Date.now() > end) { await shot('stood still'); throw new Error(`${why}: the page stands still, ${JSON.stringify(await T(() => ({ road: document.querySelector('.road')?.className, hidden: document.querySelector('.road')?.hidden, panel: !document.querySelector('.tb-panel').hidden, busy: window.table.busy, place: window.table.road.state.place, at: window.table.road.state.at })))}`) } await page.waitForTimeout(60) } }
  const stopped = () => { const r = document.querySelector('.road'); return !r.hidden && !r.matches('.sailing,.coming,.unseen') }

  /** The stop is answered as the sailor would, button by button, and she goes on. */
  async function stop(s) {
    const { kind } = R.see(s).stop, at = `${where(s)}, ${kind}`, keys = sails.keys(s); say(`${at}: ${keys.join(' ')}`); let now = s
    await page.waitForTimeout(50); await until(stopped, null, at); if (!done[kind]) { done[kind] = true; await shot(`act ${s.act + 1} ${kind}`) }
    for (const key of keys) {
      if (phone && key !== 'sail') { const side = /^(next|after)/.test(key) ? 'chart' : 'stop'; if (!(await T((side) => document.querySelector('.road').matches(`.see-${side}`), side))) await press(`.rd-top [data-road="side:${side}"]`, at) }
      await press(`.road [data-road="${key}"]`, `${at}, for ${key}`); now = R.step(now, key).state; const is = key === 'sail' ? null : JSON.stringify(now.want)
      if (is) await until((is) => JSON.stringify(window.table.road.state.want) === is, is, `${at}, after ${key}`)
    }
    await page.waitForTimeout(150); if (await T(() => document.querySelector('.road').matches('.sailing'))) await (phone ? page.touchscreen.tap(400, 190) : page.mouse.click(800, 400)) // a press shows the end of the way
    await until(() => !document.querySelector('.road').matches('.sailing'), null, `${at}, she sails`); must(JSON.stringify(await saved()) === JSON.stringify(now), `${at}: she has not come where the button said`); fine(at)
  }
  /** One order is given, the page is read again, and Undo takes it back all the same. */
  async function undone(f, key) {
    const before = JSON.stringify(f); await T((k) => void window.table.press(k), key); await page.waitForTimeout(300); const after = await saved(); must(JSON.stringify(after.fight) !== before, `${key} was not taken`)
    await again(); await rest(); must(JSON.stringify(await mine()) === JSON.stringify(after), 'the fight did not open where it stood'); await shot('before Undo'); await press('[data-do=undo]', `${where(after)}, Undo after the page was read again`); await page.waitForTimeout(400)
    must(JSON.stringify((await mine()).fight) === before, 'Undo after the page was read again did not take the order back'); must(await T(() => document.querySelector('[data-do=undo]').disabled), 'more could be taken back than was ordered'); await agree('after Undo'); say(`${where(after)}: ${key} was given, the page read again, and Undo took it back`)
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
    await rest(); const q = await saved(), last = q.log.at(-1), how = q.end === 'lost' ? 'lost' : last.away ? 'got away' : 'won'; done.match += +!!s.fight.captain
    say(`${where(s)}, ${name}: ${how} in ${turns} turns, ${how === 'lost' ? 0 : last.left} of ${s.of} hull left, ${((Date.now() - t0) / turns / 1000).toFixed(1)} s a turn`); return q
  }
  /** The run's last page: the last match is looked back over, and then the page stands there again. */
  async function last() {
    const ends = () => !document.querySelector('.tb-panel').hidden && !!document.querySelector('.tb-panel [data-road=new]'); await until(ends, null, 'the last page'); await page.waitForTimeout(300); await shot('last page'); const is = JSON.stringify(await saved()), text = await T(() => document.querySelector('.tb-panel').innerText); must(!/undefined|NaN|\[object/.test(text), `the last page says ${text}`)
    await press('.tb-panel [data-do=review]', 'the last page, Look back'); await until(() => !!document.querySelector('.tb-guide.back'), null, 'the look back'); await page.waitForTimeout(500); await shot('look back')
    await press('.back [data-go=play]', 'the look back, Play'); await page.waitForTimeout(300); await T(() => void window.table.skip()); await rest(); await press('.back [data-go=out]', 'the look back, Done'); await until(ends, null, 'the last page after the look back')
    must(JSON.stringify(await saved()) === is && await T(() => !document.querySelector('.back')), 'the look back has changed the run'); await shot('last page again'); done.back = true; say('the last page, the look back opened, one turn played, closed, and the last page again')
  }

  const first = dealt(seed, act, from); await again(first); say(`put in at ${where(first)}: ${first.hull} of ${first.of} hull, ${first.deck.length} cards, ${first.parts.join(', ') || 'no parts'}, ${first.steel} steel`); let sunk = null
  for (let s = await saved(); s.act === act && !s.end && (s.at < to || s.place === 'fight');) {
    if (s.place === 'stop') { await stop(s); s = await saved(); continue }
    if (s.fight.captain) sunk = s; const q = await fights(s); if (q.end !== 'lost') { if (!q.end) await until(stopped, null, `${where(s)}, after the fight`, 15000); await agree('after a fight'); s = q; continue }
    lost.push(`${where(s)}, ${R.lineup(s.fighting).name}`); if (!done.back && s.fight.captain) await last() // she goes on as if she had won it, with half her hull
    s = easy.stands(s, { ...s.fight, lights: Math.ceil(s.of / 2), over: 'won' }, true); await again(s)
  }
  const s = await saved(); if (s.end === 'won') await last(); else if (!done.back && sunk) { await again({ ...sunk, hull: 1, fight: { ...sunk.fight, lights: 1 } }); await rest(); for (let i = 0; i < 40 && (await saved()).place === 'fight' && !(await saved()).end; i++) { await press('[data-do=end]', 'End turn'); await page.waitForTimeout(80); await T(() => void window.table.skip()); await rest() } if ((await saved()).end) await last() }
  const over = s.act > act || s.end === 'won'; fine('at the end')
  console.log(`${over ? `act ${act + 1} done` : `act ${act + 1}, stop ${from} to ${s.at}: done`}, ${phone ? 'by touch' : 'on the desk'}, ${Math.round((Date.now() - began) / 1000)} s, ${done.match} matches${lost.length ? `, lost and taken as won: ${lost.join('; ')}` : ', none lost'}; Undo after a reload ${done.undo ? 'held' : 'NOT TRIED'}, the look back ${done.back ? 'opened and closed' : 'NOT TRIED'}`)
}
