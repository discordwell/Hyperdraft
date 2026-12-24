/**
 * An attack or an Ability of the Active that has been pressed and not used yet. The big button uses it for as long as it is chosen, so
 * no turn ends by the press that was meant for it. A mouse that only passes an attack sees what it would do, and chooses nothing.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { isAside } from '../../aside';
import { usePlay } from '../../kit';
import type { Move } from '../../types';
import type { PokemonBoard } from './types';

interface Choosing {
  chosen: Move | null;
  /** When it was pressed: the second press of a double click does not use it. */
  at: number;
  choose: (move: Move) => void;
}
const Chosen = createContext<Choosing>({ chosen: null, at: 0, choose: () => {} });
export const useChosen = () => useContext(Chosen);

export function Choice({ children }: { children: ReactNode }) {
  const { aimed, sent, rest } = usePlay<PokemonBoard>();
  const [last, setLast] = useState<{ move: Move; at: number } | null>(null);
  const chosen = last && last.move === aimed ? last.move : null; // the frame puts it down with a new board, or when something else is taken up
  useEffect(() => { if (last && !chosen) setLast(null); }, [last, chosen]);
  const choose = useCallback((move: Move) => {
    rest(move);
    setLast({ move, at: performance.now() });
  }, [rest]);
  useEffect(() => { // let be with a press anywhere but on what uses it, and with Escape
    if (!chosen || sent) return;
    const uses = [`[data-move=${JSON.stringify(chosen.id)}]`, ...chosen.targets.map((id) => `[data-thing=${JSON.stringify(id)}]`)].join();
    const away = (e: Event) => (e instanceof KeyboardEvent ? e.key === 'Escape' && !isAside() : !(e.target as Element).closest?.(uses)) && rest(null, chosen);
    window.addEventListener('pointerdown', away, true);
    window.addEventListener('keydown', away, true);
    return () => {
      window.removeEventListener('pointerdown', away, true);
      window.removeEventListener('keydown', away, true);
    };
  }, [chosen, sent, rest]);
  const value = useMemo(() => ({ chosen, at: last?.at ?? 0, choose }), [chosen, last, choose]);
  return <Chosen.Provider value={value}>{children}</Chosen.Provider>;
}
