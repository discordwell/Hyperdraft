// Everybody who fights is a painted figure, she and her foes (who.ts), and every fight stands in a painting whose place has its
// pictures (places.ts); in one that has none yet they stand in the place as it was built before.

import { game } from '../../../content/index.ts';
import { KINDS, heroGodsOf, onGolden } from '../../shape.tsx';
import { SPOTS, type SpotId } from '../../spots.ts';
import { fetchPainted, fetchPrints, inPrint, printsReady } from '../painted.ts';
import type { Paints } from '../spot.ts';
import { deepPlace } from './deep.ts';
import { file, inHand, printsOf } from './files.ts';
import { hungPlace } from './hung.ts';
import { paintedFoe } from './foes.ts';
import { pairOf } from './pair.ts';
import { picturesOf, placeOf, type PlaceId } from './places.ts';
import { poolPlace } from './pool.ts';
import { paintedScuff } from './scuff.ts';
import { MARKS, SHEETS } from './sheets.ts';
import { paintedAs, sheetOf, type Person } from './who.ts';

type Stands = { readonly enemy: string } | string;
type Case = { readonly enemies: readonly Stands[]; readonly waves?: readonly { readonly enemies: readonly Stands[] }[] };
const CASES = game.content.cases as unknown as Readonly<Record<string, Case>>;
/** Everybody who stands in a spot's fights, or steps into them. */
const peopleIn = (id: SpotId): readonly string[] => [...new Set(SPOTS[id].fights.flatMap((f) => { const c = CASES[f.replaceAll('-', '_')]; return c === undefined ? [] : [...c.enemies, ...(c.waves ?? []).flatMap((w) => w.enemies)].map((e) => (typeof e === 'string' ? e : e.enemy)); }))];
/** Who comes up in a place by its own rule, and stands in no list. */
const COMES_UP: Readonly<Partial<Record<SpotId, readonly string[]>>> = { no: ['no_spin', 'no_grind', 'no_hands', 'no_flip'] };

/** A place that is not one picture and a floor (places.ts), but its own. */
type Own = { readonly pictures: readonly string[]; world(): ReturnType<typeof placeOf>; readonly who?: Readonly<Record<string, Person>>; cart?: NonNullable<Paints['cart']> };

/** What is on the stage as the last enemy of the game falls. */
const PRINTED = ['scuff', 'board', 'receiver', 'place.last-park-far', 'place.last-park-ground', ...KINDS.map((k) => `scuff-${k}`)];

/** Her sheet and her board's, with the board she has: the wooden one or the golden. */
const hers = (golden: boolean): readonly string[] => ['scuff', 'board'].map((name) => (golden ? inHand('gold', name) : null) ?? file(name));
export const fetchHer = async (golden: boolean): Promise<void> => void (await Promise.all(hers(golden).map(fetchPainted)));

/** How a spot's fight is painted, or the Last Park's; and where there is no fight (null: the title), how she is. */
export function paintsOf(id: PlaceId | null): Paints {
  const own: Own | null = id === 'pool' ? poolPlace : id === 'hung' ? hungPlace : id === 'deep' ? deepPlace : null, pictures = own?.pictures ?? (id === null ? null : picturesOf(id));
  const as = (foe: string): Person | null => own?.who?.[foe] ?? paintedAs(foe), people = id === null ? [] : id === 'last-park' ? ['velvet', 'receiver', 'rails_bailiff'] : [...peopleIn(id), ...(COMES_UP[id] ?? [])].filter((foe) => as(foe) !== null);
  /** How many of each stand there: no two of them move as one. */
  const second = new Map<string, number>();
  let pair: ReturnType<typeof pairOf> | null = null;
  return {
    fetch: async () => { await Promise.all([...new Set([...(pictures ?? []), ...people.map((foe) => file(as(foe)!.sheet)), file('scuff'), file('board')])].map(fetchPainted)); if (id === 'last-park') await fetchPrints(printsOf(PRINTED)); },
    world: pictures === null || id === null ? null : () => { const place = own?.world() ?? placeOf(id); if (id === 'last-park') place.root.add(printsReady()); return place; },
    begins() { second.clear(); pair = null; inPrint(false); },
    cast(key) {
      const who = heroGodsOf(key) === null ? as(key.slice(key.lastIndexOf('/')+1).split('~')[0]!) : null;
      if (who === null) return null;
      const n = second.get(who.sheet) ?? 0;
      second.set(who.sheet, n+1);
      // Whoever walks in from elsewhere (a Bailiff) brings his own picture.
      void fetchPainted(file(who.sheet));
      if (who.pair) return (pair ??= pairOf(file(who.sheet), sheetOf(who.sheet)!))(key);
      return paintedFoe(key, file(who.sheet), sheetOf(who.sheet)!, who.acts, n);
    },
    ...(own?.cart ? { cart: own.cart } : {}),
    her: (key) => { const [body, board] = hers(onGolden(key)) as [string, string]; void fetchHer(onGolden(key)); const marks = (heroGodsOf(key) ?? []).flatMap((god) => (MARKS[god] === undefined ? [] : [{ god, url: file(`scuff-${god}`), sheet: MARKS[god] }]));
      for (const { url } of marks) void fetchPainted(url);
      if (onGolden(key)) void fetchPainted(file('golden'));
      return paintedScuff(key, body, SHEETS.scuff, { url: board, sheet: SHEETS.board }, marks, onGolden(key) ? { url: file('golden'), sheet: SHEETS.golden } : null); },
  };
}
