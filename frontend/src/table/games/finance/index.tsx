/** Finance: a parade on Wall Street. Every Trader is a balloon; its Debt is the air in it, and the Rate is the weather. */
import { still } from '../../kit/motion';
import { toReader } from '../../kit/sides';
import { defineGame } from '../../module';
import { FinanceTable } from './Board';
import { beat } from './beat';
import { landsIn } from './blow';
import { blowUp, Ending } from './Ending';
import { Face } from './Face';
import { freshIn, freshMs, KEPT_MS } from './Hand';
import { goesOn } from './goes';
import TERMS from './terms.json';
import { BillScreen, BorrowScreen, Door, DeckBalloon, Leads } from './Screens';
import { Slip } from './signs';
import { together } from './Stroke';
import { withSigns } from './Told';
import { TurnSign } from './Turn';
import { anchorSlug } from '../../../wiki/anchors';
import { PACES, readPace } from '../../memory';
import type { Beat } from '../../types';
import { num, type Card, type FinanceBoard } from './types';
import { endMove, endWord, tell } from './words';
import lesson from './lesson.json';
import './finance.css';
import './read.css';
import './lesson.css';

/** The words of its text that a stranger may not know: Attack, Health and Cash are drawn on every card. */
const termsIn = (card: Card) => ['Rate', 'Credit', 'Debt', 'Capital'].filter((t) => card.text?.includes(t));

/** The dashed places under a Trader. */
const room = (card: Card) => Math.max(0, (num(card.credit) ?? 0) - (num(card.debt) ?? NaN)) || 0;

const KINDS: Record<Card['kind'], string> = { trader: 'Trader', gear: 'Gear, worn by a Trader', order: 'Order', hidden: 'Order, laid face down', fixture: 'Fixture' };

/** "Play Groundhog: leave the Rate at 0" beside the card itself: "Leave the Rate at 0". */
const wayWord = (label: string) => { const way = label.split(': ')[1]; return way && way[0].toUpperCase() + way.slice(1); };

export default defineGame<FinanceBoard>({
  id: 'finance',
  name: 'Finance',
  line: 'Bring their Capital to 0. Borrow for Cash and Attack now, and pay for it every turn at the day’s Rate. You see the Rate three days ahead.',
  theme: {
    '--t-ground': '#1f1b3d', '--t-ink': '#fff6e2', '--t-panel': '#fff8ea', '--t-panel-ink': '#241a3a', '--t-accent': '#0f6d63', '--t-accent-ink': '#fff8ea',
    '--t-can': '#ffd84a', '--t-aim': '#1d1430', '--t-good': '#1c8a52', '--t-bad': '#c9252b', '--t-font': "'Besley', Georgia, serif", '--t-display': "'Besley', Georgia, serif",
    '--t-radius': '10px', '--t-card-w': '132px',
  },
  fonts: 'https://fonts.googleapis.com/css2?family=Besley:wght@500;600;700;800;900&display=swap',
  drifts: 'swings', // it hangs from its thread under a balloon
  Board: FinanceTable,
  dealsItself: true,
  Face,
  Picture: Door,
  DeckFace: DeckBalloon,
  DeckStands: Leads,
  wiki: true,
  terms: TERMS,
  plain: ['Capital', 'Cash', 'Debt', 'Credit', 'Rate', 'Attack', 'Health', 'Spent'], // what the two pages before the first match are about, and what the table shows
  says: (card, where) => (where === 'table' ? [] : card.kind === 'trader' || card.kind === 'order' ? ['name', 'line', 'text'] : ['name', 'text']),
  about: (card, _, board) => ({
    line: card.kind && card.kind !== 'trader' && !card.face_down ? KINDS[card.kind] : undefined,
    wiki: card.face_down ? undefined : `card-${anchorSlug(card.name)}`,
    text: card.face_down ? 'It springs by itself, in your turn, when what is written on it happens.' : toReader(card),
    now: card.face_down ? undefined : [
      card.due_if_it_dies ? `If it dies ${card.side === 'foe' ? 'they' : 'you'} pay ${card.due_if_it_dies}.` : null,
      room(card) ? `Can take ${room(card)} more Debt.` : null,
      board.phase === 'deal' && card.kind === 'trader' && card.credit ? `Its dashed slips are its Credit: you can borrow ${card.credit} on it.` : null, // the first hand is where one meets them (2026-12-29)
      card.debt_taken_this_turn && card.side === 'you' ? `${card.debt_taken_this_turn} Debt taken this turn: you can pay it back from the next.` : null,
      card.spent && !(board.phase === 'block' && card.side === 'you') ? 'Spent: it cannot block until its side’s next turn.' : card.just_came && card.side === 'you' && !card.can_attack ? 'It came this turn and can attack from the next.' : null,
      card.bet_against ? `Bet against ${card.bet_against}.` : null,
      card.holds_cash ? `It holds ${card.holds_cash} Cash.` : null,
      // One with a use of its own is laid on whoever it is for: nothing on it told how, nor from when on (2026-12-29).
      card.side !== 'you' || card.used_this_turn === undefined || board.phase !== 'main' ? null : card.used_this_turn ? 'Used this turn.' : card.kind === 'trader' ? (card.just_came ? 'It can do this from your next turn.' : 'Drag it onto the Trader that is to die.') : card.holds_cash ? 'Drag it onto the Trader that is to get it.' : null,
      ...[...new Set((card.gear ?? []).map((g) => g.name))].map((name) => {
        const same = card.gear!.filter((g) => g.name === name);
        return `Wears ${same.length > 1 ? `${same.length} ` : ''}${name}${same[0].text ? `: ${toReader(same[0])}` : '.'}`; // two pairs of boots said the same thing twice (2026-12-29)
      }),
    ].filter(Boolean).join('\n'),
    terms: [...(card.keywords ?? []).map((k) => ({ fast: 'Fast', slips: 'Slips past', tramples: 'Tramples', insured: 'Insured' })[k] ?? ''), ...termsIn(card), ...(card.credit ? ['Debt'] : [])],
  }),
  signs: withSigns,
  emptyDeck: 'Every draw from an empty library costs Capital: 1, then 2, then 3.',
  intro: [
    { title: 'Borrow on your Traders', text: 'Drag a Trader onto the pump to borrow. You get 1 Cash to spend this turn, and the Trader has 1 more Attack. That is 1 Debt, and you can take more.', picture: <BorrowScreen /> },
    { title: 'You pay for it when your turn ends', text: 'Each Debt then costs you as much Capital as today’s Rate. The flags over the street show the Rate of today and of the next three days. Whoever has 0 Capital has lost.', picture: <BillScreen /> },
  ],
  lesson,
  tell,
  beat,
  goesOn,
  cause: (over, _last, _page, whose) => (over.won === null ? over.cause : `${whose(over.won ? 'foe' : 'you')} Capital is gone`),
  turnName: (board) => (board.phase === 'deal' ? 'Opening hand' : `Day ${board.turn}`),
  yourMove: (board) => (board.phase === 'block' ? 'They attack' : undefined),
  banner: (board) => (board.phase === 'main' ? 'Your turn' : null),
  endMove,
  endWord,
  // "Take one": the cards lie there open, and Undo puts back the one that was taken. Where something new was turned up by it a finger points it out first.
  atOnce: (move, _board, touch) => move.kind === 'pick' && !(touch && move.chance),
  together,
  showsWay: (move) => move.kind === 'borrow' || move.kind === 'repay',
  goesHome: true, // its gavel stayed up, its arrow hung on the pointer, and one had to press "Put back" (2026-12-29)
  pickWord: (move) => ({ block: 'Step in', unblock: 'Call back', pick: 'Take it' }[move.kind] ?? move.label), // who and whom is ringed in the street
  lands: (of, has) => landsIn(of as Beat, has ?? 500),
  ends: (steps) => { // the banner falls, the strings are let go (`Ending` in Life.tsx)
    const last = steps[steps.length - 1];
    if (!last) return 1500;
    const { you, foe } = last.board, won = you.capital > 0 && (foe.capital <= 0 || last.by === 'foe');
    blowUp(won);
    // As long as there is something to see: Traders that fly off, or only the banner until it is down (2026-12-24); given up, all of it goes at once.
    const fly = last.label === 'conceded' ? 0 : (won ? foe : you).floor.length;
    return fly ? Math.min(2700, (won ? 1800 : 2300) + 90 * (fly - 1)) : 1500; // theirs have less far to go to the roofs than yours
  },
  Ending,
  TurnSign,
  // Who bursts, two who become one and a banner that is torn have the street to themselves before the next thing begins, in parts of the pace.
  leaves: (step, before) => {
    const fresh = step.by === 'you' ? freshIn(before, step.board).length : 0;
    const kept = before.phase === 'deal' && step.board.phase !== 'deal' && !still() ? KEPT_MS : 0; // they go down to the ledge, and only then the turn is called
    if (fresh || kept) return ((fresh ? freshMs(fresh) : 0) + kept) / PACES[readPace()];
    const all = (['you', 'foe'] as const).map((who) => ({ gone: before[who].floor.filter((id) => !step.board.you.floor.includes(id) && !step.board.foe.floor.includes(id)).length, lost: before[who].capital - step.board[who].capital }));
    const gone = all[0].gone + all[1].gone, lost = Math.max(all[0].lost, all[1].lost), its = step.kind === 'play' && step.source ? step.board.cards[step.source] : undefined;
    return Math.max(gone > 2 ? 0.6 : gone ? 0.36 : 0, lost >= 7 ? 0.55 : lost > 0 ? 0.32 : 0, its?.kind === 'trader' && (its.cost ?? 0) >= 5 ? 0.4 : 0);
  },
  modeName: (move) => (move.kind === 'borrow' || move.kind === 'repay' ? <span className="fi-way" role="img" aria-label={`${move.kind === 'borrow' ? 'Borrow' : 'Pay back'} ${move.x}`}><Slip>{move.x}</Slip></span> : move.kind === 'use' ? 'Use it' : move.kind === 'play' ? wayWord(move.label) : undefined),
  dies: (from, to, card) => /\.(floor|fixtures|face_down)$/.test(from) && (to === null ? !!card.token : /discard/.test(to)), // a discard lies open: what is in none is back in a hand
});
