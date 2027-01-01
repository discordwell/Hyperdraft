// Everybody who fights her as a painted figure: whose sheet he stands in, and which of its poses each of his moves is, by the
// word it is done with (../../blows.ts `withOf`). The poses are called as art/painted/people.json calls them, and cast.md
// says how each move looks. A sheet that is not laid yet (art/painted/lay.py) leaves him as he was: a row may be here before
// its pictures are.

import { HELD } from '../../blows.ts';
import type { Acts } from './foes.ts';
import { looksLike } from '../../../content/keys.ts';
import { standsIn } from '../../stands-in.ts';
import { SHEETS, type Sheet } from './sheets.ts';

/** Steel is painted darker than her coat and her face: so much lighter, and it stands in the same fire. */
export const STEEL = [1.13, 1.11, 1.08] as const;

/** `pair`: two of them are one picture (pair.ts), and none of the rest is asked of them. */
export type Person = { readonly sheet: string; readonly acts: Acts; readonly pair?: true; /** She moves as nobody else does (highness.ts), and none of the rest is asked of her. */ readonly alone?: true };
/** What a move looks like: as he shows it, and as it lands. One pose is both. */
type Looks = Readonly<Record<string, readonly [shown: string, lands: string] | string>>;

/** A row: whose sheet, and his moves by the names cast.md gives them (docs/yard/only-skating/). Whatever is not said is as the first two sheets have it, `stands`, `draws`, `lands`, `hit` and `lies`. */
function person(sheet: string, looks: Looks = {}, more: Partial<Acts> = {}): Person {
  const moves = Object.fromEntries(Object.entries(looks).map(([name, l]) => { const [drawn, lands] = typeof l === 'string' ? [l, l] : l; return [name, { drawn, lands }]; }));
  return { sheet, acts: { stands: 'stands', walks: ['stands', 'stands'], hit: 'hit', kneels: 'kneels', lies: 'lies', shows: {}, blows: { any: { drawn: 'draws', lands: 'lands' } }, moves, ...more } };
}
export const sheetOf = (name: string): Sheet | null => (SHEETS as Readonly<Record<string, Sheet>>)[name] ?? null;
const BLOW = ['draws', 'lands'] as const;

/** One of the gods' own: in his own sheet, or until that is laid in that of who collected for his god before (../../stands-in.ts). He leaves in a way of his own, and has one blow unless a row says more. */
const daemon = (sheet: string, looks: Looks = {}, more: Partial<Acts> = {}): Person => (sheetOf(sheet) === null ? person(standsIn(sheet), {}, { ...(more.leaps === undefined ? {} : { leaps: more.leaps }), ...(more.backs === undefined ? {} : { backs: more.backs }) }) : person(sheet, looks, { goes: 'goes', ...more }));
const BROTHERS: Person = { ...person('brother', {}, { boss: true }), pair: true };
/** A sign stands where he nailed it up, and the hand that holds its post whips it down at her. */
const sign = (sheet: string): Person => person(sheet, {}, { rooted: true, strikes: 'hits' });
const ROPES = { drawn: 'walks', lands: 'ropes', tip: [.01, .28] } as const, CUTS = { drawn: 'draws', lands: 'thrusts', tip: [.02, .06] } as const;
const attendant = (sheet: string, moves: Partial<Acts['moves']> = {}): Person => person(sheet, {}, { walks: ['walks', 'stands'], wide: .16, tone: STEEL, blows: { any: CUTS }, moves: { Polish: { ...CUTS, drawn: 'threatens' }, Sweep: CUTS, 'Rope Off': ROPES, 'Rope It Off': ROPES, ...moves } });

const SHOVES = { drawn: 'draws', lands: 'shoves', tip: [.01, .39] } as const, POINTS = { drawn: 'calls', lands: 'calls', tip: [.02, .387] } as const;
/** The Collector. What he takes or lets go goes by the cube in his hand. */
export const LORD: Person = person('lord', {}, {
  idles: { pose: 'reads', every: 13, for: 3.2 }, wide: .3, boss: true, tone: STEEL, blows: { any: SHOVES },
  moves: { 'Off the Floor, Please': SHOVES, 'Call an Attendant': POINTS, "Please Don't Touch": { ...POINTS, drawn: 'chains' }, 'Tip a Cart In': { ...SHOVES, lands: 'carts' } },
});

const WHO: Readonly<Record<string, Person>> = {
  // ---- the city ----
  trooper: person('trooper', { Bayonet: BLOW, 'Rifle Butt': 'second' }), unpaid: person('unpaid', { 'Take His Pay': 'special' }),
  sergeant: person('sergeant', { Shakedown: 'draws', 'Fall In': 'second', 'Rifle Butt': ['stands', 'lands'] }),
  provost: person('provost', { Pistol: BLOW, Whistle: 'second' }), marshal: person('marshal', { Pistol: ['draws', 'special'], Whistle: 'second', 'Call the Watch': 'stands' }),
  sister: person('sister', { Penance: BLOW, 'Door Shields': 'stands', 'Hand Bell': 'second' }),
  wright: person('wright', { Seize: BLOW, 'Grab at the Wheels': BLOW, 'Bless the Wheels': 'stands', Censer: 'second' }),
  knight: person('knight', { Hammer: BLOW, 'Plate Wall': 'stands', 'Turning Round': 'second' }), knight_captain: person('knight_captain', { 'Great Hammer': BLOW, 'Plate Wall': 'special', 'Turning Round': 'second' }),
  shrine_walker: person('shrine_walker', { 'Organ Blast': BLOW, 'Stained Glass': 'stands', Seize: 'second' }),
  attendant: attendant('attendant'), crater_attendant: attendant('crater_attendant', { Polish: { drawn: 'special', lands: 'special' } }), deep_attendant: attendant('deep_attendant', { Sweep: { drawn: 'special', lands: 'special' } }),
  // The three at the gate stay where they are: a house on tracks, a tower, a stone man who sits.
  pay_wagon: person('pay_wagon', { Cannon: BLOW, 'Shut the Doors': 'second' }, { rooted: true, boss: true, strikes: 'lands' }),
  town_clock: person('town_clock', { 'Strikes the Hour': BLOW }, { rooted: true, boss: true, strikes: 'lands' }),
  giant: person('giant', { Hammer: BLOW, 'Near Hammer': BLOW, 'Far Hammer': ['draws', 'second'] }, { rooted: true, boss: true, strikes: 'lands' }),
  // ---- under it ----
  many: person('many', { 'Laying On of Hands': BLOW, 'A Long Sermon': ['stands', 'lands'], 'Warm Embrace': 'second' }),
  // It drinks each turn she lets go by: flat, then a barrel, then a drum whose legs miss the floor.
  bedtime: person('bedtime', { 'Latch On': BLOW, Drink: BLOW, 'Drink Deep': 'lands' }, { fills: { by: 'late', poses: [[0, 'stands'], [1, 'half'], [2, 'full']] } }),
  handful: person('handful', { Bite: BLOW, 'Crawl In': 'second' }),
  inspector: person('inspector', { Shove: ['stands', 'lands'], 'Clamp Down': 'second', 'Come Down on Her': BLOW }),
  quiet: person('quiet', { 'Long Fingers': ['stands', 'second'], 'Lean Over': 'second', 'Close Round Her': 'lands' }),
  lost: person('lost', { Jab: BLOW, Rummage: ['stands', 'second'], Tear: 'second' }),
  // He plugs his drain, and all he does is nail up signs: he hammers on his own floor for each.
  old_no: person('old_no', { 'No.': 'stands' }, { rooted: true, strikes: 'raises' }),
  no_spin: sign('no_spin'), no_grind: sign('no_grind'), no_hands: sign('no_hands'), no_flip: sign('no_flip'),
  // ---- the front ----
  front_trooper: person('front_trooper', { Bayonet: ['draws', 'special'], 'Trench Toll': 'stands' }),
  // And the one out of the glass case, until he has a sheet of his own (content/keys.ts `looks`).
  brute: person('brute', { Grab: BLOW, 'Take a Bite': 'bites', 'Plate Up': 'second', 'Finish the Swing': BLOW, Axe: BLOW, 'Pull It Out': 'stands' }, { walks: ['walks', 'stands'] }),
  crawler: person('crawler', { Chew: BLOW, 'More Come': 'second' }), swarm_mother: person('swarm_mother', { Gnaw: BLOW, Brood: 'second' }),
  bought: person('bought', { 'Lash Out': BLOW, 'Pass It On': 'second' }),
  privateer: person('privateer', { Impound: BLOW, 'Collect the Fee': 'second' }),
  huntsman: person('huntsman', { 'Cast the Net': BLOW, 'Trophy Knife': 'second' }),
  cook: person('cook', { Cleaver: BLOW, 'Grab for the Pot': 'second' }, { boss: true }),
  brother: BROTHERS, brother_right: BROTHERS,
  prizefighter: person('prizefighter', { Punch: ['draws', 'second'] }, { boss: true }),
  // ---- the dome ----
  // Out of the lord's glass cases, on their model bases.
  deep_trooper: person('deep_trooper', { Bayonet: BLOW, Charge: ['stands', 'lands'] }),
  deep_brute: person('deep_brute', { 'Finish the Swing': ['raises', 'lands'], 'Pull It Out': 'pulls', Axe: ['stands', 'swings'] }),
  mummer: person('mummer', { 'Stand Open': BLOW, Shut: 'lands', Slam: ['stands', 'second'] }, { tone: STEEL }),
  critic: person('critic', { 'Out of Her Hand': ['stands', 'lands'], 'Two Rounds': BLOW, 'Behind the Gun': 'second' }, { tone: STEEL }),
  framer: person('framer', { 'Drop the Load': BLOW, 'Pull at the Board': 'stands', 'Strip the Armour': 'second' }, { tone: STEEL }),
  seer: person('seer', { Foreseen: BLOW, 'Turn Back': 'second' }),
  oathless: person('oathless', { 'Great Swing': BLOW, Backswing: BLOW, 'Offer the Pen': 'second' }),
  lord: LORD, lord_collection: LORD, lord_deep: LORD,
  // ---- whoever is owed, and the last ----
  skinner: daemon('skinner'), hill_bomb: daemon('hill_bomb', {}, { backs: { by: 'back', each: .2 } }), butchers_bill: daemon('butchers_bill', { Axe: BLOW, Chain: ['stands', 'second'] }, { boss: true, fills: { by: 'axe', poses: [[0, 'stands'], [1, 'draws']] } }),
  weeper: daemon('weeper'), good_boy: daemon('good_boy', {}, { fills: { by: 'rolls', poses: [[0, 'stands'], [1, 'second']] } }), old_bellyful: daemon('old_bellyful', {}, { boss: true, fills: { by: 'open', poses: [[0, 'stands'], [1, 'second']] } }),
  // Every second turn she is in the air for the whole of it, where nothing reaches her.
  heel: daemon('heel', {}, { leaps: { by: 'air', pose: 'draws', up: .24 } }), seen_it: daemon('seen_it'), too_much: daemon('too_much', {}, { boss: true, fills: { by: 'spellbound', poses: [[0, 'stands'], [1, 'second']] } }),
  two_for_one: daemon('two_for_one'), two_for_one_half: daemon('two_for_one_half'), fine_print: daemon('fine_print'), told_you_so: daemon('told_you_so', {}, { boss: true, fills: { by: 'wrong', poses: [[0, 'stands'], [1, 'second']] } }),
  // At 1 she hangs there, and somebody else's arm comes out of her collar (highness.ts `withArm`).
  velvet: person('velvet', { 'Make an Offer': 'stands', Shove: BLOW, 'One Arm': 'hangs' }, { boss: true, shadow: [.44, .01, 1.12], shows: { [HELD]: 'hangs' }, blows: { any: { drawn: 'draws', lands: 'lands' }, [HELD]: { drawn: 'hangs', lands: 'hangs' } } }),
  receiver: { ...person('receiver'), alone: true },
};

/** How a foe is painted, or null for one whose pictures are not all here. */
export const paintedAs = (foe: string): Person | null => { const p = WHO[foe] ?? WHO[looksLike(foe)]; return p === undefined || sheetOf(p.sheet) === null ? null : p; };
