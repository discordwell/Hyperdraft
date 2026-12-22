/** What has happened, a line a step; pressing one puts its board on the screen. */
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import type { GameModule } from './module';
import type { Board, Page, Step } from './types';
import type { Table } from './useTable';
import { across } from './Guest';
import { Sheet } from './kit/Sheet';

export type Teller = (step: Step, before: Board) => ReactNode;

export function teller(game: GameModule, page: Omit<Page, 'steps'> | null): Teller {
  const name = (who: string) => (who === 'you' ? (page?.watch ? page.guest?.name ?? 'Your AI' : 'You') : page ? across(page) : 'The other side');
  return (step, before) => {
    if (step.by === null) return step.label;
    const said = game.tell?.(step, before, name) ?? step.label;
    return <><b className="t-who" data-who={step.by}>{name(step.by)}</b> {said}</>;
  };
}

/** The steps that still stand: without the ones taken back, and without the taking back. */
export function standing(steps: readonly Step[]): Step[] {
  const gone = new Set<number>();
  for (const s of steps) {
    if (s.undoes === null) continue;
    for (let n = s.undoes; n <= s.n; n++) gone.add(n);
  }
  return steps.filter((s) => !gone.has(s.n));
}

export function Log({ table, game, tell, onClose }: { table: Table; game: GameModule; tell: Teller; onClose: () => void }) {
  const { steps, step } = table;
  const lines = useMemo(() => standing(steps), [steps]);
  const list = useRef<HTMLOListElement>(null);
  const seen = lines.filter((s) => s.n <= (table.lookingBack ? Infinity : step?.n ?? 0));
  const count = seen.length;
  useEffect(() => {
    list.current?.querySelector('[aria-current]')?.scrollIntoView?.({ block: 'nearest' });
  }, [count, step]);
  let turn: number | null = null;
  return (
    <Sheet title="What happened" onClose={onClose} side className="t-log">
      <ol ref={list}>
        {seen.map((s) => {
          const at = steps[s.n - 1]?.board; // the turn it was made in
          const head = at && at.turn !== turn ? (turn = at.turn, game.turnName?.(at) ?? `Turn ${at.turn}`) : null;
          return (
            <li key={s.n}>
              {head && <h3>{head}</h3>}
              <button
                type="button" data-by={s.by ?? 'table'} data-kind={s.kind} aria-current={s === step ? 'step' : undefined}
                onClick={() => {
                  table.revisit(s.n === steps.length - 1 ? null : s.n);
                  if (window.innerWidth < 700) onClose();
                }}
              >{tell(s, at ?? s.board)}</button>
            </li>
          );
        })}
      </ol>
    </Sheet>
  );
}
