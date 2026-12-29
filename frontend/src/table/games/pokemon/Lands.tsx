/**
 * What arrives on the court: Energy goes to its Pokémon as a bead and is set into its place, and a Pokémon comes down with
 * weight. The frame slides a thing from where it was to where it stands (`kit/motion.tsx`); this is the end of that way.
 */
import { useLayoutEffect, useRef } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { atRest } from '../../kit/Over';
import type { Play } from '../../here';
import type { Step } from '../../types';
import { ENDS_MS, BEAD_MS, DOWN_MS, PRIZE_EVERY_MS, THEN_MS, TOOL_MS, TURNS_UP_MS, USED_MS, comesDown, energyCame, handCame, toolsCame, turnsUp, usedUp, usesPower, type Came } from './arrive';
import { layers, painted } from './pictures';
import { COLOURS } from './signs';
import { still } from './strikes';
import type { Card, PokemonBoard, Type } from './types';

const mid = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

function flyBead(layer: HTMLElement, play: Play<PokemonBoard>, was: PokemonBoard, came: Came, nth: number, letGo: DOMRect | undefined) {
  const mon = play.el(`thing:${came.on}`);
  const bead = mon?.querySelector<HTMLElement>(`.pk-beads [data-energy="${CSS.escape(came.id)}"]`);
  const to = bead?.getBoundingClientRect();
  const side = play.board.cards[came.on]?.side ?? 'you';
  const source = letGo ?? play.el(came.off ? `thing:${came.off}` : came.from === 'hand' ? `pk:hand:${side}` : `zone:${side}.${came.from}`)?.getBoundingClientRect();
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
  charges(layer, mon, came, was.cards[came.on], play.board.cards[came.on], BEAD_MS + delay);
}

/** The Pokémon takes it in: its colour runs up through the card, what the Energy pays for answers, and an attack that can be made from now on lights up (it ended in
 * a small coin at the foot of the card, 2026-12-29). */
function charges(layer: HTMLElement, mon: HTMLElement, came: Came, before: Card | undefined, now: Card | undefined, delay: number) {
  const r = mon.getBoundingClientRect(); // its card is a little larger yet, from being aimed at
  if (!r.width) return;
  const box = document.createElement('i'), light = document.createElement('i');
  box.className = 'pk-charge';
  box.style.setProperty('--bead', COLOURS[came.type]);
  Object.assign(box.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  box.append(light);
  layer.append(box);
  const runs = light.animate([{ transform: 'translateY(100%)', opacity: 1 }, { transform: 'translateY(-30%)', opacity: 1, offset: 0.7 }, { transform: 'translateY(-100%)', opacity: 0 }], { duration: 460, delay, easing: 'cubic-bezier(.25,.5,.5,1)', fill: 'both' });
  runs.onfinish = runs.oncancel = () => box.remove();
  mon.querySelectorAll<HTMLElement>('.pk-strike').forEach((plate, i) => {
    const paid = [...plate.querySelectorAll<HTMLElement>(`.pk-cost .pk-bead:not([data-empty])`)];
    paid.forEach((bead, k) => bead.animate([{ transform: 'none' }, { transform: 'scale(1.55)', filter: 'brightness(1.5)', offset: 0.35 }, { transform: 'none' }], { duration: 300, delay: delay + 130 + k * 55, easing: 'ease-out' }));
    if (now?.attacks?.[i]?.paid && before?.attacks?.[i]?.paid === false) plate.animate(
      [{ boxShadow: `0 0 0 0 ${COLOURS[came.type]}`, transform: 'none' }, { boxShadow: `0 0 0 5px #fff, 0 0 26px 12px ${COLOURS[came.type]}`, transform: 'scale(1.06)', offset: 0.35 }, { boxShadow: `0 0 0 0 transparent`, transform: 'none' }], { duration: 560, delay: delay + 160 + paid.length * 55, easing: 'ease-out' });
  });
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

/** It comes down: dust goes out to both sides, and what it stands on answers. One the frame does not lay down gives by itself. */
export function comeDown(layer: HTMLElement, mon: HTMLElement, type: Type, gives: boolean) {
  const r = mon.getBoundingClientRect();
  if (!r.width || typeof mon.animate !== 'function') return;
  if (gives) mon.querySelector<HTMLElement>('.pk-stand')?.animate([{ scale: '1' }, { scale: '1.05 .93', translate: '0 3%', offset: 0.3 }, { scale: '.985 1.025', offset: 0.62 }, { scale: '1' }], { duration: 300, easing: 'ease-out' });
  const foot = { x: r.left + r.width / 2, y: r.bottom - r.height * 0.02 };
  ring(layer, foot, r.width * 1.7, COLOURS[type], 0, 0.3);
  dust(layer, foot, r.width, 0);
}

/** At the moment it is down: the frame says so of what is played out of a hand; anything else has slid there by then. */
function whenDown(mon: HTMLElement, then: (gives: boolean) => void) {
  const laid = (e: Event) => { if (e.target === mon) done(false); };
  const slid = setTimeout(() => done(true), DOWN_MS);
  const done = (gives: boolean) => {
    clearTimeout(slid);
    mon.removeEventListener('t-lands', laid);
    if (mon.isConnected) then(gives);
  };
  mon.addEventListener('t-lands', laid);
}

/** Dust from under something as wide as `w` that comes down on the court at `foot`. */
function dust(layer: HTMLElement, foot: { x: number; y: number }, w: number, after: number) {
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

/** An attack that harms nobody: the Pokémon draws itself up, and its light goes out from it. */
function gathers(layer: HTMLElement, mon: HTMLElement, type: Type) {
  const r = mon.getBoundingClientRect();
  if (!r.width || typeof mon.animate !== 'function') return;
  mon.querySelector<HTMLElement>('.pk-stand')?.animate([{ scale: '1' }, { scale: '.97 .96', offset: 0.25 }, { scale: '1.05', offset: 0.55 }, { scale: '1' }], { duration: 520, easing: 'ease-in-out' });
  for (const [i, wide] of [1.5, 2.1].entries()) ring(layer, mid(r), r.width * wide, COLOURS[type], 150 + i * 110);
}

/** A Tool flies to its Pokémon and is hung on it: its card faded in the hand while the small one was there already (2026-12-29). */
function flyTool(layer: HTMLElement, play: Play<PokemonBoard>, tool: { id: string; art: string; on: string }, out: DOMRect | undefined) {
  const mon = play.el(`thing:${tool.on}`), hangs = mon?.querySelector<HTMLElement>('.pk-tool'), to = hangs?.getBoundingClientRect(), side = play.board.cards[tool.on]?.side ?? 'you';
  const from = out?.width ? out : play.el(`pk:hand:${side}`)?.getBoundingClientRect(), face = layers(painted(tool.art, 160));
  if (!mon || !hangs || !to?.width || !from || typeof hangs.animate !== 'function') return;
  queueMicrotask(() => { for (const gone of document.querySelectorAll<HTMLElement>(`.t-moving > [data-id="${CSS.escape(tool.id)}"], .t-moving > .t-goes-on`)) gone.style.visibility = 'hidden'; }); // the frame lays it to rest where it lay
  const card = document.createElement('div'), a = mid(from), b = mid(to), wide = Math.max(from.width, document.querySelector<HTMLElement>('.pk-hand .t-hand-gauge')?.offsetWidth ?? 60), small = to.width / wide;
  card.className = 'pk-used';
  Object.assign(card.style, { width: `${wide}px`, aspectRatio: '63 / 88', background: `${face ?? 'none'} center / 100% 100% #8d6bc0` });
  layer.append(card);
  const at = (p: { x: number; y: number }, scale: number, turn: number, more: Keyframe): Keyframe => ({ transform: `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) scale(${scale}) rotate(${turn}deg)`, ...more });
  const goes = card.animate([
    at(a, 1, 0, { easing: 'cubic-bezier(.3, 0, .6, 1)' }),
    at({ x: a.x + (b.x - a.x) * 0.55, y: Math.min(a.y, b.y) + (Math.max(a.y, b.y) - Math.min(a.y, b.y)) * 0.3 }, (1 + small) / 2, side === 'you' ? -12 : 12, { offset: 0.55, easing: 'cubic-bezier(.4, 0, .9, .6)' }),
    at(b, small * 1.12, 0, {}),
  ], { duration: TOOL_MS });
  goes.onfinish = goes.oncancel = () => card.remove();
  hangs.animate([{ opacity: 0 }, { opacity: 0 }], { duration: TOOL_MS });
  hangs.animate([{ transform: 'scale(1.5)' }, { transform: 'scale(.86) rotate(4deg)', offset: 0.4 }, { transform: 'none' }], { duration: 280, delay: TOOL_MS, easing: 'ease-out' });
  mon.querySelector<HTMLElement>('.pk-stand')?.animate([{ translate: '0 0' }, { translate: '0 4px', offset: 0.35 }, { translate: '0 0' }], { duration: 220, delay: TOOL_MS, easing: 'ease-out' });
  ring(layer, b, to.width * 2.3, '#b58be6', TOOL_MS);
}

const LEAVES_MS = 150; // it stands there for so long
const USED = { Item: '#3f8fe0', Supporter: '#f08a35' };
/** An Item or a Supporter goes up over the court, shines there, and goes to the discard pile; what it opens comes up behind it. */
function spend(layer: HTMLElement, play: Play<PokemonBoard>, id: string, kind: keyof typeof USED, theirs: boolean, letGo: DOMRect | undefined, heldUp: DOMRect | undefined) {
  const spread = document.querySelector<HTMLElement>('.pk-spread');
  if (!heldUp) for (const a of spread?.getAnimations?.() ?? []) a.effect?.updateTiming({ delay: USED_MS + LEAVES_MS }); // the card is on its way to the pile by then
  queueMicrotask(() => { // the frame has laid it to rest by then
    const gone = document.querySelector<HTMLElement>(`.t-moving > [data-id="${CSS.escape(id)}"]`), face = gone?.firstElementChild;
    const from = heldUp ?? letGo ?? gone?.getBoundingClientRect(), pile = play.el('zone:you.discard')?.getBoundingClientRect(), court = play.el('zone:board')?.getBoundingClientRect();
    if (!gone || !face || !from?.width || !pile || !court) return;
    gone.style.visibility = 'hidden';
    if (!heldUp) for (const a of document.getAnimations?.() ?? []) { // the cards it throws away and draws wait until it has shone
      const of = (a.effect as KeyframeEffect | null)?.target;
      if ('animationName' in a || 'transitionProperty' in a || a.currentTime || !of?.closest('.t-moving, .pk-hand')) continue;
      const { delay = 0, fill } = a.effect!.getTiming();
      a.effect!.updateTiming({ delay: delay + THEN_MS, fill: fill === 'forwards' ? 'forwards' : 'backwards' });
    }
    const card = document.createElement('div'), a = mid(from), c = mid(pile), b = { x: court.left + court.width * (theirs ? 0.385 : 0.5), y: court.top + court.height * 0.44 }; // it does not lie over whom it pulls up
    const large = Math.min(230, court.width * 0.42, court.height * 0.36) / from.width, small = pile.width / from.width;
    card.className = 'pk-used';
    card.style.width = `${from.width}px`;
    card.append(face.cloneNode(true));
    layer.append(card);
    const at = (p: { x: number; y: number }, scale: number, more: Keyframe): Keyframe => ({ transform: `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) scale(${scale})`, ...more });
    const off = () => card.remove();
    if (heldUp) { // the frame held it up while it did its work
      const goes = card.animate([at(a, 1, { easing: 'cubic-bezier(.6,0,.8,.4)' }), at(c, small, {})], { duration: 260 });
      goes.onfinish = goes.oncancel = off;
      return;
    }
    const all = USED_MS + 400, goes = card.animate([
      at(a, 1, { filter: 'none', easing: 'cubic-bezier(.2,.8,.3,1)' }),
      at(b, large, { filter: 'brightness(1.25)', offset: USED_MS / all, easing: 'ease-out' }),
      at(b, large * 1.03, { filter: 'none', offset: (USED_MS + LEAVES_MS) / all, easing: 'cubic-bezier(.6,0,.8,.4)' }),
      at(c, small, { filter: 'none' }),
    ], { duration: all });
    goes.onfinish = goes.oncancel = off;
    for (const [i, wide] of [1.5, 2.2].entries()) ring(layer, b, from.width * large * wide, USED[kind], USED_MS + i * 70);
  });
}

/** A Prize card has been flown to the middle of the hand and goes to its place there, the one that won after its `wait` in the light; a card taken back comes out of the discard pile. */
function joinsHand(play: Play<PokemonBoard>, id: string, from: 'discard' | 'prizes', nth: number, wait: number) {
  const card = play.el(`thing:${id}`), source = play.el(from === 'discard' ? 'zone:you.discard' : 'pk:hand:you')?.getBoundingClientRect();
  const face = card?.firstElementChild, to = card?.getBoundingClientRect();
  if (!source || !to?.width || !(face instanceof HTMLElement) || typeof face.animate !== 'function') return;
  const a = mid(source), b = mid(to);
  face.animate([
    { transform: `translate(${a.x - b.x}px, ${a.y - b.y}px) scale(.55)`, opacity: from === 'discard' ? 1 : 0 },
    { opacity: 1, offset: 0.3 },
    { transform: 'translate(0, -9px) scale(1.03)', offset: 0.75 },
    { transform: 'none' },
  ], { duration: 340, delay: wait + nth * 85, easing: 'cubic-bezier(.25,.6,.3,1)', fill: 'backwards' });
}

/** The cards that were laid out leave as they lay there, all in one; the one you chose is on its way already. */
function closes(spread: HTMLElement, into: Element, play: Play<PokemonBoard>) {
  if (typeof spread.animate !== 'function') return;
  for (const card of spread.querySelectorAll<HTMLElement>('[data-thing]')) {
    if (play.el(`thing:${card.dataset.thing}`)) card.style.visibility = 'hidden';
    card.removeAttribute('data-thing');
  }
  spread.dataset.goes = '';
  spread.setAttribute('aria-hidden', 'true');
  into.append(spread);
  const goes = spread.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: spread.style.getPropertyValue('--pile') || 'translateY(22px) scale(.975)' }], { duration: 170, easing: 'ease-in', fill: 'forwards' });
  goes.onfinish = goes.oncancel = () => spread.remove();
}

/** It lay face down there, and is turned over: its back until it stands on edge, and then its face. */
function turnOver(layer: HTMLElement, mon: HTMLElement, delay: number) {
  const stand = mon.querySelector<HTMLElement>('.pk-stand'), r = mon.getBoundingClientRect(), back = document.createElement('i'), half = TURNS_UP_MS / 2;
  if (!stand || !r.width || typeof stand.animate !== 'function') return;
  back.className = 't-back';
  Object.assign(back.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: '4.6% / 3.3%' });
  layer.append(back);
  const goes = back.animate([{ transform: 'perspective(1400px) rotateY(0deg)' }, { transform: 'perspective(1400px) rotateY(-90deg) scale(1.06)' }], { duration: half, delay, easing: 'cubic-bezier(.5, 0, .9, .6)', fill: 'both' });
  goes.onfinish = goes.oncancel = () => back.remove();
  mon.animate([{ opacity: 0 }, { opacity: 0 }], { duration: delay + half });
  stand.animate([{ transform: 'perspective(1400px) rotateY(90deg) scale(1.06)' }, { transform: 'none' }], { duration: half, delay: delay + half, easing: 'cubic-bezier(.1, .5, .4, 1)' });
}

/** Where it lies in the hand, or the frame has laid it. */
const whereItLay = (id: string) => document.querySelector(`.pk-hand [data-thing="${CSS.escape(id)}"], .t-moving > [data-id="${CSS.escape(id)}"]`)?.getBoundingClientRect();

export function Lands() {
  const play = usePlay<PokemonBoard>();
  const { board, table } = play;
  const { step, lookingBack } = table;
  const layer = useRef<HTMLDivElement>(null);
  const was = useRef<{ board: PokemonBoard; step: Step | null; back: boolean } | null>(null);
  const spread = useRef<HTMLElement | null>(null);
  const up = useRef<{ id?: string; rect?: DOMRect } | null>(null); // the card the frame holds up, as long as it does
  useLayoutEffect(() => {
    const court = layer.current?.parentElement, laid = spread.current;
    spread.current = court?.querySelector<HTMLElement>('.pk-spread:not([data-goes])') ?? null;
    if (court && laid && !laid.isConnected && !still()) closes(laid, court, play);
    const shown = up.current, card = document.querySelector<HTMLElement>('.t-announce-card');
    up.current = card && { id: card.dataset.card, rect: atRest(card, () => card.querySelector('.t-announce-face')?.getBoundingClientRect()) }; // where it stands, and not where it is coming from (it went to the pile out of the hand once more, 2026-12-29)
    const prev = was.current;
    was.current = { board, step, back: lookingBack };
    if (!prev || prev.board === board || !prev.step || !step || lookingBack || prev.back || step.undoes !== null || !layer.current) return;
    if (step !== prev.step && step.n !== prev.step.n + 1) return;
    const moves = !still(), held = play.landed.current;
    if (moves) energyCame(prev.board, board).slice(0, 8).forEach((came, i) => flyBead(layer.current!, play, prev.board, came, i, held && came.id === held.id && held.rect.width ? held.rect : undefined));
    if (moves) handCame(prev.board, board, step).forEach((c, i, all) => { if (c.from !== 'deck') joinsHand(play, c.id, c.from, i, c.from === 'prizes' && !board.you.prizes_left && i === all.length - 1 ? ENDS_MS + 350 : 0); });
    if (moves) for (const tool of toolsCame(prev.board, board)) flyTool(layer.current, play, tool, shown?.id === tool.id ? shown.rect : held?.id === tool.id && held.rect.width ? held.rect : whereItLay(tool.id));
    const power = step === prev.step ? null : usesPower(prev.board, step), user = power && play.el(`thing:${power}`);
    if (moves && user) gathers(layer.current, user, prev.board.cards[power]?.type ?? 'Colorless');
    const used = usedUp(prev.board, board, step);
    if (moves && used) spend(layer.current, play, step.source!, used, step.targets.some((t) => prev.board.cards[t]?.side === 'foe'), held?.id === step.source && held.rect.width ? held.rect : undefined, shown?.id === step.source ? shown.rect : undefined);
    const begins = turnsUp(prev.board, board), after = 6 * PRIZE_EVERY_MS + 200;
    if (begins) { // the Prize cards first, six on either side, and then theirs turn up
      for (let i = 0; i < 6; i++) say('deal', { after: (i * PRIZE_EVERY_MS) / 1000, gain: -2, pan: i % 2 ? 0.4 : -0.4 });
      say('lands', { after: (moves ? after + TURNS_UP_MS : 0) / 1000, pan: 0.35, theirs: true });
      if (moves) comesDown(prev.board, board).forEach((id) => { const mon = play.el(`thing:${id}`); if (mon && board.cards[id]?.side === 'foe') turnOver(layer.current!, mon, after); });
    } else comesDown(prev.board, board).forEach((id, i) => {
      const mon = play.el(`thing:${id}`), card = board.cards[id];
      if (!mon) return;
      whenDown(mon, (gives) => {
        if (moves && layer.current) comeDown(layer.current, mon, card?.type ?? 'Colorless', gives);
        if (!i) say('lands', { touch: id, after: 0 /* now, and the frame says no `down` for it */, gain: card?.place === 'active' ? 3 : 0, pan: card?.side === 'foe' ? 0.35 : -0.35, theirs: step.by === 'foe' });
      });
    });
  });
  return <div ref={layer} className="pk-lands" aria-hidden />;
}
