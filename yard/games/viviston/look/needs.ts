// What of ours a page cannot be seen without, for the pages that can be told before another script is here: she herself, the chart, a fight (`needs-behind.ts` has the others, `client/needs.ts` says when they are asked for). By the run as
// it is there, the most important first (asked for so, 2026-12-24: on a slow line a fight was an empty sky for ten seconds, and the ships of other fights had the line before its own).
import { inked, newBody } from './dress.ts';
import { drawnIn, PAINTED } from '../client/berths.ts';
import { craftOf } from '../client/craft.tsx';
import type { Fight } from '../client/fight/seam.ts';
import { type Body, partsOf } from '../client/her.ts';
import { boxPaint, paintNumber } from '../client/racks.ts';
import type { Observation } from '../rules/observe.ts';
import { nameOf, NAMES, url } from './art.ts';
import { beforeOf, shapeOf } from './city/before.ts';
import { SKY } from './corrigan.ts';
import { fetched } from './fetched.ts';
import { FLANK } from './flank.ts';
import { gripPicture, ownPictures } from './grips.ts';
import { theArms, theShips } from './late.ts';
import { FACES } from './people.ts';
import { machinesOn, pieceFile } from './pieces.ts';
import { handNames } from './plain-hands.ts';
import { isPainted, smallShip, wholeOf } from './ships.ts';
import { painting, seen } from './softly.ts';

/** The city as the strip and the first map show it. */
const CITY_PICTURE = inked ? 'city-ink' : 'city-far';

/** An address, or a promise for what is made out of pictures. */
export type Need = string | Promise<unknown>;
/** What is seen of a fight that has another board under it than the run's: the tutorial's. */
export type Drawn = Pick<Fight, 'foes' | 'arms'>;
export const at = (names: readonly string[]): readonly string[] => names.map(url), one = <T>(all: readonly T[]): readonly T[] => [...new Set(all)], some = <T>(...all: readonly (T | null | undefined)[]): readonly T[] => all.filter((x) => x != null);

/** She herself, as she lies on every page: her hide, her doors, her cranes, and what she carries: her containers, what her parts have left in her, and who is aboard. */
const HERSELF = at([...some(FLANK.picture, FLANK.postless, FLANK.closed?.picture, FLANK.doors?.picture, ...(newBody ? [FLANK.inside, ...(FLANK.moments ?? [])] : [])), ...(newBody ? /* her cranes are drawn with her hands */ [] : [1, 2, 3, 4, 5].flatMap((n) => [`jib-${n}`, `jib-hand-${n}`]))]);
export function herself({ deck, people, arms, containers, racks }: Pick<Observation, 'deck' | 'people' | 'arms' | 'containers' | 'racks'>): readonly string[] {
  const body: Body = { deck, people, arms, containers, racks: racks.all }, finds = partsOf(body).filter((q) => q.seat !== undefined).sort((a, b) => a.seat! - b.seat!).map((q) => q.what ?? '');
  return [...HERSELF, ...at(one(Array.from({ length: containers }, (_, i) => `box-${paintNumber(boxPaint(i, racks.all))}`))), ...at(machinesOn(racks.all, finds).map((m) => m.picture)), ...finds.flatMap((f) => pieceFile(f) ?? []), ...at(people.flatMap((p) => (p.id in FACES ? [`face-${p.id}`] : [])))];
}
/** Of three great ones a wall is drawn that is no part of the ship (`client/fight/blocks.ts`, `niches.ts`, `gates.ts`). */
const WALLS: Readonly<Record<string, RegExp>> = { sentence: /^sentence-blocks$/, appeal: /^appeal(-wall)?(-broken)?$/, everythingInItsPlace: /^absolute-(wall|gate)/ };
export const ofKind = (kind: string): readonly string[] => { const wall = WALLS[kind]; return [...(isPainted(kind) ? wholeOf(kind) : []), ...(wall === undefined ? [] : NAMES.filter((n) => wall.test(n)))]; };
/** What is in the sky and what holds it, for a fight. */
export const fighting = ({ foes, arms }: Drawn): readonly string[] => at(one([...foes.flatMap((f) => ofKind(f.kind)), ...handNames(), ...arms.flatMap((a) => [...some(gripPicture(a.card)), ...ownPictures(a.card)])]));
/** The chart from its first moment: the ships that lie on it, its stops, the city and the planet with its moons; none of it comes one after the other (asked for so, 2026-12-24). */
function charted({ act, last, chart: { stops } }: Observation): readonly string[] {
  const drawn = drawnIn(stops), small = (id: string, n: number, own: boolean, afar: boolean): readonly string[] => smallShip(id, n, own, afar) ?? some(own ? null : craftOf(id));
  return one([...stops.filter((s) => !s.been).flatMap((s) => (s.kind === 'boss' ? s.foes.slice(0, 1).flatMap((f) => small(f.id, 0, true, true)) : drawn(s).flatMap((f, i) => small(f.id, i, false, false)))),
    ...at(one(stops.flatMap((s) => (!s.been && PAINTED[s.kind] !== undefined ? [`stop-${s.kind}`] : [])))), ...at([inked ? CITY_PICTURE : `city-${act === 3 ? 'near' : act === 2 ? 'middle' : 'far'}`]), ...some(beforeOf(last, act === 3 ? 'near' : 'far')?.src), ...at(SKY)]);
}
/** What can be told of this page before the script of all other pages is here (`client/rest.tsx`); of one of those only she herself. */
export function needsFirst(obs: Observation): readonly Need[] {
  const { page } = obs, her = herself(obs);
  if ('at' in page && page.at === 'fight') return [...at(some(FLANK.picture)), ...one([...fighting(page.fight as unknown as Drawn), ...her, ...at([CITY_PICTURE])]), theShips(), theArms()];
  return 'at' in page && page.at === 'chart' ? [...her, ...charted(obs)] : her;
}
/** Settles when all that is seen of a fight that no run stands in is here: the tutorial's. */
export const fightBrings = (fight: Drawn): Promise<unknown> => Promise.allSettled([theArms(), theShips(), ...fighting(fight).map((src) => fetched(src))]);
/** Whether this fight can be drawn at once: all that is seen of it is here, or its small copy stands for it. */
export const hasCome = (fight: Drawn): boolean => fighting(fight).every((src) => seen(src) !== null);
/** Settles when everything this fight needs can be drawn. What does not come keeps nobody waiting. */
export const brings = (obs: Observation): Promise<unknown> => Promise.allSettled(needsFirst(obs).map((need) => (typeof need === 'string' ? painting(need) : need)));
/** What a stranger's first chart shows whatever lies on it: fetched while the title is read. */
export const FIRST_CHART: readonly string[] = at([...Object.keys(PAINTED).map((kind) => `stop-${kind}`), CITY_PICTURE, ...SKY]);
/** What stands softly on a page grows sharp in this order, all of one line at once: she herself with her hands and all she carries, then what else is there, and last what is the largest to fetch or is not seen yet: the planet, and a ship as it strikes (asked for so, 2026-12-24). */
const HERS = /^(bays|box|jib|bare|hand|hold|thumb|arm|fight|grip|hang|seat|machine|loose)\b/, LAST = /^(corrigan|moon)|-(strikes|open)$/, rank = (src: string): 0 | 1 | 2 => { const name = nameOf(src) ?? ''; return HERS.test(name) ? 0 : LAST.test(name) ? 2 : 1; };
export const inOrder = (all: readonly string[]): readonly (readonly string[])[] => [0, 1, 2].map((n) => all.filter((src) => rank(src) === n));
