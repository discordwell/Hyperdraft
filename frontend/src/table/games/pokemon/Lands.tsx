/**
 * What arrives on the court: Energy goes to its Pokémon as a bead and is set into its place, and a Pokémon comes down with
 * weight. The frame slides a thing from where it was to where it stands (`kit/motion.tsx`); this is the end of that way.
 */
import { useLayoutEffect, useRef } from 'react';
import { usePlay } from '../../kit';
import type { Play } from '../../here';
import type { Step } from '../../types';
import { COLOURS } from './signs';
import { still } from './strikes';
import type { PokemonBoard, Type } from './types';

/** `sound.ts` lets the bead and the Pokémon be heard at these moments. */
export const BEAD_MS = 270;
export const DOWN_MS = 250;

export interface Came { id: string; type: Type; on: string; from: 'hand' | 'discard' | 'deck' }

const standing = (b: PokemonBoard) => [b.you, b.foe].flatMap((s) => [s.active, ...s.bench]).filter((id): id is string => !!id);

/** Energy that lies on a Pokémon now and lay on none before. */
export function energyCame(was: PokemonBoard, now: PokemonBoard): Came[] {
  const had = new Set(standing(was).flatMap((id) => was.cards[id]?.energy?.map((e) => e.id) ?? []));
  return standing(now).flatMap((on) => (now.cards[on]?.energy ?? []).filter((e) => !had.has(e.id)).map((e): Came => {
    const side = now.cards[on].side ?? 'you';
    const from = was[side].hand.includes(e.id) || now[side].hand_size < was[side].hand_size ? 'hand' : was[side].discard.includes(e.id) ? 'discard' : 'deck';
    return { id: e.id, type: e.type, on, from };
  }));
}

/** Pokémon that stand there now and did not before. */
export function monCame(was: PokemonBoard, now: PokemonBoard): string[] {
  const had = new Set(standing(was));
  return standing(now).filter((id) => !had.has(id));
}

const mid = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

function flyBead(layer: HTMLElement, play: Play<PokemonBoard>, came: Came, nth: number, let_go: DOMRect | undefined) {
  const mon = play.el(`thing:${came.on}`);
  const bead = mon?.querySelector<HTMLElement>(`.pk-beads [data-energy="${CSS.escape(came.id)}"]`);
  const to = bead?.getBoundingClientRect();
  const side = play.board.cards[came.on]?.side ?? 'you';
  const source = let_go ?? play.el(came.from === 'hand' ? `pk:hand:${side}` : `zone:${side}.${came.from}`)?.getBoundingClientRect();
  if (!mon || !bead || !to?.width || !source || typeof bead.animate !== 'function') return;
  const a = mid(source), b = mid(to), delay = nth * 70;
  const flying = document.createElement('i');
  flying.className = 'pk-bead pk-bead-flies';
  flying.innerHTML = bead.querySelector('.pk-bead')?.innerHTML ?? '';
  flying.style.setProperty('--bead', COLOURS[came.type]);
  Object.assign(flying.style, { left: `${b.x}px`, top: `${b.y}px`, width: `${to.width}px`, height: `${to.width}px` });
  flying.dataset.type = came.type;
  layer.append(flying);
  const high = Math.min(90, Math.hypot(a.x - b.x, a.y - b.y) * 0.22);
  const way = Array.from({ length: 9 }, (_, i): Keyframe => {
    const t = i / 8, left = 1 - t;
    return { transform: `translate(-50%, -50%) translate(${(a.x - b.x) * left}px, ${(a.y - b.y) * left - high * 4 * t * left}px) scale(${1 + 1.5 * left})` };
  });
  const done = () => flying.remove();
  const goes = flying.animate(way, { duration: BEAD_MS, delay, easing: 'cubic-bezier(.45,.05,.75,.6)', fill: 'both' });
  goes.onfinish = done;
  goes.oncancel = done;
  bead.animate([{ opacity: 0 }, { opacity: 0 }], { duration: BEAD_MS + delay });
  bead.animate([{ transform: 'scale(1.7)' }, { transform: 'scale(.82)', offset: 0.45 }, { transform: 'none' }], { duration: 260, delay: BEAD_MS + delay, easing: 'ease-out' });
  mon.querySelector<HTMLElement>('.pk-stand')?.animate([{ translate: '0 0' }, { translate: '0 5px', offset: 0.35 }, { translate: '0 0' }], { duration: 230, delay: BEAD_MS + delay, easing: 'ease-out' });
  ring(layer, b, to.width * 3.4, COLOURS[came.type], BEAD_MS + delay);
}

/** A ring of light that opens where something was set down. */
function ring(layer: HTMLElement, at: { x: number; y: number }, wide: number, colour: string, delay: number, flat = 1) {
  const light = document.createElement('i');
  light.className = 'pk-ring';
  Object.assign(light.style, { left: `${at.x}px`, top: `${at.y}px`, width: `${wide}px`, height: `${wide * flat}px`, borderColor: colour });
  layer.append(light);
  const goes = light.animate([{ transform: 'translate(-50%, -50%) scale(.3)', opacity: 1 }, { transform: 'translate(-50%, -50%) scale(1)', opacity: 0 }], { duration: 380, delay, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' });
  goes.onfinish = () => light.remove();
  goes.oncancel = () => light.remove();
}

/** It comes down: the card gives, dust goes out to both sides, and what it stands on answers. */
function comeDown(layer: HTMLElement, mon: HTMLElement, type: Type) {
  const r = mon.getBoundingClientRect(), stand = mon.querySelector<HTMLElement>('.pk-stand');
  if (!r.width || !stand || typeof stand.animate !== 'function') return;
  stand.animate([{ scale: '1' }, { scale: '1.05 .93', translate: '0 3%', offset: 0.3 }, { scale: '.985 1.025', offset: 0.62 }, { scale: '1' }], { duration: 300, delay: DOWN_MS, easing: 'ease-out' });
  const foot = { x: r.left + r.width / 2, y: r.bottom - r.height * 0.02 };
  ring(layer, foot, r.width * 1.7, COLOURS[type], DOWN_MS, 0.3);
  for (let i = 0; i < 8; i++) {
    const puff = document.createElement('i'), way = i % 2 ? 1 : -1, far = 0.35 + (i % 4) * 0.13;
    puff.className = 'pk-dust';
    Object.assign(puff.style, { left: `${foot.x + way * r.width * 0.3}px`, top: `${foot.y}px`, width: `${r.width * (0.13 + (i % 3) * 0.05)}px` });
    layer.append(puff);
    const goes = puff.animate(
      [{ transform: 'translate(-50%, -50%) scale(.3)', opacity: 0.85 }, { transform: `translate(-50%, -50%) translate(${way * r.width * far}px, ${-r.height * 0.05 * (i % 3)}px) scale(1.25)`, opacity: 0 }],
      { duration: 420 + (i % 3) * 70, delay: DOWN_MS, easing: 'cubic-bezier(.1,.7,.4,1)', fill: 'both' },
    );
    goes.onfinish = () => puff.remove();
    goes.oncancel = () => puff.remove();
  }
}

export function Lands() {
  const play = usePlay<PokemonBoard>();
  const { board, table } = play;
  const { step, lookingBack } = table;
  const layer = useRef<HTMLDivElement>(null);
  const was = useRef<{ board: PokemonBoard; step: Step | null; back: boolean } | null>(null);
  useLayoutEffect(() => {
    const prev = was.current;
    was.current = { board, step, back: lookingBack };
    if (!prev || prev.board === board || !prev.step || !step || lookingBack || prev.back || step.undoes !== null || !layer.current || still()) return;
    if (step !== prev.step && step.n !== prev.step.n + 1) return;
    const held = play.landed.current;
    energyCame(prev.board, board).slice(0, 8).forEach((came, i) => flyBead(layer.current!, play, came, i, held && step.source === held.id && held.rect.width ? held.rect : undefined));
    for (const id of monCame(prev.board, board)) {
      const mon = play.el(`thing:${id}`);
      if (mon) comeDown(layer.current, mon, board.cards[id]?.type ?? 'Colorless');
    }
  });
  return <div ref={layer} className="pk-lands" aria-hidden />;
}
