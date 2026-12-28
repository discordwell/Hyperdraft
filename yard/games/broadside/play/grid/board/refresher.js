// The tutorial, on the table itself: a few positions with one order each. Real states, played by the toy's own rules, and every End turn is pressed by whoever learns. (The lead, 2026-12-23.)
//
// lesson:  { over, asks, then, answer, wrong, state, done, good, moves }   what each of them is stands at the lessons: ../shadow/lessons.mjs

/** The box the words stand in. `buttons`: [text, what it does, class]. */
function caption(table, cls) {
  table.root.querySelector('.tb-guide')?.remove()
  const e = document.createElement('div'); e.className = `tb-guide ${cls}`; table.root.append(e)
  return { gone: () => e.remove(), comes: () => { for (const q of e.children) if (!q.querySelector('button')) q.animate([{ opacity: 0 }, {}], 300) }, say(where, title, text, buttons, tone = '') {
    e.dataset.tone = tone; e.replaceChildren()
    const add = (tag, t, to = e) => { const q = document.createElement(tag); q.textContent = t; to.append(q); return q }
    add('small', where); add('h2', title); add('p', text); const row = add('div', '')
    for (const [t, go, c = ''] of buttons) { const b = add('button', t, row); b.className = c; b.onclick = (ev) => { ev.stopPropagation(); go() } }
  } }
}

/** Is the order given that this lesson wants? */
export const given = (l, state) => (l.done ? l.done(state) : state !== l.state)
/** Which keys are open: the orders of the lesson, and End turn when they are given, as often as it has turns. */
export const opens = (l, state, key) => { const ended = state.turn - l.state.turn; return key === 'end' ? given(l, state) && !ended || ended > 0 && ended < l.then.length : !ended && !given(l, state) && (l.moves.test?.(key) ?? l.moves(key, state)) }

/** Leads through the lessons. `leave({ skipped })` when they are over; Leave is there at every moment, but where Done says the same, and Escape is Leave, once it has put down what is held and shut what lies open. */
export function refresher(table, lessons, leave) {
  const box = caption(table, 'ask'), out = (skipped) => { run++; removeEventListener('keydown', escapes, true); box.gone(); leave({ skipped }) }, skip = ['Leave', () => out(true), 'skip']; let run = 0
  /** Heard before the table hears it, so that one press is one step back. */
  const escapes = (e) => { if (e.key === 'Escape' && !e.repeat && !table.held && table.root.querySelector('.tb-panel').hidden) out(true) }; addEventListener('keydown', escapes, true)
  function ask(i) {
    const l = lessons[i], mine = ++run, next = i + 1 < lessons.length ? ['Next', () => ask(i + 1), 'on'] : ['Done', () => out(false), 'on'], say = (text, more = [], tone) => box.say(`${i + 1} of ${lessons.length}`, l.over, text, more.length && next[0] === 'Done' ? more : [...more, skip], tone)
    /** After every order, every End turn and every Undo. */
    async function changed(shown) {
      const s = table.state, ended = s.turn - l.state.turn, then = (n) => (typeof l.then[n] === 'function' ? l.then[n](table.root.classList.contains('phone')) : l.then[n]); if (!ended) return say(given(l, s) ? then(0) : typeof l.asks === 'function' ? l.asks(s, table.root.classList.contains('phone')) : l.asks)
      if (ended < l.then.length) return say(then(ended))
      await shown; if (mine !== run) return
      if (l.good(s, l.state)) say(l.answer, [next], 'good'); else say(l.wrong, [['Again', () => ask(i), 'on'], [next[0], next[1]]], 'bad')
    }
    const by = { only: (k) => opens(l, table.state, k), changed, his: () => 'his:', shields: l.shields ?? null }; if (mine > 1) table.follows(l.state, by); else table.begin(l.state, undefined, by); changed(); if (mine > 1) box.comes()
  }
  ask(0)
}
