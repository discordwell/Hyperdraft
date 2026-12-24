/** What the last page tells of each round: how far it went whose way, and what made it so, in the words and with the numbers of the table. */
import { standing } from '../../Log';
import type { Step } from '../../types';
import type { CatBeat } from './beats';
import { PLACES, type CatCard, type CatsBoard, type PlaceName, type Who } from './types';

export interface Round {
  /** The round, and the step in which it was answered. */
  round: number;
  n: number;
  place: PlaceName;
  winner: Who;
  best: string;
  other: string;
  /** How many points the round went your way; less than 0: theirs. */
  swing: number;
  /** The table before it was answered and after its last choice, and what happened in between. */
  before: CatsBoard;
  after: CatsBoard;
  beats: CatBeat[];
}

const lead = ({ you, foe }: CatsBoard) => you.score - foe.score;

export function roundsOf(steps: readonly Step<CatsBoard>[]): Round[] {
  const rounds = new Map<number, Round>();
  for (const step of standing(steps) as Step<CatsBoard>[]) {
    const before = steps[step.n - 1]?.board;
    if (!before) continue;
    const beats = step.beats as CatBeat[], fight = step.beats.find((b) => b.kind === 'fight'), here = rounds.get(before.turn);
    if (fight) {
      const won = fight.winner === before.trick?.by;
      const [best, other] = (won ? [fight.lead, fight.answer] : [fight.answer, fight.lead]) as [string, string];
      rounds.set(before.turn, { round: before.turn, n: step.n, place: fight.place as PlaceName, winner: fight.winner as Who, best, other, swing: 0, before, after: step.board, beats });
    } else if (here) Object.assign(here, { after: step.board, beats: [...here.beats, ...beats] }); // the winner had something more to choose
    const now = rounds.get(before.turn);
    if (!now) continue;
    now.swing = lead(now.after) - lead(now.before);
    now.place = (step.beats.find((b) => b.kind === 'picks')?.place as PlaceName | undefined) ?? now.place;
  }
  return [...rounds.values()];
}

/** So far behind with `left` rounds to go, about one match in ten is still turned (3382 matches played by the bot of Regular). */
const lost = (behind: number, left: number) => behind > (left ? 9 + left : 0);

/** The round that decided it: of those from the last time the loser was not behind to the one after which the match was no
 * longer open, the one that brought the winner most; the later of two. Null where nobody won. */
export function turningOf(rounds: readonly Pick<Round, 'round' | 'swing'>[], ahead: number, of: number): number | null {
  const way = Math.sign(ahead);
  if (!way) return null;
  let up = 0, level = -1, open = -1;
  rounds.forEach((r, i) => {
    up += r.swing * way;
    if (up <= 0) level = i;
    if (!lost(up, of - r.round)) open = i;
  });
  const most = Math.max(...rounds.slice(level + 1, open + 2).map((r) => r.swing * way));
  return rounds.slice(level + 1, open + 2).filter((r) => r.swing * way === most).pop()?.round ?? null;
}

const OTHER: Record<Who, Who> = { you: 'foe', foe: 'you' }, HOUSE: Record<Who, string> = { you: 'your', foe: 'their' }, THEM: Record<Who, string> = { you: 'you', foe: 'them' };
const NTH = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
/** Where in a house, before the name of its place; and at one place of both. */
const IN: Record<PlaceName, string> = { couch: 'on', sunbeam: 'in', bowl: 'at' }, BOTH: Record<PlaceName, string> = { couch: 'on both couches', sunbeam: 'in both sunbeams', bowl: 'at both bowls' };
/** What a cat did to those it had go, by the word of the log (`does`). */
const DID: Record<string, string> = { drives: 'drove', takes: 'took' };
/** The powers whose points one does not see where they come from, by the signs of their card: a point for each cat of the other couch, or for each that lies where it won; each worth more in a full sunbeam, or less. */
const RENT = /^\{sofa.*\{plate:\+\d+ each\}/, AMONG = /^\{rosette\}.*\{plate:\+\d+ each\}/, FULL = /\{sun\}.*\{head:(\d+)\}.*\{plate:\d+ each\}/, SHADE = /\{sun\}.*\{plate:-\d+ each\}/;

const worth = ({ points, counts, sun_each, bowl_each }: CatsBoard['you'], place: PlaceName) => ({ couch: counts.couch ? points.couch / counts.couch : 0, sunbeam: sun_each, bowl: bowl_each })[place];

/** Those that one cat had go the same way, where they are many. */
function sentIn(beats: readonly CatBeat[]): (CatBeat & { n: number }) | null {
  const ways = new Map<string, CatBeat & { n: number }>();
  for (const b of beats) {
    if (b.kind !== 'moves' || !b.sent_by || b.sent_by === b.cat) continue;
    const way = [b.sent_by, b.side, b.place, b.to_side, b.to_place].join(), had = ways.get(way);
    if (had) had.n++;
    else ways.set(way, { ...b, n: 1 });
  }
  return [...ways.values()].filter((w) => w.n > 1).sort((a, b) => b.n - a.n)[0] ?? null;
}

/** What made a round go the way it went, for the last page. It is said with what stood on the table before and after, and never with a number of its own that the points do not come to. */
export function lineOf({ place, winner, best, other, swing, before, after, beats }: Round, card: (id: string) => CatCard | undefined): string {
  const name = (id: string | null | undefined) => (id && card(id)?.name) || 'somebody', fav: Who = swing > 0 ? 'you' : 'foe', not = OTHER[fav], says = (id: string) => card(id)?.says ?? '';
  const beat = `${name(best)} beat ${name(other)} for the ${place}`;
  if (!swing) return beat;
  if (after[not].sick && !before[not].sick) return `everybody at ${HOUSE[not]} bowl got sick`;

  const many = sentIn(beats);
  if (many && many.side !== many.to_side && many.place === many.to_place) return `${name(many.sent_by)} won, and traded the cats ${BOTH[many.place!]}`;
  if (many) {
    const gets = (who: Who) => PLACES.reduce((sum, p) => sum + (p === many.place || p === many.to_place ? after[who].points[p] - before[who].points[p] : 0), 0);
    if ((gets('you') - gets('foe')) * swing > 0) return `${name(many.sent_by)} ${DID[many.does ?? ''] ?? 'sent'} ${many.n} cats from ${HOUSE[many.side!]} ${many.place} to ${HOUSE[many.to_side!]} ${many.to_place}`;
  }

  const full = after[fav].sunbeam.find((id) => { // one that makes each worth more once so many lie there
    const from = Number(FULL.exec(says(id))?.[1] ?? Infinity);
    return before[fav].sunbeam.includes(id) && before[fav].counts.sunbeam < from && after[fav].counts.sunbeam >= from;
  });
  const [stood, stands] = [before[fav].sun_each, after[fav].sun_each]; // another cat may make each worth less at the same time
  if (full && stands >= stood) return `a ${NTH[after[fav].counts.sunbeam] ?? 'last'} cat in ${HOUSE[fav]} sunbeam, and ${name(full)} ${stands > stood ? 'makes' : 'keeps'} each worth ${stands}`;
  for (const p of PLACES) {
    const [was, is] = [worth(before[fav], p), worth(after[fav], p)], n = after[fav].counts[p];
    if (n < 2 || is <= was || (p !== 'couch' && !before[fav].counts[p])) continue;
    if (p === 'bowl' && before[fav].sick) return `nobody at ${HOUSE[fav]} bowl is sick any more`;
    const by = after[fav][p].find((id) => says(id).includes(`{plate:${is} each}`)), at = `${IN[p]} ${HOUSE[fav]} ${p}`;
    if (by && !before[fav][p].includes(by)) return `${name(by)} makes each of the ${n} cats ${at} worth ${is}`;
    return `each of the ${n} cats ${at} is worth ${is} now`;
  }

  const paid = beats.find((b) => b.kind === 'points' && b.side === fav), landlord = [...PLACES.flatMap((p) => after[fav][p])].find((id) => RENT.test(says(id)));
  if (winner === fav && AMONG.test(says(best)) && after[fav].points.more > before[fav].points.more) return `${beat}, and got a point for each cat there`;
  if (landlord && after[fav].points.more > before[fav].points.more) {
    if (!PLACES.some((p) => before[fav][p].includes(landlord))) return `${name(landlord)} came to ${HOUSE[fav]} house, and gets a point for each cat on ${HOUSE[not]} couch`;
    if (winner !== fav && after[not].counts.couch > before[not].counts.couch) return `${beat}, but ${name(landlord)} gets ${THEM[fav]} a point for each cat on it`;
  }
  if (winner !== fav && place === 'bowl' && after[not].sick) return `${beat}, but everybody there is sick`;
  const shade = place === 'sunbeam' && after[not].sun_each < before[not].sun_each && after[not].sunbeam.find((id) => SHADE.test(says(id)));
  if (winner !== fav && shade) return `${beat}, but ${name(shade)} makes each cat there worth less`;
  if (winner !== fav && paid?.cat === other) return `${beat}, but ${name(other)} got ${THEM[fav]} ${paid.points} points`;
  if (winner !== fav && after[fav][place].includes(other)) return `${beat}, but ${name(other)} went home to ${HOUSE[fav]} ${place}`;
  return beat;
}

/** How far a round went whose way: "4 points their way". */
export const wentBy = (swing: number): string => (swing ? `${Math.abs(swing)} point${Math.abs(swing) === 1 ? '' : 's'} ${swing > 0 ? 'your' : 'their'} way` : '');
