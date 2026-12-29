/**
 * As the match begins the two that stood on the door stand on the court, face to face, and go into their decks; then the coin is thrown. They come over from the door by
 * themselves (`data-crosses`). (Both faded out, and an empty meadow with a coin came, until 2026-12-29.)
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Painting, usePlay } from '../../kit';
import type { Who } from '../../types';
import { COLOURS } from './signs';
import { typeOfDeck } from './Leader';
import { still } from './strikes';
import type { PokemonBoard } from './types';

/** So long they face each other, and so long they are on their way, ms. The coin goes up as they set out. */
export const MEETS_MS = 280;
const GOES_MS = 460;

/** Whether this match begins with it: it has just been dealt, and nobody has done anything yet. */
export const meets = (board: PokemonBoard, n: number | undefined): boolean => n === 0 && board.turn === 0 && !board.you.hand.length && !still();

export function Meets() {
  const { board, table } = usePlay<PokemonBoard>(), { page } = table;
  const [stage, setStage] = useState<'stands' | 'goes' | 'over'>(() => (meets(board, table.step?.n) && !table.lookingBack && page?.decks.you.art && page.decks.foe.art ? 'stands' : 'over'));
  useEffect(() => {
    if (stage === 'over') return undefined;
    if (stage === 'goes') {
      const timer = setTimeout(setStage, GOES_MS, 'over');
      return () => clearTimeout(timer);
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    const look = setInterval(() => { // not behind the page before
      if (document.querySelector('.t-covered')) return;
      clearInterval(look);
      timer = setTimeout(setStage, MEETS_MS, 'goes');
    }, 60);
    return () => { clearInterval(look); clearTimeout(timer); };
  }, [stage]);
  if (stage === 'over' || !page) return null;
  return <>{(['you', 'foe'] as const).map((who) => <One key={who} who={who} deck={page.decks[who]} goes={stage === 'goes'} />)}</>;
}

function One({ who, deck, goes }: { who: Who; deck: { id: string; art?: string | null }; goes: boolean }) {
  const { el } = usePlay(), own = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const it = own.current, from = it?.getBoundingClientRect(), to = el(`zone:${who}.deck`)?.getBoundingClientRect();
    if (!goes || !it || !from?.width || !to?.width || typeof it.animate !== 'function') return;
    const x = to.left + to.width / 2 - from.left - from.width / 2, y = to.top + to.height / 2 - from.top - from.height / 2, size = to.width / from.width;
    it.animate([
      { transform: 'none', easing: 'cubic-bezier(.4, 0, .8, .6)' },
      { transform: `translate(${x * 0.45}px, ${y * 0.45 - from.height * 0.14}px) scale(${1 - (1 - size) * 0.42}) rotateY(${who === 'you' ? 90 : -90}deg)`, offset: 0.52, easing: 'cubic-bezier(.2, .4, .4, 1)' },
      { transform: `translate(${x}px, ${y}px) scale(${size}) rotateY(${who === 'you' ? 180 : -180}deg)` }, // no opacity here: it would flatten the card, and one saw its face through its back
    ], { duration: GOES_MS, fill: 'forwards' });
  }, [goes, el, who]);
  return (
    <div className="pk-front pk-meets" data-who={who} style={{ '--type': COLOURS[typeOfDeck(deck.id)] } as CSSProperties} aria-hidden>
      <div ref={own} className="pk-meets-card" data-crosses={who}><Painting art={deck.art!} width={360} /><i className="t-back" /></div>
    </div>
  );
}
