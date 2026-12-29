/** The door: the draft first, as three packets on the table; the ready decks below it. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { leftMatches } from '../../memory';
import { useOpening } from '../../opening';
import { LEVEL_WORDS, type Level } from '../../types';
import type { DoorTopProps } from '../../module';
import { playOf } from '../../../routes';
import { Ways } from '../../Ways';
import { YourRecord } from '../../YourRecord';
import { Cloth, PeopleDefs, Person } from './car';
import { allKept, draft, runOf } from './run/api';
import { Window } from './run/Window';
import { Wrap } from './wrap';
import './door.css';

const NONE = { W: 0, U: 0, B: 0, R: 0, G: 0 };
const At = ({ name, flip }: { name: string; flip?: boolean }) => <span className="dr-bust"><Person name={name} flip={flip} /></span>;
/** The car itself is the door's picture: three sit at the table already, and the five countries go by. While a ready deck is picked, those of its own lands do. */
export function Picture({ you, picks }: { you: string; picks?: boolean }) {
  const was = useRef(you);
  useEffect(() => { // the deck that was chosen is laid down before you
    if (was.current === you) return;
    was.current = you;
    say('laid');
    if (!still()) document.querySelector('.t-seat .t-seat-face')?.animate([{ transform: 'translateY(-16px) scale(1.12) rotate(-3deg)', easing: 'cubic-bezier(.6, 0, 1, .6)' }, { transform: 'scale(1.03, .96)', offset: 0.42 }, { transform: 'scale(.99, 1.01)', offset: 0.7 }, { transform: 'none' }], 300);
  }, [you]);
  return (
    <div className="dr-car">
      <PeopleDefs />
      <Cloth at="" />
      <Window count={picks ? { ...NONE, ...Object.fromEntries([...you].map((of) => [of, 12])) } : NONE} plain lit left={<At name="Ada" flip />} right={<><At name="Cleo" /><At name="Bruno" /></>} />
    </div>
  );
}

/** Of the wiki's answer to "What is different on Hard?". */
const LEVEL_SAYS = { regular: 'The other three pick simply, and in a match they make mistakes.', hard: 'The other three draft better, and in a match they look further ahead. The rules are the same.' };
const LEVELS: readonly Level[] = ['regular', 'hard'], HEAD = 'Three packs, four players';

/** Begins a draft, or goes on with the one left standing. Magic's door can have it too. */
export function DoorTop({ level, onLevel, isNew, onLearn, busy: learning, back }: DoorTopProps) {
  const [left] = useState(allKept), [match] = useState(() => leftMatches().draft); // into the match that is on, or to its table between two
  const [watch, setWatch] = useState(false);
  const { busy: opens, failed, open } = useOpening(), busy = learning || opens !== null;
  const begin = (at: Level) => open('draft', async () => {
    const run = await draft.begin(at, watch);
    onLevel(at);
    return { to: runOf(run.id) };
  });
  // The packs go aside while a ready deck is picked, and come back from there.
  const packs = useRef<HTMLButtonElement>(null), aside = !!back, lay = useRef<{ aside: boolean; from: DOMRect | null }>({ aside, from: null });
  if (lay.current.aside !== aside) lay.current = { aside, from: packs.current?.getBoundingClientRect() ?? null };
  useLayoutEffect(() => {
    const { from } = lay.current, to = packs.current?.getBoundingClientRect();
    lay.current.from = null;
    if (!from?.width || !to?.width) return;
    say('slide');
    if (!still()) packs.current!.animate([{ transformOrigin: '0 0', transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.3, .8, .3, 1)' });
  }, [aside]);
  return (
    <section className="dr-door" data-aside={aside ? '' : undefined}>
      <button ref={packs} type="button" className="dr-door-packs" disabled={busy} onClick={back ?? (() => begin(level))} {...(back ? { 'aria-label': HEAD, title: HEAD } : { 'aria-label': `Open the packs on ${LEVEL_WORDS[level]}`, title: LEVEL_WORDS[level] })}>
        {([1, 2, 3] as const).map((n) => <span key={n} className="dr-wrap"><Wrap nth={n} /></span>)}
      </button>
      {!back && <div className="dr-door-words">
        <h2>{HEAD}</h2>
        <p>Take two cards, pass the rest. Build a deck of forty and play Ada, Bruno and Cleo. Beat one, and take a card of theirs.</p>
        <div className="dr-door-ways">
          {left.map(({ id, at }) => <Link key={id} className="t-button t-continue" to={match?.run === id ? playOf(match.id) : runOf(id)}><b>Go on</b> <span>{at}</span></Link>)}
          <Ways levels={LEVELS} first={level} says={LEVEL_SAYS} learnSays="A draft and its first match, step by step." busy={busy} isNew={isNew} onPlay={begin} onLearn={onLearn} />
          <label className="t-watch"><input type="checkbox" checked={watch} onChange={(e) => setWatch(e.target.checked)} /> My AI drafts and plays, I watch</label>
        </div>
        <YourRecord game="draft" />
        {failed !== null && <p role="alert">The draft did not open. Try again.</p>}
      </div>}
    </section>
  );
}
