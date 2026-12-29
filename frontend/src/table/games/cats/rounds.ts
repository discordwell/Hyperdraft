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
  /** The one it was led for: whoever wins may pick another. */
  led: PlaceName;
  winner: Who;
  best: string;
  other: string;
  /** How many points the round went your way; less than 0: theirs. */
  swing: number;
  /** The table before it was answered and after its last choice, and what happened in between. */
  before: CatsBoard;
  after: CatsBoard;
  beats: CatBeat[];
  /** How many points it would have gone your way without one thing in it. */
  without: Without;
}

/** The round played again without one thing at a time, by the points it then goes your way: the power of a cat, a bowl that has not enough, and had the other cat won (cats.py `_without`). Whatever changes nothing is not in it. */
export interface Without { cats: Record<string, number>; sick: Partial<Record<Who, number>>; won?: number }

const lead = ({ you, foe }: CatsBoard) => you.score - foe.score;

/** A round goes on where its winner has something to choose: what each part would have come to without a thing adds up, and is what it came to where that changes nothing. */
function together(one: Without, came: number, next: Without, comes: number): Without {
  const all = <K extends string>(a: Partial<Record<K, number>>, b: Partial<Record<K, number>>) =>
    Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)] as K[])].map((k) => [k, (a[k] ?? came) + (b[k] ?? comes)])) as Record<K, number>;
  return { cats: all(one.cats, next.cats), sick: all(one.sick, next.sick), won: one.won };
}

export function roundsOf(steps: readonly Step<CatsBoard>[]): Round[] {
  const rounds = new Map<number, Round>();
  for (const step of standing(steps) as Step<CatsBoard>[]) {
    const before = steps[step.n - 1]?.board;
    if (!before) continue;
    const beats = step.beats as CatBeat[], fight = step.beats.find((b) => b.kind === 'fight'), here = rounds.get(before.turn);
    const without = (step.beats.find((b) => b.without)?.without as Without | undefined) ?? { cats: {}, sick: {} };
    if (fight) {
      const won = fight.winner === before.trick?.by;
      const [best, other] = (won ? [fight.lead, fight.answer] : [fight.answer, fight.lead]) as [string, string];
      rounds.set(before.turn, { round: before.turn, n: step.n, place: fight.place as PlaceName, led: fight.place as PlaceName, winner: fight.winner as Who, best, other, swing: 0, before, after: step.board, beats, without });
    } else if (here) Object.assign(here, { after: step.board, beats: [...here.beats, ...beats], without: together(here.without, here.swing, without, lead(step.board) - lead(before)) }); // the winner had something more to choose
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
/** Where in a house, before the name of its place; and at one place of both. */
const IN: Record<PlaceName, string> = { couch: 'on', sunbeam: 'in', bowl: 'at' }, BOTH: Record<PlaceName, string> = { couch: 'on both couches', sunbeam: 'in both sunbeams', bowl: 'at both bowls' };
/** What a cat did to those it had go, by the word of the log (`does`). */
const DID: Record<string, string> = { drives: 'drove', takes: 'took' };

/** Where a cat lies. */
const lies = (board: CatsBoard, cat: string) => (['you', 'foe'] as const).flatMap((side) => PLACES.map((place) => ({ side, place }))).find(({ side, place }) => board[side][place].includes(cat));
const at = (side: Who, place: PlaceName) => `${IN[place]} ${HOUSE[side]} ${place}`;

/** Whom a cat had go, those who went the same way together: the most of them. Itself only where it had nobody else go. */
function sentBy(cat: string, beats: readonly CatBeat[]): CatBeat[] {
  const all = beats.filter((b) => /^(moves|leaves)$/.test(b.kind) && (b.sent_by ?? b.cat) === cat), others = all.filter((b) => b.cat !== cat), ways = new Map<string, CatBeat[]>();
  for (const b of others.length ? others : all) {
    const way = [b.kind, b.side, b.place, b.to_side, b.to_place].join();
    ways.set(way, [...(ways.get(way) ?? []), b]);
  }
  return [...ways.values()].sort((a, b) => b.length - a.length)[0] ?? [];
}

/** What a cat does by lying there, `here`, by its key: said after its name. Of the others one sees it in what happens. */
const BY_LYING: Record<string, (round: Round, here: { side: Who; place: PlaceName }, came: boolean) => string> = {
  landlord: (_, { side }, came) => `${came ? `came to ${HOUSE[side]} house, and gets` : `gets ${THEM[side]}`} a point for each cat on ${HOUSE[OTHER[side]]} couch`,
  tabitha: (_, { side }, came) => (came ? `came to ${HOUSE[side]} house, and is worth 5 points there` : `is worth 5 points in ${HOUSE[side]} house`),
  mittens: (_, { side }) => `makes each cat on ${HOUSE[side]} couch worth 2 points`, // how many count there is not how many lie there (a player, 2026-12-28)
  loafington: ({ after }, { side }) => `makes each cat in ${HOUSE[side]} sunbeam worth ${after[side].sun_each} points`,
  eclipse: (_, { side }) => `makes each cat in ${HOUSE[side]} sunbeam worth less`,
  cinnamon: (_, { side }) => `is worth 5 points at ${HOUSE[side]} bowl`,
  toby: (_, { side, place }) => `counts as two cats ${at(side, place)}`,
  dinners: (_, { place }) => `counts ${BOTH[place]}`,
  twin: () => `counts ${BOTH.couch}`,
  crumpet: (_, { side, place }) => `sits down ${at(side, place)}, win or lose`,
  snuggles: (_, { side }) => `makes room for two more at ${HOUSE[side]} bowl`,
  hairball: (_, { side }) => `leaves room for two fewer at ${HOUSE[side]} bowl`,
};

/** Who does it for their own house by lying there, and who to the house they lie in. The others may do either. */
const HELPS = ['landlord', 'tabitha', 'mittens', 'loafington', 'cinnamon', 'snuggles'], HARMS = ['eclipse', 'hairball'], CROWDS = ['toby', 'dinners'];

/** What a cat had to do with a round, said after its name: what happened through it, or what it does where it lies. Null where one does not see it. */
function doing(cat: string, round: Round, card: (id: string) => CatCard | undefined, name: (id: string | null | undefined) => string): string | null {
  const { best, other, place, before, after, beats } = round, key = card(cat)?.key ?? '';
  const sent = sentBy(cat, beats), [first] = sent, paid = beats.find((b) => b.kind === 'points' && b.cat === cat), itself = sent.length === 1 && first.cat === cat;
  const did = itself ? 'went' : `${DID[first?.does ?? ''] ?? 'sent'} ${sent.length > 1 ? `${sent.length} cats` : name(first?.cat)}`;
  if (key === 'pomf' && cat === best) return 'got a point for each cat there';
  if (first?.kind === 'moves' && first.side !== first.to_side && first.place === first.to_place && first.does !== 'takes') return `won, and traded the cats ${BOTH[first.place!]}`;
  if (first?.kind === 'moves') return `${did} from ${HOUSE[first.side!]} ${first.place} to ${HOUSE[first.to_side!]} ${first.to_place}`;
  if (first?.kind === 'leaves') return `${did} ${sent.length > 1 && first.place ? `off ${HOUSE[first.side!]} ${first.place}` : 'away'}${paid ? ` for ${paid.points} points` : ''}`;
  const back = beats.find((b) => b.kind === 'returns' && (key === 'phantom' ? b.cat === cat : key === 'pancake' && cat === best));
  if (back) return key === 'phantom' ? `went back to ${HOUSE[back.side!]} hand` : `woke ${name(back.cat)}`;
  if (paid) return `got ${THEM[paid.side!]} ${paid.points} points`;
  const friend = beats.find((b) => b.kind === 'visits');
  if (key === 'bartholomew' && cat === best && friend) return `brought ${name(friend.cat)} along`;
  if (key === 'whiskers' && cat === best) return `${round.winner === 'you' ? 'you' : 'they'} picked the ${place}`;
  if (key === 'brigadier' && [best, other].includes(cat)) return `let ${name(cat === best ? other : best)} do nothing`;
  const here = lies(after, cat), was = lies(before, cat);
  // It counts by what it changed since the round began: where its good deed came to an end, that is not what it is told by (a player, 2026-12-28).
  const gave = Math.sign(round.swing - (round.without.cats[cat] ?? round.swing)) * (here?.side === 'foe' ? -1 : 1);
  if (here && ((HELPS.includes(key) && gave < 0) || (HARMS.includes(key) && gave > 0))) return null;
  if (here && CROWDS.includes(key) && before[here.side].sick && !after[here.side].sick) return null; // it had made the bowl sick, and somebody else ended that
  if (here) return BY_LYING[key]?.(round, here, ![best, other].includes(cat) && was?.side !== here.side) ?? null;
  return was && BY_LYING[key] ? `is not ${at(was.side, was.place)} any more` : null;
}

/** Who had cats change houses or run off in a round, whose cat that is, where the points say nothing of it. */
export function deedOf({ beats, best, other, winner, before }: Pick<Round, 'beats' | 'best' | 'other' | 'winner' | 'before'>): { cat: string; who: Who } | null {
  const many = new Map<string, number>();
  for (const b of beats) if (b.kind === 'leaves' || (b.kind === 'moves' && b.side !== b.to_side)) many.set((b.sent_by ?? b.cat)!, (many.get((b.sent_by ?? b.cat)!) ?? 0) + 1);
  const [cat] = [...many].sort((a, b) => b[1] - a[1])[0] ?? [];
  return cat ? { cat, who: cat === best ? winner : cat === other ? OTHER[winner] : lies(before, cat)?.side ?? winner } : null;
}

/** What made a round go the way it went, for the last page: that without which it would not have gone so (`Without`). First what a cat
 * did or does, then a bowl that has not enough, then who won; and where none of them did it alone, who won and what brought most.
 * `cat`: whom it tells of, whose head stands over the round; whoever won where it names nobody. */
export function tellOf(round: Round, card: (id: string) => CatCard | undefined): { line: string; cat: string } {
  const told = mostOf(round, card), { best } = round, name = (id: string | null | undefined) => (id && card(id)?.name) || 'somebody', does = told.cat === best ? null : doing(best, round, card, name);
  // What the winner did as well is told after it: Loud Kevin's four cats stood there, and nothing of the one that was taken and turned the match (a player, 2026-12-29).
  return does && /^(sent|drove|took|woke|won, and traded)\b/.test(does) ? { ...told, line: `${told.line}. ${name(best)} ${does}` } : told;
}

function mostOf(round: Round, card: (id: string) => CatCard | undefined): { line: string; cat: string } {
  const { place, led, winner, best, other, swing, before, after, beats, without } = round, way = Math.sign(swing), fav: Who = swing > 0 ? 'you' : 'foe', not = OTHER[fav];
  const name = (id: string | null | undefined) => (id && card(id)?.name) || 'somebody', beat = `${name(best)} beat ${name(other)}`, over = `${beat} for the ${led}${led === place ? '' : `, and ${winner === 'you' ? 'you' : 'they'} picked the ${place}`}`;
  const tell = (line: string, cat = best) => ({ line, cat });
  const cats = Object.entries(without.cats).map(([cat, n]) => ({ cat, left: n * way, does: doing(cat, round, card, name) })).filter((c) => c.does).sort((a, b) => a.left - b.left);
  const sick = (without.sick[not] ?? swing) * way, well = (without.sick[fav] ?? swing) * way, [most] = cats, half = Math.abs(swing) / 2;
  const decides = (left: number, than: number) => left <= than && left <= (most?.left ?? Infinity);
  /** Who met whom, and then the cat and what it did: "Eclipse makes each cat in their sunbeam worth less" named neither of the two that had met (a player, 2026-12-29). */
  const tells = ({ cat, does }: (typeof cats)[number]) => {
    if (/^(you|they)\b/.test(does!)) return over; // they picked the place
    if (cat === other) return `${name(other)} lost to ${name(best)}, and ${does}`; // whose head stands there is named first: it was taken for the cat that won (a player, 2026-12-28)
    if (/^won\b/.test(does!)) return `${name(cat)} ${does!.replace(/^won/, `won against ${name(other)}`)}`;
    return `${over}, ${winner === fav ? 'and' : 'but'} ${cat === best ? '' : `${name(cat)} `}${does}`;
  };
  if (!swing) {
    const deed = deedOf(round)?.cat, does = deed ? doing(deed, round, card, name) : null;
    return deed && does ? tell(tells({ cat: deed, left: 0, does }), deed) : tell(over);
  }
  const ill = () => {
    const by = beats.filter((b) => b.kind === 'fills' && b.side === not).pop()?.cat;
    if (before[not].sick) return tell(winner === not && place === 'bowl' ? `${over}, but everybody there is sick` : `${over}: everybody at ${HOUSE[not]} bowl is sick`);
    if (by === best || by === other || !by) return tell(`${beat}, and everybody at ${HOUSE[not]} bowl got sick`, by ?? best);
    return tell(`${beat}, and ${name(by)} came to ${HOUSE[not]} bowl: everybody there got sick`, by);
  };
  if (decides(sick, 0)) return ill();
  if (most && most.left <= 0) return tell(tells(most), most.cat);
  if (well <= 0) return most && most.left <= half ? tell(tells(most), most.cat) : tell(`${over}, and nobody at ${HOUSE[fav]} bowl is sick any more`);

  if (winner === fav) {
    if (most && most.left <= half) return tell(tells(most), most.cat);
    const came = [best, other].filter((cat) => after[fav][place].includes(cat) && !before[fav][place].includes(cat)).length;
    return tell(came ? `${beat}: ${came === 1 ? 'one cat' : 'two cats'} ${at(fav, place)}` : over);
  }
  if (decides(sick, half)) return ill();
  if (most && most.left <= half) return tell(tells(most), most.cat);
  if (after[fav][place].includes(other)) return tell(`${over}, but ${name(other)} went home to ${HOUSE[fav]} ${place}`, other);
  const sent = [other, best].map((cat) => ({ cat, left: 0, does: doing(cat, round, card, name) })).find((c) => /^(sent|drove|took|won, and traded)\b/.test(c.does ?? '')); // nothing alone did it: what one saw (two bowls were traded, and without that the full one had cost as much: a player, 2026-12-29)
  return sent ? tell(tells(sent), sent.cat) : tell(over);
}

/** How far a round went whose way: "4 points their way". */
export const wentBy = (swing: number): string => (swing ? `${Math.abs(swing)} point${Math.abs(swing) === 1 ? '' : 's'} ${swing > 0 ? 'your' : 'their'} way` : '');
