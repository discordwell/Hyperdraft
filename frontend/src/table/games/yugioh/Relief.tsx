/** The floor of the court is this match's own: whoever leads each deck is hewn into the stones behind that life (the pictures: scripts/yugioh/reliefs.py),
 *  and what is taken from the life stays in the stone as a crack through him. */
import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { cracks } from './cracks';
import { flat, laid, type Court } from './layout';
import { useCourt } from './Slab';
import burn from './reliefs/relief-burn.webp';
import dragon from './reliefs/relief-dragon.webp';
import goat from './reliefs/relief-goat.webp';
import monarch from './reliefs/relief-monarch.webp';
import warrior from './reliefs/relief-warrior.webp';
import type { DuelBoard, Side } from './types';

export const HEWN: Record<string, string> = { warrior, goat, monarch, burn, dragon }, SIZE = 512, SHORE = -30; // where their stones end at the water

/** Which way each crack runs, from the first. Each is made by the life that is lost, one for every 900 of it, and the last of them grows until it is whole. */
const RAYS = [-0.5, 2.7, 0.55, -2.1, 1.5, -1.25, 3.5, 0.05], EACH = 900, FULL = 8000;

export interface Scar { /** How far it is open, 1 to 3. */ open: number; d: string }
/** The cracks in the stone round a life that is no longer whole. None goes over the water. */
export function scars(court: Court, side: Side, life: number): Scar[] {
  const { x, z } = court.life[side], lost = Math.max(0, FULL - life);
  return RAYS.slice(0, Math.ceil(lost / EACH)).map((a, i) => {
    const open = Math.min(3, Math.ceil(((lost - i * EACH) / EACH) * 3));
    return { open, d: cracks(court, { x, z }, [{ a, wide: 5 + 2 * open, steps: open + (court.phone ? 1 : 2) }], (at) => (side === 'foe' ? at <= -24 : at >= 24), 7 + i * 131) };
  });
}

export function Relief({ side }: { side: Side }) {
  const court = useCourt(), { board, table } = usePlay<DuelBoard>(), { life } = board[side], own = HEWN[table.page?.decks[side].id ?? ''], at = court.relief?.[side];
  const split = useMemo(() => scars(court, side, life), [court, side, life]), seen = useRef(false), [x, y] = court.project(court.life[side].x, 0, court.life[side].z);
  const stone = useRef<HTMLImageElement>(null), had = useRef(life);
  useEffect(() => { seen.current = true; }, []);
  useEffect(() => { // it is he who is hit: he starts out of the stone and settles back into it
    const lost = had.current - life, by = Math.min(1, lost / 2000) * 9 * court.s * (side === 'foe' ? -1 : 1), own = stone.current;
    had.current = life;
    if (lost <= 0 || still() || typeof own?.animate !== 'function') return;
    own.animate([{ opacity: 1, translate: `0 ${by}px` }, { opacity: 1, translate: `0 ${-by * 0.4}px`, offset: 0.16 }, { opacity: 1, translate: '0 0', offset: 0.3 }, { opacity: getComputedStyle(own).opacity, translate: '0 0' }], { duration: 620, easing: 'ease-out' });
  }, [life]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!own || !at) return null;
  return (
    <>
      <img ref={stone} className="yg-relief" data-side={side} src={own} alt="" draggable={false} width={SIZE} height={SIZE} style={{ transform: laid(SIZE, SIZE, flat(court, at)), '--foot': `${Math.min(100, Math.round((((side === 'foe' ? SHORE : Infinity) - at.z) / at.d + 0.5) * 100))}%` } as CSSProperties} />
      {split.length > 0 && <svg className="yg-scars" aria-hidden data-seen={seen.current || undefined} style={{ '--x': `${x}px`, '--y': `${y}px` } as CSSProperties}>{split.map(({ open, d }, i) => <g key={`${i}.${open}`}><path className="yg-ruin-light" d={d} /><path d={d} /></g>)}</svg>}
    </>
  );
}
