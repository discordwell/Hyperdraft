/** What happens in a trick, as the table shows it: how long each part stays, and its line in the log. */
import type { Beat, Step } from '../../types';
import { PACE_MS } from '../../pace';
import { countMs, lastsFor, sharesOf, type Gains } from './count';
import { lastsOf } from './fight';
import { layoutOf, windowBox, type Layout } from './layout';
import type { CatsBoard, PlaceName, Trick, Who } from './types';

const HOUSE: Record<Who, string> = { you: 'your', foe: 'their' };

/** A cat that does something in the house it does not lie in, and at which place there. */
export interface Work { cat: string; side: Who; place: PlaceName }
/** A beat with the names of the cats and places in it, for the board to draw. */
export type CatBeat = Beat & { cat?: string | null; /** Whose doing it is that it goes, and what that one does to it: "drives". */ sent_by?: string; does?: string; /** As how many cats it counts where it lies. */ counts?: number; side?: Who; place?: PlaceName; to_side?: Who; to_place?: PlaceName; points?: number; home?: { cat: string } | null; gains?: Gains; /** Who gets the points that are counted out here, where it is one cat. */ paid?: string; /** Of the two that fight, the one whose power the other stops. */ hushed?: string | null; works?: readonly Work[];
  /** The two of a trick go home together: whom the one that won has by the scruff, and what each of the two came to (`Part`), that one first. Of a fight: they will. */ takes?: string; both?: readonly [Part, Part]; /** They go from where they fought, and not from where they sat. */ ring?: boolean };
/** What a beat of the server's said of one cat. */
export interface Part { cat: string; gains?: Gains; set?: Beat['set'] }

/** The room in this window. */
export const roomNow = (): Layout => { const { w, h } = windowBox(); return layoutOf(w, h); };
/** So long after who brings her a friend comes running, ms. */
const BESIDE_MS = 300;
/** Whoever has made a bowl too full is looked at so long before anybody is sick; and they are, before it costs anything: until it has come (`splat`). */
const FILLS_MS = 340, SICK_MS = 800;
/** A cat is paid for what it did: it sits up with that, and is looked at. */
const DEED_MS = 800;
/** Where a friend who is brought comes from: out of your basket, or from behind their hedge. */
export const friendFrom = (who: Who, { basket, ears, hedge }: Layout) => (who === 'you' ? { x: basket.x, y: basket.y - basket.w * 0.3 } : { x: ears.x, y: hedge.y + hedge.h });
/** How long a friend runs until she lies there: the way is as long as the room. */
function comesMs(who: Who, place: PlaceName, at: Layout): number {
  const { x, w } = at[who].touch[place], far = Math.abs(x + w / 2 - friendFrom(who, at).x) / at.s;
  return Math.round(Math.min(820, 440 + far * (at.phone ? 0.8 : who === 'you' ? 0.3 : 0.5)));
}

/** A round is over: so long after its last cat lies down the next one is rung in, ms. Until then what it brought flies to the houses. */
export const RINGS_MS = 460;
/** So long after the deal has begun the first round has its leader: once the last of your cats sits. */
export const BEGINS_MS = 820;
/** The arrow comes from the head of the house that leads, and is large, for so long after that, ms. */
const LEADS_MS = 340;
/** And so long nothing of theirs begins, in parts of the pace: until one has seen that they lead, the last number in your hand has been turned over, the points are on their plates, and a breath. */
export function rests({ n, board, beats }: Step<CatsBoard>, before: CatsBoard): number {
  if (n === 0) return (BEGINS_MS + LEADS_MS) / PACE_MS;
  if (board.turn <= before.turn || board.phase === 'over') return 0;
  const { hand } = board.you, turned = board.you.couch_better === before.you.couch_better ? 0 : 330 + 75 * (hand.length - 1), paid = board.you.score === before.you.score && board.foe.score === before.foe.score ? 0 : 560 + (beats[beats.length - 1]?.kind === 'moves' ? 420 : 0); // many who were sent one after another are summed up last (`SENT_MS`)
  return Math.max(RINGS_MS + LEADS_MS, turned + 190, paid + 190) / PACE_MS;
}
/** From where they sat, the one that won jumps over to the other first, ms. */
export const OVER_MS = 210;
/** How long two of them are on their way home, ms: the one that won, and the other a little before it. */
export const CARRIED = 0.88;

/** So many ms after this beat begins the cat that goes somewhere in it comes down there (as the frame lets it fly): what it changes, it changes then. 0 where nobody goes anywhere. */
export function landsMs(beat: CatBeat | null | undefined, trick: Trick | null, at: Layout): number {
  if (!beat?.side || !beat.place || !/^(lies|moves|visits)$/.test(beat.kind)) return 0;
  const middle = (who: Who, place: PlaceName) => { const { x, y, w, h } = at[who].touch[place]; return { x: x + w / 2, y: y + h * 0.7 }; };
  if (beat.kind === 'visits') return comesMs(beat.side, beat.place, at);
  const { you, foe } = at.stand, stood = trick && beat.cat ? at.stand[(beat.cat === trick.lead) === (trick.by === 'you') ? 'you' : 'foe'] : { x: (you.x + foe.x) / 2, y: you.y };
  const from = beat.kind === 'moves' ? middle(beat.side, beat.place) : stood, to = middle(beat.to_side ?? beat.side, beat.to_place ?? beat.place);
  return Math.round(Math.min(720, 380 + Math.hypot(to.x - from.x, to.y - from.y) * 0.4)) + (beat.takes && !beat.ring ? OVER_MS : 0);
}

/** The rules lay the beaten cat down first, and the one that won right after it. Where both lie down at one place in the house of the winner, they are told as one: whoever comes here is the first of the two, and what comes back is the second. */
function takenBy(step: Step<CatsBoard>, board: CatsBoard, i: number): CatBeat | null {
  const beats = step.beats as unknown as CatBeat[], [b, next] = [beats[i], beats[i + 1]], t = (beats.slice(0, i).find((l) => l.kind === 'fight') as unknown as Trick | undefined) ?? board.trick, two = [t?.lead, t?.answer];
  return b?.kind === 'lies' && next?.kind === 'lies' && !!t?.winner && b.side === t.winner && next.side === b.side && next.place === b.place && two.includes(b.cat) && two.includes(next.cat) ? next : null;
}

/** Why the winner won, for the log. */
export function whyWon(trick: Pick<Trick, 'why' | 'winner' | 'by' | 'lead' | 'answer'>, board: CatsBoard): string {
  if (trick.why === 'tie') return 'A tie goes to the lead';
  if (trick.why === 'smaller') return 'The smaller number wins';
  if (trick.why === 'bigger') return 'The bigger number wins';
  const best = trick.winner === trick.by ? trick.lead : trick.answer;
  return best ? board.cards[best]?.text ?? '' : '';
}

const pointsOf = (n: number) => `${n} point${n === 1 ? '' : 's'}`;
/** What a beat does to the score of each house, for the log; and by whom, where it is counted out on several. */
function scored({ kind, set, gains, paid, cat }: CatBeat, board: CatsBoard, name: (id: unknown) => string): string | null {
  return (['you', 'foe'] as const).flatMap((who) => {
    const now = set?.[`${who}.score`], by = now === undefined ? 0 : Number(now) - board[who].score, whose = kind === 'points' && cat ? [cat] : paid ? [paid] : null;
    if (!by) return [];
    const shares = sharesOf(gains).filter((s) => s.who === who), from = whose ? whose.map(name).join(', ') : shares.length > 1 ? shares.map((s) => `${name(s.cat)} ${s.by}`).join(', ') : '';
    return by < 0 ? `It costs ${HOUSE[who]} house ${pointsOf(-by)}` : `${pointsOf(by)} for ${HOUSE[who]} house${from && `: ${from}`}`;
  }).join('. ') || null;
}

/** How a beat of the server is shown. */
export function beatOf(raw: Record<string, unknown>, board: CatsBoard, step: Step<CatsBoard>): CatBeat | null {
  const beat = shownAs(raw, board, step), points = beat && scored(beat, board, (id) => step.board.cards[id as string]?.name ?? board.cards[id as string]?.name ?? 'Somebody');
  return beat && points ? { ...beat, says: beat.says ? `${beat.says}. ${points}` : points } : beat;
}
function shownAs(raw: Record<string, unknown>, board: CatsBoard, step: Step<CatsBoard>): CatBeat | null {
  const b = raw as CatBeat, name = (id: unknown) => step.board.cards[id as string]?.name ?? board.cards[id as string]?.name ?? 'Somebody';
  const cat = name(b.cat), sent = b.sent_by && b.sent_by !== b.cat ? `${name(b.sent_by)} ${b.does} ${cat}` : null, house = HOUSE[b.side ?? 'you'], walked = (l: CatBeat, winner: unknown) => l.kind === 'lies' && !!winner && l.side !== winner; // it lost, and was not taken
  const theirs = step.by === 'foe'; // a cat of theirs is no card that is held up: it comes over the hedge itself (`acts`)
  const last = step.board.phase === 'over' && step.beats[step.beats.length - 1] === raw ? 1.7 : 0; // the last cat of a match comes down, and there is a breath before anybody has won
  const bare = { kind: b.kind, set: b.set }; // whom it names, and who wins, is left out: the frame would give it more time for one than for another (`fallsOn`), and a fight is as long whoever wins it
  const i = step.beats.indexOf(raw as Beat), next = step.beats[i + 1] as CatBeat | undefined;
  /** It lasts so many ms at the common pace, as pace.ts reckons (`tellingOf`): in a move of theirs what falls on you has more of that, unless it is only on its way to something that does, and the second of a kind has less. */
  const forMs = (ms: number, least = 1.01, carried?: string | null) => { // what lasts no longer than others may be cut a little (`THERE`)
    const mine = (l: CatBeat | undefined) => board.cards[l?.cat ?? '']?.owner === 'you', falls = (l: CatBeat | undefined) => l?.side === 'you' || mine(l), onYou = (falls(b) || board.cards[carried ?? '']?.owner === 'you') && !(falls(next) && !(b.kind === 'moves' && mine(b)));
    let nth = 0;
    while (!carried && step.beats[i - 1 - nth]?.kind === b.kind) nth++;
    return Math.max(least, lastsFor(ms, theirs && !onYou, nth));
  };
  /** Who brings a friend is hardly on his way when she comes running after him; and whoever brings what is counted out then is down before that, as is who sends others off next, or has filled a bowl. */
  const sends = !!b.cat && next?.sent_by === b.cat && next.cat !== b.cat;
  const during = (lasts: number) => (next?.kind === 'visits' ? forMs(BESIDE_MS, 0) : next?.kind === 'counts' || next?.kind === 'fills' || sends ? forMs(landsMs(b, board.trick, roomNow()) + 60) : lasts);
  const lies = (): CatBeat => ({ ...b, lasts: during(0.95) + last, says: `${cat} ${walked(b, (step.beats.find((f) => f.kind === 'fight') ?? board.trick)?.winner) ? 'goes home' : 'lies down'}${b.counts === 2 ? ' and counts as two' : ''}: ${house} ${b.place}` }); // a sunbeam rose by 6 for the two that lay down, and nothing said why (a player, 2026-12-28)
  switch (b.kind) {
    case 'leads': return theirs ? { ...b, acts: true, down: true, lasts: 2, says: undefined } : null; // yours is the step itself
    case 'meets': return { ...bare, acts: theirs, down: true, lasts: theirs ? 1.7 : 1.15, says: undefined }; // as long as it is on its way: when it is down, they fight
    case 'fight': {
      const t = board.trick, won = b.winner === t?.by, [lead, answer] = b.numbers as [number, number];
      const [best, other] = won ? [b.lead, b.answer] : [b.answer, b.lead], [n, m] = won ? [lead, answer] : [answer, lead];
      const home = (step.beats as unknown as CatBeat[]).some((l) => l.cat === other && walked(l, b.winner)) ? { cat: other as string } : null;
      const taken = takenBy(step, board, i + 1);
      return { ...bare, kind: 'bout', home, ...(taken ? { takes: other as string } : {}), down: true, lasts: lastsOf(theirs, n - m), says: `${name(best)} (${n}) beats ${name(other)} (${m}). ${t ? whyWon(t, board) : ''}${b.hushed ? `. ${name(b.hushed)} had no power against ${name(b.hushed === best ? other : best)}` : ''}` };
    }
    case 'lies': {
      if (takenBy(step, board, i)) return null; // told with the one that has it
      const first = i > 0 && takenBy(step, board, i - 1) ? step.beats[i - 1] as unknown as CatBeat : null;
      if (!first) return lies();
      const both: CatBeat = { ...b, set: { ...first.set, ...b.set }, works: [...first.works ?? [], ...b.works ?? []], takes: first.cat!, both: [{ cat: first.cat!, gains: first.gains, set: first.set }, { cat: b.cat!, gains: b.gains, set: b.set }], ring: step.beats[i - 2]?.kind === 'fight', gains: undefined };
      const lands = landsMs(both, board.trick, roomNow()), waits = next?.kind === 'visits' ? BESIDE_MS : lands + (next?.kind === 'counts' || next?.kind === 'fills' || sends ? 60 : 130);
      return { ...both, lasts: forMs(waits, next?.kind === 'visits' ? 0 : 1.01, first.cat) + last, says: `${name(first.cat)} and ${cat} lie down${first.counts === 2 || b.counts === 2 ? `, and ${first.counts === 2 ? name(first.cat) : cat} counts as two` : ''}: ${house} ${b.place}` };
    }
    case 'moves': return { ...b, lasts: during(1.1), says: `${sent ?? `${cat} goes`} to ${HOUSE[b.to_side ?? 'you']} ${b.to_place}` };
    case 'leaves': return { ...b, lasts: 1.2, says: sent ? `${sent} away` : `${cat} runs off` };
    case 'returns': return { ...b, lasts: 1.1, says: `${cat} goes back to ${house} hand` };
    case 'visits': return { ...b, lasts: forMs(landsMs(b, null, roomNow()) + 60) + last, says: `${cat} comes along to ${house} ${b.place}` };
    case 'points': return { ...b, lasts: b.gains ? forMs(DEED_MS) : 1.1, says: null };
    case 'counts': case 'falls': return { ...b, lasts: forMs(countMs(Math.max(...Object.values(b.gains ?? {}).map((cats) => cats.length)))) + last, says: null };
    case 'picks': return { ...b, lasts: 0.8, says: `${cat} picks the ${b.place}` };
    case 'again': return { ...b, lasts: 0.9, says: `${cat}: once more` };
    case 'fills': return { ...b, lasts: forMs(FILLS_MS), says: null };
    case 'sick': return { ...b, lasts: forMs(SICK_MS), says: `Everybody at ${house} bowl is sick` };
    case 'well': return { ...b, lasts: 1.4, says: `Nobody is sick at ${house} bowl any more` };
    case 'draws': return { ...b, lasts: 1, says: `${b.cats} cats more for ${house} hand` };
    default: return null;
  }
}
