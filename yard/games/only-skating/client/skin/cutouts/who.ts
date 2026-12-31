// Everybody who fights her as a painted figure: whose sheet he stands in, and which of its poses each of his moves is, by the
// word it is done with (../../blows.ts `withOf`). The poses are called as art/painted/people.json calls them, and cast.md
// says how each move looks. A sheet that is not laid yet (art/painted/lay.py) leaves him as he was: a row may be here before
// its pictures are.

import type { Acts } from './foes.ts';
import { SHEETS, type Sheet } from './sheets.ts';

/** Steel is painted darker than her coat and her face: so much lighter, and it stands in the same fire. */
export const STEEL = [1.13, 1.11, 1.08] as const;

/** `pair`: two of them are one picture (pair.ts), and none of the rest is asked of them. */
export type Person = { readonly sheet: string; readonly acts: Acts; readonly pair?: true };
/** What a move looks like: as he shows it, and as it lands. One pose is both. */
type Looks = Readonly<Record<string, readonly [shown: string, lands: string] | string>>;

/** A row: whatever is not said is as the first two sheets have it, `stands`, `draws`, `lands`, `hit` and `lies`. */
function person(sheet: string, looks: Looks = {}, more: Partial<Acts> = {}): Person {
  const pairs = Object.entries(looks).map(([word, l]) => [word, typeof l === 'string' ? [l, l] as const : l] as const);
  return { sheet, acts: {
    stands: 'stands', walks: ['stands', 'stands'], hit: 'hit', kneels: 'kneels', lies: 'lies',
    shows: Object.fromEntries(pairs.map(([word, [shown]]) => [word, shown])),
    ...more,
    blows: { any: { drawn: 'draws', lands: 'lands' }, ...Object.fromEntries(pairs.map(([word, [drawn, lands]]) => [word, { drawn, lands }])), ...more.blows },
  } };
}
const BLOW = ['draws', 'lands'] as const;

const TROOPER = person('trooper', { knife: BLOW, club: 'second' }), KNIGHT = person('knight', { club: BLOW, wall: 'second', turn: 'second' }), BAILIFF = person('bailiff', { hook: BLOW });
const PROVOST = person('provost', { gun: BLOW, whistle: 'second', order: 'second' });
/** A sign hangs on its post where he put it, and whips down from there. */
const sign = (sheet: string): Person => person(sheet, {}, { rooted: true, strikes: 'hits' });
const BROTHERS: Person = { ...person('brother', {}, { boss: true }), pair: true };
const ATTENDANT = person('attendant', { polish: ['threatens', 'thrusts'], club: ['draws', 'thrusts'], rope: ['walks', 'ropes'] }, {
  walks: ['walks', 'stands'], wide: .16, tone: STEEL, blows: { any: { drawn: 'draws', lands: 'thrusts', tip: [.02, .06] }, rope: { drawn: 'walks', lands: 'ropes', tip: [.01, .28] } },
});

const WHO: Readonly<Record<string, Person>> = {
  // ---- the city ----
  trooper: TROOPER, unpaid: TROOPER, front_trooper: TROOPER, deep_trooper: TROOPER,
  sergeant: person('sergeant', { shake: 'draws', guard: 'second', club: ['stands', 'lands'] }),
  provost: PROVOST, marshal: PROVOST,
  sister: person('sister', { club: BLOW, guard: 'stands' }),
  wright: person('wright', { grab: BLOW, club: 'second' }),
  knight: KNIGHT, knight_captain: KNIGHT,
  shrine_walker: person('shrine_walker', { club: BLOW, grab: 'second' }),
  attendant: ATTENDANT, crater_attendant: ATTENDANT, deep_attendant: ATTENDANT,
  // ---- under it ----
  many: person('many', { fist: BLOW, club: ['stands', 'lands'], grab: 'second' }),
  // It drinks each turn she lets go by: flat, then a barrel, then a drum whose legs miss the floor.
  bedtime: person('bedtime', { club: BLOW, knife: BLOW }, { fills: { by: 'late', poses: [[0, 'stands'], [1, 'half'], [2, 'full']] } }),
  handful: person('handful', { knife: BLOW, fist: 'second' }),
  inspector: person('inspector', { club: BLOW, fist: 'second' }),
  quiet: person('quiet', { fist: ['draws', 'second'] }),
  lost: person('lost', { knife: BLOW, fist: 'second', club: 'second' }),
  // He plugs his drain and never leaves it: his arm is as long as it has to be.
  old_no: person('old_no', { club: ['raises', 'lands'] }, { rooted: true, long: [.45, .56, .52], strikes: 'raises', blows: { any: { drawn: 'raises', lands: 'lands' } } }),
  no_spin: sign('no_spin'), no_grind: sign('no_grind'), no_hands: sign('no_hands'), no_flip: sign('no_flip'),
  // ---- the front ----
  brute: person('brute', { grab: BLOW, bite: 'bites', guard: 'second' }, { walks: ['walks', 'stands'] }),
  crawler: person('crawler', { bite: BLOW, order: 'second' }), swarm_mother: person('swarm_mother', { bite: BLOW, order: 'second' }),
  bought: person('bought', { fist: BLOW }),
  privateer: person('privateer', { gun: 'second' }),
  huntsman: person('huntsman', { reach: BLOW, knife: 'second' }),
  cook: person('cook', { knife: BLOW, grab: 'second' }, { boss: true }),
  brother: BROTHERS, brother_right: BROTHERS,
  prizefighter: person('prizefighter', { fist: BLOW }, { boss: true }),
  // ---- the dome ----
  mummer: person('mummer', { cue: BLOW, guard: 'lands', club: ['draws', 'second'] }, { tone: STEEL }),
  critic: person('critic', { knife: BLOW, reach: BLOW, guard: 'second' }, { tone: STEEL }),
  framer: person('framer', { nail: BLOW, frames: ['stands', 'lands'], straighten: 'second' }, { tone: STEEL }),
  seer: person('seer', { knife: BLOW, reach: 'second' }),
  oathless: person('oathless', { great: BLOW, back: BLOW, offer: 'second' }),
  // ---- whoever is owed, and the last ----
  bailiff_spin: BAILIFF, bailiff_grind: BAILIFF, bailiff_hands: BAILIFF, bailiff_flip: BAILIFF,
  velvet: person('velvet', { fist: BLOW, offer: 'stands' }, { boss: true }), receiver: person('receiver', { reach: BLOW, hook: BLOW, club: ['stands', 'lands'] }, { boss: true }),
};

export const sheetOf = (name: string): Sheet | null => (SHEETS as Readonly<Record<string, Sheet>>)[name] ?? null;
/** How a foe is painted, or null for one whose pictures are not all here. */
export const paintedAs = (foe: string): Person | null => { const p = WHO[foe]; return p === undefined || sheetOf(p.sheet) === null ? null : p; };
