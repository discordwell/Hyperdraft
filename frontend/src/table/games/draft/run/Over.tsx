/** The end of a draft: how it went, and all four decks open on the table. */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { doorOf, playOf } from '../../../../routes';
import { YourRecord } from '../../../YourRecord';
import { Pip } from '../../../magic';
import { draft, nameAt, runOf, type Settled } from './api';
import { Cloth, Disc, Num, PeopleDefs, Person, isPerson } from '../car';
import { Stacks } from './piles';
import { Cards, usePhone } from './touch';
import { Window, countOf } from './Window';

const WORDS = ['No match won. The packs were kind to others.', 'One match won.', 'Two of three won.', 'All three won. The table is yours.'];

export function Over({ run }: { run: Settled }) {
  const go = useNavigate();
  const phone = usePhone();
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(0);
  const [won, lost] = run.record;
  const again = () => {
    setBusy(true);
    draft.begin(run.level, run.guest !== null).then((next) => go(runOf(next.id)), () => setBusy(false));
  };
  const list = open === 0 ? run.deck.spells : run.decks!.find((d) => d.seat === open)!.cards.filter((n) => run.cards[n]?.cost);
  return (
    <Cards className="dr-over" cards={run.cards} onTap={() => 'read'} onDrop={() => undefined}>
      <div className="dr-car dr-over-in">
        <PeopleDefs />
        <Cloth at="" />
        <Window count={countOf(list, run.cards)} lit={won > 0} />
        <header>
          <p className="dr-over-record" aria-label={`${won} won, ${lost} lost`}><Num of={won} rim="#fff9ec" /><i /><Num of={lost} rim="#fff9ec" /></p>
          <div className="dr-over-words">
            <h1>{run.guest ? `${run.guest.name ?? 'Your AI'} won ${won} of ${won + lost}.` : WORDS[won]}</h1>
            <p>{run.matches.map((m) => <Link key={m.match} className="t-button" data-won={m.won ? '' : undefined} to={playOf(m.match)}>{m.won ? 'Beat' : 'Lost to'} {m.name}</Link>)}</p>
            {!run.guest && <YourRecord game="draft" />}
          </div>
          <Link className="t-button dr-over-leave" to={doorOf('draft')}>Leave</Link>
          <button type="button" className="dr-go" data-green="" disabled={busy} onClick={again}><Disc green /><span>Draft again</span></button>
        </header>
        <div className="dr-over-table">
          <div className="dr-over-heads" role="tablist" aria-label="The four decks">
            {run.table.map((row) => (
              <button key={row.seat} type="button" role="tab" aria-selected={row.seat === open} onClick={() => setOpen(row.seat)}>
                {isPerson(row.name) && <span className="dr-bust"><Person name={row.name} /></span>}
                <b>{nameAt(run, row)}</b><span>{[...row.colours].map((c) => <Pip key={c} of={c} />)}</span><strong>{row.won}–{row.lost}</strong>
              </button>
            ))}
          </div>
          <Stacks key={open} names={[...new Set(list)]} cards={run.cards} width={phone ? 57 : 152} height={phone ? 330 : 520} />
        </div>
      </div>
    </Cards>
  );
}
