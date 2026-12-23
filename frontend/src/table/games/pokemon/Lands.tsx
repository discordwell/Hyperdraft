/**
 * What arrives on the court: Energy goes to its Pokémon as a bead and is set into its place, and a Pokémon comes down with
 * weight. The frame slides a thing from where it was to where it stands (`kit/motion.tsx`); this is the end of that way.
 */
import { useLayoutEffect, useRef } from 'react';
import { usePlay } from '../../kit';
import type { Play } from '../../here';
import type { Step } from '../../types';
import { BEAD_MS, DEALT, DEAL_EVERY_MS, DOWN_MS, energyCame, handCame, monCame, type Came } from './arrive';
import { COLOURS } from './signs';
import { still } from './strikes';
import type { PokemonBoard, Type } from './types';

const mid = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

function flyBead(layer: HTMLElement, play: Play<PokemonBoard>, came: Came, nth: number, letGo: DOMRect | undefined) {
  const mon = play.el(`thing:${came.on}`);
  const bead = mon?.querySelector<HTMLElement>(`.pk-beads [data-energy="${CSS.escape(came.id)}"]`);
  const to = bead?.getBoundingClientRect();
  const side = play.board.cards[came.on]?.side ?? 'you';
  const source = letGo ?? play.el(came.from === 'hand' ? `pk:hand:${side}` : `zone:${side}.${came.from}`)?.getBoundingClientRect();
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
  const goes = light.animate([{ transform: 'translate(-50%, -50%) scale(.3)', opacity: 1 }, { transform: 'translate(-50%, -50%) scale(1)', opacity: 0 }], { duration: 380, delay, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' });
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
  dust(layer, foot, r.width, DOWN_MS);
}

/** Dust from under something as wide as `w` that comes down on the court at `foot`. */
export function dust(layer: HTMLElement, foot: { x: number; y: number }, w: number, after: number) {
  if (typeof layer.animate !== 'function') return;
  for (let i = 0; i < 8; i++) {
    const puff = document.createElement('i'), way = i % 2 ? 1 : -1, far = 0.35 + (i % 4) * 0.13;
    puff.className = 'pk-dust';
    Object.assign(puff.style, { left: `${foot.x + way * w * 0.3}px`, top: `${foot.y}px`, width: `${w * (0.13 + (i % 3) * 0.05)}px` });
    layer.append(puff);
    const goes = puff.animate(
      [{ transform: 'translate(-50%, -50%) scale(.3)', opacity: 0.85 }, { transform: `translate(-50%, -50%) translate(${way * w * far}px, ${-w * 0.07 * (i % 3)}px) scale(1.25)`, opacity: 0 }],
      { duration: 420 + (i % 3) * 70, delay: after, easing: 'cubic-bezier(.1,.7,.4,1)', fill: 'forwards' },
    );
    goes.onfinish = () => puff.remove();
    goes.oncancel = () => puff.remove();
  }
}

/** Several cards at once are dealt: each leaves the deck in its turn. The frame would slide them all as one. */
function deal(play: Play<PokemonBoard>, came: string[]) {
  const deck = play.el('zone:you.deck')?.getBoundingClientRect();
  const cards = came.map((id) => play.el(`thing:${id}`)).filter((e): e is HTMLElement => !!e?.classList.contains('t-hand-card') && typeof e.animate === 'function')
    .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
  if (!deck?.width) return;
  queueMicrotask(() => cards.forEach((card, i) => { // after the frame has set them moving
    for (const a of card.getAnimations()) if (!('animationName' in a) && !('transitionProperty' in a)) a.cancel();
    const to = card.getBoundingClientRect(), a = mid(deck), b = mid(to), face = card.firstElementChild as HTMLElement | null;
    face?.animate([
      { transform: `translate(${a.x - b.x}px, ${a.y - b.y}px) rotate(-14deg) scale(.55)`, opacity: 0 },
      { opacity: 1, offset: 0.12 },
      { transform: 'translate(0, -10px) rotate(1.5deg) scale(1.03)', offset: 0.82 },
      { transform: 'none' },
    ], { duration: 330, delay: i * DEAL_EVERY_MS, easing: 'cubic-bezier(.25,.6,.3,1)', fill: 'backwards' });
  }));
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
    const dealt = handCame(prev.board, board);
    if (dealt.length >= DEALT) deal(play, dealt);
    for (const id of monCame(prev.board, board)) {
      const mon = play.el(`thing:${id}`);
      if (mon) comeDown(layer.current, mon, board.cards[id]?.type ?? 'Colorless');
    }
  });
  return <div ref={layer} className="pk-lands" aria-hidden />;
}
