/** What the server says happened inside a move (`beats` in `src/table/games/finance.py`), as the frame shows it. */
import type { Beat, Step, Who } from '../../types';
import { num, type Card, type FinanceBoard } from './types';

type Raw = Record<string, unknown> & { what?: string; id?: string; seat?: Who; n?: number; by?: string };
const SIDES: Who[] = ['you', 'foe'];

export function beat(raw: Raw, board: FinanceBoard, step: Step<FinanceBoard>): Beat | null {
  const all = step.beats as unknown as Raw[];
  const at = all.indexOf(raw);
  const { id = '', n = 0, seat = 'you' } = raw;
  const card = board.cards[id] as Card | undefined;
  const home = SIDES.find((s) => board[s].floor.includes(id));
  /** What the log calls it, always from your side of the street: "your Fox 2", "their Hawk". */
  const named = (of: unknown): string => {
    const c = [board.cards[String(of)], step.board.cards[String(of)]].find((one) => typeof (one as Card | undefined)?.name === 'string') as Card | undefined;
    return !c ? 'somebody' : `${c.side === 'you' ? 'your ' : ''}${c.called ?? c.name}`;
  };
  const line = (said: string) => said[0].toUpperCase() + said.slice(1);
  /** A number of a Trader that stands there, and what it has become. */
  const more = (of: string, key: 'attack' | 'health' | 'debt', by: number) => {
    const c = board.cards[of] as Card | undefined;
    const was = num(c?.[key]);
    return was === null || !SIDES.some((s) => board[s].floor.includes(of)) ? {} : { [`${of}.${key}`]: was + by };
  };
  switch (raw.what) {
    case 'play': {
      // An order goes to what it is for. (A Trader and a fixture come to stand, and need no throw.)
      const its = step.board.cards[id];
      if (!its || typeof its.draw !== 'string' || (its.kind !== 'order' && its.kind !== 'gear')) return null;
      const stands = (t: unknown): t is string => typeof t === 'string' && SIDES.some((s) => board[s].floor.includes(t) || board[s].fixtures.includes(t) || board[s].face_down.includes(t));
      const hit = all.slice(at + 1).filter((r) => /^(hurt|debt|leave|now|grow|take)$/.test(r.what ?? '')).map((r) => r.id);
      const seats = all.slice(at + 1).filter((r) => r.what === 'capital').map((r) => r.seat as string);
      const aims = [raw.aims as unknown[], hit].map((ids) => [...new Set((ids ?? []).filter(stands))]).find((ids) => ids.length) ?? [...new Set(seats)];
      return aims.length ? { kind: 'throw', thrown: its.draw, at: aims, lasts: 0.9 } : null;
    }
    case 'clash': {
      const a = String(raw.attacker), b = String(raw.blocker);
      return { kind: 'blow', striker: a, struck: b, back: Number(raw.back) > 0, says: line(`${named(a)} hits ${named(b)} for ${raw.there}${Number(raw.back) > 0 ? ` and takes ${raw.back}` : ''}`), set: { ...more(b, 'health', -Number(raw.there)), ...more(a, 'health', -Number(raw.back)) } };
    }
    case 'hurt': {
      // The two blows of a clash have been shown with it.
      const clash = [all[at - 1], all[at - 2]].find((r) => r?.what === 'clash');
      const its = clash && ((id === clash.blocker && n === clash.there) || (id === clash.attacker && n === clash.back));
      if (its || !home) return null;
      return { kind: 'hurt', source: raw.by && raw.by !== id ? raw.by : null, targets: [id], set: more(id, 'health', -n), says: line(`${named(id)} takes ${n} damage`) };
    }
    case 'capital': {
      const set = { [`${seat}.capital`]: board[seat].capital + n };
      if (raw.why === 'attack') return { kind: 'blow', striker: raw.by, struck: seat, set, by: seat, says: `loses ${-n} Capital to ${named(raw.by)}` };
      const it = board.cards[raw.by ?? ''] as Card | undefined;
      const card = raw.why && !/^(rate|due|dry|gain)$/.test(raw.why as string); // the card that does it: named, and seen to do it while it stands there
      const source = it && SIDES.some((s) => board[s].floor.includes(raw.by!)) ? raw.by! : null;
      const why = raw.why === 'due' ? ` for the Debt of ${named(raw.by)}` : raw.why === 'dry' ? ': no card left to draw' : card ? ` to ${source ? named(source) : String(raw.why)}` : source ? ` from ${named(source)}` : '';
      const says = raw.why === 'rate' ? `pays the bill of ${-n} Capital` : `${n > 0 ? 'gains' : 'loses'} ${Math.abs(n)} Capital${why}`;
      const words = raw.why === 'rate' ? 'The bill' : raw.why === 'due' ? 'Its Debt falls due' : raw.why === 'dry' ? 'No cards left' : undefined;
      return { kind: raw.why === 'rate' ? 'bill' : 'capital', source, targets: [seat], set, words, good: n > 0, by: seat, says };
    }
    case 'debt':
      // Your own hand has just done it; what they borrow is worth seeing.
      if (!home || (step.by === 'you' && (step.kind === 'borrow' || step.kind === 'repay'))) return null;
      return { kind: 'air', targets: [id], set: { ...more(id, 'debt', n), ...more(id, 'attack', n) }, words: n > 0 ? `Debt +${n}` : `Debt −${-n}`, good: n < 0, says: line(`${named(id)} has ${Math.abs(n)} ${n > 0 ? 'more' : 'less'} Debt`) };
    case 'grow':
    case 'now':
      if (!home) return null;
      return { kind: 'grow', targets: [id], good: true, set: { ...more(id, 'attack', Number(raw.attack)), ...more(id, 'health', Number(raw.health)) } };
    case 'come': {
      const now = step.board.cards[id];
      if (id === step.source || !now || !step.board[seat].floor.includes(id)) return null;
      return { kind: 'come', by: seat, says: `gets ${((now as Card).called ?? now.name).replace(/^their /, '')}`, set: { [`cards.${id}`]: now, [`${seat}.floor`]: [...board[seat].floor, id] } };
    }
    case 'leave':
      if (!home || raw.to === 'hand') return null;
      return { kind: 'burst', burst: [id], says: line(`${named(id)} dies`), set: { [`${home}.floor`]: board[home].floor.filter((c) => c !== id) } };
    case 'take':
      if (!home || home === seat) return null;
      return { kind: 'take', by: seat, says: `takes over ${named(id)}`, set: { [`${id}.side`]: seat, [`${home}.floor`]: board[home].floor.filter((c) => c !== id), [`${seat}.floor`]: [...board[seat].floor, id] } };
    case 'spring':
      return {
        kind: 'spring', by: seat, says: `springs ${String(raw.card ?? step.board.cards[id]?.name ?? 'a face-down order')}`, source: id, targets: [String(raw.at)], order: step.board.cards[id] ?? { ...card, name: raw.card },
        set: { [`${seat}.face_down`]: board[seat].face_down.filter((c) => c !== id) },
      };
    case 'insured': return { kind: 'insured', targets: [id], words: 'Insured', good: true, says: line(`${named(id)} is insured: it stays, and its Debt is gone`) };
    case 'link': return { kind: 'bet', source: id, targets: [String(raw.to)], words: 'Bet', says: line(`${named(id)} bets against ${named(raw.to)}`) };
    case 'rate': return { kind: 'rate', targets: ['tape'], words: `Rate ${n > 0 ? '+' : '−'}${Math.abs(n)}`, says: `The Rate is ${Math.abs(n)} ${n > 0 ? 'higher' : 'lower'}` };
    case 'tape': return { kind: 'rate', targets: ['tape'], words: `Rate ${String(raw.rate)}`, says: `The Rate of day ${String(raw.day)} is now ${String(raw.rate)}` };
    case 'burn': return { kind: 'burn', targets: [seat], words: 'Hand full', by: seat, says: 'has a full hand: the card drawn is lost' };
    default: return null;
  }
}
