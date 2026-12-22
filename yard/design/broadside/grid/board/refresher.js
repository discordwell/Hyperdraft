// Before the first fight, on the table itself: a few positions with one move each, and a page of moving pictures. Real states, played by the toy's own rules.
//
// lesson:  { over, asks, answer, wrong, state, open(key), right(key), then(key) }   then: the keys that follow by themselves, so that he sees what came of it
//          `wrong` may be a function of the key; `also: [text, key]` is a button in the box, for a move with no card and no place, like letting a turn pass.
//          A lesson of ../lesson/find.mjs does as well: { words, state, open: [], line, ends }.
// picture: { title, text, scenes: [{ state, keys }] }                              each scene is played, and then all of them again. The key `see:1` only looks at the first of the futures beside the wheel
import { asks } from '../lesson/lesson.mjs'

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const plain = (l) => (typeof l.right === 'function' ? l : { over: l.words, asks: asks(l.done), answer: '', wrong: '', state: l.state, open: (k) => !l.open || l.open.includes(k), right: (k) => k === l.line, then: () => Array(l.ends).fill('end') })
const nobody = { only: () => false, pressed() {} }

/** The box the words stand in. `buttons`: [text, what it does, class]. */
function caption(table, cls) {
  table.root.querySelector('.tb-guide')?.remove()
  const e = document.createElement('div'); e.className = `tb-guide ${cls}`; table.root.append(e)
  return { gone: () => e.remove(), say(where, title, text, buttons, tone = '', cost = '') {
    e.dataset.tone = tone; e.replaceChildren()
    const add = (tag, t, to = e) => { const q = document.createElement(tag); q.textContent = t; to.append(q); return q }
    add('small', where); if (cost) add('p', cost).className = 'cost'; add('h2', title); add('p', text); const row = add('div', '')
    for (const [t, go, c = ''] of buttons) { const b = add('button', t, row); b.className = c; b.onclick = (ev) => { ev.stopPropagation(); go() } }
  } }
}

/** Leads him through the lessons. `leave({ skipped })` when they are over; Skip is there at every moment. `more`: [text, go], where else he can go after the last one. */
export function refresher(table, lessons, leave, more = []) {
  const box = caption(table, 'ask'); let run = 0
  const out = (skipped) => { run++; box.gone(); leave({ skipped }) }
  function ask(i, tried = [], cost = '') {
    const l = plain(lessons[i]), where = `${i + 1} of ${lessons.length}`, skip = ['Skip', () => out(true), 'skip'], mine = ++run
    const say = (text, more = [], tone) => box.say(where, l.over, text, [...more, skip], tone, tone ? '' : cost)
    table.begin(l.state, undefined, { only: (k) => l.open(k) && !tried.includes(k), pressed: played })
    say(l.asks, [...(l.also && !tried.includes(l.also[1]) ? [[l.also[0], () => void played(l.also[1], table.press(l.also[1], true))]] : []), ...(tried.length > 1 ? [['Show me', () => { const k = table.keys().find(l.right); void played(k, table.press(k, true)) }]] : [])]) // what the last try cost stands over the question until the next one (the lead, 2026-12-22)
    async function played(key, shown) {
      const states = [l.state], step = ++run; cost = ''; say(l.asks); await shown
      for (const k of l.then(key)) { if (step !== run) return; states.push(table.state); await wait(250); if (step !== run) return; if (table.keys().includes(k)) await table.press(k, true) }
      if (step !== run) return
      if (l.right(key)) return say(l.answer, [i + 1 < lessons.length ? ['Next', () => ask(i + 1), 'on'] : ['To the fight', () => out(false), 'on'], ...(i + 1 < lessons.length ? [] : more.map(([t, go]) => [t, () => { run++; box.gone(); go() }]))], 'good')
      const wrong = typeof l.wrong === 'function' ? l.wrong(key) : l.wrong; say(wrong, [], 'bad'); await wait(2600)
      for (const s of states.reverse()) { if (step !== run) return; table.begin(s, undefined, nobody); await wait(170) }
      if (step === run) ask(i, [...tried, key], wrong)
    }
    return mine
  }
  ask(0)
}

/** Pictures that move, one at a time, for as long as he looks. */
export function pictures(table, title, list, leave) {
  const box = caption(table, 'look'); let run = 0
  const out = () => { run++; box.gone(); leave() }
  async function show(i) {
    const p = list[i], step = ++run, on = i + 1 < list.length
    box.say(`${title}, ${i + 1} of ${list.length}`, p.title, p.text, [on ? ['Next', () => show(i + 1), 'on'] : ['To the fight', out, 'on'] /* first, so that it stands in one place on every page */, ...(i ? [['Back', () => show(i - 1)]] : []), ...(on ? [['Close', out, 'skip']] : [])])
    while (step === run) for (const s of p.scenes) {
      if (step !== run) return
      table.begin(s.state, undefined, nobody); await wait(1100)
      for (const k of s.keys) { if (step !== run) return; if (k.startsWith('see:')) { table.look(Number(k.slice(4))); await wait(1700); table.look(null) } else { await table.press(k, true); await wait(550) } }
      await wait(1100)
    }
  }
  void show(0)
}
