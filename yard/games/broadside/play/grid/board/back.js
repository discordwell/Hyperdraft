// back.js: a match that is over, turn by turn, with his orders open. The board shows each turn as it stood when End turn was pressed; Play shows what came of it, by the rules, from the same orders.
import { named } from './named.js'
const nobody = { only: () => false }

/** What an order was, in words. state: from the chair of whoever gave it; him: how the other great ship is called from there. */
function told(rules, { cards, kinds }, state, key, him) {
  const [what, id, to, part] = key.split(':'), berths = ['port bow', 'port middle', 'port stern', 'starboard bow', 'starboard middle', 'starboard stern'], k = rules.legal(state).find((q) => q.key === key)
  if (what === 'send' && to === 'him') { const q = rules.see(state).ships?.find((p) => p.id === id); return `${cards[q?.card]?.name ?? kinds[q?.kind]?.name ?? 'A ship'}, to ${him}${part ? `, ${berths[part] ?? part}` : ''}` }
  return k?.undo ?? k?.text ?? ''
}

/** The turns of a match. tape: [{ key, state }], how it began (key: null) and how it stood after every order. Gives [{ began: how it stood before her first order, state, cost: [hull she lost, hull he lost], his: [words], mine: [words], next: the key of his orders for the turn after }] */
export function turnsOf(rules, words, tape) {
  const out = []; let his = [], mine = [], began = tape[0].state
  for (let i = 1; i < tape.length; i++) {
    const { key, state } = tape[i], was = tape[i - 1].state
    if (key.startsWith('his')) {
      if (out.length) out.at(-1).next = key; his = []; began = state; let q = rules.turned({ ...was, waits: 0 })
      for (const k of key.slice(4).split(';').filter((n) => n && n !== 'end')) { his.push(told(rules, words, q, k, 'your ship')); try { q = rules.step(q, k).state } catch { break } }
    } else if (key === 'end') { const a = rules.see(was), b = rules.see(state); out.push({ began, state: was, cost: [a.me.hull - b.me.hull, a.him.hull - (b.him?.hull ?? 0)], his, mine }); his = []; mine = []; began = state; if (rules.over(state)) break }
    else mine.push(told(rules, words, was, key, 'his ship'))
  }
  return out
}

/** Of a match that was lost, the last turn in which one thing more of hers would have answered it, and what: { n, ways } as `stops` of the rules has them. That is the last turn of all when something could still save her there; else the last one in which the thing without which she would have come through was out already and could be stopped: the Grapple that held her for his ram, a torpedo, a ship.
 *  When nothing could: the turn in which the Grapple took hold, and no ways. null: nothing of the kind. (The lead, 2026-12-23, letters 46 and 47: "Look back opens at the turn in which it could still be answered, and shows there who could.") */
export function answered(rules, turns) {
  const last = turns.at(-1); if (!last || !rules.saves || rules.over(rules.step(last.state, 'end').state) !== 'lost') return null
  const now = rules.saves(last.began).filter((d) => !d.lost); if (now.length) return { n: turns.length - 1, ways: now }
  const claw = (s) => s.him?.ships.filter((q) => q.card === 'claw').map((q) => `s${q.id}`) ?? [], cost = new Map(); for (const e of rules.step(rules.afloat(last.state), 'end').events) { const by = e.t === 'hit' && e.to === 'me' ? e.by : e.t === 'ram' && e.by !== 'me' ? claw(last.state)[0] : null; if (by && e.dmg > 0) cost.set(by, (cost.get(by) ?? 0) + e.dmg) }
  const spare = [...cost.values()].reduce((n, k) => n + k, 0) - rules.see(last.state).me.hull, by = new Set([...cost].filter(([, n]) => n > spare).map(([id]) => id)), hold = claw(last.state).find((id) => by.has(id))
  for (let n = turns.length - 2; n >= 0; n--) { const { began } = turns[n], out = [...began.torps, ...began.him?.ships ?? []].some((q) => by.has(`s${q.id}`)); if (!out) break; const ways = rules.stops(began).filter((q) => by.has(q.id)).flatMap((q) => q.by).filter((d) => !d.lost); if (ways.length) return { n, ways } }
  return hold ? { n: turns.findIndex((q) => claw(q.began).includes(hold)), ways: [] } : null
}

/** Leads through them, and begins with the one that `answered` gives. leave(): he is done with it. */
export function lookBack(t, turns, answer, leave) {
  const { root } = t, esc = t.esc, e = document.createElement('div'); e.className = 'tb-guide back'; root.append(e); root.classList.add('goes-back')
  let i = 0, run = 0, before = false // before: the board shows it without her orders
  const list = (who, cls, all) => `<section class="${cls}"><h3>${who}</h3>${all.length ? `<ul>${all.map((l) => `<li>${named(l)}</li>`).join('')}</ul>` : '<p>No orders</p>'}</section>`
  function draw(plays = false) {
    const q = turns[i], most = Math.max(...turns.map((n) => n.cost[0]))
    const at = e.querySelector('.turns')?.scrollLeft ?? 0 // the row stays where one has pushed it: it went back to its beginning with every tap (a player by hand on a phone, 28 December 2026)
    e.innerHTML = `<nav><div class="turns">${turns.map(({ cost: [a, b] }, n) => `<button data-turn="${n}" class="${n === i ? 'on' : ''}${a && a === most ? ' most' : ''}${n === answer?.n && answer.ways.length ? ' could' : ''}"><b>${n + 1}</b><i>${a > 0 ? `−${a}` : ''}</i><u>${b > 0 ? `−${b}` : ''}</u></button>`).join('')}</div><div class="row"><button data-go="play" class="on">${plays ? 'Playing' : `Play turn ${i + 1}`}</button><button data-go="out">Done</button></div></nav>${list('Your orders', 'mine', q.mine)}${list('His orders', 'his', q.his)}`
    e.querySelector('.turns').scrollLeft = at; e.querySelector('.turns .on').scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  const lay = (state, could) => t.begin({ ...state, shown: 1 }, undefined, { ...nobody, open: true, could, his: () => turns[i].next ?? 'his' })
  /** The turn in which it could be answered stands there as it was before her first order, with whoever could lit, and with her orders when its number is pressed once more; every other one as it was when End turn was pressed. */
  function show(n, given = false) { i = Math.max(0, Math.min(turns.length - 1, n)); run++; before = i === answer?.n && !given; lay(turns[i][before ? 'began' : 'state'], before ? answer.ways : undefined); draw() }
  async function play() { const mine = ++run; if (t.busy) return t.skip(); draw(true); if (before) { before = false; lay(turns[i].state); await new Promise((r) => setTimeout(r, turns[i].mine.length ? 700 : 0)) /* what she ordered stands there first */; if (mine !== run) return } await t.press('end', true); if (mine === run) { if (i + 1 < turns.length) show(i + 1); else draw() } }
  const out = () => { run++; removeEventListener('keydown', keys, true); e.remove(); root.classList.remove('goes-back'); leave() }
  const does = { play, out }
  e.onclick = (ev) => { const b = ev.target.closest('button'); ev.stopPropagation(); if (!b) return; if (b.dataset.go) does[b.dataset.go](); else { const n = +b.dataset.turn; show(n, n === i && before) } }
  const keys = (ev) => { const to = { ArrowLeft: () => show(i - 1), ArrowRight: () => show(i + 1), Enter: play, ' ': play, Escape: out }[ev.key]; if (!to || ev.metaKey || ev.ctrlKey || ev.altKey) return; ev.preventDefault(); ev.stopImmediatePropagation(); if (!ev.repeat) to() }
  addEventListener('keydown', keys, true); show(answer?.n ?? 0)
}
