import re,sys
p='beat.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("import { endsIt } from './blow';","import { comesMs, endsIt } from './blow';")
r("""const n0 = (v: unknown): number => num(v) ?? 0;
""","""const n0 = (v: unknown): number => num(v) ?? 0;
/** What a beat that `lasts` 1 has at the usual pace, in ms: of your own move, and of theirs. */
const OWN = 546, THEIRS = 390;
/** Debt that brings no Attack this turn is told as one thing: the event after it takes the Attack away again. */
const idle = (r: Raw | undefined, then: Raw | undefined): boolean => r?.what === 'debt' && then?.what === 'now' && then.id === r.id && n0(then.attack) === -n0(r.n);
""")
r("""  const sideOf = (r: Raw)""","""  /** What you play is paid as it is let go, not when all it does is over. */
  const pays = (cost: unknown) => ({ 'you.cash': Math.max(0, board.you.cash - n0(cost)) });
  const sideOf = (r: Raw)""")
r("""      return { kind: 'throw', thrown: its.draw, at: aims, lasts: 0.9, ...(seat === 'you' && { set: { 'you.hand': board.you.hand.filter((c) => c !== id) } }) };""",
"""      const alone = !all.slice(at + 1).some((r) => DOES.test(r.what ?? '')); // else what it does is heard as it gets there
      return { kind: 'throw', thrown: its.draw, at: aims, alone, lasts: seat === 'you' ? FLIES_MS / OWN : FLIES_MS / THEIRS, ...(seat === 'you' && { set: { 'you.hand': board.you.hand.filter((c) => c !== id), ...pays(card?.cost) } }) };""")
r("""{ 'you.hand': board.you.hand.filter((c) => c !== step.source) }) } };""","""{ 'you.hand': board.you.hand.filter((c) => c !== step.source), ...pays(board.cards[step.source ?? '']?.cost) }) } };""")
open(p,'w').write(s)
