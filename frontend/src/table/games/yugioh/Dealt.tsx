/** The match begins: both hands are dealt from their decks, a card on each knock of the sound that goes with it (`deal`), a coin says who begins, and
 *  the leaders of both decks go into the stones (sinks.ts). */
import { useLayoutEffect, useRef } from 'react';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { toss } from './coin';
import { leaders } from './sinks';
import { useCourt } from './Slab';
import type { DuelBoard } from './types';

/** The frame begins the sound this long after the match; in it a card comes down every so often (sound.ts), and flies that long before. */
const SOUNDS = 450, FIRST = 65, EACH = 115, FLIES = 290;

function deal() {
  for (const [side, cards] of [['you', '.yg-hand .t-hand-card'], ['foe', '.yg-theirs-card']] as const) {
    const deck = document.querySelector(`.yg-deck[data-side=${side}]`)?.getBoundingClientRect();
    if (deck?.width) document.querySelectorAll<HTMLElement>(cards).forEach((card, i) => {
      const r = card.getBoundingClientRect(), k = Math.min(1, deck.width / Math.max(1, r.width));
      card.animate([
        { translate: `${deck.left + deck.width / 2 - r.left - r.width / 2}px ${deck.top + deck.height / 2 - r.top - r.height / 2}px`, scale: String(k), rotate: '-14deg', opacity: 0, easing: 'cubic-bezier(.3, .3, .5, 1)' },
        { opacity: 1, offset: 0.2 }, { translate: '0 -14px', scale: '1.04', rotate: '2deg', opacity: 1, offset: 0.8, easing: 'cubic-bezier(.5, 0, 1, .6)' }, { translate: '0 0', scale: '1', rotate: '0deg', opacity: 1 },
      ], { duration: FLIES, delay: SOUNDS + FIRST + i * EACH - FLIES, fill: 'backwards' });
    });
  }
}

export function Dealt({ told }: { told: () => void }) {
  const { board, table } = usePlay<DuelBoard>(), place = useCourt(), now = useRef(place);
  now.current = place; // the court is measured once it stands on the page: on a phone the first of these is a desk's
  useLayoutEffect(() => {
    const court = document.querySelector<HTMLElement>('.yg-court');
    if (!court || table.step?.n !== 0 || table.coming || typeof court.animate !== 'function') return;
    let frame = 0;
    const both = leaders(table.page?.decks);
    const covered = () => !!document.querySelector('.t-covered');
    const begin = () => {
      frame = requestAnimationFrame(() => { // everything has its place by then
        if (!still()) deal();
        both?.fall(now.current);
        toss(now.current, board.active, () => { delete court.dataset.tossed; told(); });
        delete court.dataset.deals;
      });
    };
    const watch = new MutationObserver(() => {
      if (covered()) return;
      watch.disconnect();
      begin();
    });
    court.dataset.deals = '';
    court.dataset.tossed = ''; // neither word nor button nor light says who begins until the coin lies there (29 December 2026)
    if (covered()) watch.observe(document.body, { childList: true, subtree: true }); // the first pages lie over it, or the page before
    else begin();
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
      both?.away();
      delete court.dataset.deals;
      delete court.dataset.tossed;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
