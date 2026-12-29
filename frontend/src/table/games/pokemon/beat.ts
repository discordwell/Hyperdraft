/** What each thing that happens inside a move changes on the board there and then. */
import type { Beat, Step } from '../../types';
import { usedAsItCame } from './arrive';
import { isAside, struckBy } from './aside';
import { still, strikeOf } from './strikes';
import type { Card, PkBeat, PokemonBoard, Strike } from './types';

/** As a match begins: a hand without a Basic Pokémon lies open on the side of the one that had it, the other side's comes soon after, and the deal when
 * they have been seen. Both are dealt at once, and who goes first is only a line. */
const BEGINS = { shown: 5.5, then: 0.9, deal: 0.12, first: 0.05 };
/** The next hand that is shown is the other side's. */
const goesOn = (raw: unknown, b: PkBeat, beats: readonly unknown[] = []) => { const next = beats[beats.indexOf(raw) + 1] as PkBeat | undefined; return next?.kind === 'mulligan' && next.seat !== b.seat; };
/** How long what is only theirs has, in beats: time to know a card by on its way (it is still on it when the next thing begins), and less for the rest. */
const ASIDE = { cards: 1.25, strike: 0.7, counters: 0.7, heal: 0.6 };
/** A blow at one of yours stands until it has been felt, however long their turn has been. */
const FALLS_ON_YOU = 1.4;
/** Who is Knocked Out by it breaks while the blow is still in the air. */
const BREAKS = { theirs: 0.55, yours: 0.75 };
/** So long the table belongs to one that is Knocked Out, and longer to one that is worth two Prize cards. */
const OUT = 1.45, OUT_GREAT = 1.9;
const breaksIt = (raw: unknown, b: PkBeat, beats: readonly unknown[] = []) => { const next = beats[beats.indexOf(raw) + 1] as PkBeat | undefined; return b.kind === 'damage' && next?.kind === 'ko' && next.on === b.on; };

/** An Ability of yours from the third time on in a match (theirs: `USED` in pace.ts), and each damage counter that you have laid out: they leave together (`volley` in Fx.tsx). */
const KNOWN = 0.5, VOLLEY = 0.05;

/** The step's own line names whom it Knocks Out (`tell` in index.tsx). */
export const TELLS_OUT = /^(attack|ability|play|pick|part|stop)$/;
/** What comes of a first hand without a Basic. Two of three new players had eight and nine cards and nothing said why (2026-12-27). */
export const dealtAgain = (b: PkBeat): string => `${b.n} new cards${b.more ? `, and ${b.more} more for ${b.seat === 'foe' ? 'you' : 'them'}` : ''}`;
/** Its line in the record of the match, in the words of the cards. */
function says(b: PkBeat, board: PokemonBoard, step?: { kind: string }): string | null | undefined {
  const on = b.on ? board.cards[b.on] : undefined;
  if (on && b.kind === 'ko') return step && TELLS_OUT.test(step.kind) ? null : `${on.name} is Knocked Out`;
  if (b.kind === 'counters' && board.ask?.lay?.each) return null; // your own, one by one: `tell` says it of all of them
  if (on && b.left !== undefined && on.hp_left !== undefined) return b.left === on.hp_left ? null : `${on.name}: ${on.hp_left} → ${b.left} HP`;
  if (b.kind === 'mulligan') return `shows a hand without a Basic Pokémon: ${dealtAgain(b)}`;
  if (b.kind === 'prize' && b.seat && b.n) return `${b.seat === 'you' ? 'You take' : 'They take'} ${b.n} Prize card${b.n > 1 ? 's' : ''}, ${Math.max(0, board[b.seat].prizes_left - b.n)} left`; // both sides can take some in one step
}

const HAND: Partial<Record<PkBeat['kind'], 1 | -1>> = { draw: 1, find: 1, recover: 1, prize: 1, discard: -1 };

export function beat(raw: Record<string, unknown>, board: PokemonBoard, step?: Pick<Step, 'kind' | 'beats'> & { by?: Step['by'] }, met = 0): Beat | null {
  const b = raw as unknown as PkBeat;
  if (step && usedAsItCame(step) === (raw as unknown)) return null; // the one that has it is not there yet: `Fx.tsx` shows it when it is
  const set: Record<string, unknown> = {};
  if (b.on && board.cards[b.on]) {
    if (b.left !== undefined) set[`${b.on}.hp_left`] = b.left;
    if (b.kind === 'ko') set[`${b.on}.fallen`] = true;
  }
  if (b.seat && b.n) {
    if (HAND[b.kind]) set[`${b.seat}.hand_size`] = Math.max(0, board[b.seat].hand_size + HAND[b.kind]! * b.n);
    if (b.kind === 'prize') set[`${b.seat}.prizes_left`] = board[b.seat].prizes_left - b.n;
  }
  const last = b.kind === 'prize' && !!b.seat && !!b.n && board[b.seat].prizes_left <= b.n;
  const aside = isAside(b, board, step), from = struckBy(b, board, step), falls = from || (b.kind === 'damage' && b.n) ? !!b.on && (board.you.active === b.on || board.you.bench.includes(b.on)) : false;
  const strike = b.kind === 'strike' ? strikeOf(b.name, b.type).lasts * (step?.by === 'you' && step.kind === 'ability' && met > 1 ? KNOWN : 1) : 0;
  const begins = b.kind === 'first' ? BEGINS.first : b.kind === 'mulligan' ? BEGINS[goesOn(raw, b, step?.beats) ? 'then' : 'shown'] : b.kind === 'draw' && board.turn === 0 ? BEGINS.deal : undefined;
  const lasts = begins ?? (b.kind === 'strike' ? (still() ? 0.2 : aside ? Math.min(ASIDE.strike, strike) : strike)
    : aside ? (b.kind === 'draw' ? undefined : b.kind === 'counters' ? ASIDE.counters : b.kind === 'heal' ? ASIDE.heal : b.arts?.length ? ASIDE.cards : undefined)
      : breaksIt(raw, b, step?.beats) && !still() ? BREAKS[falls ? 'yours' : 'theirs'] : falls ? FALLS_ON_YOU : b.kind === 'counters' && b.by ? (board.ask?.lay?.each ? VOLLEY : 0.4)
        : b.kind === 'ko' && !still() ? ((board.cards[b.on ?? '']?.prizes ?? 1) > 1 ? OUT_GREAT : OUT) : b.kind === 'prize' && !still() ? 1.6 : undefined);
  return {
    ...raw, kind: b.kind, set, says: says(b, board, step), ...(b.kind === 'mulligan' && { by: b.seat }), ...(last && { last }), ...(aside && { aside }), ...(from && { struck_by: from.by, type: from.type }),
    ...(lasts !== undefined && { lasts }), ...(b.kind === 'strike' && { acts: true, down: true }),
  };
}

/** Who strikes in `step`, where it answers what an Ability asked: the one that used it. A second Munkidori used its own, and the counters flew from the first (2026-12-23). */
export function striker(steps: readonly Pick<Step, 'n' | 'kind' | 'beats'>[], step: Pick<Step, 'n' | 'kind'>, b: PkBeat): string | undefined {
  for (let i = step.n; b.name && i > 0 && /^(pick|part)$/.test(steps[i]?.kind ?? ''); i--) {
    const used = (steps[i - 1].beats as unknown as PkBeat[]).find((one) => one.kind === 'strike' && one.name === b.name && !/^(pick|part)$/.test(steps[i - 1].kind));
    if (used) return used.by;
  }
  return b.by;
}

/** The move a match ended with, as far as somebody struck in it: who, and how it stood before. An attack that asked something (what Hail Blade discards) struck with the last answer. */
export function lastBlow(steps: readonly Step<PokemonBoard>[]): { step: Step<PokemonBoard>; before: PokemonBoard; by: string; card: Card; name?: string; n?: number } | null {
  const last = [...steps].reverse().find((s) => s.by !== null && s.undoes === null), step = last && inAll(steps, last);
  const beats = (step?.beats ?? []) as unknown as PkBeat[], b = beats.find((one) => one.kind === 'strike' && one.n) ?? beats.find((one) => one.kind === 'strike');
  const by = last && b && striker(steps, last, b), before = step && steps[step.n - 1]?.board, card = by && before ? step.board.cards[by] ?? before.cards[by] : undefined;
  return step && by && before && card ? { step, before, by, card, name: b.name, n: beats.find((one) => one.kind === 'damage')?.n } : null;
}

/** An attack with all that was answered to it, as one step. The last answer alone told of Munkidori, whom it hurt, and not of Scream Tail, whose Knock Out had won (2026-12-29). */
function inAll(steps: readonly Step<PokemonBoard>[], last: Step<PokemonBoard>): Step<PokemonBoard> {
  let at = steps.indexOf(last);
  while (at > 0 && /^(pick|part|stop|alone)$/.test(steps[at].kind) && steps[at].by === last.by && steps[at].undoes === null) at--;
  const head = steps[at];
  if (head === last || head.by !== last.by || !/^(attack|ability)$/.test(head.kind) || head.undoes !== null) return last;
  const beats: PkBeat[] = [];
  for (const b of steps.slice(at, steps.indexOf(last) + 1).flatMap((s) => s.beats as unknown as PkBeat[])) {
    const same = b.kind === 'counters' ? beats.find((one) => one.kind === 'counters' && one.on === b.on) : undefined;
    if (same) Object.assign(same, { n: (same.n ?? 0) + (b.n ?? 0), left: b.left });
    else beats.push({ ...b });
  }
  return { ...head, board: last.board, beats: beats as unknown as Step['beats'] };
}

/** Once the match is over and nobody stands there to be hit, no number falls back to what is printed: the attacks of `id` as they stood before the last blow, and what that one did. */
export function stoodWith(steps: readonly Step<PokemonBoard>[], id: string): Strike[] | undefined {
  const { board } = steps[steps.length - 1], blow = board.you.active && board.foe.active ? null : lastBlow(steps), was = blow?.before.cards[id];
  if (was?.place !== 'active') return undefined;
  return was.attacks?.map((a) => (blow!.by === id && blow!.name === a.name && blow!.n ? { ...a, now: blow!.n, now_most: undefined } : a));
}
