/** The door: the draft first, as three packets on the table; the ready decks below it. */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useOpening } from '../../opening';
import { LEVEL_WORDS, type Level } from '../../types';
import type { DoorTopProps } from '../../module';
import { Ways } from '../../Ways';
import { YourRecord } from '../../YourRecord';
import { Cloth, PeopleDefs, Person } from './car';
import { allKept, draft, runOf } from './run/api';
import { Window } from './run/Window';
import { Wrap } from './wrap';
import './door.css';

const NONE = { W: 0, U: 0, B: 0, R: 0, G: 0 };
const At = ({ name, flip }: { name: string; flip?: boolean }) => <span className="dr-bust"><Person name={name} flip={flip} /></span>;
/** The car itself is the door's picture: three sit at the table already. */
export const Picture = () => (
  <div className="dr-car">
    <PeopleDefs />
    <Cloth at="" />
    <Window count={NONE} lit left={<At name="Ada" flip />} right={<><At name="Cleo" /><At name="Bruno" /></>} />
  </div>
);

const LEVELS: readonly Level[] = ['regular', 'hard'];

/** Begins a draft, or goes on with the one left standing. Magic's door can have it too. */
export function DoorTop({ level, onLevel, isNew, onLearn, busy: learning }: DoorTopProps) {
  const [left] = useState(allKept);
  const [watch, setWatch] = useState(false);
  const { busy: opens, failed, open } = useOpening(), busy = learning || opens !== null;
  const begin = (at: Level) => open('draft', async () => {
    const run = await draft.begin(at, watch);
    onLevel(at);
    return { to: runOf(run.id) };
  });
  return (
    <section className="dr-door">
      <button type="button" className="dr-door-packs" disabled={busy} onClick={() => begin(level)} aria-label={`Open the packs on ${LEVEL_WORDS[level]}`} title={LEVEL_WORDS[level]}>
        {([1, 2, 3] as const).map((n) => <span key={n} className="dr-wrap"><Wrap nth={n} /></span>)}
      </button>
      <div className="dr-door-words">
        <h2>Three packs, four players</h2>
        <p>Take two cards, pass the rest. Build a deck of forty and play Ada, Bruno and Cleo. Beat one, and take a card of theirs.</p>
        <div className="dr-door-ways">
          {left.map(({ id, at }) => <Link key={id} className="t-button t-continue" to={runOf(id)}><b>Go on</b> <span>{at}</span></Link>)}
          <Ways levels={LEVELS} busy={busy} isNew={isNew} onPlay={begin} onLearn={onLearn} />
          <label className="t-watch"><input type="checkbox" checked={watch} onChange={(e) => setWatch(e.target.checked)} /> My AI drafts and plays, I watch</label>
        </div>
        <YourRecord game="draft" />
        {failed !== null && <p role="alert">The draft did not open. Try again.</p>}
      </div>
    </section>
  );
}
