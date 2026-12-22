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
      return { kind: 'blow', striker: a, struck: b, back: Number(raw.back) > 0, set: { ...more(b, 'health', -Number(raw.there)), ...more(a, 'health', -Number(raw.back)) } };
    }
    case 'hurt': {
      // The two blows of a clash have been shown with it.
      const clash = [all[at - 1], all[at - 2]].find((r) => r?.what === 'clash');
      const its = clash && ((id === clash.blocker && n === clash.there) || (id === clash.attacker && n === clash.back));
      if (its || !home) return null;
      return { kind: 'hurt', source: raw.by && raw.by !== id ? raw.by : null, targets: [id], set: more(id, 'health', -n) };
    }
    case 'capital': {
      const set = { [`${seat}.capital`]: board[seat].capital + n };
      if (raw.why === 'attack') return { kind: 'blow', striker: raw.by, struck: seat, set };
      const words = raw.why === 'rate' ? 'The bill' : raw.why === 'due' ? 'Its Debt falls due' : raw.why === 'dry' ? 'No cards left' : undefined;
      return { kind: raw.why === 'rate' ? 'bill' : 'capital', source: null, targets: [seat], set, words, good: n > 0 };
    }
    case 'debt':
      // Your own hand has just done it; what they borrow is worth seeing.
      if (!home || (step.by === 'you' && (step.kind === 'borrow' || step.kind === 'repay'))) return null;
      return { kind: 'air', targets: [id], set: { ...more(id, 'debt', n), ...more(id, 'attack', n) }, words: n > 0 ? `Debt +${n}` : `Debt −${-n}`, good: n < 0 };
    case 'grow':
    case 'now':
      if (!home) return null;
      return { kind: 'grow', targets: [id], good: true, set: { ...more(id, 'attack', Number(raw.attack)), ...more(id, 'health', Number(raw.health)) } };
    case 'come': {
      const now = step.board.cards[id];
      if (id === step.source || !now || !step.board[seat].floor.includes(id)) return null;
      return { kind: 'come', set: { [`cards.${id}`]: now, [`${seat}.floor`]: [...board[seat].floor, id] } };
    }
    case 'leave':
      if (!home || raw.to === 'hand') return null;
      return { kind: 'burst', burst: [id], set: { [`${home}.floor`]: board[home].floor.filter((c) => c !== id) } };
    case 'take':
      if (!home || home === seat) return null;
      return { kind: 'take', set: { [`${id}.side`]: seat, [`${home}.floor`]: board[home].floor.filter((c) => c !== id), [`${seat}.floor`]: [...board[seat].floor, id] } };
    case 'spring':
      return {
        kind: 'spring', source: id, targets: [String(raw.at)], order: step.board.cards[id] ?? { ...card, name: raw.card },
        set: { [`${seat}.face_down`]: board[seat].face_down.filter((c) => c !== id) },
      };
    case 'insured': return { kind: 'insured', targets: [id], words: 'Insured', good: true };
    case 'link': return { kind: 'bet', source: id, targets: [String(raw.to)], words: 'Bet' };
    case 'rate': return { kind: 'rate', targets: ['tape'], words: `Rate ${n > 0 ? '+' : '−'}${Math.abs(n)}` };
    case 'tape': return { kind: 'rate', targets: ['tape'], words: `Rate ${String(raw.rate)}` };
    case 'burn': return { kind: 'burn', targets: [seat], words: 'Hand full' };
    default: return null;
  }
}
