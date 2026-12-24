/**
 * What the numbers over the boats say before a move: what a torpedo does if nobody steps in, on every shot. What somebody who
 * steps in changes is told apart from that, at the boat that would (`risks`).
 */
import type { Play } from '../../kit';
import type { DepthsBeat } from './beats';
import type { Aim, DepthsBoard, Shot } from './board-state';
import type { Held } from './scene/stage';

type P = Play<DepthsBoard>;
export type Looks = Pick<P, 'board' | 'aim' | 'preview'> & { table: Pick<P['table'], 'coming' | 'step' | 'steps'> };

const UNDER_WAY: ReadonlySet<DepthsBeat['kind']> = new Set(['fire', 'run', 'guard']);

/** The boat that another has just taken a torpedo for: until the next step, or until something else is aimed at it. */
export function savedBy({ board, preview, table: { coming, step, steps } }: Looks, held: Held | null): string | null {
  if (preview?.from === board || (held?.target && held.card.aims?.[held.target])) return null;
  const answer = coming?.kind === 'guard' ? coming : step?.kind === 'guard' ? step : null;
  const meant = answer && (steps[answer.n - 1]?.board as DepthsBoard | undefined)?.shot?.to;
  return meant && !answer.beats.some((b) => b.kind === 'guard' && b.source === meant) ? meant : null;
}

/** What the boats would be if you let go now: by the numbers the board came with, and past them by the server's preview, which lets a shot
 * go home as well. It holds until the hit, and no longer. A torpedo does only what the move that answers it leaves of it: the one under the
 * pointer, or the guard that has set out. Whom a guard has saved is well, whatever was foreseen of that shot. */
export function forecast(play: Looks, held: Held | null, beat: DepthsBeat | null): Map<string, number> {
  const { board, aim, preview } = play, answered = (!!beat && !UNDER_WAY.has(beat.kind)) || (!!preview && preview.move.kind !== 'fire' && !(preview.board as DepthsBoard).shot);
  const shot = answered ? null : board.shot, guard = shot && beat?.kind === 'guard' && beat.from !== shot.to ? shot.guards[beat.from!] ?? { hull_left: {} } : null;
  const comes = guard ?? (shot ? (held && aim === TO_THE_SHOT && shot.guards[held.id]) || shot : held?.target ? held.card.aims?.[held.target] : undefined);
  const then = new Map(Object.entries(comes?.hull_left ?? {}));
  if (preview) {
    for (const id of [...board.you.boats, ...board.foe.boats]) {
      const change = preview.change(`${id}.left`);
      if (typeof change?.to === 'number') then.set(id, Math.max(0, change.to));
      else if (preview.fate(id)?.kind === 'dies') then.set(id, 0);
    }
  }
  const saved = savedBy(play, held);
  if (saved) then.delete(saved);
  return then;
}
const TO_THE_SHOT = 'place:shot';

/** What a boat may lose if somebody steps into the torpedo's way, and what the one that steps in fires back. */
export interface Risk {
  /** Its hull then; null when only a dark shape could tell. */
  left: number | null;
  /** A dark shape lies in the way as well: it may be worse. */
  open: boolean;
  back?: number;
  /** It is what mine does by firing back. */
  ours?: true;
}

/** The torpedo hits this boat of mine whatever I do, and nobody else can step in: that she fires back costs no hull, and one press on her does it. */
export function firesBack(shot: Shot | null): string | null {
  const [id, ...more] = Object.keys(shot?.guards ?? {});
  return shot?.seen && id === shot.to && !more.length && shot.guards[id]!.takes === shot.damage ? id : null;
}

/** What is not sure yet: of a shot of mine, what each of their boats that may guard would take and give back, and the worst
 * that then comes to my boat and to those behind the guard; of one of theirs, the same of my own boats, and of the one that fired where mine can
 * only fire back. */
export function risks(board: DepthsBoard, held: Held | null, mark: Aim | undefined, shot: Shot | null, aim: string | null): Map<string, Risk> {
  const may = new Map<string, Risk>();
  const guards = Object.entries(shot?.guards ?? mark?.guards ?? {});
  const steps = shot && held && aim === TO_THE_SHOT && shot.guards[held.id]; // the one in the hand steps in: the others then do not
  if (steps) return may.set(held.id, { left: held.card.left ?? 0, back: steps.back, open: false });
  for (const [id, answer] of guards) {
    if (answer) may.set(id, { left: answer.hull_left[id] ?? board.cards[id]?.left ?? 0, back: answer.back, open: false });
  }
  const back = firesBack(shot), left = back === null ? undefined : shot!.guards[back]!.hull_left[shot!.from];
  if (left !== undefined) may.set(shot!.from, { left, open: false, ours: true });
  if (mark && held) {
    for (const [, answer] of guards) {
      for (const [id, left] of Object.entries(answer?.hull_left ?? {})) {
        const was = may.get(id);
        if (!(id in (mark.guards ?? {})) && id !== held.target) may.set(id, { left: Math.min(left, was?.left ?? left), open: false });
      }
    }
    if (guards.some(([, answer]) => !answer)) may.set(held.id, { left: may.get(held.id)?.left ?? null, open: true });
  }
  return may;
}

/** What may come of it, if that is worse than what is sure to. */
export const dearer = (may: Risk | undefined, sure: number): Risk | undefined => (may && sure > 0 && (may.open || (may.left !== null && may.left < sure)) ? may : undefined);
