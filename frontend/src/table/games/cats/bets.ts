/** What a cat in your hand may meet and bring, as the server worked it out (`src/ai/cat_house/bets.py`), and which of it is being shown. */
import type { Hold } from '../../kit/acting';
import type { CatsBoard, PlaceName, Who } from './types';

/** The least, the usual and the most. */
export type Span = [least: number, usual: number, most: number];
export interface Change { points: Span; better: Span }
/** One cat of theirs you may meet: its key, its number here (null: it depends on the place), whether it beats yours. */
export type Rival = [key: string, number: number | null, beats: boolean | null];
export interface Bet {
  rivals: Rival[];
  /** What each house changes by if you win it, and if you do not; null where it cannot come to that. */
  won: Record<Who, Change> | null;
  lost: Record<Who, Change> | null;
  /** Who may have something to choose then: counted as its best choice, between letting it be and what else it may want. */
  asks: Who[];
  /** Of a cat you lead: what each house changes by when they answer it as well as they probably can. */
  answered?: Answered;
}
/** `by`: the key of the one cat of theirs that brings these points, where it is one alone; `worst`: of the one or two that alone bring your least. */
export type Answered = Record<Who, { points: number; better: number; by?: string | null; worst?: Record<keyof Change, string[]> }>;
export const isLead = (bet: Bet): bet is Bet & { answered: Answered } => bet.answered !== undefined;
/** By your cat. While you lead, by the place as well. */
export type Bets = Record<string, Bet | Record<PlaceName, Bet>>;

const isBet = (b: Bet | Record<PlaceName, Bet> | undefined): b is Bet => !!b && 'rivals' in b;

/** The bet that is being looked at: the cat in hand over a place, or against the blanket; none in hand: the cat you have led. */
export function betOf(board: CatsBoard, hold: Hold | null, over: PlaceName | null): Bet | null {
  const of = hold?.source ? board.bets[hold.source] : board.phase === 'answer' && board.leader === 'you' && board.trick?.lead ? board.bets[board.trick.lead] : undefined;
  return isBet(of) ? of : of && over ? of[over] : null;
}

/** The bet of the cat in hand at one place: while you lead every place has one, against a blanket only the place at stake.
 * Against a cat in sight what is open is what somebody chooses, and that may lie at any place: only the score tells it. */
export function betAt(board: CatsBoard, hold: Hold | null, place: PlaceName): Bet | null {
  const of = hold?.source ? board.bets[hold.source] : undefined;
  return isBet(of) ? (board.trick?.covered && board.trick.place === place ? of : null) : of?.[place] ?? null;
}

/** One way the trick may end, and what it brings a house. */
export interface Outcome {
  /** Who wins the trick then. Null: whoever wins it, or that is certain. */
  if: Who | null;
  /** Who has a choice that decides the rest, where who wins is certain. */
  asks: Who | null;
  by: Span;
}

/** What a bet may bring a house, in points or for its couch: if you win and if they do, in this order. One where both come
 * to the same (as `say` puts it) or where the winner is certain; none for an end that `say` has nothing to tell of. */
export function outcomes(bet: Bet, who: Who, what: keyof Change, say: (by: Span) => string): Outcome[] {
  const won = bet.won?.[who][what], lost = bet.lost?.[who][what];
  const ends: Outcome[] = won && lost && say(won) !== say(lost)
    ? [{ if: 'you', asks: null, by: won }, { if: 'foe', asks: null, by: lost }]
    : [{ if: null, asks: won && lost ? null : bet.asks[0] ?? null, by: (won ?? lost)! }];
  return ends.filter(({ by }) => !/^~?0$/.test(say(by)));
}

/** What a place brings a house when that house takes the trick; where it cannot, what is left to it. */
export const takes = (bet: Bet, who: Who): Change => (who === 'you' ? bet.won ?? bet.lost : bet.lost ?? bet.won)![who];

/** What an answer makes of a house's couch, or may make of it where somebody still chooses, or nobody knows for which place it is: from its least to its most, whoever wins. Null: it stays as it is. */
export function mayBecome(bet: Bet | null, who: Who): Pick<Outcome, 'by' | 'asks'> | null {
  if (!bet || isLead(bet)) return null;
  const [won, lost] = [bet.won, bet.lost].map((end) => end?.[who].better), ends = [won, lost].filter((end): end is Span => !!end);
  const by: Span = [Math.min(...ends.map((e) => e[0])), (won ?? lost)![1], Math.max(...ends.map((e) => e[2]))];
  return by[0] === by[2] && !by[2] ? null : { by, asks: by[0] === by[2] ? null : ends.length > 1 ? null : bet.asks[0] ?? null };
}

/** Good for you or bad for you: their gain is your loss. Neither, where it may go both ways: a couch that would gain 2 or lose 4 was green (a player, 2026-12-29). */
export function wayOf([least, usual, most]: Span, who: Who): 'good' | 'bad' | undefined {
  const way = least < 0 && most > 0 ? 0 : usual || least + most;
  return way ? (way > 0 === (who === 'you') ? 'good' : 'bad') : undefined;
}

export const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);
/** "+3 to 11", "−3 to +4"; "+6" where there is no doubt. */
export const between = ([least, , most]: Span): string => (least === most ? signed(most) : `${signed(least)} to ${least > 0 || most <= 0 ? most : signed(most)}`).replace(/-/g, '−');

/** The kinds of cat that may lie under the blanket, the biggest number first, with the number each has whatever answers it; and against `bet`, with what it comes to there.
 * They keep their places whatever you hold: they stood in a new order for every cat one pulled (a player, 2026-12-29). */
export function covered(board: CatsBoard, bet: Bet | null = null): Rival[] | null {
  if (!board.trick?.covered) return null;
  const all = Object.values(board.bets).filter(isBet), same = (key: string) => { const met = new Set(all.map((bet) => bet.rivals.find(([k]) => k === key)?.[1] ?? null)); return met.size === 1 ? [...met][0] : null; };
  if (!all.length) return null;
  return all[0].rivals.map(([key]): Rival => [key, same(key), null]).sort(([a, m], [b, n]) => (n ?? -1) - (m ?? -1) || a.localeCompare(b)).map(([key, number, open]) => {
    const [, now, beats] = bet?.rivals.find(([k]) => k === key) ?? [key, null, open];
    return [key, now ?? number, beats];
  });
}

/** How many of those it may meet a cat beats, at the least and at the most: some may or may not beat it. */
function beats(rivals: readonly Rival[]): [least: number, most: number] {
  const sure = rivals.filter(([, , b]) => b === false).length;
  return [sure, sure + rivals.filter(([, , b]) => b === null).length];
}

/** The same as it stands on the page: "7/10", "5-7/10". `none`: it cannot win. */
export function beatsOf(rivals: readonly Rival[]): { told: string; none: boolean } {
  const [least, most] = beats(rivals);
  return { told: `${least}${most > least ? `-${most}` : ''}/${rivals.length}`, none: most === 0 };
}

export interface Ticket { by: Span; who: Who; kind?: keyof Change; /** Of one place alone; of the whole house without it. */ place?: PlaceName; /** Only when that one wins the trick. */ if?: Who | null; asks?: Who | null; /** It shows the usual of the three. */ mostly?: boolean }
/** What a ticket says, in words: "If you win this round, your house gets 0 to 9 points, mostly 6. It hangs on the cat that meets yours." */
export function ticketSays({ by: [least, usual, most], who, kind = 'points', place, if: won = null, asks = null, mostly = false }: Ticket): string {
  const house = who === 'you' ? 'your' : 'their', sure = least === most, mixed = least < 0 && most > 0, falls = !mixed && least < 0, points = kind === 'points';
  const [low, high] = falls ? [-most, -least] : [least, most], sign = (n: number) => (mixed ? signed(n).replace('-', '−') : `${Math.abs(n)}`);
  const much = `${sure ? '' : `${sign(low)} to `}${sign(high)}${points ? ` point${sure && high === 1 ? '' : 's'}` : mixed ? '' : falls ? ' worse' : ' better'}${mostly && !sure ? `, mostly ${sign(usual)}` : ''}`;
  const says = `${points ? `${house} ${place ?? 'house'} ${mixed ? 'gets or loses:' : falls ? 'loses' : 'gets'}` : `${house} cats ${mixed ? 'get better or worse:' : 'are'}`} ${much}`;
  const whole = won ? `If ${won === 'you' ? 'you' : 'they'} win this round, ${says}.` : `With this move ${says}.`;
  return sure ? whole : `${whole} ${asks ? `${asks === 'you' ? 'You' : 'They'} still choose something then.` : 'It hangs on the cat that meets yours.'}`;
}

/** What a cat you lead may bring a house, from its worst end to its best. Yours began at what you can probably count on: "+3 ... 6" stood beside "8/9" and left
 * out the one cat that beats you (a player, 2026-12-29); how likely it is, the words say. `only`: in points, or for the couch; else in points, or for the couch where that is more and no point is likely. Null: nothing changes. */
export function leadBrings(bet: Bet & { answered: Answered }, who: Who, only?: keyof Change): { by: Span; kind: keyof Change } | null {
  const ends = [bet.won, bet.lost].flatMap((end) => (end ? [end[who]] : []));
  const by = (kind: keyof Change): Span => {
    const likely = bet.answered[who][kind];
    return [Math.min(likely, ...ends.map((e) => e[kind][0])), likely, Math.max(likely, ...ends.map((e) => e[kind][2]))];
  };
  const far = ([least, , most]: Span) => Math.max(-least, most), points = by('points'), better = by('better');
  const kind = only ?? (bet.answered[who].points || far(points) > far(better) ? 'points' : 'better');
  return far({ points, better }[kind]) ? { by: { points, better }[kind], kind } : null;
}

/** Whose faces hang on your sign over a cat you lead: of the one or two that alone bring its worst end. (A win that emptied the couch was foretold as "-6 ... +4", and nothing said that this was Maximum Carnage or Loud Kevin: a player, 2026-12-29.) */
export function worstOf(bet: Bet & { answered: Answered }, kind: keyof Change): string[] {
  const [least, , most] = leadBrings(bet, 'you', kind)?.by ?? [0, 0, 0];
  return least < most ? bet.answered.you.worst?.[kind] ?? [] : [];
}

/** The same in words: "You most likely get at least 3 points, at best you get 7, at worst nothing. The best answer they are likely to have brings them 5 points, at worst they lose 2."
 * Who it is is named where it is one cat: a player could not tell how a cat that always stays with its owner may bring nothing (2026-12-28; it was Knives). */
export function answeredSays(bet: Bet & { answered: Answered }, cards: CatsBoard['cards'], only?: keyof Change): string {
  const [you, foe] = (['you', 'foe'] as const).map((who) => (only ? { points: 0, better: 0, [only]: bet.answered[who][only] } : bet.answered[who])), points = (n: number) => `${Math.abs(n)} point${Math.abs(n) === 1 ? '' : 's'}`, step = (n: number) => `${Math.abs(n)} ${n > 0 ? 'better' : 'worse'}`;
  const named = (who: Who) => { const { by, points: n } = bet.answered[who]; return by && only !== 'better' && (n || !bet.answered[who].better) ? cards[`~${by}`]?.name : undefined; }, spoils = you.points <= 0 && !you.better && bet.rivals.length > 1 ? named('you') : undefined, best = foe.points && bet.rivals.length > 1 ? named('foe') : undefined;
  const certain = (kind: keyof Change) => leadBrings(bet, 'you', kind)?.by[0] === you[kind];
  /** Who it is, where the worst is what one has to reckon with. */
  const kind = only ?? (you.points || !you.better ? 'points' : 'better'), against = (certain(kind) && worstOf(bet, kind).flatMap((key) => cards[`~${key}`]?.name ?? []).join(' or ')) || spoils;
  const mine = you.points > 0 ? (certain('points') ? `You can count on ${points(you.points)}` : `You most likely get at least ${points(you.points)}`)
    : you.points < 0 ? (against ? `Against ${against} you lose ${points(you.points)}` : `It may well cost you ${points(you.points)}`)
      : you.better > 0 ? `${certain('better') ? 'You can count on your cats getting' : 'Your cats most likely get at least'} ${step(you.better)}`
        : you.better < 0 ? (against ? `Against ${against} your cats get ${step(you.better)}` : `It may well make your cats ${step(you.better)}`)
          : against ? `Against ${against} you get nothing` : 'You cannot count on anything';
  const theirs = foe.points > 0 ? `brings them ${points(foe.points)}` : foe.points < 0 ? `costs them ${points(foe.points)}` : foe.better ? `makes their cats ${step(foe.better)}` : 'brings them nothing';
  /** Its two ends, where they are other numbers. */
  const ends = (who: Who, whose: string): string => {
    const all = leadBrings(bet, who, only);
    if (!all) return '';
    const likely = bet.answered[who][all.kind];
    return ([[2, 'at best'], [0, 'at worst']] as const).filter(([at]) => all.by[at] !== likely).map(([at, when]) => {
      const n = all.by[at];
      const rivals = at === 0 && who === 'you' ? worstOf(bet, all.kind).flatMap((key) => cards[`~${key}`]?.name ?? []).join(' or ') : '';
      return `, ${when} ${!n ? 'nothing' : all.kind === 'better' ? step(n) : `${whose} ${n > 0 ? 'get' : 'lose'} ${likely ? Math.abs(n) : points(n)}`}${rivals ? `, against ${rivals}` : ''}`;
    }).join('');
  };
  if (only === 'better' && !foe.better && !leadBrings(bet, 'foe', only)) return `${mine}${ends('you', 'you')}.`; // "brings them nothing" stood at the couch, and their score got 2
  return `${mine}${ends('you', 'you')}. The best answer they are likely to have${best ? `, ${best},` : ''} ${theirs}${ends('foe', 'they')}.`;
}

/** What "7/10" says, in words. */
export function rivalsSay(rivals: readonly Rival[], blanket: boolean): string {
  const [least, most] = beats(rivals), all = rivals.length, met = blanket ? 'that may lie under the blanket' : 'they may answer with';
  if (all === 1) return `Your cat ${least ? 'beats' : most ? 'may beat' : 'loses to'} the only cat ${met}.`;
  return `Your cat beats ${most === 0 ? 'none' : least === all ? 'all' : least === most ? least : `${least} to ${most}`} of the ${all} cats ${met}.`;
}
