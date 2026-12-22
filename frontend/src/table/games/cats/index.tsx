import { CATS_GLOSSARY } from '../../../draft/cats';
import type { Board, Step } from '../../types';
import { defineGame, type BoardProps, type FaceProps } from '../../module';
import { CardBack, CardFace, Controls, Hand, Place, Stat, Thing, usePlay } from '../../kit';
import './cats.css';

interface Card {
  name: string;
  value: number;
  kind: string;
  category: string | null;
  [key: string]: unknown;
}

const PILES = ['territory', 'nap', 'snack', 'attention'] as const;
type Pile = (typeof PILES)[number];
const NAMES: Record<Pile, string> = { territory: 'Territory', nap: 'Nap', snack: 'Snack', attention: 'Attention' };
const SIGNS: Record<string, string> = { Sleek: '▲', Fluffy: '☁', Scrappy: '▼', Sneaky: '◐' };
const COATS: Record<string, string> = { Sleek: '#39424e', Fluffy: '#a9825f', Scrappy: '#b5533c', Sneaky: '#5c4a78' };

interface Side {
  hand: string[];
  hand_size: number;
  library: number;
  piles: Record<Pile, string[]>;
  score: number;
  marks: number;
  [key: string]: unknown;
}

interface CatsBoard extends Board {
  phase: string;
  you: Side;
  foe: Side;
  trick: { pounce: string | null; counter: string | null };
  cards: Record<string, Card>;
}

/** A sitting cat seen from behind, in its coat. */
function Cat({ coat }: { coat: string }) {
  return (
    <svg viewBox="0 0 100 110" className="cats-cat" aria-hidden>
      <path fill={coat} d="M30 12 41 26a24 24 0 0 1 18 0l11-14 4 25c3 9-1 17-7 21 12 9 17 24 14 44H19c-3-20 2-35 14-44-6-4-10-12-7-21Z" />
      <path fill="none" stroke={coat} strokeWidth="8" strokeLinecap="round" d="M76 98c14 2 18-8 15-20" />
    </svg>
  );
}

function Face({ card, size }: FaceProps<Card>) {
  if (!card) return <CardBack className="cats-card" />;
  const coat = COATS[card.category ?? ''] ?? '#7a8b6f';
  return (
    <CardFace
      className="cats-card" name={card.name} width={size === 'large' ? 290 : 140} cost={card.kind === 'cat' ? card.value : undefined}
      right={card.category ? SIGNS[card.category] : undefined} style={{ '--t-frame': coat } as React.CSSProperties}
    >
      <Cat coat={coat} />
    </CardFace>
  );
}

function Lying({ zone }: { zone: string }) {
  const play = usePlay<CatsBoard>();
  return (
    <div className="cats-lying">
      {play.zone(zone).map((c) => <Thing key={c.id} id={c.id} ghost={c.ghost} className="cats-small"><Face id={c.id} card={play.card(c.id)} size="tiny" /></Thing>)}
    </div>
  );
}

function Room({ board }: BoardProps<CatsBoard>) {
  const { zone, card } = usePlay<CatsBoard>();
  const trick = [...zone('trick.pounce'), ...zone('trick.counter')];
  return (
    <div className="cats">
      {(['foe', 'you'] as const).map((who) => (
        <div key={who} className="cats-side" data-who={who}>
          <Stat of={`${who}.score`} className="cats-score" label="Score" />
          <div className="cats-piles">
            {PILES.map((p) => {
              const inside = <><strong>{NAMES[p]} <Stat of={`${who}.piles.${p}`} floats={false} /></strong><Lying zone={`${who}.piles.${p}`} /></>;
              return who === 'you' ? <Place key={p} name={`pile_${p}`} className="cats-pile" label={NAMES[p]}>{inside}</Place>
                : <div key={p} className="cats-pile">{inside}</div>;
            })}
          </div>
        </div>
      ))}
      <div className="cats-trick">
        {trick.map((c) => <Thing key={c.id} id={c.id} ghost={c.ghost} className="cats-played"><Face id={c.id} card={card(c.id)} size="unit" /></Thing>)}
        {board.phase === 'claim' && <p>Whose bed is it now?</p>}
      </div>
      <div className="cats-near"><Hand /><Controls /></div>
    </div>
  );
}

function tell(step: Step<CatsBoard>, before: CatsBoard) {
  if (step.kind === 'play_card') return `plays ${step.label}`;
  if (step.kind === 'choose_pile') {
    const won = [before.trick.pounce, before.trick.counter].map((id) => (id ? before.cards[id]?.name : null)).filter(Boolean).join(' and ');
    return `takes ${won} for ${step.label}`;
  }
  return step.label;
}

export default defineGame<CatsBoard>({
  id: 'cats',
  name: 'Cats',
  line: 'Win the trick, take both cats, and choose where they lie.',
  theme: {
    '--t-ground': '#e9dfcf', '--t-ink': '#33404a', '--t-panel': '#fffaf0', '--t-panel-ink': '#33404a', '--t-accent': '#3d7a74',
    '--t-can': '#3d7a74', '--t-aim': '#b4476a', '--t-display': "'Fraunces', Georgia, serif",
  },
  Board: Room,
  Face,
  wiki: true,
  terms: CATS_GLOSSARY,
  about: (card) => ({
    line: card.category ? `${card.category} cat, ${card.value}` : card.kind.charAt(0).toUpperCase() + card.kind.slice(1),
    terms: card.category ? [card.category] : [card.kind.charAt(0).toUpperCase() + card.kind.slice(1)],
  }),
  intro: [
    { title: 'Win the trick', text: 'One of you plays a card, the other answers. The sign of the first card says what wins: the highest number, or the lowest.', picture: <div className="cats-two"><Cat coat="#39424e" /><Cat coat="#a9825f" /></div> },
    { title: 'Choose where they lie', text: 'The winner puts both cards on one of its piles. Each pile scores in its own way. The higher score wins.', picture: <div className="cats-two"><Cat coat="#b5533c" /><Cat coat="#5c4a78" /><Cat coat="#7a8b6f" /></div> },
  ],
  Picture: () => <div className="cats-door"><Cat coat="#39424e" /><Cat coat="#a9825f" /><Cat coat="#b5533c" /></div>,
  DeckFace: ({ deck }) => <div className="cats-deck"><Cat coat={Object.values(COATS)[deck.name.length % 4]} /></div>,
  tell,
  turnName: (board) => `Round ${board.turn} of 9`,
  banner: () => null,
  dies: () => false, // nobody dies here: a card leaves the table
  cause: (over, last) => (over.cause === 'higher total' ? `${last.board.you.score} to ${last.board.foe.score}` : over.cause),
});
