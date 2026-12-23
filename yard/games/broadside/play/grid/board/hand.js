// hand.js: a card goes where it belongs. What was not played sinks to the spent pile, what is drawn comes out of the other one, one after the other, and each of them is heard once; a card that comes home comes from her.
// The rules are through with it before any of this begins: it is only shown, so any press ends it at once (rest). Kept on the page's own clock, not the scene's: a card is not in the scene. (The lead's list, polish 4, 2026-12-23.)
const SINK = 300, APART = 50, COME = 320, STEP = 95 // milliseconds: a card on its way down and between two of them; a card on its way up and between two of them
const EASE = { down: 'cubic-bezier(.5,0,.85,.5)', up: 'cubic-bezier(.16,.8,.3,1)', slide: 'cubic-bezier(.3,.7,.3,1)' }

/** hand: the row. sound(name, later). her(): where she lies on the glass */
export function dealer(hand, { sound, her }) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), known = new Set(); let fresh = true, shown = null, sunk = false, under = [], wait = null
  const mid = (r) => [r.x + r.width / 2, r.y + r.height / 2]
  /** Where a pile lies; below the edge of the picture where none is shown, as in a lesson. */
  const pile = (what) => { const r = hand.querySelector(`.piles .${what}`)?.getBoundingClientRect(); return r?.width ? mid(r) : [innerWidth / 2 + (what === 'draw' ? 260 : -260), innerHeight + 90] }
  const count = (what, n) => { const e = hand.querySelector(`.piles .${what}`); if (!e || shown?.[what] === n) return; shown = { ...shown, [what]: n }; e.querySelector('b').textContent = n; e.animate([{ scale: 1.22, color: '#fff' }, {}], { duration: 200, easing: 'ease-out' }) }
  const go = (e, frames, o, then) => { const a = e.animate(frames, { ...o, ...(calm.matches ? { duration: 1, delay: 0 } : {}) }); under.push(a); a.after = then; a.onfinish = () => { under = under.filter((q) => q !== a); then?.() } }
  const small = ([x, y], e, turn) => { const [a, b] = mid(e.getBoundingClientRect()); return `translate(${(x - a).toFixed(1)}px,${(y - b).toFixed(1)}px) rotate(${turn}deg) scale(.16)` }
  const cards = () => [...hand.querySelectorAll('.card[data-uid]:not(.boat)')]
  /** They come up one after the other, each heard once: from(i) is where the i-th comes from, gone(i) is called as it leaves. */
  const come = (list, from, gone) => { for (const [i, e] of list.entries()) { go(e, [{ transform: small(from(i), e, 8), opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: 'none', opacity: 1 }], { duration: COME, delay: i * STEP, easing: EASE.up, fill: 'backwards' }); const left = gone?.(i); if (left) go(e, null, { duration: i * STEP + 40 }, left); sound('card', i * STEP / 1000 + 0.04) } }
  return {
    /** Another fight, or this one opened again: what lies in the hand lies there. */
    anew() { this.rest(); known.clear(); fresh = true; sunk = false; shown = null },
    /** A fight begins: its first hand waits in the pile until deal(), and then it is dealt as every later one. A press before that is the end of the waiting, and `over` hears of it. (The list of 2026-12-23, 12: "Hand, names, orders: one frame, silent.") */
    holds(over) { wait = { over } },
    deal() { if (!wait) return; wait = null; const all = cards(); for (const e of all) e.style.visibility = ''; const end = shown; if (end) { shown = { draw: end.draw + all.length, spent: end.spent }; hand.querySelector('.piles .draw b').textContent = shown.draw } const from = pile('draw'); come(all, () => from, (i) => end && (() => count('draw', end.draw + all.length - 1 - i))) },
    /** The turn is on its way: what is left goes down, once, however often it is asked. */
    sink() {
      if (sunk) return; sunk = true; const all = cards(), to = pile('spent'); if (!all.length) return; const n = shown?.spent ?? 0; sound('sink')
      for (const [i, e] of all.entries()) { e.classList.remove('up', 'away'); e.classList.add('goes'); go(e, [{ transform: 'none', opacity: 1 }, { opacity: 1, offset: 0.7 }, { transform: small(to, e, 5 - i * 3), opacity: 0 }], { duration: SINK, delay: i * APART, easing: EASE.down, fill: 'both' }, () => { e.style.visibility = 'hidden'; if (shown) count('spent', Math.max(shown.spent, n + i + 1)) }) }
    },
    /** The row is written anew by `write`; what lay in it slides to its new place, what is new comes from where it was. piles: { draw, spent } as they are now */
    lay(piles, write) {
      if (!wait) this.rest() /* first: a card that was still at its pile would slide from there at its full size */; const key = (e) => e.dataset.uid ?? (e.classList.contains('piles') ? 'piles' : null), old = new Map([...hand.children].filter((e) => key(e) && !e.classList.contains('goes')).map((e) => [key(e), e.getBoundingClientRect().x])), was = shown, first = fresh
      write(); sunk = fresh = false; if (wait) for (const e of cards()) e.style.visibility = 'hidden'; shown = piles ? { draw: piles.draw, spent: piles.spent } : null
      const all = cards(), news = first ? [] : all.filter((e) => !old.has(e.dataset.uid)), end = shown, sum = (q) => q.draw + q.spent
      // by its number: h came aboard, s was called out of a pile; one that was here before was taken back
      const hers = (uid) => known.has(uid) || /\.h/.test(uid) || (/\.s/.test(uid) && !!was && !!end && sum(end) >= sum(was)), n = news.filter((e) => !hers(e.dataset.uid)).length, home = news.map((e) => hers(e.dataset.uid)); for (const e of all) known.add(e.dataset.uid)
      if (first || wait) return; let left = null
      for (const e of hand.children) { const x = old.get(key(e)); if (x === undefined) continue; const d = x - e.getBoundingClientRect().x; if (Math.abs(d) > 1.5) go(e, [{ transform: `translateX(${d}px)` }, { transform: 'none' }], { duration: 220, easing: EASE.slide }) }
      if (end && was) {
        const again = n > was.draw, sure = again || end.draw + n === was.draw // the draw pile ran out in between: its last cards come, then the spent ones lie there anew
        const after = (k) => (!sure ? end : again && k <= was.draw ? { draw: was.draw - k, spent: sum(end) + n - was.draw } : { draw: end.draw + n - k, spent: end.spent }), say = (q) => { count('draw', q.draw); count('spent', q.spent) }
        shown = was; for (const q of ['draw', 'spent']) hand.querySelector(`.piles .${q} b`).textContent = was[q]; say(after(0)); left = (k) => say(after(k))
      }
      if (!news.length) return; const from = { pile: pile('draw'), ship: her() }; let k = 0
      come(news, (i) => (home[i] ? from.ship : from.pile), (i) => { const nth = home[i] ? 0 : ++k; return nth && left && (() => left(nth)) })
    },
    /** All of it is over now. */
    rest() { if (wait) { const { over } = wait; wait = null; for (const e of cards()) e.style.visibility = ''; over() } const all = under; under = []; for (const a of all) { a.onfinish = null; a.finish(); a.after?.() } },
    get moves() { return under.length > 0 || !!wait },
  }
}

/** The card that is looked at: another one, large, that stands over the one in the hand and grows upward from it. Its picture is whole and its words have a ground of their own. The cards themselves never move, so nothing jumps from under the pointer.
 *  root: where it stands. Gives show(card or null). (Polish 5, 2026-12-23: "It lifts, and its long text lies over its own picture.") */
export function lifter(root) {
  let on = null, box = null
  const gone = (e) => { const a = e.animate([{}, { scale: 0.86, opacity: 0 }], { duration: 90, easing: 'ease-in', fill: 'forwards' }); a.onfinish = () => e.remove() }
  return { get card() { return on }, show(card) {
    const uid = card?.dataset.uid ?? null, face = card?.outerHTML; if (uid === on && (!uid || box.face === face)) return; const same = uid === on, was = box; on = uid; box = null
    if (was) { if (same || uid) was.remove(); else gone(was) } if (!uid) return
    const r = card.getBoundingClientRect(); box = document.createElement('div'); box.className = 'tb-lift'; box.face = face; box.innerHTML = face; const c = box.firstElementChild; c.classList.remove('away', 'up'); c.removeAttribute('data-uid'); root.append(box)
    const w = c.offsetWidth, left = Math.max(6, Math.min(innerWidth - w - 6, r.x + (r.width - w) / 2)); box.style.left = `${left}px`; box.style.bottom = `${innerHeight - r.bottom}px`; box.style.transformOrigin = `${r.x + r.width / 2 - left}px 100%`
    if (!same) box.animate([{ scale: Math.min(1, r.width / w) }, {}], { duration: 120, easing: 'cubic-bezier(.2,.9,.3,1)' })
  } }
}
