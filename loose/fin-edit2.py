exec(open('/tmp/fin-edit.py').read().split("sub('src/engine")[0])
G='frontend/src/table/games/finance/'
sub(G+'types.ts',[
('''export interface Side {
  capital: number;
  cash: number;
  cash_next_turn: number;
  debt: number;
  rate: number;
  bill: number;
  capital_after_bill: number;
''','''/** A side's Capital and what its next bill does to it: the rules play that on, with everything that happens until then. */
export interface Purse {
  capital: number;
  debt: number;
  rate: number;
  bill: number;
  capital_after_bill: number;
}

export interface Side extends Purse {
  cash: number;
  cash_next_turn: number;
'''),
('''  your_rate: number | null;
  their_rate: number | null;
}
''','''  your_rate: number | null;
  their_rate: number | null;
  /** What each side pays that day for all its Debt. */
  your_bill: number | null;
  their_bill: number | null;
}
'''),
('''/** The Rate that a day's flag shows:''','''/** What the banners, the flags and the bell tell: both sides as the board (or the preview) has them, and as the attack that
 *  is lined up or being blocked leaves them, when there is one. */
export function telling(board: FinanceBoard, preview: { move: Move; board?: unknown } | null | undefined) {
  const then = ahead(preview);
  const attack = !then || !('attack' in then) || isUnsure(then.attack) ? board.attack : then.attack;
  const end = attack?.as_it_stands && !isUnsure(attack.as_it_stands) ? attack.as_it_stands : null;
  const purse = (of: 'now' | 'after', who: Who): Purse => {
    const seen = [of === 'after' ? end?.[who] : undefined, then?.[who], board[who]];
    const read = (key: keyof Purse) => seen.map((side) => num(side?.[key])).find((n) => n !== null) ?? 0;
    return { capital: read('capital'), debt: read('debt'), rate: read('rate'), bill: read('bill'), capital_after_bill: read('capital_after_bill') };
  };
  const tape = [end?.tape, then?.tape, board.tape].find((t): t is Day[] => Array.isArray(t)) ?? [];
  return { now: { you: purse('now', 'you'), foe: purse('now', 'foe') }, after: { you: purse('after', 'you'), foe: purse('after', 'foe') }, tape };
}

/** The Rate that a day's flag shows:'''),
('''  as_it_stands: { your_capital: number; their_capital: number; die: string[] } | null;''','''  as_it_stands: { you: Purse; foe: Purse; tape: Day[]; die: string[] } | null;'''),
])
sub(G+'Street.tsx',[
('''import { ahead, drawn, num, rateOn, type Day, type FinanceBoard } from './types';''','''import { drawn, num, rateOn, telling, type FinanceBoard } from './types';'''),
('''  const then = ahead(preview);
  const days: Day[] = Array.isArray(then?.tape) ? then!.tape : board.tape;
  const pays = (who: Who, rate: unknown) => (num(then?.[who]?.debt) ?? board[who].debt) * (num(rate) ?? 0);
''','''  const { tape: days } = telling(board, preview);
'''),
('''        const you = pays('you', d.your_rate), foe = pays('foe', d.their_rate);
''','''        const you = num(d.your_bill) ?? 0, foe = num(d.their_bill) ?? 0;
'''),
('''  const then = ahead(preview);
  const cap = num(then?.[who]?.capital) ?? board[who].capital;
  const bill = cap > 0 ? num(then?.[who]?.bill) ?? board[who].bill : 0;
  const attack = !then || !('attack' in then) || isUnsure(then.attack) ? board.attack : then.attack;
  const after = num(attack?.as_it_stands?.[who === 'you' ? 'your_capital' : 'their_capital']);
  const hit = after === null || cap <= 0 ? 0 : Math.max(0, cap - after);
  const left = cap - hit - bill;
''','''  const { now, after } = telling(board, preview);
  const cap = now[who].capital, fought = after[who].capital;
  const hit = Math.max(0, cap - fought);
  // Until the bill is paid more may happen than the bill (what dies with the turn, what is gained): the red is what all of it takes.
  const bill = cap > 0 ? Math.max(0, fought - after[who].capital_after_bill) : 0;
  const left = bill || after[who].bill ? after[who].capital_after_bill : fought;
'''),
('''import { isUnsure, type Who } from '../../types';''','''import type { Who } from '../../types';'''),
])
sub(G+'Board.tsx',[
('''  const bill = num(then?.you?.bill) ?? board.you.bill;
''','''  const { you: purse } = telling(board, play.preview).now;
  const bill = Math.max(0, purse.capital - purse.capital_after_bill);
'''),
('''        {!play.hold && end?.kind === 'end' && board.you.bill > 0 && <span className="fi-sum">{num(then?.you?.debt) ?? board.you.debt} Debt × Rate {num(then?.you?.rate) ?? board.you.rate}</span>}''','''        {!play.hold && end?.kind === 'end' && board.you.bill > 0 && purse.debt * purse.rate === bill && <span className="fi-sum">{purse.debt} Debt × Rate {purse.rate}</span>}'''),
('''import { ahead, drawn, list, num, rateOn, type Card, type FinanceBoard } from './types';''','''import { ahead, drawn, list, rateOn, telling, type Card, type FinanceBoard } from './types';'''),
])
sub(G+'beat.ts',[
('''      const set = { [`${seat}.capital`]: Math.max(0, board[seat].capital + n), ...(raw.why === 'rate' ? { [`${seat}.bill`]: 0 } : {}) };
''','''      const left = board[seat].capital_after_bill;
      const set = { [`${seat}.capital`]: Math.max(0, board[seat].capital + n), ...(raw.why === 'rate' ? { [`${seat}.bill`]: 0 } : { [`${seat}.capital_after_bill`]: left + n }) };
'''),
])
