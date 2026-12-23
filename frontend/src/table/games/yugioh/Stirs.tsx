/** They may answer your attack. Nobody but they know whether they can, so it looks and takes the same either way: what lies face-down on
 *  their side stirs in its hollow and light comes out from under it, while the one that attacks waits at the water. Then one of them comes up, or all lie still. */
import { useEffect, useRef } from 'react';
import { usePlay } from '../../kit';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { dust, footOf } from './grit';
import { flat } from './layout';
import { NOBODY, reach, useBlock, useFight } from './Field';
import { panOf, useCourt } from './Slab';
import { SIDES, other, type DuelBoard, type Side } from './types';
import type { Table } from '../../useTable';

export interface Wait {
  /** Whose answer it is. */
  side: Side;
  /** They have made up their minds. */
  decided: boolean;
  /** The card that answers. Null: none does, or nobody knows yet. */
  by: string | null;
}

/** Whether an attack is held up by the other side's answer. A question to the person themselves is asked in words (`Question`). */
export function waitOf(board: DuelBoard, { coming, beats, lookingBack, over, page }: Pick<Table<DuelBoard>, 'coming' | 'beats' | 'lookingBack' | 'over' | 'page'>): Wait | null {
  const m = board.moment;
  if (m?.kind !== 'attack' || !m.asked || (m.asked === 'you' && !page?.watch) || board.chain.length || lookingBack || over) return null;
  if (coming?.by !== m.asked) return { side: m.asked, decided: false, by: null };
  return beats.length ? null : { side: m.asked, decided: true, by: coming.kind === 'answer' ? coming.source : null };
}

export function useWait(): Wait | null {
  const { board, table } = usePlay<DuelBoard>();
  return waitOf(board, table);
}

/** What stirs: every face-down card that has lain there since before this turn, which is all that is known of them. */
export const lying = (board: DuelBoard, side: Side): string[] => board[side].backs.filter((id): id is string => id !== null && !board.cards[id]?.up && !!board.cards[id]?.live);

export type Stir = 'stirs' | 'settles' | 'springs';
export const stirOf = (wait: Wait | null, id: string): Stir | undefined => (!wait ? undefined : !wait.decided ? 'stirs' : wait.by === id ? 'springs' : 'settles');

/** How far back from its target one stands whose attack may be answered, in pixels: at the water, with what lies face-down between the two.
 *  There it stays, whatever comes up, until it strikes or goes home. */
export function useBack(): number {
  const court = useCourt(), { board, table } = usePlay<DuelBoard>(), fight = useFight(), wait = useWait(), blockOf = useBlock(), held = useRef<string | null>(null);
  if (!fight?.t || (table.beat as { what?: string } | null)?.what === 'clash') held.current = null;
  else if (wait) held.current = fight.a;
  const from = held.current && fight?.a === held.current ? blockOf(fight.a) : null, to = fight?.t ? blockOf(fight.t) : null;
  if (!from || !to) return 0;
  const side: Side = board.you.monsters.includes(fight!.a) ? 'you' : 'foe', dy = reach(court, from, to, side)[1], top = flat(court, from, from.h), row = flat(court, court.back(other(side), 0, NOBODY, true)), gap = 10 * court.s;
  return Math.max(0, side === 'you' ? row[2][1] + gap - top[0][1] - dy : top[2][1] + dy - row[0][1] + gap);
}

/** One round of stirring, as a part of the pace; the next is a little louder. In yugioh.css it is `--round`. */
export const ROUND = 0.33;
const APART = 70, FALLS = 110;
/** What the stones do once where nobody is waited for: you have summoned or played something, and they have seen it. */
const SEES: Keyframe[] = [0, -1.3, 1.1, -0.8, 0.5, 0].map((turn, i) => ({ rotate: `${turn}deg`, translate: `0 ${i && i < 5 ? -3 : 0}px` }));

export function Stirs() {
  const court = useCourt(), { board, table, el } = usePlay<DuelBoard>(), wait = useWait(), side = wait?.side ?? 'foe', ids = lying(board, side).slice(0, 5), pace = table.pace;
  const rows = (): HTMLElement[] => (ids.length ? ids.flatMap((id) => el(`thing:${id}`) ?? []) : [...document.querySelectorAll<HTMLElement>(side === 'foe' ? '.yg-theirs' : '.yg-hand')]);
  const pan = (at: HTMLElement) => panOf(court, (footOf(at)?.x ?? court.W / 2));
  const key = wait && `${board.moment!.cards?.[0]}>${board.moment!.target}`;
  useEffect(() => {
    if (!key || wait!.decided) return;
    let n = 0, next: ReturnType<typeof setTimeout>;
    if (pace > 1000) say('breath held', { theirs: true });
    const round = () => {
      rows().slice(0, 3).forEach((at, i) => say('stirs', { after: (i * APART) / 1000, gain: Math.min(0, -7 + n * 3.5) - i * 2.5, pan: pan(at), theirs: true }));
      n++;
      next = setTimeout(round, pace * ROUND);
    };
    next = setTimeout(round, 60);
    return () => clearTimeout(next);
  }, [key, wait?.decided]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!wait?.decided) return;
    const fall = rows().filter((at) => at.dataset.thing !== wait.by);
    fall.slice(0, 3).forEach((at, i) => say('lies', { after: (FALLS + i * 24) / 1000 - 0.01, gain: -i * 4, pan: pan(at), theirs: true }));
    if (still()) return;
    const down = setTimeout(() => fall.forEach((at) => dust(footOf(at), 0.05)), FALLS);
    return () => clearTimeout(down);
  }, [wait?.decided, wait?.by]); // eslint-disable-line react-hooks/exhaustive-deps
  // What is no attack does not stop for them; they show that they have seen it.
  const { step } = table, moment = step?.board.moment, seen = step?.by === 'you' && !table.lookingBack && !table.over && moment?.asked === 'foe' && moment.kind !== 'attack' && moment.kind !== 'end' ? step.n : null;
  useEffect(() => {
    if (seen === null) return;
    ids.forEach((id, i) => {
      const at = el(`thing:${id}`), body = at?.querySelector<HTMLElement>('.yg-body');
      if (!at || !body) return;
      if (i < 2) say('stirs', { after: (i * APART) / 1000, gain: -9 - i * 3, pan: pan(at), theirs: true });
      if (!still() && typeof body.animate === 'function') body.animate(SEES, { duration: 300, delay: i * APART });
    });
  }, [seen]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="yg-hush" data-on={wait && !wait.decided ? '' : undefined} aria-hidden style={{ background: `radial-gradient(76% 30% at 50% ${SIDES.includes(side) ? court.project(0, 0, court.back(side, 0, NOBODY, true).z)[1].toFixed(0) : 0}px, transparent 30%, rgb(16 14 44 / .5))` }} />;
}
