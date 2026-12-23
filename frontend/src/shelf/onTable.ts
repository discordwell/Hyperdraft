import { table } from '../table/api';
import { hasModule } from '../table/module';
import type { GameOnTable } from '../table/types';

let asked: Promise<GameOnTable[]> | null = null;

/** The games on the table that this client can draw. One question a visit; a failed one is asked again. */
export function gamesOnTable(): Promise<GameOnTable[]> {
  asked ??= table.games().then((all) => all.filter((g) => hasModule(g.id)));
  asked.catch(() => {
    asked = null;
  });
  return asked;
}
