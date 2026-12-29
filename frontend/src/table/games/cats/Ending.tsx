/** The last page: the garden is empty and says who won, letter by letter as cats come over a hedge; on the blanket, where the last cat of the hand slips under, lies how it went, and the ways on. */
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { EndingProps } from '../../module';
import { clearsRoom, useClears } from './again';
import { areaOf } from './Board';
import { isCounted } from './last-count';
import { layoutOf, windowBox, type Layout } from './layout';
import { still } from '../../kit/motion';
import { Portrait, floorOf, nailedOf, paintingOf } from './Portrait';
import type { CatsBoard } from './types';

const HOP_MS = 45; // from one letter to the next

function Laid({ at, won, words, cause, told, story, record, again, decks, back, dearest, board, table, seen }: EndingProps<CatsBoard> & { at: Layout }) {
  const clears = useClears(), { head } = board.you, src = paintingOf(head.key, won), painted = won === true && !!src, lost = won === false;
  const [comes, setComes] = useState(() => painted && !seen && !still()), [large, setLarge] = useState(comes); // the picture first, and then the words and the ways on
  const hangs = (to: boolean) => {
    setLarge(to);
    if (!to) setComes(false);
  };
  const { win, hedge, sill, lap, W, H, s, phone, tally } = at, counted = isCounted(board); // then the plates on the sill say why (Tally.tsx), and it stands beside them
  const top = hedge.y + hedge.h * (phone ? 0.75 : 0.5), garden = counted ? tally.words : { x: win.x, y: top, w: win.w, h: sill.y - top };
  const flat = !phone || garden.h < 84 * s; // why it ended beside the words, not under them
  const size = Math.min((phone ? 52 : 104) * s, garden.h * 1.2, (counted ? garden.w : garden.w * 0.94) / (counted ? words.length * 0.56 : words.length * 0.5 + (flat ? cause.length * 0.22 + 0.4 : 0)));
  // After a loss it is one thing: the words and the score, under them the picture, and beside that the rounds and the ways on. (At a desk they lay in three corners: the frame's builder, 2026-12-29.)
  const floor = floorOf(at), rim = floor.w * 0.04, beside = floor.x + floor.w + rim + 30 * s, gathered: CSSProperties | null = !lost || phone ? null
    : at.low ? { left: beside, right: 10 * s, width: 'auto', minHeight: 0 } : { left: src ? beside : win.x + win.w * 0.3, top: floor.y - rim, bottom: 'auto', width: win.x + win.w + 30 * s - beside, minHeight: 0 };
  let n = 0;
  return (
    <div
      className="cats-end" data-won={won === null ? 'none' : String(won)} data-phone={phone ? '' : undefined} data-clears={clears ? '' : undefined} data-waits={comes ? '' : undefined} data-painted={painted ? '' : undefined} data-low={at.low ? '' : undefined} style={{ '--s': s } as CSSProperties}
      onKeyDownCapture={(e) => { // "Again" has the focus, and nobody has seen it yet
        if (!large || !/^(Enter| |Escape)$/.test(e.key)) return;
        e.preventDefault();
        hangs(false);
      }}
    >
      <div className="cats-end-garden" data-flat={flat ? '' : undefined} style={areaOf(garden)}>
        <h2 aria-label={words} style={{ fontSize: size }}>
          {words.split(' ').map((word, i) => <span key={i} aria-hidden>{[...word].map((c, k) => <i key={k} style={{ '--at': `${HOP_MS * n++}ms` } as CSSProperties}>{c}</i>)}</span>)}
        </h2>
        {counted ? <span role="img" aria-label={cause} /> : <p style={{ fontSize: size * 0.43 }}>{cause}</p>}
      </div>
      <div className="cats-end-lap" style={gathered ?? { width: W, minHeight: H - lap.y }}>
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
      {src && <Portrait src={src} name={head.name} at={at} to={lost ? floor : nailedOf(at, board.you.counts.couch)} lost={lost} large={large} comes={comes} onLarge={hangs} />}
      {lost && dearest && <div className="cats-end-cost" role="status" style={{ left: floor.x + floor.w / 2, top: floor.y + floor.w * 2 / 3 }}>{dearest}</div>}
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
