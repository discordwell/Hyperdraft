// Plays a whole match through a game's page with a real pointer (a mouse at a desk, a finger on a phone), and says what a person would trip over.
//   node scripts/table/lead/play.mjs GAME [desk|phone|side] [PORT=8400] [MOVES=60] [SEED=7] [DECK] [FOE'S DECK]
// It touches only what stands on the board. `wrong` in the last lines: errors in the page, what sticks out of the window, moves that could only be made in the
// frame's own panel or not at all, a card that was played by pressing it without pulling it, one that cannot be seen while it is pulled, a wiki that is empty. `preview_ms`: how long one waits to see what
// a move would do. Pictures: ./shots/play-GAME-SIZE-*.png. Exit 1 when something was wrong; look at the picture first, a slow machine makes faults of its own.
//   LEVEL=hard     against Hard
//   WORDS=1        also what stands on the table in four words and more while nobody points (none should: FRAME.md, "No sentence stands on the table")
//   FILM=1         a film at a person's pace with every sound in it, ./shots/film-GAME-SIZE; `sheet.py` lays it out
//   RUN=ID         with MATCH: the draft it is a match of (scripts/cube/lay.py ends:W prints both)
//   MATCH=ID       goes on in this match of the server's (near_end.py lays one down shortly before its end) and leaves the door and the wiki out
//   DOOR=1         with FILM=1: the film begins at the door, with the press on Regular or Hard, and goes on after the last page with the press on Again
//   TURNS=1        ends its turn as soon as it can: a film of nothing but the change of turns
//   WHY=1          what was sent and pressed where something was wrong
// How a move is touched is the frame's rule (docs/cards/FRAME.md, "Moves become touch by their fields"); a game that draws a way of its own has its line below.
import { open } from './browse.mjs'
import { film, listenIn } from './film.mjs'
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'

const [, , game, size = 'desk', port = '8400', count = '60', seed = '7', deck, foe] = process.argv
const base = /^\d+$/.test(port) ? `http://127.0.0.1:${port}` : port, FILM = Boolean(process.env.FILM), WHY = Boolean(process.env.WHY)
const { page, touch, shot, problems, close } = await open({ size })
/** (Not Clankers: its own crane carries what is pulled, and the frame's copy is hidden there.) A card hangs on the pointer and is drawn by nobody: for twenty minutes on 29 December 2026 it was so in all twelve games, and every match by program was green. */
const unseen = () => page.evaluate(() => {
  const card = document.querySelector('.t-held:not([hidden]) .t-held-card'), id = card?.closest('.t-held').dataset.card
  const shows = (el) => { let much = 1; for (let e = el; e; e = e.parentElement) { const is = getComputedStyle(e); much *= is.visibility === 'hidden' || is.display === 'none' ? 0 : Number(is.opacity) } return el === card || el.getBoundingClientRect().width ? much : 0 }
  if (!card || shows(card) >= .5) return false
  // A board that draws it where it would stand, or lets the thing itself go with the pointer (Yu-Gi-Oh!'s stones), shows it there and not twice; in Depths it is the boat already, in Finance the balloon on the pump's hose, in Minecraft the figure itself, which the land draws.
  const own = id ? [...document.querySelectorAll(`.t-board [data-thing="${CSS.escape(id)}"]:is([data-ghost], :has([data-held], [data-goes]))`)] : []
  return !document.querySelector('.t-board .dp-ghost, .t-board .fi-till:is([data-pouring], [data-poured]), .t-board .mc[data-carry]') && !own.some((e) => shows(e) >= .5)
}).catch(() => false)
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), looks = [], sent = [], said = new Map(), stands = new Map()
const tell = (what) => said.set(what, (said.get(what) ?? 0) + 1)
const tellAll = async (from = '') => { for (const p of await problems()) if (!from || !p.startsWith('off the side')) tell(from + p) }
if (FILM) await listenIn(page)

// ---------------------------------------------------------------- the door and the wiki
if (!process.env.MATCH && !process.env.DOOR) {
await page.goto(`${base}/draft/${game}`)
await page.waitForSelector('.t-start, .t-door-ready', { timeout: 30000 }); await wait(500)
await shot(`play-${game}-${size}-door`); await tellAll('door: ') // its decks scroll sideways on a phone
const letters = () => page.evaluate(() => document.body.innerText.length).catch(() => 0)
await page.goto(`${base}/draft/${game}/wiki`)
for (let i = 0; i < 40 && (await letters()) < 300; i++) await wait(500)
await wait(2500) // the small door is drawn into it later, and may take the page with it
if ((await letters()) < 300) tell('the wiki is an empty page')
await shot(`play-${game}-${size}-wiki`); await tellAll('wiki: ')
}

// ---------------------------------------------------------------- the match, as somebody who has played before
let reel = null
const byDoor = async () => {
  await page.goto(`${base}/draft/${game}`)
  await page.evaluate((game) => {
    localStorage.setItem('hyperdraft:table:intro', JSON.stringify([game])); localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ [game]: null }))
    localStorage.setItem('hyperdraft:table:seasoned', '["mtg","draft"]')
  }, game)
  reel = await film(page, `./shots/film-${game}-${size}`)
  reel.mark('the door opens'); await page.reload(); await page.waitForSelector('.t-start', { timeout: 30000 }); await wait(4500)
  const level = page.locator('.t-start').nth(process.env.LEVEL === 'hard' ? 1 : 0), box = await level.boundingBox()
  if (!touch) { reel.mark('the pointer goes to the button'); await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 12 }); await wait(500) }
  reel.mark('the press that begins the match'); await (touch ? level.tap() : level.click())
  await page.waitForURL(/\/play\/\w+/, { timeout: 30000 }); await page.waitForSelector('.t-play', { timeout: 20000 })
  return page.url().match(/\/play\/(\w+)/)[1]
}
const dealt = () => page.evaluate(async ({ film, ...asked }) => {
  localStorage.setItem('hyperdraft:table:intro', JSON.stringify([asked.game]))
  localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ [asked.game]: null }))
  localStorage.setItem('hyperdraft:table:seasoned', '["mtg","draft"]')
  if (!film) localStorage.setItem('hyperdraft:table:pace', '"fast"')
  return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(asked) })).json()).id
}, { film: FILM, game, level: process.env.LEVEL ?? 'regular', seed: Number(seed), ...(deck ? { deck } : {}), ...(foe ? { foe_deck: foe } : {}) })
if (process.env.MATCH) await page.goto(`${base}/draft/${game}`)
const id = FILM && process.env.DOOR ? await byDoor() : process.env.MATCH ?? await dealt()
if (process.env.MATCH) await page.evaluate((game) => { // seasoned, as `dealt` has it
  localStorage.setItem('hyperdraft:table:intro', JSON.stringify([game])); localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ [game]: null }))
  localStorage.setItem('hyperdraft:table:seasoned', '["mtg","draft"]')
}, game)
if (process.env.RUN) { await page.goto(`${base}/draft/${game}/run/${process.env.RUN}`); await wait(2500) } // the match is one of a run, whose page has been seen before it: the browser knows how the run stands
page.on('requestfinished', (r) => { if (r.url().endsWith('/preview')) looks.push(r.timing().responseEnd) })
page.on('request', (r) => { if (/\/move$/.test(r.url())) sent.push(r.postData()) })
if (!reel) {
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 20000 })
  if (FILM) reel = await film(page, `./shots/film-${game}-${size}`)
}

const now = () => page.evaluate(async (i) => {
  const p = await (await fetch(`/api/table/${i}?since=999999`)).json()
  const finds = Object.entries(p.board?.cards ?? {}).filter(([, c]) => c?.ability_finds).map(([card]) => card)
  return { last: p.last, turn: p.turn, ask: p.ask, over: p.over, finds, moves: p.moves.filter((m) => !m.why_not) }
}, id)
const shown = () => page.evaluate(() => !document.querySelector('.t-play')?.hasAttribute('data-watching'))
/** The position once it is my turn and the page has shown everything (asked twice: the page can be a step behind the server). */
const mine = async () => {
  for (let i = 0; i < 400; i++) {
    const s = await now()
    if (s.over) return s
    if (s.turn === 'you' && await shown()) { await wait(260); if (await shown()) return s }
    await wait(150)
  }
  return null
}
const unmoved = async (s) => (await now()).last === s.last

// ---------------------------------------------------------------- where a thing is touched
const quoted = (s) => String(s).replace(/["\\]/g, '\\$&')
/** Where a person would touch a thing: its middle, or else a part of it that nothing else covers. */
const spotOf = (thing) => page.evaluate((id) => {
  const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === id), r = e?.getBoundingClientRect()
  if (!r?.width) return null
  const parts = [[.5, .5], [.3, .5], [.7, .5], [.15, .4], [.5, .15], [.15, .7], [.85, .5], [.1, .2], [.5, .85], [.3, .92], [.12, .92], [.7, .92]]
  const spots = parts.map(([a, b]) => ({ x: r.left + r.width * a, y: r.top + r.height * b }))
  const free = spots.find((s) => document.elementFromPoint(s.x, s.y)?.closest('[data-thing], [data-own-touch]') === e) // a button on it that takes its own touch is not the card
  if (free) return free
  const top = document.elementFromPoint(spots[0].x, spots[0].y) // wholly under what is no card: nobody can touch it there
  return top && !e.contains(top) && !top.contains(e) && !top.closest('[data-thing], [data-own-touch]') ? null : spots[0]
}, thing)
/** The same once it stands still. */
const thing = async (t) => {
  let was = null
  for (let i = 0; i < 12; i++) {
    const is = await spotOf(t)
    if (!is && i > 8) return null
    if (is && was && Math.hypot(is.x - was.x, is.y - was.y) < 1) return is
    was = is; await wait(170)
  }
  return was
}
/** A place by its name: the first bare spot of it, or the gap in a row that its number means ("mine3"). */
const place = (name) => page.evaluate((name) => {
  const e = [...document.querySelectorAll('.t-board [data-place]')].find((x) => x.dataset.place === name)
  let r = e?.getBoundingClientRect(); if (e && !r.width) r = e.querySelector('[data-thing]')?.getBoundingClientRect() ?? r
  if (r?.width) {
    const at = (u, v) => ({ x: r.left + r.width * u, y: r.top + r.height * v })
    const bare = ({ x, y }) => { const h = document.elementFromPoint(x, y); return h && h.closest('[data-place]') === e && !h.closest('[data-thing], button') }
    const spots = [at(.5, .5), ...[.5, .8, .65, .35, .2, .92].flatMap((v) => [.5, .75, .6, .9, .25, .4, .1].map((u) => at(u, v)))]
    return spots.find(bare) ?? spots[0]
  }
  const m = /^(.*?)(\d+)$/.exec(name), row = m && [...document.querySelectorAll('.t-board [data-row]')].find((x) => x.dataset.row === m[1])
  if (!row) return null
  const box = row.getBoundingClientRect(), y = box.top + box.height / 2, n = Number(m[2])
  const cards = [...row.querySelectorAll('[data-thing]:not([data-ghost])')].map((c) => c.getBoundingClientRect())
  if (!cards.length) return { x: box.left + box.width / 2, y }
  return n >= cards.length ? { x: Math.min(box.right - 2, cards.at(-1).right + 8), y } : { x: Math.max(box.left + 2, cards[n].left - 6), y }
}, name)
// Kindling: what a card does to one of your own is done at the seal that hangs over it while the card is up; on the creature itself every card is food.
/** Clankers lets a drone down on any free spot of one's own floor, and the rules name no place for it. */
const ownFloor = () => page.evaluate(() => { const r = document.querySelector('.clk-floor').getBoundingClientRect(); for (let v = .9; v > .4; v -= .05) for (let u = .96; u > .55; u -= .04) { const x = r.x + r.width * u, y = r.y + r.height * v, on = document.elementFromPoint(x, y); if (on?.closest('[data-place]')?.dataset.place === 'floor' && !on.closest('[data-thing], button')) return { x, y } } return null })
const goals = async (m) => [...(game === 'clankers' && m.kind === 'down' ? [await ownFloor()] : []), ...(m.placement !== null && m.kind !== 'mana' ? [await place(m.placement)] : []), ...await Promise.all(m.targets.map(async (t) => (game === 'kindling' && await place(`on_${t}`)) || thing(t)))]
/** An empty spot of the table, near its middle and well beside a card that is up. */
const free = () => page.evaluate(() => {
  const b = document.querySelector('.t-board').getBoundingClientRect(), up = document.querySelector('.t-hand-card[data-held]')?.getBoundingClientRect()
  const spots = [.52, .44, .6, .36, .66, .28, .74, .8, .2, .14, .86].flatMap((h) => [.5, .3, .7, .12, .88, .04, .96].map((w) => ({ x: b.left + b.width * w, y: b.top + b.height * h })))
  const no = '[data-thing], [data-say], [data-own-touch], .mx-buried, .mx-known, .t-pile, [role=button], button, a'
  const bare = (s, not) => (!up || s.y < up.top - 8 || s.x < up.left - 70 || s.x > up.right + 70) && !document.elementFromPoint(s.x, s.y)?.closest(not)
  return spots.find((s) => bare(s, `${no}, [data-place][data-can="spot"]`)) ?? spots.find((s) => bare(s, no)) ?? spots[0]
})
/** Brings a card of a hand that is longer than the window into sight, as a person would. */
const slideTo = async (thing) => {
  const where = (hand) => page.evaluate(([id, sel]) => {
    const e = [...document.querySelectorAll(sel)].find((x) => x.dataset.thing === id), r = e?.getBoundingClientRect()
    return r?.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: innerWidth } : null
  }, [thing, `.t-board ${hand ? '.t-hand-card' : ''}[data-thing]:not([data-ghost])`])
  const p = await where(false)
  if (p && (p.x < 0 || p.x > p.w)) await page.evaluate((id) => [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === id)?.scrollIntoView({ inline: 'center', block: 'nearest' }), thing)
  for (let i = 0; touch && i < 4; i++) { // one without a scroll bar of its own (Minecraft) is swiped
    const c = await where(true); if (!c || (c.x > 24 && c.x < c.w - 24)) break
    slideTo.line ??= await page.context().newCDPSession(page)
    const left = c.x < 24
    await slideTo.line.send('Input.synthesizeScrollGesture', { x: Math.round(c.w * (left ? .35 : .65)), y: Math.round(c.y), xDistance: left ? 110 : -110, yDistance: 0, gestureSourceType: 'touch', speed: 700 })
    await wait(500)
  }
}

// ---------------------------------------------------------------- the pointer
const tap = (p) => (touch ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y))
const tapOn = async (l) => { const r = await l.boundingBox().catch(() => null); if (r) await tap({ x: r.x + r.width / 2, y: r.y + r.height / 2 }); return Boolean(r) }
/** Twice at most: the first touch of a finger shows, the second does. */
const twice = async (l, s, ms = 200) => { await tapOn(l); await wait(ms); if (await unmoved(s)) await tapOn(l) }
const seen = (l) => l.filter({ visible: true })
/** Puts back what is up. A real key on a phone would light the focus ring, and that opens a card too. */
const putBack = () => (touch
  ? page.evaluate(() => (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true })))
  : page.keyboard.press('Escape'))

// ---------------------------------------------------------------- a click never spends a card
let pressed = 0
/** Presses each thing twice where it stands and puts it back: that must never make a move. True: the position is another one now. */
const press = async (things, s) => {
  for (const t of things) {
    const p = await thing(t), before = sent.length; if (!p) continue
    const own = s.moves.filter((m) => m.source === t), asked = own.some((m) => /^(pick|choose|open|promote|drop)$/.test(m.kind)) // what is asked for is given by a second press
    const bar = await page.evaluate((p) => Boolean(document.elementFromPoint(p.x, p.y)?.closest('.pk-ability, .pk-power')), p) // Pokémon: the bar of an Ability is a button of its own
    const first = Date.now(); await tap(p); pressed++; await wait(90) // from before it: on a crowded machine the page heard the first touch a third of a second before `tap` came back, and the second as a second act (2026-12-29)
    const again = (await spotOf(t)) ?? p, gap = Date.now() - first, one = sent.length
    if (own.length && !asked) { await tap(again); pressed++; await wait(90) }
    if (sent.length === before) {
      if (!(await unmoved(s))) return true // a move made earlier came through only now
      await putBack(); if (touch) await page.evaluate(() => document.activeElement?.blur())
      continue
    }
    const meant = (one === before && gap > 300) // a second touch that late gives an answer that stands raised
      || (!touch && ((s.ask && !/^(main|run|opening)/.test(s.ask)) // a question is answered by one press of the mouse
        || (own.length === 1 && own[0].kind === 'power') // a power that asks for nothing, too
        || ((bar || (gap > 350 && s.finds.includes(t))) && /"move":"ability/.test(sent[before])))) // and an Ability that only looks for a card
    if (meant) return true
    if (WHY) console.log('sent', sent.slice(before).join(' '), 'by pressing', t, JSON.stringify([p, again]), own.map((m) => m.label).join(' | '))
    const name = await page.evaluate((i) => document.querySelector(`[data-thing="${CSS.escape(i)}"]`)?.getAttribute('aria-label') ?? i, t)
    tell(`a press alone played ${name} (${one > before ? 'the first press' : `the second, ${gap} ms after`})`)
    return true
  }
  return false
}

// ---------------------------------------------------------------- the words that stand on the table
const words = async () => {
  const found = await page.evaluate(() => {
    const out = [], inline = (e) => ['inline', 'contents'].includes(getComputedStyle(e).display), own = (n) => n.nodeType === 3 || (n.nodeType === 1 && inline(n))
    for (const e of document.querySelectorAll('.t-play *')) {
      if (inline(e) || e.closest('.t-read, .t-log, [role=dialog], [aria-hidden=true], [hidden]')) continue
      const text = [...e.childNodes].filter(own).map((c) => c.textContent).join('').replace(/\s+/g, ' ').trim(), r = e.getBoundingClientRect()
      if (text.split(' ').filter((w) => /[a-z]{2}/i.test(w)).length < 4 || !r.width || r.right < 4 || r.bottom < 4 || r.left > innerWidth - 4 || r.top > innerHeight - 4) continue
      let clear = 1; for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x); clear *= c.visibility === 'hidden' ? 0 : Number(c.opacity) }
      if (clear > .15) out.push(`${e.closest('[data-thing]') ? 'card' : e.closest('button') ? 'button' : 'table'}: ${text.slice(0, 110)}`)
    }
    return out
  }).catch(() => [])
  for (const w of found) stands.set(w, (stands.get(w) ?? 0) + 1)
}

// ---------------------------------------------------------------- one move
const end = page.locator('.t-controls .t-end'), one = page.locator('.t-choice-one')
/** Makes the move on the board as a person would; says by what way: 'board', 'button', 'end', or 'panel' (the frame's own, for want of a place). */
/** What a game must keep readable, and the signs and buttons that come and go there: on a phone held sideways seven of twelve points of a new player were one thing lying on the
 * number of another (Pokémon, 2026-12-29). A panel, a card that is read and what flies may lie over everything. */
const NUMBERS = { pokemon: ['.t-pile-count, .pk-hp b, .pk-hp em, .pk-prizes > b, .pk-their-hand > b, .pk-hand .pk-heap, .pk-price > b, .pk-more-energy, .pk-dealt-more',
  '.pk-once > span, .pk-price, .pk-asked:not([data-big], .pk-tray), .t-controls .t-button, .pk-less, .pk-itself, .pk-piles > *'] }
const clash = async (when) => {
  if (!NUMBERS[game]) return
  const on = await page.evaluate(([numbers, signs]) => {
    const seen = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().width > 2, all = (of) => [...document.querySelectorAll(of)].filter(seen)
    const said = (e) => `${e.getAttribute('aria-label') ?? (e.textContent.trim().slice(0, 24) || '')} (.${[...e.classList].join('.') || `${e.parentElement.classList[0]} ${e.tagName.toLowerCase()}`})`, out = []
    const own = all(numbers), over = [...new Set([...all(signs), ...own])]
    for (const n of own) for (const o of over) {
      if (n === o || n.contains(o) || o.contains(n) || (n.closest('.pk-piles') && n.closest('.pk-piles') === o.closest('.pk-piles')) || (own.includes(o) && own.indexOf(o) < own.indexOf(n))) continue
      const a = n.getBoundingClientRect(), b = o.getBoundingClientRect()
      if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2.5) out.push(`${said(o)} lies on ${said(n)}`)
    }
    return out
  }, NUMBERS[game])
  for (const what of on.slice(0, 3)) { tell(`${what}, ${when}`); await shot(`play-${game}-${size}-${String(n).padStart(2, '0')}-clash`) }
}
/** Pokémon asks on the table what it needs besides: which of two attacks on the card, which Energy pays on the Pokémon, their attack on theirs, the Stadium at its sign. */
const LIT = '.pk-beads [data-can="spot"], .pk-strike[data-can="spot"], .pk-sign[data-can="spot"]'
const onTable = async (m, s) => {
  if (game !== 'pokemon' || !(await unmoved(s)) || !(await seen(page.locator(LIT)).count())) return false
  const press = async (sel, text) => { const e = seen(page.locator(sel)), one = text ? e.filter({ hasText: text }) : e; if (!(await one.count())) return false; await tapOn(one.first()); await wait(450); return true }
  if (m.kind === 'attack') await press(`.pk-strike[data-can="spot"][data-move="${quoted(m.id)}"]`)
  else if (m.kind === 'retreat') { for (const id of m.id.split('|').slice(2)) if (await unmoved(s)) await press(`.pk-beads [data-thing="${quoted(id)}"][data-can="spot"]`) }
  else if (/^Use /.test(m.label)) await press('.pk-front[data-who="foe"] .pk-strike[data-can="spot"]', m.label.slice(4))
  else if (/^Discard /.test(m.label)) await press('.pk-sign[data-can="spot"]')
  else if (/^Leave /.test(m.label)) await press('.t-controls .t-end')
  else return false
  const does = seen(page.locator('.t-controls .t-end:not([data-wants], [aria-disabled])'))
  if (await unmoved(s) && await does.count()) { await tapOn(does.first()); await wait(500) }
  return true
}
/** Kindling: a card that is food for the one it is let go on and does something to it asks which is meant, by two seals. */
const which = async (m) => {
  const seal = game === 'kindling' ? page.locator(`.kin-both:not([hidden]) [data-thing^="${m.kind === 'feed' ? 'feed' : 'play'}_"]`) : null
  if (seal && await seal.count()) { await shot(`which-${m.source}`); await tapOn(seal.first()); await wait(300) }
}
const make = async (m, s, name, fresh) => {
  const look = async (what) => { await clash(what); return fresh ? shot(`${name}-${what}`) : null }, from = m.source ? await thing(m.source) : null, to = await goals(m)
  make.ends = { from, to }
  if (from && to.includes(null)) { // some places come up only once it is lifted
    await tap(from); await wait(400); await look('ways')
    const use = seen(page.locator('.mx-use')).filter({ hasText: m.label.replace(/^[^:]*: /, '').split(' →')[0] }).first() // Magic: a creature's own ability by its button
    if (await use.count()) { await tapOn(use); await wait(500) }
    if (!(await goals(m)).includes(null)) for (const i of to.keys()) {
      const g = (await goals(m))[i]; if (!g) break
      await tap(g); await wait(420); await which(m); if (touch && await unmoved(s)) await tap(g); await wait(200)
    }
    if (await unmoved(s)) {
      const own = page.locator(`.t-choice-one[data-move="${quoted(m.id)}"]`), same = one.filter({ hasText: m.label })
      const b = await own.count() ? own.first() : await same.count() ? same.first() : one.first()
      if (await b.count()) await twice(b, s)
    }
    return 'board'
  }
  if (from) {
    const button = seen(page.locator(`.t-board [data-move="${quoted(m.id)}"]`)).first(), uses = end.filter({ hasText: /^Use / }).or(seen(page.locator('.t-controls .pk-use'))).first()
    if (m.kind === 'back under') { // marked, and then all marked ones by the button
      await tap(from); await wait(420); await look('held')
      await tapOn(page.locator('.t-controls button').filter({ hasText: 'Put back' }).first())
    } else if (touch && game === 'clankers' && m.kind === 'back') { // the big button names it
      await tap(from); await wait(420); await look('held'); await tapOn(page.locator('.t-controls .t-end').first())
    } else if (touch && !to.length && /^(pick|choose|promote|drop)$/.test(m.kind)) { // only marked; the same again takes it
      await tap(from); await wait(420); await look('held'); if (await unmoved(s)) await tap((await thing(m.source)) ?? from)
    } else if (touch) {
      await tap(from); await wait(260); await look('held')
      if (await page.locator('.t-board [data-again]').count()) { await wait(220); await tap(from) } // a use that is drawn on the thing (Nine Fires' powers): touched again
      else if (!to.length && await button.count()) { await wait(560); await tapOn(button) } // a slip that came up on it (Yu-Gi-Oh!)
      else if (!to.length && await uses.count()) await tapOn(uses) // the big button names what is taken up (Pokémon)
      else if (to.length || !(await page.locator('.t-choice').count())) for (const i of to.length ? to.keys() : [0]) {
        const g = to.length ? (await goals(m))[i] ?? to[i] : await free()
        await tap(g); await wait(to.length ? 420 : 0); if (to.length) await look('aim'); await which(m)
        if (to.length && await unmoved(s) && !(await one.count()) && !(await onTable(m, s))) await tap(g)
        await wait(150)
      }
    } else {
      await page.mouse.move(from.x, from.y); await page.mouse.down()
      let g = to[0]
      const part = (k) => page.mouse.move(from.x + (g.x - from.x) * k, from.y + (g.y - from.y) * k, { steps: 3 })
      if (g) { await part(.2); await wait(260); g = (await goals(m))[0] ?? g } // the table makes room once a card is up: the place is where it is then
      else { await page.mouse.move(from.x, from.y - 40, { steps: 3 }); await wait(120); g = await free() }
      for (let i = 1; i <= 8; i++) { await part(i / 8); await wait(14) }
      await wait(380); if (game !== 'clankers' && await unseen()) tell('the card that is pulled cannot be seen under the pointer'); await look('aim'); await page.mouse.up(); await wait(200); await which(m)
      if (await page.locator('.t-note').filter({ hasText: 'if you mean it' }).count()) { await tap(g); await wait(200) } // a spell that harms, let go on what is yours, asks first
      for (let i = 1; i < to.length; i++) { const t = (await goals(m))[i]; if (t) { await page.mouse.move(t.x, t.y); await wait(330); await tap(t); await wait(200) } }
    }
    await onTable(m, s)
    if (await page.locator('.t-choice').count() && await unmoved(s)) { await look('ways'); await twice(one.first(), s, 150) }
    return 'board'
  }
  if (!m.source && !to.length && await onTable(m, s)) return 'board'
  // Pokémon's tray where several may be taken: a press marks a card and the next one takes the mark back, and one button gives all that are marked.
  const tray = page.locator('.pk-spread[data-lays]'), marks = page.locator('.pk-spread[data-lays] [data-thing]:has(.t-chosen), .pk-beads [data-thing]:has(.t-chosen), .pk-hand [data-thing]:has(.t-chosen)') // an Energy too: pressed twice it was not chosen, and Hail Blade struck for 0 in every match by program (2026-12-29)
  if (!m.source && to.length && !to.includes(null)) {
    for (const g of to) { const before = await marks.count(); await tap(g); await wait(420); await look('aim'); if (await unmoved(s) && (await marks.count()) <= before) await tap(g); await wait(150) }
    for (let i = 0; i < 4 && await unmoved(s) && await seen(page.locator('.t-end[data-lays], .pk-spread .t-button')).filter({ hasText: /^\d+ more$/ }).count(); i++) { // two go, and this was the first
      const next = seen(page.locator(':is(.pk-hand, .pk-spread) [data-thing][data-can="spot"]:not(:has(.t-chosen))')); if (!(await next.count())) break
      await tapOn(next.first()); await wait(400)
    }
    return 'board'
  }
  const many = m.kind === 'pick' && !m.source && !to.length && await tray.count() ? /^(?:(\d+) |None$)/.exec(m.label) : null
  if (many) { // how many of cards that are all alike: all lie marked, a press takes one off or marks it again; what was pressed before this move may have taken some off
    const want = Number(many[1] ?? 0), bare = tray.locator('[data-thing]:not(:has(.t-chosen))')
    for (let i = 0; i < 12 && await marks.count() !== want; i++) { await tapOn(await marks.count() > want ? marks.last() : bare.first()); await wait(280) }
    await look('aim')
    const give = seen(page.locator('.t-controls .t-end[data-lays]'))
    await tapOn(await give.count() ? give.first() : seen(page.locator('.pk-spread-head .t-button:not(.pk-see)')).last())
    return 'board'
  }
  if (await page.locator('.t-controls .t-end:not([data-quiet])').count() && /(?<!s)end|pass|done/.test(m.kind)) {
    await page.waitForFunction(() => !document.querySelector('.t-controls[data-rests]'), null, { timeout: 3000 }).catch(() => null) // "End turn" has just taken another word's place
    const press = (o) => (touch ? end.tap(o) : end.click(o))
    await press({ timeout: 4000 }).catch(async () => {
      const covered = await page.evaluate(() => {
        const e = document.querySelector('.t-controls .t-end:not([aria-disabled]):not([disabled])'), r = e?.getBoundingClientRect()
        return Boolean(r) && !e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
      })
      if (covered) tell('something lies over the end button')
      await shot(`${name}-covered`); await press({ force: true, timeout: 4000 }).catch(() => null) // out of reach altogether: it is told below
    })
    return 'end'
  }
  const known = seen(page.locator(`[data-move="${quoted(m.id)}"], [data-own-touch][aria-label="${quoted(m.label)}"]`))
  const own = await known.count() ? known : page.locator('.t-board .t-button:not(.t-undo):not(.t-end)').filter({ hasText: m.label }), there = await own.count()
  await look('panel')
  const b = there ? own.first() : page.locator('.t-asked .t-choice-one').first()
  if (await b.count()) await twice(b, s, 400)
  return there ? 'button' : 'panel'
}
/** What a move of several parts waits for: the big button, or on a phone the one over cards that are spread out. */
const finish = async (m, s) => {
  for (let i = 0; i < 20 && await unmoved(s); i++) await wait(100)
  const laid = seen(page.locator('.t-controls .t-end[data-lays]:not([aria-disabled]), .pk-spread .t-main:not([aria-disabled])'))
  if (await unmoved(s) && await laid.count()) { await tapOn(laid.first()); await wait(900) }
  // "Burn Ring of the Hammer: hurt nobody": laid in the fire it asks for its target, and a button says that it is to have none.
  const none = /: ([^:]+)$/.exec(m.label)?.[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const says = none ? seen(page.locator('button:not([aria-disabled])').filter({ hasText: new RegExp(`^${none}$`, 'i') })) : null
  if (says && await unmoved(s) && await says.count()) { await tapOn(says.first()); await wait(900) }
  const done = page.locator('.t-controls .t-end:not([aria-disabled])').filter({ hasText: /^Done$/ }) // aimed at one of up to two
  if (await unmoved(s) && make.ends.to.length && await done.count()) { await tapOn(done.first()); await wait(900) }
  const loses = page.locator('.t-controls .t-end:not([aria-disabled])').filter({ has: page.locator('[data-loses]') }) // it would lose the match: the button asks for a second press
  if (await unmoved(s) && await loses.count()) { await tapOn(loses.first()); await wait(900) }
}

// ---------------------------------------------------------------- the first hands
/** What lies over the big button where a finger would press it: its middle and near its corners; null where nothing does. */
const over = () => page.evaluate(() => {
  const e = [...document.querySelectorAll('.t-controls .t-end')].find((b) => b.getBoundingClientRect().width), r = e?.getBoundingClientRect()
  if (!r) return null
  for (const [a, b] of [[.5, .5], [.12, .25], [.88, .25], [.12, .75], [.88, .75]]) {
    const at = document.elementFromPoint(r.left + r.width * a, r.top + r.height * b)
    if (!at || !(e.contains(at) || at.contains(e))) return at ? `.${String(at.className?.baseVal ?? at.className).split(' ')[0]}` : 'the edge of the window'
  }
  return null
})
/** The fullest first hands of thirty deals, all decks and both seats, are looked at and left: six cards with many words lay over "Keep this hand", and the match could not
 * begin (Nine Fires on a phone held sideways, 2026-12-29). FIRST=0 leaves it out. */
const looksAt = Number(process.env.FIRST ?? 3)
if (!FILM && !process.env.MATCH && looksAt) {
  const deals = await page.evaluate(async ({ game, seed }) => {
    const all = await (await fetch('/api/table/games')).json(), own = (all.games ?? all).find?.((g) => g.id === game)?.decks?.map((d) => d.id) ?? [undefined], out = []
    for (let i = 0; i < 30; i++) {
      const asked = { game, level: 'regular', seed: seed + 100 + i, ...(own[i % own.length] ? { deck: own[i % own.length] } : {}) }
      const p = await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(asked) })).json(), b = p.steps?.at(-1)?.board
      const words = (b?.you?.hand ?? []).map((id) => String(b.cards?.[id]?.text ?? '').length)
      if (p.id) out.push({ id: p.id, said: `${asked.deck ?? 'the first deck'}, deal ${asked.seed}`, full: words.length * 1000 + Math.max(0, ...words) })
    }
    return out
  }, { game, seed: Number(seed) })
  for (const { id: first, said } of deals.sort((a, b) => b.full - a.full).slice(0, looksAt)) {
    await page.goto(`${base}/play/${first}`); await page.waitForSelector('.t-controls .t-end', { timeout: 20000 }).catch(() => null); await wait(2600)
    const lies = await over()
    if (lies) { tell(`${lies} lies over the button of the first hand (${said})`); await shot(`play-${game}-${size}-first`) }
  }
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 20000 })
}

/** A game that holds its first hand out to be read waits for a press (Depths; decided by the coordinator for all games, 29 December 2026). */
const reads = async () => {
  // Yu-Gi-Oh!'s hand lies there to be read (`data-reads-first`) until somebody presses, and so does one that is looked at in the middle (`looksAtHand`); Depths has a button of its own for it.
  const looks = await page.locator('.t-end[data-begin]').count() > 0
  if (!looks && !['depths', 'yugioh'].includes(game)) return
  const go = page.locator(looks ? '.t-play[data-looks] .t-end[data-begin]' : game === 'depths' ? '.dp-first-go' : '.t-play:has([data-reads-first]) .t-controls .t-end')
  for (let i = 0; i < (looks ? 35 : 10) && !await go.count(); i++) await wait(200)
  if (!await go.count()) return page.waitForFunction(() => !document.querySelector('.dp-first'), null, { timeout: 6000 }).catch(() => null) // a hand that is known goes down by itself
  await wait(2200); await shot(`play-${game}-${size}-first-hand`); reel?.mark('the first hand has been read'); await (touch ? go.tap() : go.click()).catch(() => {}); await wait(400)
}
// ---------------------------------------------------------------- the match
await reads()
let n = 0, before = '', s = null
const laidDown = `${process.env.HANDS ?? `${homedir()}/hands`}/lines/${process.env.MATCH}.json`, line = existsSync(laidDown) ? JSON.parse(readFileSync(laidDown)) : [] // near_end.py
const kinds = new Set()
for (; n < Number(count); n++) {
  s = await mine()
  if (!s) tell('the turn never came back')
  if (!s || s.over) break
  await page.waitForFunction(() => !document.querySelector('.t-play[data-dealing]'), null, { timeout: 12000 }).catch(() => null) // what is asked about the first hand comes when it lies there, and it may be looked at in the middle first (`looksAtHand`)
  await wait(420)
  await clash('at rest')
  // Attacks first, the end of the turn last, among the rest a mixture; what only undoes or marks comes after the end.
  const rank = (m) => (m.kind === 'attack' ? 0 : /^Do not choose/.test(m.label) ? 11
    : /^toss|^stop|^hold|^swap|put_back|mulligan|^unguard/.test(m.kind) || (m.kind === 'guard' && before === 'guard') ? 10
      : /end|pass|done|keep/.test(m.kind) ? 9 : 2) + ((n * 7 + m.id.length * 3) % 5) / 5
  const ends = process.env.TURNS && s.moves.find((m) => /^(end|end_turn|pass|done|keep)$|^go:end/.test(m.kind) || /^go:end/.test(m.id))
  const next = line.findIndex((id) => s.moves.some((o) => o.id === id)), won = next < 0 ? null : s.moves.find((o) => o.id === line[next])
  if (won) line.splice(0, next + 1)
  const m = won ?? ends ?? [...s.moves].sort((a, b) => rank(a) - rank(b))[0], what = m.kind + m.targets.length, fresh = !kinds.has(what); kinds.add(what)
  if (!reel && (fresh || n % 8 === 3)) {
    const back = s.moves.some((o) => o.kind === 'back')
    const not = (i) => s.moves.some((o) => o.source === i && (o.kind === 'mana' || (back && /^(send|back)$/.test(o.kind))))
    const things = s.moves.filter((o) => !/^(toss|mark|stop|swap)$/.test(o.kind)).map((o) => o.source ?? (o.targets.length === 1 && !o.placement ? o.targets[0] : null))
    if (await press([...new Set(things.filter(Boolean))].filter((i) => !not(i)).slice(0, 12), s)) continue
    if (!touch) await page.mouse.move(4, 400)
    await wait(250)
  }
  before = m.kind; reel?.mark(`you: ${m.label}`)
  const name = `play-${game}-${size}-${String(n).padStart(2, '0')}-${m.kind}`
  if (m.source) await slideTo(m.source)
  const way = await make(m, s, name, fresh)
  if (way === 'panel') tell(`only in the frame's panel: ${m.kind}`)
  await finish(m, s)
  if (await unmoved(s)) {
    const { from, to } = make.ends
    tell(`could not be made on the board: ${m.kind} (${m.label})${from === null && m.source ? ', its card is not on the board' : ''}${to.includes(null) ? ', its place or target is not on the board' : ''}`)
    await shot(`${name}-stuck`); if (WHY) console.log('stuck', m.label, JSON.stringify(make.ends))
    await putBack()
    await page.evaluate(([i, move, at]) => fetch(`/api/table/${i}/move`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move, at }) }).then(() => null), [id, m.id, s.last])
    await page.reload(); await page.waitForSelector('.t-play')
  }
  await wait(120); if (n % 10 === 5) await shot(`${name}-after`)
  await tellAll()
  if (!touch) await page.mouse.move(3, 60)
  if (process.env.WORDS) { await wait(250); await words() }
}
s = await now()
if (s.over) { reel?.mark('the end'); await page.waitForSelector('.t-ending, .t-end-shade', { timeout: 15000 }).catch(() => null); await wait(reel ? 3500 : 2600); // the last page, once it is whole: the wreck before it takes longer in one game than in another
  await shot(`play-${game}-${size}-end`) }
if (s.over && reel) {
  const again = page.getByRole('button', { name: /^Again/ }).first()
  await again.waitFor({ timeout: 12000 }).catch(() => null) // a last page takes its time to stand up
  if (await again.count()) { reel.mark('the press on Again'); await tapOn(again); await wait(6000) } else tell('there is no Again on the last page')
}
if (reel) console.log('film', JSON.stringify(await reel.end()))
await tellAll()
looks.sort((a, b) => a - b)
if (process.env.WORDS) console.log('stands:', JSON.stringify([...stands].sort((a, b) => b[1] - a[1]).slice(0, 40), null, 1))
console.log(JSON.stringify({ game, size, moves: n, over: s.over, pressed, previews: looks.length, preview_ms: { median: Math.round(looks[looks.length >> 1] ?? 0), worst: Math.round(looks.at(-1) ?? 0) }, wrong: Object.fromEntries(said) }))
await close()
process.exit(said.size ? 1 : 0)
