import re
p='rounds.ts'; s=open(p).read()
s=s.replace("""  before: CatsBoard;
  after: CatsBoard;
  beats: CatBeat[];
}
""","""  before: CatsBoard;
  after: CatsBoard;
  beats: CatBeat[];
  /** How many points it would have gone your way without one thing in it. */
  without: Without;
}

/** The round played again without one thing at a time, by the points it then goes your way: the power of a cat, a bowl that has not enough, and had the other cat won (cats.py `_without`). Whatever changes nothing is not in it. */
export interface Without { cats: Record<string, number>; sick: Partial<Record<Who, number>>; won?: number }
""")
s=s.replace("""const lead = ({ you, foe }: CatsBoard) => you.score - foe.score;
""","""const lead = ({ you, foe }: CatsBoard) => you.score - foe.score;

/** A round goes on where its winner has something to choose: what each part would have come to without a thing adds up, and is what it came to where that changes nothing. */
function together(one: Without, came: number, next: Without, comes: number): Without {
  const all = <K extends string>(a: Partial<Record<K, number>>, b: Partial<Record<K, number>>) =>
    Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)] as K[])].map((k) => [k, (a[k] ?? came) + (b[k] ?? comes)])) as Record<K, number>;
  return { cats: all(one.cats, next.cats), sick: all(one.sick, next.sick), won: one.won };
}
""")
s=s.replace("""    const beats = step.beats as CatBeat[], fight = step.beats.find((b) => b.kind === 'fight'), here = rounds.get(before.turn);
""","""    const beats = step.beats as CatBeat[], fight = step.beats.find((b) => b.kind === 'fight'), here = rounds.get(before.turn);
    const without = (step.beats.find((b) => b.without)?.without as Without | undefined) ?? { cats: {}, sick: {} };
""")
s=s.replace("best, other, swing: 0, before, after: step.board, beats });","best, other, swing: 0, before, after: step.board, beats, without });")
s=s.replace("""Object.assign(here, { after: step.board, beats: [...here.beats, ...beats] });""","""Object.assign(here, { after: step.board, beats: [...here.beats, ...beats], without: together(here.without, here.swing, without, lead(step.board) - lead(before)) });""")
i=s.index("/** What a cat did to those it had go, by the word of the log"); j=s.index("/** How far a round went whose way")
s=s[:i]+'''/** What a cat did to those it had go, by the word of the log (`does`). */
const DID: Record<string, string> = { drives: 'drove', takes: 'took' };
const COUNT = ['no', 'one', 'two', 'three', 'four'];

type Named = (id: string | null | undefined) => string;
/** Where a cat lies. */
const lies = (board: CatsBoard, cat: string) => (['you', 'foe'] as const).flatMap((side) => PLACES.map((place) => ({ side, place }))).find(({ side, place }) => board[side][place].includes(cat));
const at = (side: Who, place: PlaceName) => `${IN[place]} ${HOUSE[side]} ${place}`;

/** Whom a cat had go, those who went the same way together: the most of them. */
function sentBy(cat: string, beats: readonly CatBeat[]): CatBeat[] {
  const ways = new Map<string, CatBeat[]>();
  for (const b of beats) {
    if (!/^(moves|leaves|returns)$/.test(b.kind) || (b.sent_by ?? b.cat) !== cat) continue;
    const way = [b.kind, b.side, b.place, b.to_side, b.to_place].join();
    ways.set(way, [...(ways.get(way) ?? []), b]);
  }
  return [...ways.values()].sort((a, b) => b.length - a.length)[0] ?? [];
}

/** What a cat does by lying there, `here`, by its key: said after its name. Of the others one sees it in what happens. */
const BY_LYING: Record<string, (round: Round, here: { side: Who; place: PlaceName }, came: boolean) => string> = {
  landlord: (_, { side }, came) => `${came ? `came to ${HOUSE[side]} house, and gets` : `gets ${THEM[side]}`} a point for each cat on ${HOUSE[OTHER[side]]} couch`,
  tabitha: (_, { side }, came) => (came ? `came to ${HOUSE[side]} house, and is worth 5 points there` : `is worth 5 points in ${HOUSE[side]} house`),
  mittens: ({ after }, { side }) => `makes each of the ${after[side].counts.couch} cats on ${HOUSE[side]} couch worth 2`,
  loafington: ({ after }, { side }) => `makes each of the ${after[side].counts.sunbeam} cats in ${HOUSE[side]} sunbeam worth ${after[side].sun_each}`,
  eclipse: (_, { side }) => `makes each cat in ${HOUSE[side]} sunbeam worth less`,
  cinnamon: (_, { side }) => `is worth 5 at ${HOUSE[side]} bowl`,
  toby: (_, { side, place }) => `counts as two cats ${at(side, place)}`,
  dinners: (_, { place }) => `counts ${BOTH[place]}`,
  twin: () => `counts ${BOTH.couch}`,
  crumpet: (_, { side, place }) => `sits down ${at(side, place)}, win or lose`,
  snuggles: (_, { side }) => `makes room for two more at ${HOUSE[side]} bowl`,
  hairball: (_, { side }) => `leaves room for two fewer at ${HOUSE[side]} bowl`,
};

/** What a cat had to do with a round, said after its name: what happened through it, or what it does where it lies. Null where one does not see it. */
function doing(cat: string, round: Round, card: (id: string) => CatCard | undefined, name: Named): string | null {
  const { best, other, place, before, after, beats } = round, key = card(cat)?.key ?? '';
  const sent = sentBy(cat, beats), [first] = sent, paid = beats.find((b) => b.kind === 'points' && b.cat === cat)?.points, who = sent.length > 1 ? `${sent.length} cats` : first?.cat === cat ? 'itself' : name(first?.cat);
  if (key === 'pomf' && paid) return 'got a point for each cat there';
  if (first?.kind === 'moves' && first.side !== first.to_side && first.place === first.to_place && !first.does?.startsWith('takes')) return `won, and traded the cats ${BOTH[first.place!]}`;
  if (first?.kind === 'moves') return `${DID[first.does ?? ''] ?? 'sent'} ${who} from ${HOUSE[first.side!]} ${first.place} to ${HOUSE[first.to_side!]} ${first.to_place}`;
  if (first?.kind === 'leaves') return `${DID[first.does ?? ''] ?? 'sent'} ${who} ${sent.length > 1 && first.place ? `off ${HOUSE[first.side!]} ${first.place}` : 'away'}${paid ? ` for ${paid} points` : ''}`;
  if (first) return `${first.cat === cat ? 'went' : `sent ${who}`} back to ${HOUSE[first.side!]} hand`;
  if (paid) return `got ${paid} points`;
  const friend = beats.find((b) => b.kind === 'visits');
  if (key === 'bartholomew' && cat === best && friend) return `brought ${name(friend.cat)} along`;
  if (key === 'whiskers' && cat === best) return `left the place to ${THEM[OTHER[round.winner]]}`;
  if (key === 'brigadier' && [best, other].includes(cat)) return `let ${name(cat === best ? other : best)} do nothing`;
  const here = lies(after, cat), was = lies(before, cat);
  if (here) return BY_LYING[key]?.(round, here, was?.side !== here.side) ?? null;
  return was && BY_LYING[key] ? `is not ${at(was.side, was.place)} any more` : null;
}

/** What made a round go the way it went, for the last page: that without which it would not have gone so (`Without`). First what a cat
 * did or does, then a bowl that has not enough, then who won; and where none of them did it alone, who won and what brought most. */
export function lineOf(round: Round, card: (id: string) => CatCard | undefined): string {
  const { place, winner, best, other, swing, before, after, beats, without } = round, way = Math.sign(swing), fav: Who = swing > 0 ? 'you' : 'foe', not = OTHER[fav];
  const name: Named = (id) => (id && card(id)?.name) || 'somebody', beat = `${name(best)} beat ${name(other)}`, over = `${beat} for the ${place}`;
  if (!swing) return over;

  const cats = Object.entries(without.cats).map(([cat, n]) => ({ cat, left: n * way, does: doing(cat, round, card, name) })).filter((c) => c.does).sort((a, b) => a.left - b.left);
  const sick = (without.sick[not] ?? swing) * way, well = (without.sick[fav] ?? swing) * way, [most] = cats, half = Math.abs(swing) / 2;
  const least = Math.min(most?.left ?? Infinity, sick, well), decides = (left: number, than: number) => left === least && left <= than;
  /** The one that did most, or another, as a whole sentence. */
  const tells = ({ cat, does }: (typeof cats)[number]) => {
    const alone = /^(won|sent|drove|took|came) /.test(does!);
    if (winner !== fav) return alone && cat !== other ? `${name(cat)} ${does}` : cat === best ? `${over}, but ${does}` : `${over}, but ${name(cat)} ${does}`;
    return cat === best && !alone ? `${over}, and ${does}` : `${name(cat)} ${does}`;
  };
  const ill = () => {
    const by = beats.filter((b) => b.kind === 'fills' && b.side === not).pop()?.cat;
    if (before[not].sick) return winner === not && place === 'bowl' ? `${over}, but everybody there is sick` : `everybody at ${HOUSE[not]} bowl is sick`;
    return by ? `${name(by)} came to ${HOUSE[not]} bowl, and everybody there got sick` : `everybody at ${HOUSE[not]} bowl got sick`;
  };
  if (decides(sick, 0)) return ill();
  if (decides(well, 0)) return `nobody at ${HOUSE[fav]} bowl is sick any more`;
  if (most && most.left <= 0) return tells(most);

  if (winner === fav) {
    const came = [best, other].filter((cat) => after[fav][place].includes(cat) && !before[fav][place].includes(cat)).length, lay = came ? `${beat}: ${COUNT[came]} cat${came === 1 ? '' : 's'} ${at(fav, place)}` : over;
    if (!most || most.left >= half) return lay;
    return most.cat === best ? tells(most) : `${lay}, and ${name(most.cat)} ${most.does}`;
  }
  if (decides(sick, half)) return ill();
  if (most && most.left <= half) return tells(most);
  return after[fav][place].includes(other) ? `${over}, but ${name(other)} went home to ${HOUSE[fav]} ${place}` : over;
}

'''+s[j:]
s=s.replace("const NTH = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];\n","")
open(p,'w').write(s)
