p='beat.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("import { comesMs, endsIt } from './blow';","import { comesMs, endsIt, FLIES_MS } from './blow';")
r("""/** Debt that brings no Attack this turn is told as one thing: the event after it takes the Attack away again. */
const idle = (r: Raw | undefined, then: Raw | undefined): boolean => r?.what === 'debt' && then?.what === 'now' && then.id === r.id && n0(then.attack) === -n0(r.n);
""","""/** Debt that brings no Attack this turn: the event after it takes the Attack away again, and that is no event to be seen. */
const idle = (r: Raw | undefined, then: Raw | undefined): boolean => r?.what === 'debt' && then?.what === 'now' && then.id === r.id && n0(then.attack) === -n0(r.n);
""")
r("""export function inOrder(all: Raw[], last: boolean): Raw[] {
  if (!all.some(strikes)) return all;
  const out = [...all];
""","""export function inOrder(told: Raw[], last: boolean): Raw[] {
  const taken = told.filter((r, i) => idle(told[i - 1], r)), end = told.indexOf(taken[taken.length - 1]) + 1;
  const all = taken.length ? [...told.slice(0, end).filter((r) => !taken.includes(r)), ...taken, ...told.slice(end)] : told; // all who get that Debt get it at once
  if (!all.some(strikes)) return all;
  const out = [...all];
""")
r("""      return { kind: 'air', targets: [id], set: { ...more(id, 'debt', n), ...more(id, 'attack', n) }, words: n > 0 ? `Debt +${n}` : `Debt −${-n}`, good: n < 0, says: borrowed ? null : line(`${named(id)} has ${Math.abs(n)} ${n > 0 ? 'more' : 'less'} Debt`) };""",
"""      const ids = together((r) => r.what === 'debt' && r.n === n);
      if (!ids) return null;
      const idles = (c: string) => all.slice(at).some((r) => r.what === 'now' && idle({ what: 'debt', id: c, n }, r));
      return {
        kind: 'air', targets: ids, words: n > 0 ? `Debt +${n}` : `Debt −${-n}`, good: n < 0, much: Math.abs(n), says: borrowed ? null : line(`${both(ids)} ${ids.length > 1 ? 'have' : 'has'} ${Math.abs(n)} ${n > 0 ? 'more' : 'less'} Debt${ids.every(idles) ? ', and no Attack from it this turn' : ''}`),
        set: Object.assign({}, ...ids.map((c) => ({ ...more(c, 'debt', n), ...(!idles(c) && more(c, 'attack', n)) }))),
      };""")
r("""      if (!home || !ids) return null;
      const joined""","""      if (!home || !ids || all.slice(0, at).some((r) => idle(r, raw))) return null;
      const joined""")
r("""      // A Trader that is played stands there before what it does; one that does nothing more just comes to stand.
      if (!now || !(played ? all.slice(at + 1).some((r) => DOES.test(r.what ?? '')) : stays)) return null;""",
"""      // A Trader that is played stands there before what it does, and theirs before what they do next. Yours that does nothing more just comes to stand: nobody waits for it.
      if (!now || !(played ? seat === 'foe' || all.slice(at + 1).some((r) => DOES.test(r.what ?? '')) : stays)) return null;""")
r("""      return { kind: 'come', by: seat, down: true, says: null, set: { ...set, [`${seat}.hand`]: hand.filter((c) => c !== id), ...(seat === 'you' && { 'you.cash': Math.max(0, cash - (card?.cost ?? 0)) }) } };""",
"""      return { kind: 'come', by: seat, down: true, says: null, lasts: comesMs(now.cost ?? 1) / (seat === 'you' ? OWN : THEIRS), set: { ...set, ...(seat === 'you' && { 'you.hand': board.you.hand.filter((c) => c !== id), ...pays(card?.cost) }) } };""")
r("""      const { hand, cash } = board[seat];
""","")
r("""    case 'spring':
      return {
        kind: 'spring', by: seat, says: `springs ${String(raw.card ?? step.board.cards[id]?.name ?? 'a face-down order')}`, source: id, targets: [String(raw.at)], order: step.board.cards[id] ?? { ...card, name: raw.card },
        set: { [`${seat}.face_down`]: board[seat].face_down.filter((c) => c !== id) },
      };
""","""    case 'spring': {
      // It comes out of its envelope and is read; then what is painted on it flies at all it is for, and is there as the next beat begins.
      const next = all.findIndex((r, i) => i > at && r.what === 'spring'), does = all.slice(at + 1, next < 0 ? undefined : next);
      const hit = [...new Set(does.flatMap((r) => (r.id && SIDES.some((s) => board[s].floor.includes(r.id!)) ? [r.id] : [])))];
      const its = step.board.cards[id] ?? card;
      return { kind: 'spring', by: seat, says: `springs ${String(raw.card ?? its?.name ?? 'a face-down order')}`, source: id, targets: hit.length ? hit : [String(raw.at)], thrown: its?.draw, at: hit.length ? hit : [String(raw.at)], lasts: 1.6, set: { [`${seat}.face_down`]: board[seat].face_down.filter((c) => c !== id) } };
    }
""")
open(p,'w').write(s)
p='blow.ts'; s=open(p).read()
r("""/** Whether a side is out""","""/** What an order throws has got there after this long at the usual pace. */
export const FLIES_MS = 350;
/** How long a Trader that comes is filled with air, by what it costs; and from when on it hangs there and may act, its way down with it. */
export const fillsMs = (cost: number): number => 430 + 60 * Math.min(7, cost);
export const comesMs = (cost: number): number => 300 + 0.62 * fillsMs(cost);

/** Whether a side is out""")
open(p,'w').write(s)
p='Trader.tsx'; s=open(p).read()
r("ms = 430 + 60 * Math.min(7, cost), pan =","come = table.beat?.kind === 'come' ? table.beatMs : Infinity, ms = fillsMs(cost) * Math.max(0.5, Math.min(1, come / comesMs(cost) + 0.12)), pan =")
r("import { cheer, outOfCard, shakes } from './Blows';","import { comesMs, fillsMs } from './blow';\nimport { cheer, outOfCard, shakes } from './Blows';")
open(p,'w').write(s)
p='Board.tsx'; s=open(p).read()
r("""      {sprung && <div className="fi-sprung"><Face id="" card={sprung} size="large" /></div>}
""","")
r("""  const sprung = beat?.kind === 'spring' ? (beat.order as Card) : null;
""","")
open(p,'w').write(s)
