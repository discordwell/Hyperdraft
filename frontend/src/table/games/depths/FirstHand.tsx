/**
 * The first hand, large in the middle of the sea, each card with what it does in words; whatever is pressed, it goes down to where a hand lies and the match begins. Nothing is
 * chosen in it, so nobody who knows the cards has to press: where each of them has lain in a first hand on this browser before, it goes down by itself.
 * Decided by the coordinator, 29 December 2026, for every game: a first hand may be read. A table in a fight is seen, and has signs and numbers only.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useCovered } from '../../../turning';
import { isAside } from '../../aside';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { toReader } from '../../kit/sides';
import { read, write } from '../../memory';
import { usePlay } from '../../kit';
import type { BoardProps } from '../../module';
import { reaches, type Card, type DepthsBoard } from './board-state';
import { Face } from './Face';
import { Telegraph } from './Telegraph';
import type { Metrics } from './scene/layout';
import TERMS from './terms.json';

const COMES = 420, APART = 110, GOES = 340;
/** So long a hand that one knows lies there, from its last card on. */
const STANDS = 1200;
/** The names of the cards, each once it has lain in a first hand here (as in Yu-Gi-Oh!). */
const KNOWN = 'hyperdraft:depths:hands';
const known = (): string[] => read<string[]>(KNOWN, []);

/** As a match begins, and before anything of yours has been done in it: one that is come back to goes on. */
export const readsFirst = (board: DepthsBoard, { step, steps, page, lookingBack }: BoardProps<DepthsBoard>['table'], taught: boolean): boolean => (
  board.round === 1 && !lookingBack && !page?.watch && !taught && board.you.hand.length > 0 && step?.n === 0 && !steps.some((s) => s.by === 'you') && typeof document.body.animate === 'function');

/** What a card does: its own words, and what each of its keywords means. */
const says = (card: Card): string[] => [toReader(card) ?? '', ...(card.keys ?? []).flatMap((key) => ((TERMS as Record<string, string>)[key] ? [`${key}: ${(TERMS as Record<string, string>)[key]}`] : []))].filter(Boolean);

const SIGN_MS = 1100, READ_MS = 760;
/** The very first turn is theirs: it has its sign too, before anything of theirs moves (2026-12-29). */
export function TheyBegin({ onDone }: { onDone: () => void }) {
  const { wait } = usePlay<DepthsBoard>().table, done = useRef(onDone);
  useLayoutEffect(() => {
    wait(true, 'hand');
    say('theirs', { after: 0.1 });
    const goes = setTimeout(() => wait(false, 'hand'), READ_MS), gone = setTimeout(() => done.current(), SIGN_MS);
    return () => { clearTimeout(goes); clearTimeout(gone); wait(false, 'hand'); };
  }, [wait]);
  return <Telegraph to="foe" words="Their turn" brief={false} ms={SIGN_MS} />;
}

/** "End turn" comes up under the finger that has just pressed "Begin", and the second of two quick presses gave the first turn away, which nothing takes back (8 of 8, 2026-12-29).
 * For so long after it stands there it takes none, by a finger, a mouse or a key: it shakes, and is heard to refuse. */
const RESTS_MS = 800;
export function EndRests({ onDone }: { onDone: () => void }) {
  const { yours } = usePlay<DepthsBoard>().table, done = useRef(onDone);
  useEffect(() => {
    const timer = yours ? setTimeout(() => done.current(), RESTS_MS) : undefined;
    return () => clearTimeout(timer);
  }, [yours]);
  useLayoutEffect(() => {
    const press = (e: MouseEvent) => {
      const end = (e.target as Element).closest?.('.t-controls .t-end');
      if (!end) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      say('refuse');
      end.animate?.([{ translate: '0 0' }, { translate: '-5px 0', offset: 0.25 }, { translate: '4px 0', offset: 0.55 }, { translate: '0 0' }], { duration: 220 });
    };
    window.addEventListener('click', press, true); // a key on it is a click too
    return () => window.removeEventListener('click', press, true);
  }, []);
  return null;
}

export function FirstHand({ m, onDone }: { m: Metrics; onDone: () => void }) {
  const { board, table, el } = usePlay<DepthsBoard>(), covered = useCovered(), own = useRef<HTMLDivElement>(null), [goes, setGoes] = useState(false), cards = board.you.hand;
  const [names] = useState(() => cards.map((id) => board.cards[id].name ?? '')), [knows] = useState(() => names.every((name) => known().includes(name)));
  const { wait } = table;
  useLayoutEffect(() => {
    wait(true, 'hand');
    return () => wait(false, 'hand');
  }, [wait]);
  const across = m.phone && !m.lies ? Math.min(3, cards.length) : cards.length, wide = Math.floor(Math.min(m.phone ? 150 : 214, (m.W - (m.phone ? 20 : 130)) / across - (m.phone ? 8 : 18)));
  useLayoutEffect(() => { // a long card on a low screen: the pictures give way, and not the prices, which went under the strip (2026-12-29)
    const page = own.current!;
    page.toggleAttribute('data-tight', page.scrollHeight > page.clientHeight);
    const go = page.querySelector<HTMLElement>('.dp-first-go');
    if (!go || getComputedStyle(go).position !== 'absolute') return;
    go.style.right = ''; // in the corner, or under the nearest card whose words end above it: the Recon Drone's, as the fifth, covered the whole word "Begin" (2026-12-29)
    const top = go.getBoundingClientRect().top - 4, ends = [...page.querySelectorAll('.dp-first-card > div:last-child')].map((words) => words.getBoundingClientRect()).reverse(), free = ends.findIndex((r) => r.bottom < top);
    if (free > 0) go.style.right = `${page.getBoundingClientRect().right - ends[free].right}px`;
  }, [m]);
  useLayoutEffect(() => { // out of the deck, one after another
    if (covered || still()) return;
    const deck = el('zone:you.library')?.getBoundingClientRect(), all = [...own.current!.querySelectorAll<HTMLElement>('.dp-first-card')];
    all.forEach((card, i) => {
      const r = card.getBoundingClientRect(), from = deck?.width ? `${deck.left + deck.width / 2 - r.left - r.width / 2}px ${deck.top + deck.height / 2 - r.top - r.height / 2}px` : '0 120px';
      card.animate?.([{ translate: from, scale: '.2', opacity: 0, easing: 'cubic-bezier(.2, .8, .3, 1)' }, { opacity: 1, offset: 0.3 }, { translate: '0 0', scale: '1', opacity: 1 }], { duration: COMES, delay: i * APART, fill: 'backwards' });
      say('dealt', { after: (i * APART + COMES * 0.7) / 1000 });
    });
  }, [covered, el]);
  const go = () => {
    if (goes) return say('refuse');
    setGoes(true);
    write(KNOWN, [...new Set([...known(), ...names])]);
    if (still()) return onDone();
    say('drop');
    for (const card of own.current!.querySelectorAll<HTMLElement>('.dp-first-card')) {
      const to = el(`thing:${card.dataset.of}`)?.getBoundingClientRect(), r = card.querySelector('.dp-face')!.getBoundingClientRect();
      if (to?.width) card.animate?.([{ translate: '0 0', scale: '1' }, { translate: `${to.left - r.left}px ${to.top - r.top}px`, scale: String(to.width / r.width) }], { duration: GOES, easing: 'cubic-bezier(.5, 0, .3, 1)', fill: 'forwards' });
    }
    setTimeout(onDone, GOES);
  };
  const leave = useRef(go);
  leave.current = go;
  useEffect(() => {
    if (covered || !knows) return;
    const timer = setTimeout(() => leave.current(), (still() ? 0 : COMES + APART * (names.length - 1)) + STANDS);
    return () => clearTimeout(timer);
  }, [covered, knows, names]);
  useEffect(() => {
    if (covered) return;
    const key = (e: KeyboardEvent) => {
      if (isAside() || !/^(Escape|Enter| )$/.test(e.key)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat) leave.current();
    };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [covered]);
  return (
    <div ref={own} className="dp-first" role="dialog" aria-label="Your first hand" data-goes={goes ? '' : undefined} data-covered={covered ? '' : undefined} style={{ '--wide': `${wide}px`, '--across': across } as CSSProperties} onPointerDown={(e) => e.stopPropagation()} onClick={go}>
      <div>
        {cards.map((id) => {
          const card = board.cards[id] as Card, line = card.kind === 'boat' || card.kind === 'mine' ? reaches(card) : '';
          return (
            <section key={id} className="dp-first-card" data-of={id}>
              <Face id={id} card={card} size="hand" />
              <div>{line && <small>{line}</small>}{says(card).map((words) => <p key={words}>{words}</p>)}</div>
            </section>
          );
        })}
      </div>
      {!knows && <button type="button" className="dp-first-go">Begin</button>}
    </div>
  );
}
