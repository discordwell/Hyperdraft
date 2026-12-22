// page.js: one fight on a page of its own: the state, going back, the end of the turn, and the few things round the board
import * as T from '../gunline/rules.mjs'
import { mountFight } from './fight.js'
import { svg } from './signs.js'
import { sound, mute } from './sound.js'
import * as W from './words.js'
const $ = (id) => document.getElementById(id), q = new URLSearchParams(location.search), ROAD = { first: 'dawn', hard: 'noon', boss: 'sunset' }
const set = { fight: ROAD[q.get('fight')] ? q.get('fight') : 'first', deck: T.DECKS[q.get('deck')] ? q.get('deck') : 'starter', seed: +q.get('seed') || 1, sound: true }
let S, past = [], first = 0
const fight = mountFight($('fight'), { rules: T, act, sound, still: q.has('still'), onPlan: hud })
fight.onHull = (hp) => hull(hp, hp)
function hull(now, then) { $('hull').style.setProperty('--now', now / S.max); $('hull').style.setProperty('--then', Math.max(0, then) / S.max); $('hullN').innerHTML = `<b>${now}</b>${then !== now ? `<u></u><b class="to">${Math.max(0, then)}</b>` : ''}<small>/${S.max}</small>` }
function hud(s, fc, by) {
  hull(S.hp, fc.health); const n = by.me.n, e = $('end'), won = fc.over === 'won'; e.className = fc.over === 'lost' ? 'lost' : n ? 'hurt' : 'fine'; $('cost').innerHTML = won ? svg('flag') : fc.over === 'lost' ? svg('wreck') : n ? `−${n}` : '−0'; e.setAttribute('aria-label', `End turn. ${fc.over === 'lost' ? 'You are wrecked.' : `Lose ${n} hull.`}`)
  $('undo').disabled = !past.length || fight.busy; $('turn').textContent = `Turn ${S.turn}`; $('louder').hidden = S.turn < T.K.LONG - 2; $('louder').textContent = S.turn < T.K.LONG ? `Louder in ${T.K.LONG - S.turn}` : `All hit +${S.turn - T.K.LONG + 1}`
  $('deck').textContent = S.draw.length; $('used').textContent = S.gone.length; $('up').innerHTML = S.drill ? `${svg('drill')}+${S.drill}` : ''
}
function act(a) { let r; try { r = T.step(S, a) } catch { sound('no'); return } const drew = r.events.some((e) => e.t === 'draw'); past.push(S); if (drew) past = []; S = r.state; fight.show(S, { deal: false }) }
function undo() { if (!past.length || fight.busy) return; S = past.pop(); sound('pick'); fight.show(S) }
function end() { if (fight.busy) { fight.hurry(); return } if (T.over(S)) return; const was = S, r = T.step(S, { kind: 'end' }); past = []; $('undo').disabled = true; S = r.state; document.body.classList.add('playing'); fight.play(was, r.events, r.state, () => { document.body.classList.remove('playing'); fight.show(S, { deal: true }); if (T.over(S)) result() }, +q.get('quick') || 1) }
function result() { const won = T.over(S) === 'won'; sound(won ? 'won' : 'lost'); $('over').hidden = false; $('over').innerHTML = `<div class="panel ${won ? 'won' : 'lost'}"><h2>${won ? 'The road is clear' : 'Wrecked'}</h2><p>${S.turn - (won ? 0 : 0)} ${S.turn === 1 ? 'turn' : 'turns'}, ${first - S.hp} hull lost</p><div class="row"><button data-go="again">Same again</button><button data-go="new" class="go">Next one</button></div></div>` }
function begin() { S = T.start({ seed: set.seed, fight: set.fight, deck: T.DECKS[set.deck] }); first = S.hp; past = []; $('over').hidden = $('menu').hidden = true; $('souvenirs').innerHTML = S.arts.map((a) => `<span data-a="${a}" title="${W.SOUVENIR[a][0]}. ${W.SOUVENIR[a][1](T.ARTIFACTS[a])}">${svg(a)}</span>`).join(''); fight.show(S, { where: ROAD[set.fight], fresh: true }) }
function menu() { const pick = (k, list) => `<div class="pick">${Object.entries(list).map(([id, [n, t]]) => `<button data-${k}="${id}" class="${set[k] === id ? 'on' : ''}"><b>${n}</b><small>${t}</small></button>`).join('')}</div>`; $('menu').hidden = false; $('menu').innerHTML = `<div class="panel"><h3>Road</h3>${pick('fight', W.FIGHT)}<h3>Deck</h3>${pick('deck', W.DECK)}<div class="row"><button data-go="sound">Sound ${set.sound ? 'on' : 'off'}</button><button data-go="back">Back</button><button data-go="new" class="go">Drive</button></div></div>` }
for (const id of ['menu', 'over']) $(id).onclick = (v) => { const b = v.target.closest('button'), d = b?.dataset; if (!b) { if (id === 'menu' && v.target === $('menu')) $('menu').hidden = true; return } if (d.fight) set.fight = d.fight; if (d.deck) set.deck = d.deck; if (d.go === 'new') { set.seed = 1 + Math.floor(Math.random() * 9999); return begin() } if (d.go === 'again') return begin(); if (d.go === 'back') { $('menu').hidden = true; return } if (d.go === 'sound') { set.sound = !set.sound; mute(!set.sound) } menu() }
$('menuB').onclick = menu; $('undo').onclick = undo; $('end').onclick = end
const pile = (list) => { const n = {}; for (const c of [...list].sort()) n[c] = (n[c] || 0) + 1; return Object.entries(n).map(([c, k]) => `${k} ${W.cardName(c)}`).join('\n') || 'Empty' }
for (const [id, k] of [['deckP', 'draw'], ['usedP', 'gone']]) $(id).onpointerenter = () => { $(id).title = pile(S[k]) }
addEventListener('keydown', (v) => { if (v.metaKey || v.ctrlKey || v.altKey) return; const k = v.key.length === 1 ? v.key.toLowerCase() : v.key; if (k === 'e' || k === 'Enter') { v.preventDefault(); return $('over').hidden ? end() : begin() } if (k === 'z' || k === 'u') return undo(); if (fight.key(k)) v.preventDefault(); else if (k === 'Escape') $('menu').hidden ? menu() : ($('menu').hidden = true) })
begin()
window.drive = { get S() { return S }, set S(s) { S = s; past = []; fight.show(S, { fresh: true }) }, T, fight, act, end, undo, set, begin, fc: () => T.forecast(S) }
