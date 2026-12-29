/** The last page: the garden is empty and says who won, letter by letter as cats come over a hedge; on the blanket, where the last cat of the hand slips under, lies how it went, and the ways on. */
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { EndingProps } from '../../module';
import { clearsRoom, useClears } from './again';
import { areaOf } from './Board';
import { isCounted } from './last-count';
import { layoutOf, windowBox, type Layout } from './layout';
import type { CatsBoard } from './types';

const HOP_MS = 45; // from one letter to the next

function Laid({ at, won, words, cause, told, story, record, again, decks, back, board, table }: EndingProps<CatsBoard> & { at: Layout }) {
  const clears = useClears();
  const { win, hedge, sill, lap, W, H, s, phone, tally } = at, counted = isCounted(board); // then the plates on the sill say why (Tally.tsx), and it stands beside them
  const top = hedge.y + hedge.h * (phone ? 0.75 : 0.5), garden = counted ? tally.words : { x: win.x, y: top, w: win.w, h: sill.y - top };
  const flat = !phone || garden.h < 84 * s; // why it ended beside the words, not under them
  const size = Math.min((phone ? 52 : 104) * s, garden.h * 1.2, (counted ? garden.w : garden.w * 0.94) / (counted ? words.length * 0.56 : words.length * 0.5 + (flat ? cause.length * 0.22 + 0.4 : 0)));
  let n = 0;
  return (
    <div className="cats-end" data-won={won === null ? 'none' : String(won)} data-phone={phone ? '' : undefined} data-clears={clears ? '' : undefined} style={{ '--s': s } as CSSProperties}>
      <div className="cats-end-garden" data-flat={flat ? '' : undefined} style={areaOf(garden)}>
        <h2 aria-label={words} style={{ fontSize: size }}>
          {words.split(' ').map((word, i) => <span key={i} aria-hidden>{[...word].map((c, k) => <i key={k} style={{ '--at': `${HOP_MS * n++}ms` } as CSSProperties}>{c}</i>)}</span>)}
        </h2>
        {counted ? <span role="img" aria-label={cause} /> : <p style={{ fontSize: size * 0.43 }}>{cause}</p>}
      </div>
      <div className="cats-end-lap" style={{ width: W, minHeight: H - lap.y }}>
        {record && <div className="cats-end-record">{record}</div>}
        {(story ?? told) && <div className="cats-end-patch">{story ?? <p>{told}</p>}</div>}
        <div
          className="cats-end-ways"
          onClickCapture={(e) => { // the next match is dealt in this room; a road leads to another page
            const room = document.querySelector<HTMLElement>('.t-board .cats');
            if ((e.target as Element).closest('.t-end-again:not([disabled])') && !table.page?.run && room) clearsRoom(room);
          }}
        >{again}{decks}{back}</div>
      </div>
    </div>
  );
}

export function Ending(props: EndingProps<CatsBoard>) {
  const own = useRef<HTMLDivElement>(null), [at, setAt] = useState<Layout | null>(null);
  useLayoutEffect(() => {
    const measure = () => {
      const { w, h } = windowBox();
      setAt(layoutOf(own.current?.clientWidth || w, own.current?.clientHeight || h));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  return <div ref={own} className="cats-ending">{at && <Laid {...props} at={at} />}</div>;
}
