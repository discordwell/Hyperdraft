/** One card, seen once: what is read in the middle of the court is the very card that came from its place, and it goes on from there. */
import { Component } from 'react';
import { copyOf, still } from '../../kit/motion';
import { SIDES, type DuelBoard, type Side } from './types';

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

interface Leaves { side: Side; rect: DOMRect; copy: HTMLElement }

/** A card they lay face-down goes out of their hand to its place: the frame moves it, from `landed`. A spell or trap that has done its
 *  work goes from where it was held up to the graveyard. */
export class Passing extends Component<{ board: DuelBoard; landed: { current: { id: string; rect: DOMRect } | null } }> {
  getSnapshotBeforeUpdate({ board: was }: { board: DuelBoard }): Leaves[] {
    const { board, landed } = this.props;
    if (was === board || still()) return [];
    const id = laid(was, board), hand = document.querySelectorAll('.yg-theirs-card');
    if (id && hand.length) landed.current = { id, rect: hand[hand.length - 1].getBoundingClientRect() };
    return spent(was, board).flatMap(({ id: used, side }) => {
      const lies = (where: string) => document.querySelector(`${where}[data-thing="${CSS.escape(used)}"]`);
      if (lies('.yg-hand ')) return []; // out of the hand: the frame brings it there, and one that lay nowhere, too
      const held = [...document.querySelectorAll<HTMLElement>(lies('.yg-back') ? '.t-announce-card, .yg-link' : '.yg-link')].find((e) => (e.dataset.card ?? e.dataset.look) === used), face = held?.querySelector<HTMLElement>('.yg-face'), rect = face?.getBoundingClientRect();
      return face && rect?.width ? [{ side, rect, copy: copyOf(face) }] : [];
    });
  }

  componentDidUpdate(_props: unknown, _state: unknown, leaves: Leaves[]) {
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

  render() {
    return null;
  }
}
