/** The door: the draft first, as three packets on the table; the ready decks below it. */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Level } from '../../types';
import { draft, kept, runOf } from './run/api';
import { Wrap } from './wrap';
import './door.css';

/** The table itself is the door's picture. */
export const Picture = () => null;

const LEVELS: [Level, string][] = [['regular', 'Regular'], ['hard', 'Hard']];

/** Begins a draft, or goes on with the one left standing. It needs nothing from its page: Magic's door can have it too. */
export function DoorTop() {
  const go = useNavigate();
  const [left] = useState(kept);
  const [level, setLevel] = useState<Level>(left?.level ?? 'regular');
  const [state, setState] = useState<'ready' | 'busy' | 'failed'>('ready');
  const begin = () => {
    setState('busy');
    draft.begin(level).then((run) => go(runOf(run.id)), () => setState('failed'));
  };
  return (
    <section className="dr-door">
      <button type="button" className="dr-door-packs" disabled={state === 'busy'} onClick={begin} aria-label="Open the packs">
        {([1, 2, 3] as const).map((n) => <span key={n} className="dr-wrap"><Wrap nth={n} /></span>)}
      </button>
      <div className="dr-door-words">
        <h2>Three packs, four players</h2>
        <p>Take two cards, pass the rest. Build a deck of forty and play Ada, Bruno and Cleo. Beat one, and take a card of theirs.</p>
        <div className="dr-door-ways">
          {left && <Link className="t-button t-continue" to={runOf(left.id)}><b>Go on</b> <span>{left.at}</span></Link>}
          <button type="button" className="t-button t-main dr-door-go" disabled={state === 'busy'} onClick={begin}>{left ? 'A new draft' : 'Open the packs'}</button>
          <div className="t-level" role="radiogroup" aria-label="How well they play">
            {LEVELS.map(([l, word]) => <button key={l} type="button" role="radio" aria-checked={l === level} className="t-button" onClick={() => setLevel(l)}>{word}</button>)}
          </div>
        </div>
        {state === 'failed' && <p role="alert">The draft did not open. Try again.</p>}
      </div>
      <h3>Or play a deck that is ready</h3>
    </section>
  );
}
