// The bell and the voice: tell it what was ordered, begun and done, and it shows and sounds the crew.
//
//   const crew = makeCommand(host, { words, book, sound })        host: any box; the module fills it and lets every press through
//   crew.take([{ e: 'given', id: 'wheel', side: 'port', left: 2 }])     when he gives an order: the bell rings now, whatever else is going on
//   crew.take([{ e: 'begun', id: 'wheel', side: 'port', left: 1 }, { e: 'report', id: 'dark', place: 'Rope Walk' }])     at the start of a turn, all at once
//   crew.skip()                                                    Space, or a tap on the picture: the line and every movement are over
//
// A toy on ../rules hands its events to from-rules.mjs and the result to take().
//
// `left`: turns until it is done, shown as pips. `after`: this one happens so many ms from now, in the same turn. Ids and words: orders.json and book.json. `words` and `book` are read as
// they are, so a toy may bring its own.

import { makeCrew } from './crew.mjs'
import { makePlan, COLORS } from './plan.js'

const CSS = `
.cmd{position:relative;overflow:hidden;pointer-events:none;user-select:none;-webkit-user-select:none}
.cmd canvas{position:absolute;inset:0;width:100%;height:100%}
.cmd-line{position:absolute;left:0;top:0;max-width:min(94%,36em);text-wrap:balance;padding:.42em .8em .5em;background:#f3f7f4;color:#10303a;border-radius:.3em;line-height:1.22;font-family:var(--cmd-voice,Georgia,serif);font-size:var(--cmd-size,17px);opacity:0;visibility:hidden;will-change:transform}
.cmd-line.on{opacity:1;visibility:visible}
.cmd-line b{display:block;font-weight:400;font-size:.72em;color:#4c6a71;margin-bottom:.1em}
.cmd-stem{position:absolute;left:0;top:0;width:2px;background:#f3f7f4;transform-origin:0 0;opacity:0}
.cmd-stem.on{opacity:.75}
.cmd-plate{position:absolute;left:0;bottom:0;padding:.22em .6em .2em;color:#fff;font-family:var(--cmd-plate,"Arial Narrow",sans-serif);font-size:calc(var(--cmd-size,17px)*1.1);letter-spacing:.02em;border-radius:.16em;opacity:0;visibility:hidden;transition:opacity .25s,visibility .25s}
.cmd-plate.on{opacity:1;visibility:visible;transition:none}`

const VOICE_AFTER = 260      // the bell first, then somebody has to pick up the tube
const PLATE = 1500
/** How far below the bridge the bell has to go, 0 to 1. */
const DEPTH = { wheel: 0.2, bow: 0.4, decks: 0.4, ports: 0.6, pipes: 0.6, boats: 0.7, stern: 1, fires: 1 }

export function makeCommand(host, { words, book, sound, memory, size = 'strip', picture } = {}) {
  if (!document.getElementById('cmd-css')) document.head.append(Object.assign(document.createElement('style'), { id: 'cmd-css', textContent: CSS }))
  const box = Object.assign(document.createElement('div'), { className: 'cmd' }), canvas = document.createElement('canvas'), stem = Object.assign(document.createElement('i'), { className: 'cmd-stem' })
  const line = Object.assign(document.createElement('div'), { className: 'cmd-line' }), plate = Object.assign(document.createElement('div'), { className: 'cmd-plate' })
  line.setAttribute('role', 'status'); box.style.cssText = 'width:100%;height:100%'
  box.append(canvas, stem, line, plate); host.append(box)

  const crew = makeCrew({ words, book, memory }), plan = picture ?? makePlan(words), ctx = canvas.getContext('2d')
  const on = { voices: 'all' }, orderOf = (id) => words.orders[id] ?? book?.pages.find((p) => p.id === id)
  let raf = 0, speaking = 0, plateOff = 0, W = 0, H = 0, later = []

  const look = new ResizeObserver(fit); look.observe(box); fit()
  function fit() {
    W = box.clientWidth; H = box.clientHeight; if (!W || !H) return
    const dpr = Math.min(2, devicePixelRatio || 1); canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    box.style.setProperty('--cmd-size', (size === 'large' ? Math.max(17, Math.min(30, W / 56)) : Math.max(14, Math.min(18, W / 34))) + 'px')
    plan.size(W, H, size === 'large' ? H * 0.24 : Math.min(H * 0.46, 52), dpr); draw()
  }
  function frame(now) { raf = 0; const more = plan.draw(ctx, now); step(now); if (more || crew.busy()) draw() }
  function draw() { raf ||= requestAnimationFrame(frame) }
  // Nothing moves most of the time, so most of the time nothing is drawn: a window goes out here and there, that is all.
  const idle = setInterval(() => { if (!document.hidden) draw() }, 700)

  function step(now) { const next = crew.tick(now); if (next !== undefined) put(next && wanted(next) ? next : null) }
  const wanted = (l) => on.voices !== 'few' || l.weight >= 3
  function put(l) {
    clearTimeout(speaking)
    line.classList.toggle('on', !!l); stem.classList.toggle('on', !!l); if (!l) return
    line.replaceChildren(Object.assign(document.createElement('b'), { textContent: l.name }), l.says)
    const from = l.at === 'place' ? 'place' : words.people[l.who].post ? l.at : l.from
    const [x, y] = plan.point(from, l.side, l.place), w = line.offsetWidth, h = line.offsetHeight, left = Math.max(4, Math.min(W - w - 4, x - w * 0.5)), top = Math.max(2, plan.top() - h - (size === 'large' ? H * 0.07 : 5))
    line.style.transform = `translate(${left}px,${top}px)`
    stem.style.cssText = `height:${Math.max(0, y - top - h)}px;transform:translate(${Math.max(left + 8, Math.min(left + w - 8, x))}px,${top + h}px)`
    const speak = () => { const ms = sound?.voice(words.people[l.who].voice, l.says, { side: l.side }) ?? 0; l.until = Math.max(l.until, performance.now() + ms + 250) }
    if (on.voices !== 'off') speaking = setTimeout(speak, VOICE_AFTER)
  }
  function ring(e) {
    const o = orderOf(e.id)
    sound?.bell(words.orders[e.id] ? e.id : 'book', { depth: DEPTH[o.at] ?? 0.5, side: e.side })
    plate.textContent = o.plate.replace('{side}', e.side ?? ''); plate.style.background = { port: '#a83a2a', starboard: '#1f7355' }[e.side] ?? '#24505d'
    plate.classList.add('on'); clearTimeout(plateOff); plateOff = setTimeout(() => plate.classList.remove('on'), PLATE)
  }

  function lights() { plan.under(crew.under().map((u) => ({ at: orderOf(u.id).at, side: u.side, left: u.left, phase: u.phase }))) }
  function take(all) {
    const now = performance.now(), known = all.filter((e) => (e.e === 'report' ? words.reports[e.id] : orderOf(e.id)))
    const events = known.filter((e) => !e.after)
    for (const e of known.filter((k) => k.after)) { const l = { e: { ...e, after: 0 } }; l.timer = setTimeout(() => { later = later.filter((k) => k !== l); take([l.e]) }, e.after); later.push(l) }
    sound?.unlock?.()
    const { bells, line: l, hush } = crew.hear(events, now)
    if (bells.length) ring(bells.at(-1))
    let heard = 0
    for (const e of events) { plan.show(e, orderOf(e.id)); if ((e.e === 'begun' || e.e === 'done') && heard++ < 2) sound?.work(words.orders[e.id] ? e.id : 'book', e.e, { side: e.side, bow: 'right' }) }
    lights(); if (l && wanted(l)) put(l); else if (hush) put(null)
    draw()
  }
  /** What was still to come in this turn has happened, and nobody says so. */
  function settle() { const rest = later.map((l) => { clearTimeout(l.timer); return l.e }); later = []; crew.note(rest); for (const e of rest) plan.show(e, orderOf(e.id)) }

  return {
    /** Orders and reports of one moment. What was left of the moment before is over first. */
    take(events) { if (later.length && events.some((e) => e.e !== 'given')) settle(); take(events) },
    skip() { settle(); crew.skip(); put(null); plan.finish(); lights(); plate.classList.remove('on'); sound?.hush?.(); draw() },
    newFight() { settle(); crew.newFight(); put(null); plan.reset(); draw() },
    newRun() { settle(); crew.newRun(); put(null); plan.reset(); draw() },
    /** voices: 'all', 'few' (only what matters) or 'off' (words without a sound). The rest goes to the sound: bells, work, level. */
    set(v) { if (v.voices) on.voices = v.voices; sound?.set?.({ ...v, voices: on.voices !== 'off' }) },
    showing: () => crew.showing(), under: () => crew.under(), memory: () => crew.memory(),
    dispose() { settle(); cancelAnimationFrame(raf); clearInterval(idle); clearTimeout(speaking); look.disconnect(); box.remove() },
  }
}
export { COLORS }
