/** Finance: a parade on Wall Street. Every Trader is a balloon; its Debt is the air in it, and the Rate is the weather. */
import { defineGame } from '../../module';
import { FinanceTable } from './Board';
import { beat } from './beat';
import { Face } from './Face';
import { BillScreen, BorrowScreen, Door, DeckBalloon } from './Screens';
import type { Card, FinanceBoard } from './types';
import { endMove, endWord, tell } from './words';
import './finance.css';

const KINDS: Record<Card['kind'], string> = { trader: 'Trader', gear: 'Gear, worn by a Trader', order: 'Order', hidden: 'Order, laid face down', fixture: 'Fixture' };

export default defineGame<FinanceBoard>({
  id: 'finance',
  name: 'Finance',
  line: 'Get rich on borrowed money before the bill comes.',
  theme: {
    '--t-ground': '#1f1b3d', '--t-ink': '#fff6e2', '--t-panel': '#fff8ea', '--t-panel-ink': '#241a3a', '--t-accent': '#0f6d63', '--t-accent-ink': '#fff8ea',
    '--t-can': '#ffd84a', '--t-aim': '#1d1430', '--t-good': '#1c8a52', '--t-bad': '#c9252b', '--t-font': "'Besley', Georgia, serif", '--t-display': "'Besley', Georgia, serif",
    '--t-radius': '10px', '--t-card-w': '132px',
  },
  fonts: 'https://fonts.googleapis.com/css2?family=Besley:wght@500;600;700;800;900&display=swap',
  Board: FinanceTable,
  Face,
  Picture: Door,
  DeckFace: DeckBalloon,
  wiki: false,
  terms: {
    Capital: 'What you live on. At 0 you are out.',
    Cash: 'What you spend on cards. It comes back full every turn, one more each time, up to 5.',
    Credit: 'How much Debt a Trader can carry.',
    Debt: 'Borrowed: 1 Cash at once and +1 Attack while it lies there. At the end of your turn each Debt costs the day’s Rate. A Trader that dies leaves you its Debt to pay.',
    Rate: 'What each Debt costs at the end of your turn. It changes every day, and the next three days are known.',
    Fast: 'Can attack the turn it comes.',
    'Slips past': 'Cannot be blocked.',
    Tramples: 'What its blocker cannot take goes on to their Capital.',
    Insured: 'The first time it would die it stays, and its Debt is wiped out.',
  },
  about: (card) => ({
    line: card.kind && !card.face_down ? KINDS[card.kind] : undefined,
    text: [
      card.text,
      card.credit ? `Credit ${card.credit}: it can carry ${card.credit} Debt.` : null,
      card.due_if_it_dies ? `If it dies ${card.side === 'foe' ? 'they' : 'you'} pay ${card.due_if_it_dies}.` : null,
      card.spent ? 'Spent: it cannot block until its side’s next turn.' : card.just_came && card.side === 'you' && !card.can_attack ? 'It came this turn and can attack from the next.' : null,
      card.bet_against ? `Bet against ${card.bet_against}.` : null,
      ...(card.gear ?? []).map((g) => `Wears ${g.name}${g.text ? `: ${g.text}` : '.'}`),
    ].filter(Boolean).join('\n'),
    terms: (card.keywords ?? []).map((k) => ({ fast: 'Fast', slips: 'Slips past', tramples: 'Tramples', insured: 'Insured' })[k] ?? ''),
  }),
  intro: [
    { title: 'Borrow on your Traders', text: 'Every Debt is 1 Cash now and 1 more Attack. If the Trader dies, you pay its Debt.', picture: <BorrowScreen /> },
    { title: 'The bill comes with the weather', text: 'End your turn and each Debt costs the day’s Rate. You can see the next three days.', picture: <BillScreen /> },
  ],
  tell,
  beat,
  turnName: (board) => (board.phase === 'deal' ? 'Opening hand' : `Day ${board.turn}`),
  banner: (board) => (board.phase === 'main' ? 'Your turn' : null),
  endMove,
  endWord,
  modeName: (move) => (move.kind === 'borrow' ? `Borrow ${move.x}` : move.kind === 'repay' ? `Pay back ${move.x}` : move.kind === 'use' ? 'Use it' : undefined),
  dies: (from, to) => /\.(floor|fixtures|face_down)$/.test(from) && (to === null || /discard/.test(to)),
});
