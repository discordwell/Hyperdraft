/** The first hand, held up to be read: decided by the coordinator, 29 December 2026, for every game with a first hand. Nothing moves yet, and it is the moment to read one's cards. As soon as the
 *  coin has said who begins, the five cards come up out of the hand, each with its name and what it does in words. They go back down with the first card that is taken up, which can be done at once,
 *  and with any press beside them. Nobody who knows the cards waits: when it is their turn they begin after that press, or by themselves where every card has been in a first hand on this browser before. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { usePlay } from '../../kit';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { lessonAt, read, write } from '../../memory';
import type { Page } from '../../types';
import type { Court } from './layout';
import type { DuelBoard } from './types';

/** Their names, each once it has lain in a first hand here. */
const KNOWN = 'hyperdraft:yugioh:hands';
const known = (): string[] => read<string[]>(KNOWN, []);
/** The tutorial speaks of one card at a time, and shows each where it lies. */
const taught = (page: Pick<Page, 'id' | 'run'> | null | undefined): boolean => { const at = lessonAt('yugioh'); return !!page && !!at && (at === page.id || at === page.run); };
/** The coin has gone by then. */
const COIN_LIES = 640, GOES = 260;
const PRESSES = ['pointerdown', 'keydown'] as const;

/** Where they are held up: over your own half, which is empty, and clear of the big button; on a phone one under the other, over your line. */
export function heldUp({ phone, short, s, W, H, hand, controls }: Court, n: number): CSSProperties {
  if (phone) return { left: 8, width: W - 16, top: 10, height: controls.top - 18 };
  if (short) return { left: 12, width: W - 24, top: 14, height: controls.top - 24 };
  const width = Math.min(1090, n * 216) * s;
  return { left: Math.min(hand.left + hand.width / 2 - width / 2, controls.left - 14 * s - width), width, top: 404 * s + (H - 894 * s) * 0.42, height: 'auto', bottom: 20 * s };
}

const arts = () => new Map([...document.querySelectorAll<HTMLElement>('.yg-hand .t-hand-card')].map((el) => [el.dataset.thing, el.querySelector('.yg-face')!.getBoundingClientRect()]));

/** Whether they are held up now; `told`: the coin has said who begins. */
export function useFirstHand(): { up: boolean; told: () => void } {
  const { board, table, hold } = usePlay<DuelBoard>(), [up, setUp] = useState(false), from = useRef<ReturnType<typeof arts> | null>(null), timer = useRef<ReturnType<typeof setTimeout>>();
  const begins = board.turn === 1 && table.step?.n === 0 && !table.coming && !table.lookingBack && !table.page?.watch && !table.over && !hold && !taught(table.page), now = useRef(begins);
  now.current = begins;
  const goes = useCallback((to: boolean) => {
    from.current = arts();
    if (to) say('lift');
    setUp(to);
  }, []);
  const told = useCallback(() => { timer.current = setTimeout(() => { if (now.current) goes(true); }, still() ? 0 : COIN_LIES); }, [goes]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useLayoutEffect(() => { if (up && !begins) goes(false); }, [up, begins, goes]);
  useEffect(() => {
    if (!up) return;
    const names = board.you.hand.map((id) => board.cards[id].name);
    const beside = (e: Event) => {
      if (e instanceof KeyboardEvent ? /^(Tab|Shift|Control|Alt|Meta)$/.test(e.key) : (e.target as Element).closest?.('.yg-hand .t-hand-card')) return; // a card that is taken up ends it by itself
      goes(false);
      // It lets them begin, and does not hurry what they begin with: a finger's click comes only now, to "Next" in the place of "Begin".
      const stop = (click: Event) => { if ((click.target as Element).closest?.('[data-next]')) click.stopPropagation(); };
      window.addEventListener('click', stop, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', stop, true), 700);
    };
    PRESSES.forEach((press) => window.addEventListener(press, beside, true));
    return () => {
      PRESSES.forEach((press) => window.removeEventListener(press, beside, true));
      write(KNOWN, [...new Set([...known(), ...names])]);
    };
  }, [up]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const was = from.current, box = up ? document.querySelector<HTMLElement>('.yg-hand') : null;
    from.current = null;
    if (box) box.toggleAttribute('data-tight', (box.querySelector('.t-hand-card')?.getBoundingClientRect().top ?? 0) < box.getBoundingClientRect().top - 4); // much to read on a small phone
    if (!was || still()) return;
    document.querySelectorAll<HTMLElement>('.yg-hand .t-hand-card').forEach((card) => {
      const el = card.querySelector<HTMLElement>('.yg-held'), a = was.get(card.dataset.thing), b = el?.querySelector('.yg-face')?.getBoundingClientRect();
      if (!el || !a?.width || !b?.width || typeof el.animate !== 'function') return;
      const k = a.width / b.width, at = el.getBoundingClientRect(), [ox, oy] = getComputedStyle(el).transformOrigin.split(' ').map(parseFloat), x = at.left + ox, y = at.top + oy;
      el.animate([{ translate: `${a.left - x - k * (b.left - x)}px ${a.top - y - k * (b.top - y)}px`, scale: String(k) }, { translate: '0 0', scale: '1' }], { duration: GOES, easing: 'cubic-bezier(.2, .8, .25, 1)' });
    });
  }, [up]);
  return { up, told };
}

/** Whether they wait with their first turn until the hand has been read: a card of it has not been in one before. */
export const isNews = (board: DuelBoard, page: Pick<Page, 'id' | 'run' | 'watch'> | null | undefined): boolean => {
  const seen = known();
  return board.turn === 1 && !page?.watch && !taught(page) && board.active === 'foe' && board.you.hand.some((id) => !seen.includes(board.cards[id].name));
};

/** What a card of it does, under its picture. */
export function Says({ id }: { id: string }) {
  const { board, card, game } = usePlay<DuelBoard>(), it = card(id), about = it && game.about?.(it, id, board);
  if (!it || !about) return null;
  return <span className="yg-says-it" data-tone={it.kind}><b>{it.name.replace(/ - .*/, '')}</b><small>{about.line?.split('\n').map((line, i) => <i key={i}>{line}</i>)}</small>{about.text && <span>{about.text}</span>}</span>;
}

/** Where they begin, in the place of the big button: a press on it, as any press beside the cards. */
export const Begin = () => <div className="t-controls yg-controls"><button type="button" className="t-button t-end yg-first-go">Begin</button></div>;
