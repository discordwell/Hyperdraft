// gains.js: what a stop of the road has, what it costs and what it brings, as signs with their numbers and as small pictures (icons.js), one below the map and one at the stop itself. The numbers come in as the rules' own table and the run have them (../../run/table.mjs, ../../run/road.mjs); none is worked out here.
// No sentence stands beside a sign. What can be read is in its box, and names stay names. (The owner, 2026-12-23: "an icon with numbers is all you need".)
import { NEXT, RARE } from '../../run/table.mjs'
import { brief } from './card.js'
import { icon, small, told } from './icons.js'
import { named, PLUS } from './named.js'

const FAMILY = ['craft', 'escort', 'ordnance'], RARITY = { seldom: 'uncommon', old: 'rare' }, esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), big = (t) => t && t[0].toUpperCase() + t.slice(1)
/** So much less, and so much more. */
export const minus = (n) => `\u2212${n}`, plus = (n) => `+${n}`
/** A share as one reads it: 0.5 is 50 %. */
export const share = (q) => `${Math.round(q * 100)}\u00a0%`

/** card, part: the words of one, by its id. kinds: the words of the small foes. of: [family, how rare] of a card. plain: what a refitted card was before; better: what one becomes. trades: the names of the families. */
export function gains({ card, part, kinds = {}, of, plain, better = (id) => id, trades }) {
  const own = (id) => card(id).name !== id, thing = (id, is = !own(id)) => (is ? part(id) : card(id)), says = (w) => brief(w) || w.text
  /** The family of a card, and how rare it is: a plain one has no sign for that. */
  const family = (i, how) => `${icon(FAMILY[i], null, { cls: `t${i}` })}${RARITY[how] ? icon(RARITY[how]) : ''}`
  const api = {
    family, kind: (id) => { const [i, how] = of(plain(id) ?? id) ?? []; return i === undefined ? '' : family(i, how) },
    /** A card or a part by its picture, and how many of it there are. */
    pic(id, { n = null, is, cls = '', more = '' } = {}) { const w = thing(id, is); return `<span class="ic-card${cls && ` ${cls}`}" style="--tone:${w.tone ?? 'var(--bay)'}" ${told('pic', { name: w.name, says: says(w), more })}><i data-pic="${esc(w.pic ?? id)}"><u>${named(w.name)}</u>${plain(id) ? PLUS : ''}</i>${n === null ? '' : `<b>\u00d7${n}</b>`}</span>` },
    /** Small foes, and those who come later: [[turn, kind], ...] as the fight has them. large: they are all there is to see of a stop, so each lies there as the ship it is, and stands together with those who come in the same turn (24 December 2026: under the map a third of the page held six signs of forty pixels). */
    foes(all, large = false) {
      const at = [...new Set(all.map(([t]) => t))].sort((a, b) => a - b), n = (t, k) => all.filter((q) => q[0] === t && q[1] === k).length
      return at.map((t) => `${large ? '<span class="tp-wave">' : ''}${t ? icon('comes', null, { turns: t, his: true }) : ''}${[...new Set(all.filter((q) => q[0] === t).map((q) => q[1]))].map((k) => { const w = kinds[k] ?? card(k); return icon('pic', large && n(t, k) === 1 ? null : `\u00d7${n(t, k)}`, { his: true, pic: small(k, true, large), name: w.name, says: says(w) ?? '' }) }).join('')}${large ? '</span>' : ''}`).join('')
    },
    /** What something costs: { hull, steel, jammed, next } as a signal has it. */
    costs: ({ hull, steel, jammed, next }) => [hull && icon('hull', minus(hull), { harm: true }), steel && icon('steel', minus(steel)), jammed && icon('jammed', plus(jammed), { harm: true }), next && icon('tailed', plus(1), { harm: true, says: `The next fight begins with ${NEXT[next]}.` })].filter(Boolean).join(''),
    /** What it brings: { hull, steel, card: [family, how rare, { is, ship, refitted }], part, refit, strike }. */
    gives({ hull, steel, card: one, part: p, refit, strike }) {
      const [i, how, { is, ship, refitted } = {}] = one ?? []
      return [hull && icon('mend', plus(hull)), steel && icon('steel', plus(steel)), one && `<span class="ic-set">${is ? api.pic(refitted ? better(is) : is) : icon('card', plus(1), { name: `One ${ship ? 'ship' : 'card'}`, says: `${big(RARE[how])}, ${trades[i]}${refitted ? ', refitted' : ''}. It goes into her deck.` })}${is ? '' : family(i, how)}${refitted && !is ? icon('refit') : ''}</span>`, p && icon('part', plus(1), { says: 'The part on its hull. She can have it, and it works in every fight.' }), refit && icon('refit', refit), strike && icon('strike', strike)].filter(Boolean).join('')
    },
  }
  return api
}
