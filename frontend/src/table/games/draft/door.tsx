/** The door: the draft first, as three packets on the table; the ready decks below it. */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useOpening } from '../../opening';
import type { Level } from '../../types';
import { YourRecord } from '../../YourRecord';
import { Cloth, PeopleDefs, Person } from './car';
import { draft, kept, runOf } from './run/api';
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

const LEVELS: [Level, string][] = [['regular', 'Regular'], ['hard', 'Hard']];

/** Begins a draft, or goes on with the one left standing. Magic's door can have it too. */
export function DoorTop({ level, onLevel }: { level: Level; onLevel: (level: Level) => void }) {
  const [left] = useState(kept);
  const [watch, setWatch] = useState(false);
  const { busy, failed, open } = useOpening();
  const begin = () => open('draft', async () => ({ to: runOf((await draft.begin(level, watch)).id) }));
  return (
    <section className="dr-door">
      <button type="button" className="dr-door-packs" disabled={busy !== null} onClick={begin} aria-label="Open the packs">
        {([1, 2, 3] as const).map((n) => <span key={n} className="dr-wrap"><Wrap nth={n} /></span>)}
      </button>
      <div className="dr-door-words">
        <h2>Three packs, four players</h2>
        <p>Take two cards, pass the rest. Build a deck of forty and play Ada, Bruno and Cleo. Beat one, and take a card of theirs.</p>
        <div className="dr-door-ways">
          {left && <Link className="t-button t-main t-continue" to={runOf(left.id)}><b>Go on</b> <span>{left.at}</span></Link>}
          <button type="button" className={`t-button dr-door-go ${left ? '' : 't-main'}`} disabled={busy !== null} onClick={begin}>{left ? 'A new draft' : 'Open the packs'}</button>
          <div className="t-level" role="radiogroup" aria-label="How well they play">
            {LEVELS.map(([l, word]) => <button key={l} type="button" role="radio" aria-checked={l === level} className="t-button" onClick={() => onLevel(l)}>{word}</button>)}
          </div>
          <label className="t-watch"><input type="checkbox" checked={watch} onChange={(e) => setWatch(e.target.checked)} /> My AI drafts and plays, I watch</label>
        </div>
        <YourRecord game="draft" />
        {failed !== null && <p role="alert">The draft did not open. Try again.</p>}
      </div>
    </section>
  );
}
