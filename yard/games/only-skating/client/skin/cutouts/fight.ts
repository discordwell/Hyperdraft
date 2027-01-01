// Everybody who fights is a painted figure, she and her foes (who.ts), and every fight stands in a painting (places.ts).

import type { Cast } from '../../../../../packages/shell/src/cinema/scene.tsx';
import { BAILIFF_OF } from '../../../content/gods.ts';
import { game } from '../../../content/index.ts';
import { treadOf, walkIn } from '../../people.ts';
import { KINDS, heroGodsOf, onGolden } from '../../shape.tsx';
import { SPOTS, type SpotId } from '../../spots.ts';
import { RAIL_PICTURE } from '../marks.ts';
import { comesBy, fetchBehind, fetchPainted, fetchPrints, fetchWhole, inPrint, isHere, printsReady } from '../painted.ts';
import { deepPlace } from './deep.ts';
import { file, inHand, printsOf } from './files.ts';
import { highness, withArm } from './highness.ts';
import { hungPlace } from './hung.ts';
import { paintedFoe } from './foes.ts';
import { pairOf } from './pair.ts';
import type { Paints } from './paints.ts';
import { picturesOf, placeOf, type PlaceId } from './places.ts';
import { poolPlace } from './pool.ts';
import { paintedScuff } from './scuff.ts';
import { MARKS, SHEETS } from './sheets.ts';
import { SPECIMENS, onBase } from './specimens.ts';
import { paintedAs, sheetOf, type Person } from './who.ts';

type Stands = { readonly enemy: string } | string;
type Case = { readonly enemies: readonly Stands[]; readonly waves?: readonly { readonly enemies: readonly Stands[] }[] };
const CASES = game.content.cases as unknown as Readonly<Record<string, Case>>;
/** Everybody who stands in a spot's fights, or steps into them. */
const peopleIn = (id: SpotId): readonly string[] => [...new Set(SPOTS[id].fights.flatMap((f) => { const c = CASES[f.replaceAll('-', '_')]; return c === undefined ? [] : [...c.enemies, ...(c.waves ?? []).flatMap((w) => w.enemies)].map((e) => (typeof e === 'string' ? e : e.enemy)); }))];
/** Who hands her a paper that has a Bailiff walk in, whichever god's she signs. */
const SIGNS_HER = 'oathless';
/** Who comes up in a place by its own rule, and stands in no list. */
const COMES_UP: Readonly<Partial<Record<SpotId, readonly string[]>>> = { no: ['no_spin', 'no_grind', 'no_hands', 'no_flip'] };

/** A place that is not one picture and a floor (places.ts), but its own. */
type Own = { readonly pictures: readonly string[]; world(): ReturnType<typeof placeOf>; readonly who?: Readonly<Record<string, Person>>; cart?: NonNullable<Paints['cart']> };

/** What is on the stage as the last enemy of the game falls. */
const PRINTED = ['scuff', 'board', RAIL_PICTURE, 'receiver', 'house', 'her-things', 'place.last-park-far', 'place.last-park-ground', ...KINDS.map((k) => `scuff-${k}`)];

/** Her sheet and her board's, with the board she has, the wooden one or the golden; and the rail she grinds. */
const hers = (golden: boolean): readonly string[] => [...['scuff', 'board'].map((name) => (golden ? inHand('gold', name) : null) ?? file(name)), file(RAIL_PICTURE)];
/** For the title, where she is large: whole. */
export const fetchHer = async (golden: boolean): Promise<void> => void (await Promise.all(hers(golden).map(fetchWhole)));
/** What the gods whose blessings she holds have made of her, each a picture over hers. */
const marksOn = (key: string) => (heroGodsOf(key) ?? []).flatMap((god) => (MARKS[god] === undefined ? [] : [{ god, url: file(`scuff-${god}`), sheet: MARKS[god] }]));
/** All the pictures somebody is drawn by, by his art key: she with her blessings, and with the golden board to hold up; a foe by his sheet. */
const picturesBy = (key: string): readonly string[] => {
  if (heroGodsOf(key) !== null) return [...hers(onGolden(key)), ...marksOn(key).map((m) => m.url), ...(onGolden(key) ? [file('golden')] : [])];
  const who = paintedAs(nameOf(key));
  return who === null ? [] : [file(who.sheet)];
};
const nameOf = (key: string): string => key.slice(key.lastIndexOf('/')+1).split('~')[0]!;
/** One after another, she first: side by side on a slow line none would be here before the last is. */
const oneByOne = async (urls: readonly string[]): Promise<void> => { for (const url of new Set(urls)) await fetchPainted(url); };
export const fetchPeople = async (keys: readonly string[]): Promise<object> => (await oneByOne([...keys].sort((a, b) => Number(heroGodsOf(b) !== null)-Number(heroGodsOf(a) !== null)).flatMap(picturesBy)), {});
export const peopleHere = (keys: readonly string[]): boolean => keys.flatMap(picturesBy).every(isHere);

/** How a spot's fight is painted, or the Last Park's; and where there is no fight (null: the title), how she is. */
export function paintsOf(id: PlaceId | null): Paints {
  const own: Own | null = id === 'pool' ? poolPlace : id === 'hung' ? hungPlace : id === 'deep' ? deepPlace : null, pictures = own?.pictures ?? (id === null ? null : picturesOf(id));
  const as = (foe: string): Person | null => own?.who?.[foe] ?? paintedAs(foe), people = id === null ? [] : id === 'last-park' ? ['velvet', 'receiver'] : [...peopleIn(id), ...(COMES_UP[id] ?? [])].filter((foe) => as(foe) !== null);
  /** How many of each stand there: no two of them move as one. */
  const second = new Map<string, number>(), here = new Set<string>();
  let pair: ReturnType<typeof pairOf> | null = null;
  return {
    fetch: async () => { await oneByOne([...(pictures ?? []), ...hers(false)]);
      // Those who stand there as a fight begins are asked for by it (`fetchPeople`); everybody else in his turn, and nobody waits for him.
      fetchBehind([...new Set(people.map((foe) => file(as(foe)!.sheet)))]);
      if (id === 'last-park') await fetchPrints(printsOf(PRINTED));
      // Nobody waits for the one who may walk in later.
      if (people.includes(SIGNS_HER)) void fetchPeople(Object.values(BAILIFF_OF)).catch(() => undefined); },
    world: pictures === null || id === null ? null : () => { const place = own?.world() ?? placeOf(id); if (id === 'last-park') place.root.add(printsReady()); return place; },
    begins() { second.clear(); here.clear(); walkIn(here); pair = null; inPrint(false); },
    cast(key) {
      const name = nameOf(key), who = as(name);
      if (who === null) throw new Error(`nobody has painted ${key}`);
      const n = second.get(who.sheet) ?? 0, url = file(who.sheet), sheet = sheetOf(who.sheet)!;
      second.set(who.sheet, n+1);
      if (!who.pair && !who.acts.rooted && treadOf(name) !== null) { here.add(name); walkIn(here); }
      const cast = (c: Cast): Cast => (id === SPECIMENS ? onBase(c) : c);
      return { ...(who.pair ? (pair ??= pairOf(url, sheet))(key) : who.alone ? highness(key, url, sheet) : name === 'velvet' ? withArm(paintedFoe(key, url, sheet, who.acts, n)) : cast(paintedFoe(key, url, sheet, who.acts, n))), ...comesBy([url]) };
    },
    ...(own?.cart ? { cart: own.cart } : {}),
    her: (key) => {
      const [body, board] = hers(onGolden(key)) as [string, string];
      return Object.assign(paintedScuff(key, body, SHEETS.scuff, { url: board, sheet: SHEETS.board }, marksOn(key), onGolden(key) ? { url: file('golden'), sheet: SHEETS.golden } : null), comesBy([...picturesBy(key), ...(pictures ?? [])]));
    },
  };
}
