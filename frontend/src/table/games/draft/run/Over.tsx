/** The end of a draft: how it went, and all four decks open on the table. */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { doorOf, playOf } from '../../../../routes';
import { Pip } from '../../../magic';
import { draft, runOf, type Settled } from './api';
import { Stacks } from './piles';
import { Cards, usePhone } from './touch';

const WORDS = ['No match won. The packs were kind to others.', 'One match won.', 'Two of three won.', 'All three won. The table is yours.'];

export function Over({ run }: { run: Settled }) {
  const go = useNavigate();
  const phone = usePhone();
  const [busy, setBusy] = useState(false);
  const [won] = run.record;
  const again = () => {
    setBusy(true);
    draft.begin(run.level).then((next) => go(runOf(next.id)), () => setBusy(false));
  };
  const lists: Record<number, string[]> = { 0: run.deck.spells };
  run.decks!.forEach((d) => { lists[d.seat] = d.cards.filter((n) => run.cards[n]?.cost); });
  return (
    <Cards className="dr-over" cards={run.cards} onTap={() => 'read'} onDrop={() => undefined}>
      <header>
        <h1>{WORDS[won]}</h1>
        <div className="dr-over-ways">
          {run.matches.map((m) => <Link key={m.match} className="t-button" to={playOf(m.match)}>{m.won ? 'Beat' : 'Lost to'} {m.name}</Link>)}
          <Link className="t-button" to={doorOf('draft')}>Leave</Link>
          <button type="button" className="t-button t-main" disabled={busy} onClick={again}>Draft again</button>
        </div>
      </header>
      <div className="dr-over-decks">
        {run.table.map((row) => (
          <section key={row.seat} data-you={row.seat === 0 ? '' : undefined}>
            <h2>{row.name} {[...row.colours].map((c) => <Pip key={c} of={c} />)} <strong>{row.won}–{row.lost}</strong></h2>
            <Stacks names={[...new Set(lists[row.seat])]} cards={run.cards} width={phone ? 56 : 116} height={phone ? 190 : 330} />
          </section>
        ))}
      </div>
    </Cards>
  );
}
