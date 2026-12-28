// explains.js: the one place that opens the box of a sign (icons.js), on every page: for the pointer, for the keyboard and for a finger that is held on it.
import { box } from './icons.js'
import { sheet } from './letters.js'
import CSS from './icons.css?inline'

const read = (e) => { const { icon: id, n = null, says = '', more = '', name = '', cap = '', turns = null } = e.dataset; return { id, n, says, more, name, cap, turns: turns === null ? null : Number(turns), his: e.classList.contains('his'), harm: e.classList.contains('harm') } }

/** Opens the box of whatever sign the pointer is on, the keyboard has come to or a finger is held on, for everything that ever stands under `root`. A finger that was held presses nothing when it is let go, and the box stays until the next touch. */
const HOLD = 330 /* milliseconds a finger rests */, ROOM = 24 /* so near it has hit a sign */
export function explains(root) {
  const e = document.createElement('div'); e.className = 'ic-box'; e.hidden = true; root.append(e); sheet(CSS)
  let at = null, finger = null, rests = 0, kept = false, eats = false /* the click that may come of a finger that was held */, last = null /* where the pointer is */
  const seen = (q) => q.isConnected && q.checkVisibility({ opacityProperty: true, visibilityProperty: true }), far = (q, x, y) => { const r = q.getBoundingClientRect(); return r.width ? Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)) : 1e9 }
  /** A card in the row is raised when it is pointed at, and grows to both sides: its signs move from under the pointer, and the one that was pointed at is still meant. */
  const raised = (t, x, y) => { const id = !t?.closest?.('.tb-hand .card') ? null : [...t.closest('.card').querySelectorAll('[data-icon]')].find((q) => far(q, x, y) === 0)?.dataset.icon; return id ? [...root.querySelectorAll(`.tb-lift [data-icon="${id}"]`)].at(-1) ?? null : null }
  /** The sign there. What stands on the board lets the pointer through, for a ship can lie under it: those are found by where they are. */
  const sign = (t, x, y, room = 0) => { const own = t?.closest?.('[data-icon]'); if (own && root.contains(own)) return own; const lies = t?.closest?.('.road,.tb-panel') /* a page lies over the board: what is under it is not pointed at */; if (lies && !room) return null; const near = [...(lies ?? root).querySelectorAll(room ? '[data-icon]' : ':is(.tb-tags,.tb-lift) [data-icon]')].map((q) => [far(q, x, y), q]).filter(([d, q]) => d <= room && seen(q)).sort((a, b) => a[0] - b[0])[0]; return near?.[1] ?? raised(t, x, y) }
  function shuts() { if (!at) return; at = null; kept = false; e.hidden = true; e.classList.remove('kept') }
  function opens(q, all = [q], above = false) {
    if (q === at && !above) return; if (q.closest('.tb-lift')?.getAnimations().length) return shuts() /* the card is still rising, and its signs with it */; at = q; e.dataset.of = all[0].dataset.icon; e.innerHTML = box(all.map(read)); e.hidden = false; const own = q.getBoundingClientRect(), whole = (q.closest('.tb-right, button, .tb-lift .card') ?? q).getBoundingClientRect() /* what it stands on is not covered */, r = { left: own.left, right: own.right, width: own.width, top: whole.top, bottom: whole.bottom }, w = e.offsetWidth, h = e.offsetHeight, gap = above ? 26 : 9, up = r.top - gap - h, down = r.bottom + gap, x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2))
    const y = (above || r.top > innerHeight / 2) && up >= 6 ? up : down + h <= innerHeight - 6 ? down : up >= 6 ? up : Math.max(6, innerHeight - h - 6), beside = y < r.bottom && y + h > r.top; e.style.left = `${beside ? (r.right + gap + w < innerWidth - 8 ? r.right + gap : Math.max(8, r.left - gap - w)) : x}px`; e.style.top = `${y}px`
  }
  root.addEventListener('pointermove', (v) => { if (v.pointerType === 'touch') { if (finger && Math.hypot(v.clientX - finger.x, v.clientY - finger.y) > 9) { clearTimeout(rests); finger = null } return } last = [v.clientX, v.clientY]; if (v.buttons) return shuts(); const q = sign(v.target, v.clientX, v.clientY); q ? opens(q) : shuts() })
  root.addEventListener('pointerleave', (v) => { if (v.pointerType !== 'touch') { last = null; shuts() } })
  root.addEventListener('pointerdown', (v) => { clearTimeout(rests); shuts(); finger = null; eats = false; if (v.pointerType !== 'touch') return; const on = (t) => sign(t, v.clientX, v.clientY, ROOM) /* a finger that rests on End turn sees the turn played once (table.js, rehearse), and lets go without ending it */, q = on(v.target); if (!q) return; finger = { x: v.clientX, y: v.clientY, since: v.timeStamp, on: q.closest('.road .hang footer') && far(q, v.clientX, v.clientY) < 5 ? q : null /* a short rest on a sign of a card that is offered took the card (a player by hand on a phone, 28 December 2026): there a tap reads it, and the card is taken beside it */ }; rests = setTimeout(() => { const now = q.isConnected ? q : on(document.elementFromPoint(v.clientX, v.clientY)) /* written anew meanwhile */; if (!finger || !now) return; opens(now, [now], true); kept = eats = true; e.classList.add('kept') }, HOLD) }, true)
  for (const what of ['pointerup', 'pointercancel']) root.addEventListener(what, (v) => { clearTimeout(rests); const { on } = finger ?? {}; if (what === 'pointerup' && on && !kept && v.timeStamp - finger.since < HOLD && on.isConnected) { opens(on, [on], true); kept = eats = true; e.classList.add('kept') } else if (kept && finger && v.timeStamp - finger.since < HOLD) shuts() /* the page was busy and heard of a tap too late: it is a press, and not a finger that was held */; finger = null; if (!kept) eats = false; else if (eats) setTimeout(() => { eats = false }, 120) }, true)
  root.addEventListener('click', (v) => { if (!eats) return; eats = false; v.stopImmediatePropagation(); v.preventDefault() }, true)
  root.addEventListener('click', (v) => { const q = v.target.closest?.('.tb-orders .early[data-icon]'); if (q) opens(q) }) // a dark order that is pressed says why it is none, as where one points at it: the press itself had shut the box (act 3 by hand, 2026-12-24: five presses on Fire, both guns lost before they fire, and not a word)
  root.addEventListener('focusin', (v) => { if (!v.target.matches(':focus-visible')) return; const all = v.target.matches('[data-icon]') ? [v.target] : [...v.target.querySelectorAll('[data-icon]')].filter(seen); all.length ? opens(v.target, all) : shuts() }); root.addEventListener('focusout', shuts)
  const looks = () => { if (at ? at.isConnected || kept : !last) return; const q = last && sign(document.elementFromPoint(...last), ...last); q ? opens(q) : shuts() }
  new MutationObserver((all) => {
    if (at) looks() // written anew under the pointer
    const lift = all.flatMap((m) => [...m.addedNodes]).find((q) => q.matches?.('.tb-lift')); if (lift) void Promise.allSettled(lift.getAnimations().map((a) => a.finished)).then(looks) // the card under the pointer has risen, and its signs with it
  }).observe(root, { childList: true, subtree: true })
  return { shuts, opens }
}
