// finger.mjs PORT [SIZE] GAME...   With a real finger in a real browser: what is pulled out from under an open description, and what has to roll. A page test hears the events it makes itself:
//   with those a card came along that on a phone hung in the air after the finger had let go, for the browser had taken the finger for scrolling (29 December 2026).
// A thing is held until it is read and let go; where its box lies over a card of the hand that can be played, a finger goes down on the box: on its words, held until that card is read;
// on its picture, held and at once. Pulled onto the table the card has to come along and every move of the finger to be heard; let go over the hand it goes back and nothing is played;
// let go over a place it is played there, or asks its next question. Then the words of a long box, the list "What happened" and a choice of many cards are rolled by a finger.
// A line for each, "ok" or "WRONG" or that this table has none; exit 1 if one is WRONG. SEED=7: the first of five. CHOICE=MATCH: a match in which such a choice stands open. SIZE: side (default) or phone.
import { open } from './browse.mjs'

const [, , port, ...rest] = process.argv, size = /^(side|phone)$/.test(rest[0]) ? rest.shift() : 'side', base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const api = async (to, body) => (await fetch(`${base}/api/table${to}`, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json()
let wrong = 0
const say = (game, what, how, more = '') => { if (how === 'WRONG') wrong += 1; console.log(`${how.padEnd(6)} ${game} ${size}: ${what}${more ? `  (${more})` : ''}`) }

const PICKS = /^(pick|choose|keep|swap|mark|take|find|search)/
/** A match some moves on where `there` is so, from one seed or another; the last one if it never is. */
async function until(game, there, most = 60) {
  let page
  for (let seed = Number(process.env.SEED ?? 7), last = seed + 5; seed < last; seed++) {
    page = await api('', { game, level: 'regular', seed })
    const { id } = page
    for (let n = 0; n < most; n++) {
      page = await api(`/${id}`)
      const can = (page.moves ?? []).filter((m) => !m.why_not), hand = new Set(page.steps.at(-1)?.board.you?.hand ?? []), plays = can.filter((m) => m.source && hand.has(m.source) && !PICKS.test(m.kind))
      if (page.over) break
      if (!can.length) { await wait(150); continue }
      const is = there({ page, can, n, plays: new Set(plays.map((m) => m.source)) })
      if (is) return { id, plays: new Set(plays.map((m) => m.source)), found: true }
      await api(`/${id}/move`, { move: (can.find((m) => /^(keep|done)/.test(m.kind)) ?? (n % 4 ? plays[n % (plays.length || 1)] : null) ?? can.at(-1)).id, at: page.steps.at(-1)?.n ?? 0 })
    }
  }
  return { id: page.id, plays: new Set() }
}
/** Something of the hand can be played: two cards at least, for the one may be the one that is read. */
const begun = (game) => until(game, ({ n, plays }) => n > 3 && plays.size > 1)
/** Many cards lie there to choose from: out of a deck, or a pile. */
const asked = (game) => (process.env.CHOICE ? { id: process.env.CHOICE, plays: new Set(), found: true } : until(game, ({ can }) => new Set(can.filter((m) => m.source === null || PICKS.test(m.kind)).flatMap((m) => m.targets)).size > 6, 90))
async function sit(game, id) {
  const it = await open({ size }), { page } = it, cdp = await page.context().newCDPSession(page), sent = []
  page.on('request', (r) => r.method() === 'POST' && r.url().endsWith('/move') && sent.push(JSON.parse(r.postData()).move))
  await page.goto(`${base}/draft`)
  await page.evaluate((g) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])); localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ [g]: null })) }, game)
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(4500)
  await page.evaluate(() => { window.heard = { moves: 0, taken: 0 }; addEventListener('pointermove', () => { window.heard.moves += 1 }, true); addEventListener('pointercancel', (e) => { if (e.isTrusted) window.heard.taken += 1 }, true) })
  const at = { x: 0, y: 0 }, touch = (type, x = at.x, y = at.y) => { Object.assign(at, { x, y }); return cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }) }
  const go = async (x, y, steps = 8) => { const from = { ...at }; for (let i = 1; i <= steps; i++) { await touch('touchMove', from.x + (x - from.x) * i / steps, from.y + (y - from.y) * i / steps); await wait(24) } }
  const calm = async () => { for (let i = 0; i < 3; i++) { await page.keyboard.press('Escape'); await wait(150) } await wait(250) }
  return { ...it, sent, touch, go, calm }
}
const heldNow = (page) => page.evaluate(() => ({ card: document.querySelector('[data-thing][data-held]')?.dataset.thing ?? null, how: document.querySelector('[data-thing][data-held]')?.dataset.held ?? null, read: document.querySelector('.t-read')?.dataset.of ?? null, ...window.heard }))

/** Opens the description of one thing after another until one lies over such a card with that part of it. */
async function covers({ page, touch, calm }, part, plays) {
  const things = await page.evaluate(() => [...document.querySelectorAll('.t-board [data-thing]')].flatMap((e) => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = Math.min(innerHeight - 8, r.top + r.height / 2); return r.width && r.top > 30 && document.elementFromPoint(x, y)?.closest('[data-thing]') === e ? [[x, y]] : [] }).sort((a, b) => b[1] - a[1]).slice(0, 22))
  for (const [x, y] of things) {
    await touch('touchStart', x, y); await wait(700); await touch('touchEnd'); await wait(450)
    const at = await page.evaluate(([part, plays]) => {
      const r = document.querySelector(part)?.getBoundingClientRect()
      for (let y = Math.min(innerHeight, r?.bottom ?? 0) - 12; y > (r?.top ?? 1e9) + 8; y -= 7) for (let x = r.left + 12; x < r.right - 12; x += 7) {
        const all = document.elementsFromPoint(x, y), under = all.find((e) => !e.closest('.t-read, .t-read-shade')), id = under?.closest('[data-thing]')?.dataset.thing
        if (all[0]?.closest(part) && !all[0].closest('button, a') && id && under.closest('[data-hand]') && plays.includes(id) && !under.closest('[data-read]')) return { x, y, card: id, rolls: !!document.querySelector('.t-read[data-rolls]') }
      }
      return null
    }, [part, [...plays]])
    if (at) return at
    await calm()
  }
  return null
}

async function pulls(game, name, part, rests) {
  const { id, plays } = await begun(game)
  if (!plays.size) return say(game, name, 'none', 'nothing to play with this seed')
  const seat = await sit(game, id), { page, touch, go, calm, sent, close } = seat, { width, height } = page.viewportSize()
  try {
    for (const over of ['nothing', 'a place']) {
      const at = await covers(seat, part, plays)
      if (!at) return say(game, `${name}, let go over ${over}`, 'none', 'no description lies over a card one can play')
      if (at.rolls && part === '.t-read-words') return say(game, `${name}, let go over ${over}`, 'none', 'the words there roll, and a finger rolls them')
      await page.evaluate(() => { window.heard.moves = window.heard.taken = 0 })
      await touch('touchStart', at.x, at.y); if (rests) await wait(rests)
      await go(width / 2, height * 0.42); await wait(120)
      const up = await heldNow(page), comes = up.card === at.card && up.moves >= 6 && !up.taken
      if (!comes) { await touch('touchEnd'); return say(game, `${name}: ${at.card} does not come along`, 'WRONG', JSON.stringify(up)) }
      const spot = over === 'nothing' ? [at.x, height - 6] : await page.evaluate(() => { const lit = [...document.querySelectorAll('.t-board [data-can=spot], .t-board .t-place[data-asks]')].filter((e) => !e.closest('[data-hand]')).map((e) => e.getBoundingClientRect()).filter((r) => r.width > 8)[0]; return lit ? [lit.left + lit.width / 2, lit.top + lit.height / 2] : null }) ?? [width / 2, height * 0.42]
      const had = sent.length
      await go(...spot); await wait(150); await touch('touchEnd'); await wait(900)
      const then = await heldNow(page), made = sent.slice(had)
      if (over === 'nothing') say(game, `${name}, let go over the hand: goes back, nothing is played`, made.length || then.how ? 'WRONG' : 'ok', made.length || then.how ? JSON.stringify({ then, made }) : '')
      else if (made.length || then.how) say(game, `${name}, let go over a place: ${made.length ? `plays ${made[0]}` : 'asks what comes next'}`, then.how === 'drag' ? 'WRONG' : 'ok', then.how === 'drag' ? JSON.stringify(then) : '')
      else { // it went back: does it from there too when nothing was open?
        await calm()
        const own = await page.evaluate((id) => { const e = document.querySelector(`[data-hand] [data-thing="${CSS.escape(id)}"]`), r = e?.getBoundingClientRect(); if (!r) return null; for (let y = r.top + 6; y < Math.min(innerHeight, r.bottom) - 4; y += 6) for (let x = r.left + 5; x < r.right - 4; x += 5) if (document.elementFromPoint(x, y)?.closest('[data-thing]') === e) return [x, y]; return null }, at.card)
        if (!own) say(game, `${name}, let go over a place: goes back`, 'WRONG', 'and without a description it could not be tried')
        else {
          await touch('touchStart', ...own); await go(width / 2, height * 0.42); await go(...spot); await wait(150); await touch('touchEnd'); await wait(900)
          const plain = sent.slice(had).length > 0 || !!(await heldNow(page)).how
          say(game, `${name}, let go over a place: goes back${plain ? '' : ', as it does when nothing was open'}`, plain ? 'WRONG' : 'ok', plain ? `pulled out of the hand it plays there: ${sent.at(-1)}` : '')
        }
      }
      await calm()
    }
  } finally { await close() }
}

async function rolls(game, there, only) {
  const { id, found } = await there(game)
  if (only && !found) return say(game, 'a choice of many cards', 'none', 'none came up in five matches')
  const seat = await sit(game, id), { page, touch, go, calm, close } = seat
  /** Rolls it by a finger, whichever way it goes, and says how far (px). */
  const byFinger = async (ask) => {
    const it = await page.evaluate((ask) => {
      for (const e of document.querySelectorAll(ask)) { const r = e.getBoundingClientRect(), tall = e.scrollHeight - e.clientHeight, wide = e.scrollWidth - e.clientWidth, s = getComputedStyle(e); if (r.width > 40 && r.height > 30 && ((tall > 8 && /auto|scroll/.test(s.overflowY)) || (wide > 8 && /auto|scroll/.test(s.overflowX)))) { e.dataset.rolled = ''; e.scrollTop = e.scrollLeft = 0; return { x: r.left + r.width / 2, y: r.top + r.height / 2, down: tall > 8, by: Math.min(90, (tall > 8 ? r.height : r.width) * 0.4), name: String(e.className).split(' ')[0] } } }
      return null
    }, ask)
    if (!it) return null
    const [dx, dy] = it.down ? [0, it.by] : [it.by, 0]
    await touch('touchStart', it.x + dx / 2, it.y + dy / 2); await wait(40); await go(it.x - dx / 2, it.y - dy / 2, 10); await touch('touchEnd'); await wait(500)
    return { ...it, px: await page.evaluate(() => { const e = document.querySelector('[data-rolled]'); const n = Math.round(Math.max(e.scrollTop, e.scrollLeft)); delete e.dataset.rolled; return n }) }
  }
  const told = (what, it, none) => say(game, what, !it ? 'none' : it.px > 4 ? 'ok' : 'WRONG', it ? `${it.name}, ${it.px} px` : none)
  try {
    if (only) return told('a choice of many cards', await byFinger('.t-play *, .t-overlay *'), 'all of them fit on the page')
    // Large letters, as a page is set by who needs them: then the words of most cards are too long for a phone held sideways.
    await page.addStyleTag({ content: '.t-read .t-read-words, .t-read .t-read-words * { font-size: 25px !important; line-height: 1.35 !important; }' })
    let words = null
    for (const [x, y] of await page.evaluate(() => [...document.querySelectorAll('.t-board [data-thing]')].map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.top > 30).map((r) => [r.left + r.width / 2, Math.min(innerHeight - 8, r.top + r.height / 2)]).slice(-9))) {
      await touch('touchStart', x, y); await wait(700); await touch('touchEnd'); await wait(450)
      words = await byFinger('.t-read[data-rolls] .t-read-words'); if (words) break
      await calm()
    }
    told('the words of a long description', words, 'no box had words that roll')
    await calm(); await page.locator('.t-strip [data-opens=log]').tap(); await wait(700)
    told('the list "What happened"', await byFinger('.t-log .t-sheet-body, .t-log *'), 'the list is short')
  } finally { await close() }
}

for (const game of rest) {
  for (const [name, part, rests] of [['a card read through the words of a box, then pulled', '.t-read-words', 700], ['a card read through a picture, then pulled', '.t-read-face', 700], ['a card pulled at once through a picture', '.t-read-face', 0]])
    await pulls(game, name, part, rests).catch((e) => say(game, name, 'WRONG', String(e).split('\n')[0].slice(0, 160)))
  for (const only of [false, true]) await rolls(game, only ? asked : begun, only).catch((e) => say(game, 'rolling', 'WRONG', String(e).split('\n')[0].slice(0, 160)))
}
process.exit(wrong ? 1 : 0)
