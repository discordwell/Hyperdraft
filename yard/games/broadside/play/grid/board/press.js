// press.js: every press is answered within the picture it was made in, seen and heard, and all by one family. (Polish 11, 2026-12-23: "Every button answers in picture and sound, all of one family; a refusal has its own.")
// Down: the button gives way (table.css, :active). Given: a light runs off its rim, on the button that stands there afterwards when the page was written anew. Refused: it stops against its lock, and says why where it knows. The sounds are the sound hand's (../her/voice.js): whoever answers with one of his own has said it by the time the click is over, and every other press is `pressed`.
const RIM = [{ opacity: 1, boxShadow: '0 0 0 1.5px #ffffff, inset 0 0 0 40px #ffffff59' }, { opacity: 1, offset: 0.35 }, { boxShadow: '0 0 0 9px #ffffff00, inset 0 0 0 40px #ffffff00' }]
/** Her No: she is heavy. What does not go gives three points, stops against its lock and settles back, once: a button down, a lift up. (The lead, 2026-12-23: "gives 3 px, stops against its lock with a dull clunk and settles back, once"; five of ten games shake it.) */
const LOCK = (by) => [{ translate: '0 0', easing: 'cubic-bezier(.2,.7,.6,1)' }, { translate: `0 ${by}px`, offset: 0.2 }, { translate: `0 ${by}px`, offset: 0.42, easing: 'cubic-bezier(.4,0,.3,1)' }, { translate: '0 0' }]

export function presses(root, sc) {
  const same = (b) => { if (b.isConnected && b.offsetWidth) return b; const [k, v] = Object.entries(b.dataset).find(([k]) => k !== 'why') ?? []; return k ? root.querySelector(`[data-${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}="${CSS.escape(v)}"]`) : null }
  /** The light on the button that was pressed, by a hand or by its key. */
  function gives(b) { const e = b && same(b); if (e?.offsetWidth) e.animate(RIM, { duration: 340, easing: 'cubic-bezier(.1,.6,.3,1)' }) }
  /** What does not go: her No, its clunk, and why, for as long as one reads it. */
  function balks(b) { sc.sound('dead'); if (!b) return; for (const q of root.querySelectorAll('.asked')) q.classList.remove('asked'); for (const e of b.matches('.card') ? [b, root.querySelector('.tb-lift .card')] : [b]) e?.animate(LOCK(b.matches('.card') ? -3 : 3), { duration: 260 }); b.classList.add('asked'); b.animate(null, 1800).onfinish = () => b.classList.remove('asked') }
  addEventListener('click', (e) => { const b = e.target.closest?.('button, [data-do], [data-stop]'); if (b && !b.matches('.early')) { sc.voice.pressed(e.timeStamp); gives(b) } })
  addEventListener('pointerdown', (e) => { const b = e.target.closest?.('button:disabled, .early'); if (b) balks(b) }, true) // .early: Go, while something is still to be ordered (road.js)
  // Pointed at: within 80 ms its edge catches light, and a soft tick. (The list of 2026-12-23, 8.) A card answers by standing up large, and ticks too
  let lit = null; const LIGHT = { boxShadow: '0 0 0 1.5px #ffffff, 0 0 16px #a9c8ff80' }, alike = (a, b) => a === b || !!a && !!b && same(a) === b /* written anew under the pointer */
  root.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch') return; const b = e.target.closest?.('button:enabled:not(.early), .card[data-uid]') ?? null /* what is dark does not light: it is no order (act 3 by hand, 2026-12-24) */, was = lit; if (was?.b === b) return; lit = b && { b, a: null }; if (b?.matches('button')) lit.a = b.animate([{}, LIGHT], { duration: 70, easing: 'ease-out', fill: 'forwards' })
    if (was?.a) { was.a.cancel(); if (was.b.isConnected) was.b.animate([LIGHT, {}], { duration: 160, easing: 'ease-out' }) } if (b && !alike(was?.b, b) && !e.buttons) sc.voice.tick()
  }); root.addEventListener('pointerleave', () => { lit?.a?.cancel(); lit = null })
  // A button that is written anew between the press and the letting go gets no click from the browser: whatever stands in its place then has it. (23 December: Menu, while she broke up.) A press that only showed the end of a turn (table.js, skip) gives nothing
  let down = null, given = null; root.addEventListener('pointerdown', (e) => { down = e; given = null }, true)
  root.addEventListener('pointerup', (e) => { const was = down && !down.defaultPrevented && down.target.closest('button:enabled'), whole = down?.isTrusted /* else a card lay over it, and table.js has handed the press on */; down = null; if (!was || (was.isConnected && whole)) return; const now = same(was); if (now?.contains(document.elementFromPoint(e.clientX, e.clientY))) { now.click(); given = now } }, true)
  root.addEventListener('click', (e) => { if (e.isTrusted && given?.contains(e.target)) { e.stopImmediatePropagation(); e.preventDefault() } }, true) // a finger's click is looked for again when it is let go, and finds the new one by itself
  let had = null
  return { gives, balks,
    /** The dots of the orders, written anew: the one that was spent goes out, and those that are back stand full from the first moment and stir once, all together. (A fresh player, 2026-12-23: they filled one by one, and it looked like one order left.) */
    pips(turn, n) { const was = had; had = { turn, n }; if (!was || was.n === n || n == null) return; const all = root.querySelectorAll('.pips i'), out = n < was.n; for (let i = Math.min(n, was.n), k = 0; i < Math.max(n, was.n); i++, k++) all[i]?.animate(out ? [{ backgroundColor: '#fff', scale: 1.9 }, { backgroundColor: '#fff0', scale: 1 }] : [{ backgroundColor: '#fff', scale: 1.6 }, {}], { duration: 340, delay: out ? k * 80 : 0, fill: 'backwards', easing: 'ease-out' }) },
    /** A card that was let go where it cannot lie, or over nothing, goes back to its place: from the hand of whoever held it, `from`, as it was. */
    back(card, from) { const it = card.querySelector('.thing') ?? card, to = it.getBoundingClientRect(); if (!to.width || !from.width) return; it.animate([{ transform: `translate(${from.x - to.x}px,${from.y - to.y}px)`, zIndex: 6 }, { transform: 'none', zIndex: 6 }], { duration: 230, easing: 'cubic-bezier(.3,.1,.2,1)' }).finished.then(() => { it.style.pointerEvents = '' }, () => {}); it.style.pointerEvents = 'none' /* on its way it is not pointed at; its lift can be pressed at once */ },
  }
}
