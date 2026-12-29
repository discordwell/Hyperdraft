/** The panel that asks one thing more of an attack ("Take one back to your hand"): what was chosen in it, and whether it is asked at all. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePlay } from '../../kit';
import type { Move } from '../../types';
import type { KinBoard } from './types';

export function Chosen() {
  const { ways, hold, aim, aimed, sent, preview, rest, make } = usePlay<KinBoard>(), open = !sent && hold ? ways : null;
  // An attack that wins whatever is chosen asks for nothing more: a card back into a hand that nobody will use, with "You win" across the panel (a new player, 2026-12-29).
  const at = hold && !ways && aim ? `${hold.source} ${aim}` : null, wins = useRef<string | null>(null);
  useEffect(() => {
    if (!ways) wins.current = at && preview?.wins && preview.move.kind === 'attack' ? at : null;
  }, [at, preview, ways]);
  useLayoutEffect(() => {
    if (open?.length && open.every((m) => m.kind === 'attack') && wins.current === `${hold?.source} ${aim}`) make(open[0]);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // Clicked once, a card is chosen until another one is: the mouse that left it for the bell took the choice along, "Attack" turned into "Put back" under it, and the
  // press called off an attack that would have won (a new player, 2026-12-29). The frame's buttons forget it as the mouse goes (`MoveButton`): it is laid down again.
  const [chosen, choose] = useState<Move | null>(null), all = useRef(open);
  all.current = open;
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const id = (e.target as Element | null)?.closest?.<HTMLElement>('.t-choice [data-move]')?.dataset.move, move = all.current?.find((m) => m.id === id);
      if (move) choose(move);
    };
    window.addEventListener('click', click);
    return () => window.removeEventListener('click', click);
  }, []);
  const stands = chosen && open?.includes(chosen) ? chosen : null;
  useLayoutEffect(() => {
    if (stands && !aimed) rest(stands);
  }, [stands, aimed, rest]);

  // What is asked after "Play" (the light that Prism makes of it) hung over the very creature, its heart and its lights (a new player, 2026-12-29): where there is room it stands over the seals.
  useLayoutEffect(() => {
    if (!open) return;
    const next = requestAnimationFrame(() => {
      const panel = document.querySelector<HTMLElement>('.t-choice[data-at]'), seal = document.querySelector('.kin-both:not([hidden])')?.getBoundingClientRect(), top = seal && panel ? seal.top - panel.offsetHeight - 14 : 0;
      if (panel && window.innerWidth >= 700 && top >= 48) panel.style.top = `${top}px`;
    });
    return () => cancelAnimationFrame(next);
  }, [open]);
  return null;
}
