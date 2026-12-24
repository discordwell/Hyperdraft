/** The four at the table with what they have won, best first; the one you play next stands out. */
import { Pip } from '../../../magic';
import { Person, isPerson } from '../car';
import { nameAt, type Settled } from './api';
import { coloursOf } from './Window';

/** A row of the table in words. */
export function rowSays(run: Settled, row: Settled['table'][number], next = false): string {
  const name = nameAt(run, row), colours = coloursOf(row.colours);
  return `${colours && `${name} ${row.seat === 0 && !run.guest ? 'play' : 'plays'} ${colours}. `}Matches: ${row.won} won, ${row.lost} lost.${next ? ` The next one is against ${name}.` : ''}`;
}

export function Four({ run, next }: { run: Settled; next?: string }) {
  return (
    <ol className="dr-four">
      {run.table.map((row) => (
        <li key={row.seat} data-next={row.name === next ? '' : undefined} data-say={rowSays(run, row, row.name === next)}>
          {isPerson(row.name) && <span className="dr-bust"><Person name={row.name} /></span>}
          <b>{nameAt(run, row)}</b>
          <span>{[...row.colours].map((c) => <Pip key={c} of={c} />)}</span>
          <strong>{row.won}–{row.lost}</strong>
        </li>
      ))}
    </ol>
  );
}
