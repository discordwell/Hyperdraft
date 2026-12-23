/** The four at the table with what they have won, best first; the one you play next stands out. */
import { Pip } from '../../../magic';
import { Person, isPerson } from '../car';
import { nameAt, type Settled } from './api';

export function Four({ run, next }: { run: Settled; next?: string }) {
  return (
    <ol className="dr-four">
      {run.table.map((row) => (
        <li key={row.seat} data-next={row.name === next ? '' : undefined}>
          {isPerson(row.name) && <span className="dr-bust"><Person name={row.name} /></span>}
          <b>{nameAt(run, row)}</b>
          <span>{[...row.colours].map((c) => <Pip key={c} of={c} />)}</span>
          <strong>{row.won}–{row.lost}</strong>
        </li>
      ))}
    </ol>
  );
}
