// node rest.mjs <game,game|all> <phone|small|side|desk> [stage: hand|full|pile|choice] [seed=7] [turns=6] [deck] [foe]
// Rests a finger (or the pointer) on every sign, number, mark, pile, place and button it finds, and writes down what comes up.
import { chromium } from 'playwright'; import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import { ahead } from './ahead.mjs'
const [, , games, size = 'phone', stage = 'full', seed = '7', turns = '6', deck, foe] = process.argv, BASE = process.env.BASE ?? 'http://127.0.0.1:9772', API = process.env.API ?? 'http://127.0.0.1:9770'
const ALL = 'kindling pokemon hearthstone clankers cats scp mtg yugioh minecraft depths finance draft'.split(' '), list = games === 'all' ? ALL : games.split(',')
const TAG = process.env.LONG ? '-long' : ''
const [W, H, touch] = { phone: [390, 844, 1], small: [360, 640, 1], side: [844, 390, 1], desk: [1728, 934, 0] }[size], OUT = process.env.OUT ?? '~/lab/finger/out'; mkdirSync(OUT, { recursive: true })
const LONGEST = process.env.LONG ? JSON.parse(readFileSync(new URL('./long.json', import.meta.url))) : {}
const longer = (game, page) => page.route(/\/api\/table\/[\w-]+(\?.*)?$/, async (route) => { // every card is the longest of its kind
  const r = await route.fetch(); let d; try { d = await r.json() } catch { return route.fulfill({ response: r }) }
  for (const s of d.steps ?? []) for (const [id, c] of Object.entries(s.board?.cards ?? {})) { const l = LONGEST[game]?.[(c.types ?? [c.kind])[0]]; if (l && c.name && !(game === 'hearthstone' && /hero|power/.test(c.kind))) s.board.cards[id] = { ...c, ...l } }
  return route.fulfill({ response: r, json: d })
})
const browser = await chromium.launch({ args: ['--disable-gpu', '--mute-audio'] }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (const game of list) {
  const context = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: !!touch, isMobile: !!touch, deviceScaleFactor: 1 }), page = await context.newPage(), cdp = await context.newCDPSession(page), lines = [], wrong = []; let moved = 0, shots = 0
  page.on('pageerror', (e) => wrong.push(String(e).slice(0, 200))); page.on('request', (r) => { if (/\/move$/.test(r.url())) moved++ })
  try {
    const T = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1], radiusX: 11, radiusY: 11 }] : [] })
    let m; for (let t = +turns; t >= 1; t--) { m = await ahead(API, game, { seed: +seed, turns: stage === 'hand' ? 0 : t, moves: stage === 'hand' ? 0 : game === 'cats' ? t * 6 : 90, ...(deck && deck !== '-' ? { deck } : {}), ...(foe ? { foe } : {}) }); if (!m.said.includes('OVER')) break }
    if (process.env.LONG) await longer(game, page)
    if (process.env.SAY) console.log(m.id, m.said.join(' | '))
    await page.goto(`${BASE}/draft/${game}`); await page.evaluate((g) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])); localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ [g]: null })); localStorage.setItem('hyperdraft:table:pace', '"fast"') }, game)
    await page.goto(`${BASE}/play/${m.id}`); await page.waitForSelector('.t-play', { timeout: 40000 }); await wait(4500)
    for (let i = 0; i < 40 && await page.evaluate(() => document.querySelector('.t-play')?.hasAttribute('data-watching')); i++) await wait(400)
    if (process.env.DO) await page.evaluate(process.env.DO).then(() => wait(900))
    await page.screenshot({ path: `${OUT}/${game}-${size}-${stage}${TAG}.png` })
    const marks = await page.evaluate(() => {
      const root = document.querySelector('.t-table'), seen = (e) => { for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity < 0.12) return false } return true }
      const cls = (e) => String(e.className?.baseVal ?? e.className ?? '').split(' ').filter((c) => c && !/^(is-|on$)/.test(c)).slice(0, 2).join('.') || e.tagName.toLowerCase(), found = []
      for (const e of root.querySelectorAll('*')) {
        const r = e.getBoundingClientRect(); if (r.width < 5 || r.height < 5 || r.right < 6 || r.bottom < 6 || r.left > innerWidth - 6 || r.top > innerHeight - 6) continue
        const text = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim(), big = r.width * r.height > innerWidth * innerHeight * 0.35
        const own = e.matches('[data-thing], [data-look], [title], [data-say], [data-place], [aria-label], button, a'), icon = e.matches('svg, img, canvas') && !e.parentElement.closest('svg') && r.width < 150 && r.height < 150, words = text && text.split(/\s+/).length <= 4 && !e.closest('svg')
        if (big || e.closest('.t-strip-said, .t-strip-turn, .t-strip-name, .t-strip-decks') || !(own || icon || words) || !seen(e)) continue
        const thing = e.closest('[data-thing], [data-look]')
        const at = [[.5, .5], [.3, .5], [.7, .5], [.5, .25], [.5, .8], [.15, .5], [.85, .5], [.15, .15], [.85, .85], [.1, .9], [.9, .1]].map(([a, b]) => [r.left + r.width * a, r.top + r.height * b]).find(([x, y]) => { if (x < 1 || y < 1 || x > innerWidth - 1 || y > innerHeight - 1) return false; const t = document.elementFromPoint(x, y); return t && (e.contains(t) || (t.contains(e) && (t === e.parentElement || t === thing))) }), mid = [r.left + r.width / 2, r.top + r.height / 2].map((v, i) => Math.max(2, Math.min(v, (i ? innerHeight : innerWidth) - 2)))
        found.push({ sig: cls(e), up: e.parentElement ? cls(e.parentElement) : '', who: e.closest('[data-who]')?.dataset.who ?? e.closest('[data-side]')?.dataset.side ?? '', thing: thing?.dataset.thing ?? thing?.dataset.look ?? null, isThing: thing === e, card: thing?.getAttribute('aria-label') ?? '', where: e.closest('[data-hand]') ? 'hand' : e.closest('.t-strip') ? 'strip' : e.closest('.t-choice, .t-sheet') ? 'panel' : 'table', label: (e.getAttribute('aria-label') ?? '').slice(0, 90), title: e.dataset?.say ?? e.getAttribute('title') ?? '', text: e.textContent.trim().replace(/\s+/g, ' ').slice(0, 40), at: at ?? mid, under: at ? null : cls(document.elementFromPoint(...mid) ?? document.body), r: [r.left, r.top, r.width, r.height].map(Math.round), tag: e.tagName, words: !!text })
      }
      return found
    })
    // one of each kind on each side is enough; what lies in a thing is that thing's, its marks are told of with it
    const kinds = new Map(), todo = []
    for (const k of marks) { const key = k.isThing ? `thing ${k.sig} ${k.where} ${k.who} ${k.r[1] > H / 2}` : k.thing !== null ? `in ${k.sig} ${k.where}` : `${k.sig} < ${k.up} ${k.who}`, n = kinds.get(key) ?? 0; kinds.set(key, n + 1); if (n < (k.isThing ? 2 : k.thing !== null ? 0 : 2)) todo.push({ ...k, key }) }
    if (process.env.JUST) todo.splice(0, todo.length, ...todo.filter((k) => new RegExp(process.env.JUST).test(k.sig + ' ' + k.card + ' ' + k.where)))
    const inside = new Map(); for (const k of marks) if (k.thing !== null && !k.isThing && (k.title || k.label)) inside.set(k.thing, [...(inside.get(k.thing) ?? []), k.title || k.label])
    const read = () => page.evaluate(() => { const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { r: [r.left, r.top, r.width, r.height].map(Math.round), text: e.innerText.replace(/\s+/g, ' ').trim(), cut: [...e.querySelectorAll('.t-read-words')].some((w) => w.scrollHeight > w.clientHeight + 2), side: e.dataset.side, terms: e.querySelectorAll('button.t-term').length } }; return { read: box(document.querySelector('.t-read')), note: box(document.querySelector('.t-note')) } })
    const done = new Set()
    for (const k of todo) {
      const spot = k.at.map(Math.round).join(); if (done.has(spot)) continue; done.add(spot)
      const before = moved; let got
      if (touch) {
        await T('touchStart', k.at); await wait(560); got = await read(); for (let i = 0; i < 5 && !got.read && !got.note; i++) { await wait(120); got = await read() } await T('touchEnd'); await wait(120)
        const after = await read(); if (!got.read && after.note) got.note = after.note; if (got.read && !after.read) got.gone = true
        if (process.env.SHOTS && (got.read || got.note) && (!process.env.ONLY || new RegExp(process.env.ONLY).test(k.sig + ' ' + k.card))) await page.screenshot({ path: `${OUT}/${game}-${size}-${stage}${TAG}-${String(lines.length).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 70 })
        await page.keyboard.press('Escape'); await wait(60); if ((await read()).read) { await page.keyboard.press('Escape'); await wait(80) }
      } else { await page.mouse.move(k.at[0] - 3, k.at[1]); await wait(30); await page.mouse.move(...k.at, { steps: 2 }); await wait(360); got = await read(); for (let i = 0; i < 4 && !got.read && !got.note; i++) { await wait(100); got = await read() } await page.mouse.move(2, H - 2); await wait(120) }
      const b = got.read; if (process.env.SHOTS && (b || got.note) && shots++ < +process.env.SHOTS) 0
      const over = b && touch && k.at[0] > b.r[0] && k.at[0] < b.r[0] + b.r[2] && k.at[1] > b.r[1] && k.at[1] < b.r[1] + b.r[3], out = b && (b.r[0] < 0 || b.r[1] < 0 || b.r[0] + b.r[2] > W + 1 || b.r[1] + b.r[3] > H + 1)
      const hides = b && b.side !== undefined && !(b.r[0] >= k.r[0] + k.r[2] || b.r[0] + b.r[2] <= k.r[0] || b.r[1] >= k.r[1] + k.r[3] || b.r[1] + b.r[3] <= k.r[1])
      lines.push({ ...k, n: lines.length, inside: k.isThing ? inside.get(k.thing) : undefined, got: b ? 'READ' : got.note ? 'NOTE' : k.title && !touch ? 'title' : 'DUMB', says: (b ?? got.note)?.text ?? '', box: b?.r, flags: [over && 'UNDER THE FINGER', out && 'OUT OF THE WINDOW', b?.cut && 'CUT', got.gone && 'GONE WHEN LET GO', hides && !over && 'over it', moved > before && 'A MOVE WAS MADE'].filter(Boolean) })
      if (moved > before) { await wait(2500) }
      const open = await page.evaluate(() => document.querySelector('.t-sheet, .t-choice[data-at]') !== null); if (open && stage !== 'pile' && stage !== 'choice') { await page.keyboard.press('Escape'); await wait(250) }
    }
  } catch (e) { wrong.push('ERR ' + e.message.slice(0, 300)) }
  const say = (k) => `${String(k.n).padStart(2, '0')} ${k.got.padEnd(6)} ${k.where.padEnd(5)} ${k.sig}${k.who ? ' ' + k.who : ''}${k.isThing ? ` [${k.card || k.thing}]` : ` < ${k.up}`} ${k.r.join(',')} "${k.label || k.title || k.text}"${k.under ? ` (under it: ${k.under})` : ''}${k.flags?.length ? '  ** ' + k.flags.join(', ') + ' **' : ''}${k.box ? ` {${k.box[2]}x${k.box[3]}}` : ''}${k.says ? ` -> ${k.says.slice(0, 170)}` : ''}${k.inside ? `  (on it: ${[...new Set(k.inside)].join(' / ').slice(0, 160)})` : ''}`
  const order = { DUMB: 0, title: 1, COVERED: 2, NOTE: 3, READ: 4 }
  writeFileSync(`${OUT}/${game}-${size}-${stage}${TAG}.txt`, [`${game} ${size} ${stage}: ${lines.length} things rested on; ${lines.filter((l) => l.got === 'DUMB').length} dumb, ${lines.filter((l) => l.got === 'title').length} by the browser's own title`, ...wrong.map((w) => '!! ' + w), ...lines.sort((a, b) => order[a.got] - order[b.got]).map(say)].join('\n') + '\n')
  console.log(`${game} ${size} ${stage}${TAG}: ${lines.length} things, ${lines.filter((l) => l.got === 'DUMB').length} dumb, ${lines.filter((l) => l.got === 'title').length} title, ${lines.filter((l) => l.flags?.length).length} flagged ${wrong.slice(0, 2).join(' ')}`)
  await context.close()
}
await browser.close()
