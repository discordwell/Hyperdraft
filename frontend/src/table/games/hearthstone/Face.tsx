/** A card where it is not a thing on the board: in the hand, in a pile, held up to be read. */
import { useRef, type CSSProperties } from 'react';
import type { FaceProps } from '../../module';
import { useMaybePlay } from '../../here';
import { toReader } from '../../kit/sides';
import { jobOf, Lit, Pane, SCREEN, useScale } from './Pane';
import { burnsIn } from './doing';
import { useFlicker } from './flicker';
import { Gem } from './Gem';
import { Chosen, Fire } from './Hearth';
import { Effects, Mark, widest } from './signs';
import type { Edge, Shape } from './paint/pane';
import { known, type Card, type Does, type Hearthstone } from './types';

export const shapeOf = (card: Card): Shape => (card.kind === 'minion' ? 'pane' : card.kind === 'weapon' ? 'plate' : 'round');

/** Its words, turned to who reads them, and what they come to now where they count something. */
export const wordsOf = (card: Card, stone = false): string => `${toReader(card)}${card.raised ? ` (${card.raised} counted in.)` : ''}${card.now === undefined ? '' : ` (${stone ? 'If taken back' : 'Now'}: ${card.now})`}`; // of a stone it is reckoned so: taking it back counts, and it is one less in the hearth

/** What it does when it is burned. */
export const emberOf = (card: Card): string => card.ember_across ?? card.ember ?? '';

/** What of its signs its words do not say: why a number is not the printed one, how long a weapon lasts, what a stone costs taken back. */
export function signsOf(card: Card, id: string, board?: Hearthstone): string | undefined {
  const sides = board ? [board.you, board.foe] : [], out = [card.why], n = card.health;
  if (card.kind === 'weapon' && n !== undefined) out.push(`Breaks after ${n} ${sides.some((s) => s.weapon === id) ? 'more ' : ''}blow${n === 1 ? '' : 's'}.`);
  if (card.token && card.kind === 'minion' && sides.some((s) => s.minions?.includes?.(id))) out.push('It is no card: sent back to a hand, it is gone.');
  const whose = sides.findIndex((s) => s.hearth?.includes?.(id)), its = sides[whose];
  // Each stone gives 1. In its own turn that is gone at once, unless as much has been spent already (4 mana stayed 4 as one was taken back, and nobody had said so; a player, 2026-12-29).
  const own = whose >= 0 && board!.active === (whose ? 'foe' : 'you'), spent = own && Number(its.mana) <= its.hearth.length;
  // And nothing told that paying first saves it, before it was done (a player, 2026-12-29).
  const less = `1 mana less from ${spent ? `${whose ? 'their' : 'your'} next turn on` : own && !whose ? 'now on, or from your next turn on if you pay for something else first' : 'then on'}.`;
  if (whose >= 0) {
    out.push(card.trap === null ? `Taken back it costs ${card.cost}, and ${whose ? 'they' : 'you'} have ${less}`
      : `${sides[whose].face_down?.includes?.(id) ? 'It lies face down still.' : 'It has sprung.'} Taken back, it leaves ${whose ? 'them' : 'you'} ${less}`);
  }
  if (card.no_room) out.push(`${card.no_room === 1 ? 'One' : card.no_room} that it summons will find no room now.`);
  return out.filter(Boolean).join('\n') || undefined;
}

export function Back({ edge = 'cool' }: { edge?: Edge }) {
  const k = useScale();
  return <Lit job={{ what: 'back', edge, w: Math.round(44 * k), h: Math.round(58 * k) }} className="hs-back" />;
}

/** What it does when burned (`times`: how often, once a card burns it so), as a stone, or as a trap: a tab on its edge. */
export function Tabs({ card, times = 1 }: { card: Card; times?: number }) {
  return (
    <span className="hs-tabs">
      {card.ember !== null && <span className="hs-tab" data-tab="ember"><Mark sign="flame" /><Effects text={card.ember} most={1} />{times > 1 && <b>{`\u00d7${times}`}</b>}</span>}
      {card.glow !== null && <span className="hs-tab" data-tab="glow"><Mark sign="lamp" /></span>}
      {card.trap !== null && <span className="hs-tab" data-tab="trap"><Mark sign="jaws" /></span>}
    </span>
  );
}

/** A card of the hand: a minion is a pane, a spell a round, a weapon a plate. `id` ties its numbers to the board. `does`: what choosing it does, while one is to be chosen. */
export function Held({ id, card, edge = 'warm', does }: { id?: string; card: Card; edge?: Edge; does?: Does }) {
  const at = (path: string, n: number | undefined) => (id ? { of: `${id}.${path}` } : { n });
  return (
    <span className="hs-card" data-kind={card.kind}>
      <Pane art={card.art} shape={shapeOf(card)} edge={edge} />
      {does && does.as !== 'ember' ? <Chosen does={does} card={card} at="hs-cost" /> : card.trap === null && card.kind !== 'hero' && (
        <Gem kind="mana" {...at('cost', card.kind === 'power' ? card.power_cost : card.cost)} good="down" floats={false} className="hs-cost" label="Mana"
          printed={card.printed_cost} />
      )}
      {card.kind === 'spell' && card.trap === null && <span className="hs-plate" style={{ '--wide': widest(card.in_play, card.now) } as CSSProperties}><Effects text={card.in_play} now={card.now} /></span>}
      {card.attack !== undefined && card.kind !== 'hero' && <Gem kind="attack" {...at('attack', card.attack)} floats={false} className="hs-attack" label="Attack" printed={card.printed_attack} />}
      {card.health !== undefined && card.kind !== 'hero' && <Gem kind={card.kind === 'weapon' ? 'uses' : 'health'} {...at('health', card.health)} floats={false} className="hs-health" label={card.kind === 'weapon' ? 'Uses' : 'Health'} printed={card.printed_health} />}
      <Tabs card={card} times={does?.as === 'ember' ? does.n : 1} />
    </span>
  );
}

/** A card of theirs that is held up to be read, in units of the board: it is the pane that goes from there to its place. */
export const UP: Record<'pane' | 'round' | 'plate', [number, number]> = { pane: [236, 307], round: [236, 236], plate: [150, 190] };
const upOf = (card: Card) => shapeOf(card) as keyof typeof UP;
export const upJob = (card: Card) => jobOf(card.art, upOf(card), 'cool', SCREEN, UP[upOf(card)]);

/** One of yours, as it comes up out of the hand to be read. */
export const readJob = (card: Card) => jobOf(card.art, upOf(card), 'warm', SCREEN, UP[upOf(card)]);

/** Held up into the light, whole: the glass, its lead, its gems. Its words hang under it (the frame's strip where it is read, its own where it is on its way to the table). */
function Large({ card }: { card: Card }) {
  const shape = upOf(card), hero = card.kind === 'hero';
  return (
    <span className="hs-up" data-kind={card.kind} data-lit="">
      <span className="hs-up-glass">
        <Pane art={card.art} shape={shape} edge="warm" size={UP[shape]} />
        {card.trap === null && !hero && <Gem kind="mana" n={card.kind === 'power' ? card.power_cost : card.cost} className="hs-cost" printed={card.printed_cost} />}
        {card.attack !== undefined && <Gem kind="attack" n={card.attack} className="hs-attack" quiet={hero} printed={card.printed_attack} />}
        <Gem kind="armor" n={card.armor} className="hs-armor" quiet label="Armor" />
        {card.health !== undefined && <Gem kind={card.kind === 'weapon' ? 'uses' : 'health'} n={card.health} most={card.max_health} className="hs-health" printed={card.kind === 'weapon' ? undefined : card.printed_health} whole={card.max_health} />}
        <Tabs card={card} />
      </span>
      <span className="hs-up-words"><b>{card.name}</b>{wordsOf(card)}</span>
    </span>
  );
}

/** In and out, s. */
const BREATH = 2.6;

/** It is held against the light of their window. What burns has the fire at its foot, and says only what that fire does. */
function HeldUp({ card, burns, ms, mine = false }: { card: Card; burns: boolean; ms: number; mine?: boolean }) {
  const shape = upOf(card), words = burns ? emberOf(card) : wordsOf(card), glass = useRef<HTMLSpanElement>(null), since = useRef<number | null>(null), last = useRef(0);
  // It breathes and sways in step with the fire: the board is drawn no more often while it is read than when nothing happens.
  useFlicker((s) => {
    const breath = 0.87 + 0.13 * Math.cos(((s - (since.current ??= last.current = s)) / BREATH) * 2 * Math.PI), gone = (s - last.current) * 1000;
    last.current = s;
    for (const e of glass.current?.querySelectorAll<HTMLElement>('.hs-up-glow, .hs-glass > .hs-on') ?? []) e.style.opacity = breath.toFixed(3);
    for (const sway of glass.current?.closest('.t-announce-face')?.getAnimations?.() ?? []) { // the frame's (`comesUp`), which has no end
      if (sway.effect?.getTiming().iterations !== Infinity) continue;
      if (sway.playState === 'running') sway.pause();
      sway.currentTime = Number(sway.currentTime) + gone;
    }
  });
  return (
    <span className="hs-up" data-kind={card.kind} data-lit="">
      <span ref={glass} className="hs-up-glass" style={{ '--stands': `${Math.round(ms)}ms` } as CSSProperties}>
        <i className="hs-up-glow" aria-hidden />
        <Pane art={card.art} shape={shape} edge={mine ? 'warm' : 'cool'} size={UP[shape]} />
        <i className="hs-up-light" data-shape={shape} aria-hidden />
        {burns && <span className="hs-up-fire"><Fire cool={!mine} /></span>}
        {card.trap === null && <Gem kind="mana" n={card.kind === 'power' ? card.power_cost : card.cost} className="hs-cost" printed={card.printed_cost} />}
        {card.attack !== undefined && <Gem kind="attack" n={card.attack} className="hs-attack" printed={card.printed_attack} />}
        {card.health !== undefined && <Gem kind={card.kind === 'weapon' ? 'uses' : 'health'} n={card.health} className="hs-health" printed={card.printed_health} />}
      </span>
      <span className="hs-up-words"><b>{card.name}</b>{words}</span>
    </span>
  );
}

export function Face({ id, card, size }: FaceProps<Card>) {
  const play = useMaybePlay(), table = play?.table, coming = table?.coming, hearths = play?.board as Hearthstone | undefined;
  if (!known(card)) return <Back />;
  // A trap springs on the other one's move: whose it is says the hearth it lay in.
  // Off the top of a deck nobody has chosen it: it is held up as it catches fire.
  if (size === 'large' && table?.beat?.kind === 'turned' && table.beat.shows === id) return <HeldUp card={card} burns ms={table.beatMs} mine={coming?.by === 'you'} />;
  const theirs = coming?.by === 'foe' ? !hearths?.you.hearth.includes(id) : hearths?.foe.hearth.includes(id);
  if (size === 'large' && coming && theirs && table?.shows?.id === id && card.kind !== 'hero') return <HeldUp card={card} burns={burnsIn(coming) && coming.source === id} ms={table.standsMs} />;
  if (size === 'large') return <Large card={card} />;
  return <Held card={card} />;
}
