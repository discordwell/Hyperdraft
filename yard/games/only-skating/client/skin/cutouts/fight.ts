// Which fights stand in a painting: one whose place has its pictures (places.ts) and whose people all have theirs (who.ts).
// Any other stands as it always did, and so does whoever walks into a painted one with no picture of his own yet.

import { game } from '../../../content/index.ts';
import { heroGodsOf } from '../../shape.tsx';
import { SPOTS, type SpotId } from '../../spots.ts';
import { fetchPainted } from '../painted.ts';
import type { Paints } from '../spot.ts';
import { file } from './files.ts';
import { paintedFoe } from './foes.ts';
import { pairOf } from './pair.ts';
import { picturesOf, placeOf } from './places.ts';
import { poolPlace } from './pool.ts';
import { paintedScuff } from './scuff.ts';
import { SHEETS } from './sheets.ts';
import { paintedAs, sheetOf, type Person } from './who.ts';

type Stands = { readonly enemy: string } | string;
type Case = { readonly enemies: readonly Stands[]; readonly waves?: readonly { readonly enemies: readonly Stands[] }[] };
const CASES = game.content.cases as unknown as Readonly<Record<string, Case>>;
/** Everybody who stands in a spot's fights, or steps into them. */
const peopleIn = (id: SpotId): readonly string[] => [...new Set(SPOTS[id].fights.flatMap((f) => { const c = CASES[f.replaceAll('-', '_')]; return c === undefined ? [] : [...c.enemies, ...(c.waves ?? []).flatMap((w) => w.enemies)].map((e) => (typeof e === 'string' ? e : e.enemy)); }))];
/** Who comes up in a place by its own rule, and stands in no list. */
const COMES_UP: Readonly<Partial<Record<SpotId, readonly string[]>>> = { no: ['no_spin', 'no_grind', 'no_hands', 'no_flip'] };

/** How a spot's fight is painted, or null for one that is not yet. */
export function paintsOf(id: SpotId): Paints | null {
  const own = id === 'pool' ? poolPlace : null, pictures = own?.pictures ?? picturesOf(id);
  const as = (foe: string): Person | null => own?.who[foe] ?? paintedAs(foe), people = [...peopleIn(id), ...(COMES_UP[id] ?? [])];
  if (pictures === null || people.some((foe) => as(foe) === null)) return null;
  /** How many of each stand there: no two of them move as one. */
  const second = new Map<string, number>();
  let pair: ReturnType<typeof pairOf> | null = null;
  return {
    fetch: async () => { await Promise.all([...new Set([...pictures, ...people.map((foe) => file(as(foe)!.sheet)), file('scuff'), file('board')])].map(fetchPainted)); },
    world: () => { second.clear(); pair = null; return own?.world() ?? placeOf(id); },
    cast(key) {
      const who = heroGodsOf(key) === null ? as(key.slice(key.lastIndexOf('/')+1).split('~')[0]!) : null;
      if (who === null) return null;
      const n = second.get(who.sheet) ?? 0;
      second.set(who.sheet, n+1);
      if (who.pair) return (pair ??= pairOf(file(who.sheet), sheetOf(who.sheet)!))(key, n);
      return paintedFoe(key, file(who.sheet), sheetOf(who.sheet)!, who.acts, n);
    },
    ...(own ? { cart: own.cart } : {}),
    her: (key) => paintedScuff(key, file('scuff'), SHEETS.scuff, { url: file('board'), sheet: SHEETS.board }),
  };
}
