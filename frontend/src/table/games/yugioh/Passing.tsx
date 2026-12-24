/** One card, seen once: what is read in the middle of the court is the very card that came from its place, and it goes on from there. */
import { Component } from 'react';
import type { Play } from '../../kit';
import { copyOf, still } from '../../kit/motion';
import type { Beat, Step } from '../../types';
import { send, worksHere, type Cast } from './cast';
import type { Court } from './layout';
import { thrown } from './thrown';
import { comesOut, great } from './towers';
import { SIDES, other, type DuelBoard, type Side } from './types';

const GOES = 400;

/** Used up between two boards: it was being played, is no more, and lies in a graveyard now. */
export function spent(was: DuelBoard, now: DuelBoard): { id: string; side: Side }[] {
  return was.chain.filter((l) => !now.chain.some((o) => o.card === l.card)).flatMap(({ card: id }) => {
    const side = SIDES.find((s) => now[s].grave.includes(id) && !was[s].grave.includes(id));
    return side ? [{ id, side }] : [];
  });
}

/** Whose back is new on their side. */
function laid(was: DuelBoard, now: DuelBoard): string | undefined {
  const lie = (b: DuelBoard) => [...b.foe.backs, ...b.foe.monsters].filter((id): id is string => id !== null), before = lie(was);
  return lie(now).find((id) => now.cards[id]?.hidden && !before.includes(id) && !was.cards[id]?.up);
}

/** What one has swallowed lies under it now, as a card. */
function swallowed(was: DuelBoard, now: DuelBoard): { id: string; by: string } | undefined {
  const had = SIDES.flatMap((s) => was[s].backs);
  return SIDES.flatMap((s) => now[s].backs).flatMap((id) => (id && !had.includes(id) && now.cards[id]?.kind === 'monster' && now.cards[id].holds ? [{ id, by: now.cards[id].holds! }] : []))[0];
}

/** Whoever stands on a side now and did not before: with the pile it comes out of, null where a card has made it; or from the other side. One
 *  that is just summoned out of a hand is the frame's to move, unless it is a great one (towers.ts). */
export function arrived(was: DuelBoard, now: DuelBoard, told: readonly Record<string, unknown>[]): { id: string; side: Side; from: string | null }[] {
  return SIDES.flatMap((side) => now[side].monsters.flatMap((id) => {
    if (id === null || was[side].monsters.includes(id)) return [];
    const ofIt = (what: string) => told.find((b) => b.what === what && b.card === id), called = ofIt('comes');
    const from = was[other(side)].monsters.includes(id) ? 'over' : called ? called.from as string | null : great(now.cards[id]) && ofIt('land') ? 'hand' : undefined;
    return from === undefined ? [] : [{ id, side, from }];
  }));
}

interface Leaves { side: Side; rect: DOMRect; copy: HTMLElement }
interface Seen { leaves: Leaves[]; /** The card the frame held up, and where. */ up: { id: string; rect: DOMRect } | null; /** Where the card was that strikes now. */ from: DOMRect | null; /** A card strikes from where it lies. */ here?: boolean }

const NONE: Seen = { leaves: [], up: null, from: null };
/** The face of a card that is held up, by the frame or in the chain. */
const faceOf = (id: string, where = '.t-announce-card, .yg-link') => [...document.querySelectorAll<HTMLElement>(where)].find((e) => (e.dataset.card ?? e.dataset.look) === id)?.querySelector<HTMLElement>('.yg-face') ?? null;

/** A card they lay face-down goes out of their hand to its place: the frame moves it, from `landed`. A spell or trap that has done its
 *  work goes from where it was held up to the graveyard. */
interface Own { board: DuelBoard; /** What is told now, and the step it is told in. */ beat: Beat | null; step: Step<DuelBoard> | null; landed: Play['landed']; court: Court; el: (key: string) => HTMLElement | null; cast: Cast | null }
export class Passing extends Component<Own> {
  /** Where one stands that comes out of this pile, or out of the card that makes it. */
  outOf(id: string, side: Side, from: string | null): DOMRect | undefined {
    const { board, el, court } = this.props, held = faceOf(id, '.t-announce-card')?.getBoundingClientRect(), base = document.querySelector('.yg-court')?.getBoundingClientRect();
    if (held?.width) return held;
    if (from === null) { // small, out of its middle
      const r = [...board.chain].reverse().map((l) => faceOf(l.card)?.getBoundingClientRect()).find((at) => at?.width);
      return r && new DOMRect(r.left + r.width * 0.3, r.top + r.height * 0.3, r.width * 0.4, r.height * 0.4);
    }
    // The card itself, where it is seen (in your hand, on the other side, among those you chose from), else what it lay in.
    const pile = from !== 'hand' ? el(`zone:${side}.${from}`) ?? el(`zone:${side}.deck`) : side === 'foe' ? [...document.querySelectorAll('.yg-theirs-card')].pop() : null;
    const lies = [el(`thing:${id}`), pile].map((e) => e?.getBoundingClientRect()).find((r) => r?.width);
    if (lies) return lies;
    const [w, h] = court.card, { left, top, width } = court.hand; // your hand has sunk while you were asked
    return from === 'hand' && base ? new DOMRect(base.left + left + (width - w) / 2, base.top + top + h / 2, w, h) : undefined;
  }

  getSnapshotBeforeUpdate({ board: was, cast: before, beat: told, step: last }: Own): Seen {
    const { board, landed, cast, beat, step } = this.props, now = beat as { what?: string; card?: string; who?: Side; from?: string } | null;
    if (now?.what === 'comes' && beat !== told && now.from !== 'hand' && !still()) { // it is held up out of its pile
      const rect = this.outOf(now.card!, now.who!, now.from!);
      if (rect) landed.current = { id: now.card!, rect, hidden: now.from === 'deck' && !this.props.el(`thing:${now.card}`)?.getClientRects().length };
    }
    if (cast && cast.key !== before?.key) return cast.held ? { ...NONE, from: faceOf(cast.id)?.getBoundingClientRect() ?? null } : { ...NONE, here: true };
    if (was === board || still()) return NONE;
    const id = laid(was, board), hand = document.querySelectorAll('.yg-theirs-card');
    if (id && hand.length) landed.current = { id, rect: hand[hand.length - 1].getBoundingClientRect() };
    // One that stays comes back down out of where it was held up.
    const stays = was.chain.find((l) => !board.chain.some((o) => o.card === l.card) && SIDES.some((s) => was[s].backs.includes(l.card) && board[s].backs.includes(l.card)))?.card, from = stays && faceOf(stays)?.getBoundingClientRect();
    if (stays && from && from.width) landed.current = { id: stays, rect: from };
    const held = swallowed(was, board), out = held && document.querySelector(`[data-thing="${CSS.escape(held.by)}"] .yg-top`)?.getBoundingClientRect();
    if (out?.width) landed.current = { id: held!.id, rect: new DOMRect(out.left + out.width * 0.4, out.top + out.height * 0.4, out.width * 0.2, out.height * 0.2) }; // it drops out of the eye
    comesOut.id = '';
    const goesOn = !!step && !!last && (step === last || (step.n === last.n + 1 && step.kind !== 'undo')); // nobody comes who is only looked back at, or stands there again
    for (const { id: who, side, from } of goesOn ? arrived(was, board, step.beats) : []) {
      const rect = this.outOf(who, side, from);
      if (great(board.cards[who])) Object.assign(comesOut, { id: who, rect });
      else if (rect && landed.current?.id !== who) landed.current = { id: who, rect };
    }
    const [next] = board.chain.slice(-1), up = next && faceOf(next.card, '.t-announce-card')?.getBoundingClientRect();
    const leaves = spent(was, board).flatMap(({ id: used, side }) => {
      const lies = (where: string) => document.querySelector(`${where}[data-thing="${CSS.escape(used)}"]`);
      if (lies('.yg-hand ')) return []; // out of the hand: the frame brings it there, and one that lay nowhere, too
      const face = faceOf(used, lies('.yg-back') ? undefined : '.yg-link'), rect = face?.getBoundingClientRect();
      return face && rect?.width ? [{ side, rect, copy: copyOf(face) }] : [];
    });
    return { ...NONE, leaves, up: up?.width ? { id: next.card, rect: up } : null };
  }

  componentDidUpdate(_props: unknown, _state: unknown, { leaves, up, from, here }: Seen = NONE) {
    if (from?.width) return this.strikes(from);
    if (here) return this.strikes(null);
    const link = up && faceOf(up.id, '.yg-link')?.closest<HTMLElement>('.yg-link');
    if (link) link.style.animation = 'none'; // the frame lets go of it and the chain has it: the same card, from where it was
    const own = link && new DOMMatrix(getComputedStyle(link).transform), way = link && thrown(up.rect, faceOf(up.id, '.yg-link')!.getBoundingClientRect(), { x: own!.m41, y: own!.m42 });
    if (link && way && typeof link.animate === 'function') {
      link.animate([{ translate: `${way.x}px ${way.y}px` }, { translate: '0 0' }], { duration: 180, easing: 'ease-out' });
      link.animate([{ scale: String(way.k) }, { scale: '1' }], { duration: 180, easing: 'ease-out' });
    }
    const court = document.querySelector('.yg-court'), base = court?.getBoundingClientRect();
    for (const { side, rect, copy } of leaves) {
      const pile = document.querySelector(`.yg-pile[data-of=grave][data-side=${side}]`)?.getBoundingClientRect();
      if (!court || !base || !pile?.width || typeof copy.animate !== 'function') continue;
      copy.classList.add('yg-spent');
      Object.assign(copy.style, { left: `${rect.left - base.left}px`, top: `${rect.top - base.top}px`, width: `${rect.width}px` });
      court.append(copy);
      const x = pile.left + pile.width / 2 - rect.left - rect.width / 2, y = pile.top + pile.height / 2 - rect.top - rect.height / 2, k = pile.width / rect.width;
      const goes = copy.animate([
        { translate: '0 0', scale: '1 1', easing: 'cubic-bezier(.3, 0, .4, 1)' }, { translate: `${x * 0.5}px ${y * 0.5 - 26}px`, scale: `${(1 + k) / 2}`, offset: 0.5, easing: 'cubic-bezier(.5, 0, .9, .6)' },
        { translate: `${x}px ${y}px`, scale: `${k} ${k * 0.72}` },
      ], { duration: GOES, fill: 'forwards' });
      goes.onfinish = goes.oncancel = () => copy.remove();
    }
  }

  /** `from`: where it is held up; null for one that works where it lies. */
  strikes(from: DOMRect | null) {
    const { court: c, el, cast } = this.props, court = document.querySelector('.yg-court')?.getBoundingClientRect(), face = faceOf(cast!.id), holder = face?.closest<HTMLElement>('.t-announce-card, .yg-link');
    const takes = cast!.on.flatMap((id) => (el(`thing:${id}`)?.querySelector('.yg-body') ?? el(`thing:${id}`))?.getBoundingClientRect() ?? []).filter((r) => r.width);
    if (!from) return void (court && worksHere(el(`thing:${cast!.id}`), cast!, takes, court));
    if (!court || !holder || typeof holder.animate !== 'function') return;
    send(holder, face!, from, cast!, takes, { x: court.left + c.W / 2, y: court.top + c.project(0, 0, -14)[1], w: (c.phone ? 300 : 170) * c.s, h: 0 }, court);
  }

  render() {
    return null;
  }
}
