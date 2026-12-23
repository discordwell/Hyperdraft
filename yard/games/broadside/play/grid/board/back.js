// back.js: a match that is over, turn by turn, with his orders open. The board shows each turn as it stood when End turn was pressed; Play shows what came of it, by the rules, from the same orders.
const nobody = { only: () => false, pressed() {} }

/** What an order was, in words. state: from the chair of whoever gave it; him: how the other great ship is called from there. */
function told(rules, { cards, kinds }, state, key, him) {
  const [what, id, to, part] = key.split(':'), berths = ['port bow', 'port middle', 'port stern', 'starboard bow', 'starboard middle', 'starboard stern'], k = rules.legal(state).find((q) => q.key === key)
  if (what === 'send' && to === 'him') { const q = rules.see(state).ships?.find((p) => p.id === id); return `${cards[q?.card]?.name ?? kinds[q?.kind]?.name ?? 'A ship'}, to ${him}${part ? `, ${berths[part] ?? part}` : ''}` }
  return k?.undo ?? k?.text ?? ''
}

/** The turns of a match. tape: [{ key, state }], how it began (key: null) and how it stood after every order. Gives [{ state, cost: [hull she lost, hull he lost], his: [words], mine: [words], next: the key of his orders for the turn after }] */
export function turnsOf(rules, words, tape) {
  const out = []; let his = [], mine = []
  for (let i = 1; i < tape.length; i++) {
    const { key, state } = tape[i], was = tape[i - 1].state
    if (key.startsWith('his')) {
      if (out.length) out.at(-1).next = key; his = []; let q = rules.turned({ ...was, waits: 0 })
      for (const k of key.slice(4).split(';').filter((n) => n && n !== 'end')) { his.push(told(rules, words, q, k, 'your ship')); try { q = rules.step(q, k).state } catch { break } }
    } else if (key === 'end') { const a = rules.see(was), b = rules.see(state); out.push({ state: was, cost: [a.me.hull - b.me.hull, a.him.hull - (b.him?.hull ?? 0)], his, mine }); his = []; mine = []; if (rules.over(state)) break }
    else mine.push(told(rules, words, was, key, 'his ship'))
  }
  return out
}

/** Leads through them. leave(): he is done with it. */
export function lookBack(t, turns, leave) {
  const { root } = t, esc = t.esc, e = document.createElement('div'); e.className = 'tb-guide back'; root.append(e); root.classList.add('goes-back')
  let i = 0, run = 0
  const list = (who, cls, all) => `<section class="${cls}"><h3>${who}</h3>${all.length ? `<ul>${all.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : '<p>No orders</p>'}</section>`
  function draw(plays = false) {
    const q = turns[i], most = Math.max(...turns.map((n) => n.cost[0]))
    e.innerHTML = `<nav><div class="turns">${turns.map(({ cost: [a, b] }, n) => `<button data-turn="${n}" class="${n === i ? 'on' : ''}${a && a === most ? ' most' : ''}"><b>${n + 1}</b><i>${a > 0 ? `−${a}` : ''}</i><u>${b > 0 ? `−${b}` : ''}</u></button>`).join('')}</div><div class="row"><button data-go="play" class="on">${plays ? 'Playing' : `Play turn ${i + 1}`}</button><button data-go="out">Done</button></div></nav>${list('Your orders', 'mine', q.mine)}${list('His orders', 'his', q.his)}`
    e.querySelector('.turns .on').scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  function show(n) { i = Math.max(0, Math.min(turns.length - 1, n)); run++; t.begin({ ...turns[i].state, shown: 1 }, undefined, { ...nobody, open: true, his: () => turns[i].next ?? 'his' }); draw() }
  async function play() { const mine = ++run; if (t.busy) return t.skip(); draw(true); await t.press('end', true); if (mine === run) { if (i + 1 < turns.length) show(i + 1); else draw() } }
  const out = () => { run++; removeEventListener('keydown', keys, true); e.remove(); root.classList.remove('goes-back'); leave() }
  const does = { play, out }
  e.onclick = (ev) => { const b = ev.target.closest('button'); ev.stopPropagation(); if (!b) return; if (b.dataset.go) does[b.dataset.go](); else show(+b.dataset.turn) }
  const keys = (ev) => { const to = { ArrowLeft: () => show(i - 1), ArrowRight: () => show(i + 1), Enter: play, ' ': play, Escape: out }[ev.key]; if (!to || ev.metaKey || ev.ctrlKey || ev.altKey) return; ev.preventDefault(); ev.stopImmediatePropagation(); if (!ev.repeat) to() }
  addEventListener('keydown', keys, true); show(0)
}
