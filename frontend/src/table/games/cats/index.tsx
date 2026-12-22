import type { Board, Step } from '../../types';
import { defineGame, type BoardProps, type FaceProps } from '../../module';
import { CardBack, CardFace, Controls, Hand, MoveButton, Place, Stat, Thing, usePlay } from '../../kit';
import './cats.css';

type Breed = 'sleek' | 'fluffy' | 'scrappy' | 'sneaky';

interface Card {
  name: string;
  key: string;
  number: number;
  breed: Breed;
  text: string;
  breed_text: string;
  flavor: string;
  [key: string]: unknown;
}

const PLACES = ['couch', 'sunbeam', 'bowl'] as const;
type PlaceName = (typeof PLACES)[number];
const NAMES: Record<PlaceName, string> = { couch: 'Couch', sunbeam: 'Sunbeam', bowl: 'Bowl' };
const COATS: Record<Breed, string> = { sleek: '#39424e', fluffy: '#a9825f', scrappy: '#b5533c', sneaky: '#5c4a78' };
const BREEDS: Record<Breed, string> = { sleek: 'Sleek', fluffy: 'Fluffy', scrappy: 'Scrappy', sneaky: 'Sneaky' };

interface Side extends Record<PlaceName, string[]> {
  head: { key: string; name: string; text: string };
  hand: string[];
  hand_size: number;
  library: number;
  counts: Record<PlaceName, number>;
  better: number;
  couch_better: number;
  sun_each: number;
  holds: number;
  sick: boolean;
  next: number;
  score: number;
  [key: string]: unknown;
}

interface CatsBoard extends Board {
  rounds: number;
  phase: 'lead' | 'answer' | 'place' | 'choose' | 'over';
  leader: 'you' | 'foe';
  you: Side;
  foe: Side;
  trick: {
    by: 'you' | 'foe'; place: PlaceName | null; lead: string | null; covered: boolean; number: number | null; smaller_wins: boolean | null;
    answer?: string; answer_number?: number; winner?: 'you' | 'foe';
  } | null;
  marks: Record<string, Partial<Record<PlaceName, number>> & { number?: number | null; wins?: boolean | null }>;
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

function Face({ id, card, size }: FaceProps<Card>) {
  const { board } = usePlay<CatsBoard>();
  if (!card) return <CardBack className="cats-card" />;
  const mark = size === 'hand' ? board.marks[id] : undefined;
  return (
    <CardFace
      className="cats-card" name={card.name} width={size === 'large' ? 290 : 140} cost={mark?.number ?? card.number}
      style={{ '--t-frame': COATS[card.breed] } as React.CSSProperties}
    >
      <Cat coat={COATS[card.breed]} />
      {size !== 'tiny' && <p className="cats-text">{card.text}</p>}
      {mark?.wins != null && <strong className="cats-mark" data-wins={mark.wins}>{mark.wins ? 'Wins' : 'Loses'}</strong>}
    </CardFace>
  );
}

function worth(side: Side, place: PlaceName) {
  if (place === 'couch') return `your cats ${side.couch_better} better`;
  if (place === 'sunbeam') return `${side.sun_each} each`;
  return side.sick ? 'sick: -1 each' : `3 each, holds ${side.holds}`;
}

function Room({ board }: BoardProps<CatsBoard>) {
  const { zone, card } = usePlay<CatsBoard>();
  const { table } = usePlay<CatsBoard>();
  const trick = board.trick;
  const floor = [...zone('trick.lead'), ...zone('trick.answer')];
  const loose = table.moves.filter((m) => m.kind === 'pass');
  return (
    <div className="cats">
      {(['foe', 'you'] as const).map((who) => (
        <div key={who} className="cats-side" data-who={who}>
          <div className="cats-house">
            <Stat of={`${who}.score`} className="cats-score" label="Score" />
            <small title={board[who].head.text}>{board[who].head.name}</small>
            {board[who].next > 0 && <small>Next cat {board[who].next} better</small>}
          </div>
          <div className="cats-piles">
            {PLACES.map((p) => {
              const inside = (
                <>
                  <strong>{NAMES[p]} <span>{p === 'couch' && who === 'foe' ? `their cats ${board.foe.couch_better} better` : worth(board[who], p)}</span></strong>
                  <div className="cats-lying">
                    {zone(`${who}.${p}`).map((c) => (
                      <Thing key={c.id} id={c.id} ghost={c.ghost} className="cats-small"><Face id={c.id} card={card(c.id)} size="tiny" /></Thing>
                    ))}
                  </div>
                </>
              );
              return who === 'you'
                ? <Place key={p} name={p} className="cats-pile" label={NAMES[p]}>{inside}</Place>
                : <div key={p} className="cats-pile" data-sick={p === 'bowl' && board.foe.sick}>{inside}</div>;
            })}
          </div>
        </div>
      ))}
      <div className="cats-trick">
        {trick?.covered && <div className="cats-played"><CardBack className="cats-card" /></div>}
        {floor.map((c) => <Thing key={c.id} id={c.id} ghost={c.ghost} className="cats-played"><Face id={c.id} card={card(c.id)} size="unit" /></Thing>)}
        {trick && (
          <p>
            {trick.place ? `For the ${NAMES[trick.place].toLowerCase()}` : 'For a secret place'}
            {trick.number != null && `: ${trick.number}${trick.answer_number != null ? ` against ${trick.answer_number}` : ''}`}
            {trick.smaller_wins && <><br />The smaller number wins</>}
          </p>
        )}
        {loose.map((m) => <MoveButton key={m.id} move={m} />)}
      </div>
      <div className="cats-near"><Hand /><Controls /></div>
    </div>
  );
}

function tell(step: Step<CatsBoard>) {
  if (step.kind === 'lead') return `leads ${step.label}`;
  if (step.kind === 'answer') return step.label.replace(/ answers$/, '').replace(/^/, 'answers with ');
  return step.label;
}

export default defineGame<CatsBoard>({
  id: 'cats',
  name: 'Cats',
  line: 'Win the trick, take both cats home, and mind the couch.',
  theme: {
    '--t-ground': '#e9dfcf', '--t-ink': '#33404a', '--t-panel': '#fffaf0', '--t-panel-ink': '#33404a', '--t-accent': '#3d7a74',
    '--t-can': '#3d7a74', '--t-aim': '#b4476a', '--t-display': "'Fraunces', Georgia, serif",
  },
  Board: Room,
  Face,
  terms: {
    Sleek: 'Leads 2 better.',
    Fluffy: 'Too heavy to take: stays with its owner when it loses.',
    Scrappy: 'When it leads, the smaller number wins.',
    Sneaky: 'Leads under a blanket: nobody sees it until it is answered.',
  },
  about: (card) => ({ line: `${BREEDS[card.breed as Breed]}, ${card.number}`, text: String(card.text), flavour: String(card.flavor), terms: [BREEDS[card.breed as Breed]] }),
  intro: [
    { title: 'Win the trick', text: 'One of you leads a cat for a place in the house, the other answers. The bigger number takes both cats home to that place.', picture: <div className="cats-two"><Cat coat="#39424e" /><Cat coat="#a9825f" /></div> },
    { title: 'Three places', text: 'The couch makes your cats better. The sunbeam pays 2 a cat. The bowl pays 3, until it is too full: then everybody there is sick.', picture: <div className="cats-two"><Cat coat="#b5533c" /><Cat coat="#5c4a78" /><Cat coat="#7a8b6f" /></div> },
  ],
  Picture: () => <div className="cats-door"><Cat coat="#39424e" /><Cat coat="#a9825f" /><Cat coat="#b5533c" /></div>,
  DeckFace: ({ deck }) => <div className="cats-deck"><Cat coat={Object.values(COATS)[deck.name.length % 4]} /></div>,
  tell,
  turnName: (board) => `Round ${board.turn} of ${board.rounds}`,
  banner: () => null,
  dies: () => false, // nobody dies here: a cat lies down somewhere else
  cause: (_, last) => `${last.board.you.score} to ${last.board.foe.score}`,
});
