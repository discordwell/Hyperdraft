// hand.js: the lifts of the hand (lift.js) go up and down. A turn begins: the hatches open one after the other and what is drawn comes up. It ends: what was not played goes down with its lift, and the hatch shuts. What is laid leaves its platform, and the empty platform goes down. Each is heard once, and none moves aside for another.
// The rules are through with it before any of this begins: it is only shown, so any press ends it at once (rest). Kept on the page's own clock, not the scene's: a lift is not in the scene. (The lead's list, polish 4, 2026-12-23.)
const SINK = 240, APART = 40, COME = 320, STEP = 95, LID = 110 // milliseconds: a lift on its way down and between two of them; one on its way up, its hatch before it, and between two of them; and a hatch alone
const EASE = { down: 'cubic-bezier(.5,0,.85,.5)', up: 'cubic-bezier(.16,.8,.3,1)', slide: 'cubic-bezier(.3,.7,.3,1)' }
const DOWN = { translate: '0 calc(100% + 60px)' }, UP = { translate: '0 0' } // so far down is below deck, and with what stands on it

/** hand: the row. below: where the piles are counted. voice: rises, sinks, clears and rests of ../her/voice.js. her(): where she lies on the glass. over: where what flies is drawn */
export function dealer(hand, { voice, her, below, over: glass }) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), known = new Set(); let fresh = true, shown = null, sunk = false, under = [], wait = null, laid = [], due = []
  /** What is heard of it, in so many milliseconds; whoever presses hears no more of it. one: of a row, and where the page stood still meanwhile it is left out, for a row heard at once is a bang. */
  const heard = (ms, say, one = false) => { const at = performance.now() + ms; due.push(setTimeout(() => { if (!one || performance.now() < at + 80) say() }, ms)) }, side = (e) => { const r = e.getBoundingClientRect(); return Math.max(-1, Math.min(1, (r.x + r.width / 2) / innerWidth * 2 - 1)) }
  const mid = (r) => [r.x + r.width / 2, r.y + r.height / 2]
  const count = (what, n) => { const e = below.querySelector(`.piles .${what}`); if (!e || shown?.[what] === n) return; shown = { ...shown, [what]: n }; e.querySelector('b').textContent = n; e.animate([{ scale: 1.22, color: '#fff' }, {}], { duration: 200, easing: 'ease-out' }) }
  const go = (e, frames, o, then) => { const a = e.animate(frames, { ...o, ...(calm.matches ? { duration: 1, delay: 0 } : {}) }); under.push(a); a.after = then; a.onfinish = () => { under = under.filter((q) => q !== a); then?.(); a.cancel() } }
  const cards = () => [...hand.querySelectorAll('.card[data-uid]:not(.goes)')], uidOf = (slot) => slot.querySelector('.card:not(.goes)')?.dataset.uid
  /** The two halves of a hatch: open, or shut. */
  const lid = (slot, opens, delay, duration = LID) => { for (const b of slot.querySelectorAll('.hatch b')) go(b, opens ? [{ transform: 'none' }, { transform: 'scaleX(0)' }] : [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration, delay, easing: 'ease-in-out', fill: 'both' }, () => slot.classList.toggle('down', !opens)) }
  /** They come up one after the other, each heard once: gone(i) is called as it leaves. home(i): it was out there, so its lift comes up empty and it comes to it from her. */
  const come = (list, home = () => false, gone) => {
    for (const [i, e] of list.entries()) {
      lid(e.parentElement, true, i * STEP); go(e, [DOWN, UP], { duration: COME - 50, delay: i * STEP + 50, easing: EASE.up, fill: 'backwards' }); const p = side(e.parentElement); heard(i * STEP + 50, () => voice.rises(i, list.length, p), i < list.length - 1)
      const thing = home(i) && e.querySelector('.thing'); if (thing?.offsetWidth) { const [x, y] = her(), [a, b] = mid(thing.getBoundingClientRect()); go(thing, [{ translate: `${x - a}px ${y - b}px`, scale: 0.3, opacity: 0 }, { opacity: 1, offset: 0.3 }, { translate: '0 0', scale: 1 }], { duration: COME, delay: i * STEP + 40, easing: EASE.up, fill: 'backwards' }) }
      const left = gone?.(i); if (left) go(e, null, { duration: i * STEP + 40 }, left)
    }
  }
  /** What was laid leaves its platform for the place it was laid in, and the platform goes down empty. later: milliseconds, when several go one after the other */
  const leaves = ({ card, from, to }, later = 0) => {
    const slot = hand.children[card.at], e = card.e.cloneNode(true), thing = e.querySelector('.thing'); e.classList.remove('up', 'away', 'off'); e.classList.add('goes')
    if (from?.width && to) { const f = document.createElement('i'); f.className = 'tb-flier'; f.dataset.thing = e.dataset.thing; f.innerHTML = thing?.innerHTML ?? ''; f.style.cssText = `left:${from.x}px;top:${from.y}px;width:${from.width}px;height:${from.height}px`; glass.append(f); const [x, y] = mid(from), far = Math.hypot(to[0] - x, to[1] - y); go(f, [{}, { opacity: 1, offset: 0.75 }, { translate: `${to[0] - x}px ${to[1] - y}px`, scale: 0.34, opacity: 0 }], { duration: Math.min(260, 90 + far * 0.35), delay: later, easing: 'cubic-bezier(.4,.1,.5,1)' }, () => f.remove()) }
    if (!slot?.classList.contains('shut')) return; if (thing) thing.style.visibility = 'hidden'; slot.append(e)
    go(e, [UP, DOWN], { duration: 230, delay: 60 + later, easing: EASE.down, fill: 'both' }, () => e.remove()); lid(slot, false, 230 + later); const p = side(slot); heard(100 + later, () => voice.sinks(p))
  }
  return {
    /** Another fight, or this one opened again: what lies in the hand lies there. */
    anew() { this.rest(); known.clear(); fresh = true; sunk = false; shown = null; laid = [] },
    /** A fight begins: its first hand waits below deck until deal(), and then it comes up as every later one. A press before that is the end of the waiting, and `over` hears of it. (The list of 2026-12-23, 12: "Hand, names, orders: one frame, silent.") */
    holds(over) { wait = { over } },
    deal() { if (!wait) return; wait = null; const all = cards(); for (const e of all) { e.style.visibility = ''; e.parentElement.classList.remove('waits') } const end = shown; if (end) { shown = { draw: end.draw + all.length, spent: end.spent }; below.querySelector('.piles .draw b').textContent = shown.draw } come(all, undefined, (i) => end && (() => count('draw', end.draw + all.length - 1 - i))) },
    /** A card is laid: the page is written anew in this very moment, and then it is seen to go. from: where the thing on it was last seen, if it was carried. to: its place on the glass */
    goes(uid, { from = null, to = null }) { const e = hand.querySelector(`.card[data-uid="${CSS.escape(uid)}"]`); if (e) laid.push({ card: { e, at: [...hand.children].indexOf(e.parentElement) }, from: from ?? e.querySelector('.thing')?.getBoundingClientRect(), to }) },
    /** The turn is on its way: what is left goes down, once, however often it is asked. */
    sink() {
      if (sunk) return; sunk = true; const all = cards(); if (!all.length) return; const n = shown?.spent ?? 0; heard(50, () => voice.clears(all.length))
      for (const [i, e] of all.entries()) { e.classList.remove('up', 'away'); e.classList.add('goes'); go(e, [UP, DOWN], { duration: SINK, delay: i * APART, easing: EASE.down, fill: 'both' }, () => { e.style.visibility = 'hidden'; if (shown) count('spent', Math.max(shown.spent, n + i + 1)) }); lid(e.parentElement, false, i * APART + SINK - 60) }
    },
    /** The row is written anew by `write`; what lay in it stands where it stood, or slides there, what is new comes up. piles: { draw, spent } as they are now */
    lay(piles, write) {
      if (!wait) this.rest(); const old = new Map([...hand.children].map((e) => [uidOf(e), e.getBoundingClientRect().x]).filter(([k]) => k)), was = shown, first = fresh, gone = laid; laid = []
      write(); sunk = fresh = false; if (wait) for (const e of cards()) { e.style.visibility = 'hidden'; e.parentElement.classList.add('waits') } shown = piles ? { draw: piles.draw, spent: piles.spent } : null
      const all = cards(), news = first ? [] : all.filter((e) => !old.has(e.dataset.uid)), end = shown, sum = (q) => q.draw + q.spent
      // by its number: h came aboard, s was called out of a pile; one that was here before was taken back
      const hers = (uid) => known.has(uid) || /\.h/.test(uid) || (/\.s/.test(uid) && !!was && !!end && sum(end) >= sum(was)), n = news.filter((e) => !hers(e.dataset.uid)).length, home = news.map((e) => hers(e.dataset.uid)); for (const e of all) known.add(e.dataset.uid)
      if (first || wait) return; let left = null; for (const [i, q] of gone.entries()) leaves(q, i * 70)
      for (const e of hand.children) { const x = old.get(uidOf(e)); if (x === undefined) continue; const d = x - e.getBoundingClientRect().x; if (Math.abs(d) > 1.5) go(e, [{ transform: `translateX(${d}px)` }, { transform: 'none' }], { duration: 220, easing: EASE.slide }) }
      if (end && was) {
        const again = n > was.draw, sure = again || end.draw + n === was.draw // the draw pile ran out in between: its last cards come, then the spent ones lie there anew
        const after = (k) => (!sure ? end : again && k <= was.draw ? { draw: was.draw - k, spent: sum(end) + n - was.draw } : { draw: end.draw + n - k, spent: end.spent }), say = (q) => { count('draw', q.draw); count('spent', q.spent) }
        shown = was; for (const q of ['draw', 'spent']) below.querySelector(`.piles .${q} b`).textContent = was[q]; say(after(0)); left = (k) => say(after(k))
      }
      if (!news.length) return; let k = 0; come(news, (i) => home[i], (i) => { const nth = home[i] ? 0 : ++k; return nth && left && (() => left(nth)) })
    },
    /** All of it is over now. */
    rest() { for (const t of due) clearTimeout(t); due = []; if (under.length) voice.rests(); if (wait) { const { over } = wait; wait = null; for (const e of cards()) { e.style.visibility = ''; e.parentElement.classList.remove('waits') } over() } const all = under; under = []; for (const a of all) { a.onfinish = null; a.finish(); a.after?.(); a.cancel() } },
    get moves() { return under.length > 0 || !!wait },
  }
}

/** The lift that is looked at has come up higher and is larger, and the whole rule stands on its wall: another one in its place, for the places themselves never move, so nothing jumps from under the pointer. It stands in the hatch, behind the edge of the deck.
 *  root: where it stands. Gives show(card or null, { x: its left edge on the page, w: how wide }). (Polish 5, 2026-12-23: "It lifts, and its long text lies over its own picture.") */
export function lifter(root) {
  let on = null, box = null
  const gone = (e) => { const a = e.animate([{}, { opacity: 0 }], { duration: 90, easing: 'ease-in', fill: 'forwards' }); a.onfinish = () => e.remove() }
  return { get card() { return on }, show(card, { x, w } = {}) {
    const uid = card?.dataset.uid ?? null, face = card && `${x} ${w} ${card.outerHTML}`; if (uid === on && (!uid || box.face === face)) return; const same = uid === on, was = box; on = uid; box = null
    if (was) { if (same || uid) was.remove(); else gone(was) } if (!uid) return
    const slot = card.parentElement.getBoundingClientRect(), r = card.getBoundingClientRect(); box = document.createElement('div'); box.className = 'tb-lift'; box.face = face; box.innerHTML = card.outerHTML; const c = box.firstElementChild; c.classList.remove('away', 'up'); c.removeAttribute('data-uid')
    const left = Math.max(4, Math.min(innerWidth - w - 4, x)); box.style.cssText = `width:${w}px;left:${left}px;bottom:${innerHeight - slot.bottom}px;--from:${Math.max(0, r.left - left)}px` /* its signs stay where they stood in the row: they are pointed at, and beside its place in the row lies the card next to it */; root.append(box)
    if (!same) box.animate([{ translate: `0 ${Math.max(0, r.top - box.getBoundingClientRect().top)}px` }, { translate: '0 0' }], { duration: 120, easing: 'cubic-bezier(.2,.9,.3,1)' })
  } }
}
